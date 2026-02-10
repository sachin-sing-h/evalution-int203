import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { http } from '../api/http';
import { API_ROUTES } from '../api/routes';
import { connectSocket, disconnectSocket } from '../sockets/socket';
import type { Auction, Bid } from '../static/auctions';
import { staticAuctions } from '../static/auctions';
import type { NewBidEvent, AuctionSoldEvent, AntiSnipingEvent, BalanceUpdateEvent, BidResponse, BidStatus, AuctionExtendedEvent, ViewerCountEvent } from '../types';
import SettlementModal from '../components/SettlementModal';
import { toast } from '../utils/toast';
import { bidRateLimiter } from '../utils/bidRateLimiter';

export default function AuctionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [auction, setAuction] = useState<Auction | null>(null);
  // bids are now part of auction state
  const [bidAmount, setBidAmount] = useState('');
  const [viewerCount, setViewerCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bidError, setBidError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [bidStatus, setBidStatus] = useState<BidStatus>('idle');
  const [userBalance, setUserBalance] = useState<number>(0);
  const [rateLimitCountdown, setRateLimitCountdown] = useState(0);
  const [settlementModal, setSettlementModal] = useState<{
    isOpen: boolean;
    status: 'won' | 'lost' | 'expired';
  }>({ isOpen: false, status: 'won' });
  const [antiSnipingExtensions, setAntiSnipingExtensions] = useState(0);
  
  const currentUserEmail = useRef<string>('');
  const bidQueueRef = useRef<NewBidEvent[]>([]);
  const processingBidsRef = useRef(false);

  useEffect(() => {
    if (!id) return;

    fetchAuctionDetails();
    fetchUserBalance();
    setupWebSocket();

    return () => {
      disconnectSocket();
      bidRateLimiter.reset(id);
    };
  }, [id]);

  useEffect(() => {
    if (!auction) return;

    const timer = setInterval(() => {
      updateTimeRemaining();
    }, 1000);

    return () => clearInterval(timer);
  }, [auction]);

  // Rate limit countdown timer
  useEffect(() => {
    if (!id) return;

    const interval = setInterval(() => {
      const remaining = bidRateLimiter.getRemainingCooldown(id);
      setRateLimitCountdown(remaining);
    }, 100);

    return () => clearInterval(interval);
  }, [id]);

  const fetchAuctionDetails = async () => {
    try {
      const auctionData = await http.get<Auction>(API_ROUTES.auctions.detail(id!));
      setAuction(auctionData);
      // Bids are now included in the auction data
      setError('');
    } catch (err) {
      console.error('Failed to fetch auction, using static data:', err);
      const staticAuction = staticAuctions.find(a => a.id === id);
      if (staticAuction) {
        setAuction(staticAuction);
        setError('Using offline data. Connect to server for live updates.');
      } else {
        setError('Auction not found');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBalance = async () => {
    try {
      const userData = await http.get<{ balance: number; email: string }>(API_ROUTES.user.me);
      setUserBalance(userData.balance);
      currentUserEmail.current = userData.email;
    } catch (err) {
      console.error('Failed to fetch user balance:', err);
      setUserBalance(5000); // Fallback balance
    }
  };

  // ... imports

  // ... component definition
  
  // Helper to parse price safely
  const getCurrentPrice = () => {
    return auction ? Number(auction.currentPrice) : 0;
  };

  const setupWebSocket = () => {
    const socket = connectSocket();

    socket.emit('join_auction', { auctionId: id });

    // Handle new bids with queue to prevent UI freezing
    socket.on('NEW_BID', (data: NewBidEvent) => {
      bidQueueRef.current.push(data);
      processBidQueue();
    });

    socket.on('AUCTION_ENDING_SOON', () => {
      // Notification handled globally in socket.ts
    });

    socket.on('AUCTION_SOLD', (data: AuctionSoldEvent) => {
      setAuction(prev => prev ? { ...prev, status: 'sold', winnerId: data.winnerId } : null);
      
      const isWinner = data.winnerEmail === currentUserEmail.current;
      setSettlementModal({
        isOpen: true,
        status: isWinner ? 'won' : 'lost',
      });
      // Notification handled globally in socket.ts
    });

    socket.on('AUCTION_EXPIRED', () => {
      setAuction(prev => prev ? { ...prev, status: 'expired' } : null);
      setSettlementModal({
        isOpen: true,
        status: 'expired',
      });
      // Notification handled globally in socket.ts
    });

    socket.on('VIEWER_COUNT', (data: ViewerCountEvent) => {
      // Handle both formats: { auctionId: '...' } and { room: 'auction:...' }
      const isForThisAuction = data.auctionId === id || data.room === `auction:${id}`;
      if (isForThisAuction) {
        setViewerCount(data.count);
      }
    });

    socket.on('BALANCE_UPDATE', (data: BalanceUpdateEvent) => {
      setUserBalance(data.balance);
    });

    socket.on('ANTI_SNIPING', (data: AntiSnipingEvent) => {
      const newEndsAt = data.endsAt || data.newEndsAt;
      if (newEndsAt) {
        setAuction(prev => prev ? { ...prev, endsAt: newEndsAt } : null);
        setAntiSnipingExtensions(prev => prev + 1);
        toast.warning(`⏱️ Auction extended by ${data.extendedBy} seconds due to late bid!`, 4000);
      }
    });

    socket.on('AUCTION_EXTENDED', (data: AuctionExtendedEvent) => {
      const newEndsAt = data.endsAt || data.newEndsAt;
      if (newEndsAt) {
        setAuction(prev => prev ? { ...prev, endsAt: newEndsAt } : null);
        setAntiSnipingExtensions(prev => prev + 1);
      }
      // Global notification already handled in socket.ts
    });
  };

  // Process bid queue to handle 50+ concurrent bids without freezing
  const processBidQueue = () => {
    if (processingBidsRef.current || bidQueueRef.current.length === 0) return;

    processingBidsRef.current = true;

    // Process bids in batches
    const batchSize = 10;
    const batch = bidQueueRef.current.splice(0, batchSize);

      batch.forEach((data) => {
        // Handle case where socket might send amount as string or number
        const amountNum = typeof data.amount === 'string' ? Number.parseFloat(data.amount) : data.amount;
        const amountStr = amountNum.toFixed(2);
        
        // Extract fields from possible variations in payload
        const bidId = data.bidId || data.id || `socket-${Date.now()}-${Math.random()}`;
        const bidderEmail = data.bidderEmail || data.userEmail || 'Unknown';
        const bidderId = data.bidderId || data.userId || 'unknown';
        const createdAt = data.timestamp || data.createdAt || new Date().toISOString();

        // Update auction bids and endsAt
        setAuction(prev => {
          if (!prev) return null;
          
          const newBid: Bid = {
            id: bidId,
            amount: amountStr,
            createdAt: createdAt,
            bidder: {
              id: bidderId,
              email: bidderEmail
            }
          };

          const updatedBids = [newBid, ...prev.bids];
          
          // Anti-sniping: Update endsAt if provided in the bid event
          // This fixes the NaNh NaNm NaNs error by ensuring local state stays in sync with backend extensions
          const updatedEndsAt = data.endsAt || prev.endsAt;

          return {
            ...prev,
            currentPrice: amountStr,
            endsAt: updatedEndsAt,
            bids: updatedBids
          };
        });

        // Notify user if they were outbid
        if (auction && auction.bids.length > 0 && 
            auction.bids[0].bidder.email === currentUserEmail.current && 
            bidderEmail !== currentUserEmail.current) {
          toast.error(`😔 You were outbid! New highest bid: $${amountStr}`, 5000);
          setBidStatus('outbid');
        }
      });

    processingBidsRef.current = false;

    // Continue processing if more bids in queue
    if (bidQueueRef.current.length > 0) {
      setTimeout(processBidQueue, 50);
    }
  };

  const updateTimeRemaining = () => {
    if (!auction) return;

    const now = new Date();
    const end = new Date(auction.endsAt);
    if (isNaN(end.getTime())) {
      setTimeRemaining('---');
      return;
    }
    const diff = end.getTime() - now.getTime();

    if (diff <= 0) {
      setTimeRemaining('Ended');
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (days > 0) {
      setTimeRemaining(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    } else {
      setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
    }
  };

  const isEndingSoon = () => {
    if (!auction || auction.status !== 'active') return false;
    const now = new Date();
    const end = new Date(auction.endsAt);
    const diff = end.getTime() - now.getTime();
    return diff > 0 && diff <= 5 * 60 * 1000; // 5 minutes
  };

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    setBidError('');

    // Rate limiting check
    if (!bidRateLimiter.canBid(id!)) {
      const remaining = bidRateLimiter.getRemainingCooldown(id!);
      setBidError(`Please wait ${remaining} seconds before placing another bid`);
      return;
    }

    const amount = Number.parseFloat(bidAmount);
    const currentPriceVal = getCurrentPrice();

    if (Number.isNaN(amount) || amount <= 0) {
      setBidError('Please enter a valid bid amount');
      return;
    }

    if (amount <= currentPriceVal) {
      setBidError(`Bid must be higher than current price ($${currentPriceVal})`);
      return;
    }

    // ... balance validation ...
    if (amount > userBalance) {
      setBidError(`Insufficient balance. Your balance: $${userBalance}`);
      toast.error(`⚠️ Insufficient balance! You need $${amount - userBalance} more.`, 5000);
      return;
    }

    setSubmitting(true);
    setBidStatus('submitting');

    try {
      const response = await http.post<BidResponse>(API_ROUTES.auctions.bid(id!), { amount });
      
      // If the request succeeded, it's a success, even if response.success isn't explicitly true
      // (some APIs just return the object on success)
      setBidAmount('');
      setBidStatus('success');
      bidRateLimiter.recordBid(id!);
      toast.success(`✓ Bid placed successfully: $${amount}`, 3000);

      // Update balance if provided in response
      if (response.balance !== undefined) {
        setUserBalance(response.balance);
      }
    } catch (err: unknown) {
      setBidStatus('error');
      
      // Handle 409 Conflict (outbid)
      if (err && typeof err === 'object' && 'response' in err) {
        const response = err.response as { status?: number; data?: { message?: string } };
        if (response.status === 409) {
          setBidError('You were outbid! Someone placed a higher bid.');
          toast.error('😔 You were outbid! Try a higher amount.', 4000);
        } else {
          setBidError(response.data?.message || 'Failed to place bid. Please try again.');
          toast.error('Failed to place bid. Please try again.', 3000);
        }
      } else {
        setBidError('Failed to place bid. Please try again.');
        toast.error('Failed to place bid. Please try again.', 3000);
      }
    } finally {
      setSubmitting(false);
      setTimeout(() => setBidStatus('idle'), 2000);
    }
  };

  const getBidStatusMessage = () => {
    switch (bidStatus) {
      case 'submitting':
        return { text: 'Submitting bid...', color: 'text-blue-400' };
      case 'success':
        return { text: '✓ Bid placed!', color: 'text-green-400' };
      case 'outbid':
        return { text: '✕ Outbid!', color: 'text-red-400' };
      case 'error':
        return { text: '✕ Error', color: 'text-red-400' };
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading auction...</div>
      </div>
    );
  }

  if (!auction) {
    // ... not found UI
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-xl mb-4">Auction not found</p>
          <button
            onClick={() => navigate('/auctions')}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            Back to Auctions
          </button>
        </div>
      </div>
    );
  }

  const canBid = auction.status === 'active';
  const statusMessage = getBidStatusMessage();
  const currentPriceVal = getCurrentPrice();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {error && (
          <div className="bg-yellow-500/10 border border-yellow-500/50 text-yellow-400 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className={`bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-purple-500/20 overflow-hidden ${isEndingSoon() ? 'ring-2 ring-orange-500 animate-pulse' : ''}`}>
              <div className="h-96 bg-gradient-to-br from-purple-600/20 to-indigo-600/20 flex items-center justify-center relative">
                <div className="text-9xl">🏆</div>
                {isEndingSoon() && (
                  <div className="absolute top-4 left-4 bg-orange-500 text-white px-4 py-2 rounded-lg font-bold animate-pulse">
                    🔥 ENDING SOON - Less than 5 minutes!
                  </div>
                )}
                {antiSnipingExtensions > 0 && (
                  <div className="absolute top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-lg font-bold">
                    ⏱️ Extended {antiSnipingExtensions}x
                  </div>
                )}
              </div>

              <div className="p-8">
                <div className="flex justify-between items-start mb-4">
                  <h1 className="text-3xl font-bold text-white">{auction.title}</h1>
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    auction.status === 'active' ? 'bg-green-500/20 text-green-400' :
                    auction.status === 'sold' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-gray-500/20 text-gray-400'
                  }`}>
                    {auction.status.toUpperCase()}
                  </span>
                </div>

                <p className="text-slate-300 mb-6">{auction.description}</p>
                <div className="flex items-center space-x-2 mb-6">
                  <span className="text-slate-400 text-sm">Created by:</span>
                  <span className="text-purple-400 font-medium">{auction.creator.email}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-700/30 rounded-lg p-4">
                    <p className="text-slate-400 text-sm mb-1">Starting Price</p>
                    <p className="text-xl font-bold text-white">${Number(auction.startingPrice).toLocaleString()}</p>
                  </div>
                  <div className="bg-slate-700/30 rounded-lg p-4">
                    <p className="text-slate-400 text-sm mb-1">Current Price</p>
                    <p className="text-3xl font-bold text-purple-400">${Number(auction.currentPrice).toLocaleString()}</p>
                  </div>
                </div>

                {auction.status === 'active' && (
                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4 mb-6">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-slate-400 text-sm">Time Remaining</p>
                        <p className="text-2xl font-bold text-white font-mono">{timeRemaining}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-sm">Viewers</p>
                        <p className="text-2xl font-bold text-white">👁️ {viewerCount}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-sm">Highest Bidder</p>
                        <p className={`text-md font-bold truncate ${
                          auction.bids && auction.bids.length > 0 && auction.bids[0].bidder.email === currentUserEmail.current
                            ? 'text-green-400'
                            : 'text-slate-300'
                        }`}>
                          {auction.bids && auction.bids.length > 0 
                            ? (auction.bids[0].bidder.email === currentUserEmail.current ? 'You!' : auction.bids[0].bidder.email) 
                            : 'No bids yet'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {auction.status === 'sold' && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-6">
                    <p className="text-blue-400 font-semibold mb-2">✅ This auction has been sold!</p>
                     {auction.winner && (
                      <p className="text-slate-300">Winner: <span className="text-white font-medium">{auction.winner.email}</span></p>
                    )}
                  </div>
                )}

                {auction.status === 'expired' && (
                  <div className="bg-gray-500/10 border border-gray-500/30 rounded-lg p-4 mb-6">
                    <p className="text-gray-400 font-semibold">⏰ This auction has expired</p>
                  </div>
                )}
              </div>
            </div>

            {/* Bid Form */}
            {canBid && (
              <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6">
                <h2 className="text-xl font-bold text-white mb-4">Place Your Bid</h2>
                
                {bidError && (
                  <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-4">
                    {bidError}
                  </div>
                )}

                {statusMessage && (
                  <div className={`${statusMessage.color} text-sm font-medium mb-2`}>
                    {statusMessage.text}
                  </div>
                )}
                
                {auction.bids && auction.bids.length > 0 && auction.bids[0].bidder.email !== currentUserEmail.current && (
                   <div className="mb-4 text-yellow-500 flex items-center gap-2">
                     <span>⚠️</span> You have been outbid!
                   </div>
                )}
                
                 {auction.bids && auction.bids.length > 0 && auction.bids[0].bidder.email === currentUserEmail.current && (
                   <div className="mb-4 text-green-400 flex items-center gap-2">
                     <span>👑</span> You are the highest bidder!
                   </div>
                )}

                <form onSubmit={handlePlaceBid} className="space-y-4">
                  <div className="flex gap-4">
                    <input
                      type="number"
                      step="0.01"
                      min={currentPriceVal + 0.01}
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={`Min: $${currentPriceVal + 1}`}
                      disabled={submitting || rateLimitCountdown > 0}
                      className="flex-1 px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={submitting || rateLimitCountdown > 0}
                      className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? 'Placing...' : rateLimitCountdown > 0 ? `Wait ${rateLimitCountdown}s` : 'Place Bid'}
                    </button>
                  </div>

                  {rateLimitCountdown > 0 && (
                    <p className="text-yellow-400 text-sm">
                      ⏳ Rate limit: Please wait {rateLimitCountdown} seconds before placing another bid
                    </p>
                  )}

                  <p className="text-slate-400 text-sm">
                    💡 Tip: Bids in the last 10 seconds will extend the auction by 30 seconds
                  </p>
                </form>
              </div>
            )}
          </div>

          {/* Sidebar - Bid History */}
          <div className="lg:col-span-1">
             <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6 h-fit">
               <h3 className="text-xl font-bold text-white mb-4">Bid History</h3>
               {!auction.bids || auction.bids.length === 0 ? (
                 <p className="text-slate-400 text-center py-8">No bids yet. Be the first!</p>
               ) : (
                 <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                   {auction.bids.slice(0, 20).map((bid, index) => (
                     <div key={bid.id} className={`p-3 rounded-lg border ${index === 0 ? 'bg-purple-500/20 border-purple-500/50' : 'bg-slate-700/30 border-slate-700'}`}>
                       <div className="flex justify-between items-center mb-1">
                         <span className={`font-semibold ${index === 0 ? 'text-purple-300' : 'text-slate-300'}`}>
                           {bid.bidder.email.split('@')[0]}
                         </span>
                         <span className={`font-bold ${index === 0 ? 'text-green-400' : 'text-slate-200'}`}>
                           ${Number(bid.amount).toFixed(2)}
                         </span>
                       </div>
                       <div className="text-xs text-slate-500 text-right">
                         {new Date(bid.createdAt).toLocaleTimeString()}
                       </div>
                     </div>
                   ))}
                 </div>
               )}
             </div>
          </div>
        </div>
      </div>

      {/* Settlement Modal */}
      <SettlementModal
        isOpen={settlementModal.isOpen}
        onClose={() => setSettlementModal({ ...settlementModal, isOpen: false })}
        status={settlementModal.status}
        auctionTitle={auction.title}
        finalPrice={currentPriceVal}
        winnerEmail={auction.bids[0]?.bidder.email}
      />
    </div>
  );
}
