import { useState, useEffect, useCallback } from 'react';
import { http } from '../api/http';
import { API_ROUTES } from '../api/routes';
import { connectSocket, disconnectSocket } from '../sockets/socket';
import type { Auction } from '../static/auctions';
import { staticAuctions } from '../static/auctions';
import type { NewBidEvent, AuctionSoldEvent } from '../types';
import AuctionCard from '../components/AuctionCard';

interface PaginatedResponse {
  data: Auction[];
  meta:{
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  }
}

type AuctionStatus = 'active' | 'sold' | 'expired';

export default function AuctionList() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filter & Pagination State
  const [statusFilter, setStatusFilter] = useState<AuctionStatus>('active');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  
  const LIMIT = 5;

  const fetchAuctions = useCallback(async () => {
    setLoading(true);
    setError('');
    
    try {
      // Construct query params
      const params = new URLSearchParams({
        status: statusFilter,
        page: page.toString(),
        limit: LIMIT.toString()
      });

      const response = await http.get<PaginatedResponse>(`${API_ROUTES.auctions.list}?${params.toString()}`);
      setAuctions(response.data);
      setTotalPages(response.meta.totalPages);
      setTotalItems(response.meta.total);
    } catch (err) {
      console.warn('Backend fetch failed, using static fallback:', err);
      // Fallback: Client-side filtering & pagination on static data
      // const filtered = staticAuctions.filter(a => a.status === statusFilter);
      // const total = filtered.length;
      // const start = (page - 1) * LIMIT;
      // const end = start + LIMIT;
      // const paginatedData = filtered.slice(start, end);

      // setAuctions(paginatedData);
      // setTotalPages(Math.ceil(total / LIMIT));
      // setTotalItems(total);
      // setError('Using offline data');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  // Initial fetch and socket setup
  useEffect(() => {
    fetchAuctions();
    
    // Set up WebSocket listeners for real-time updates
    const socket = connectSocket();

    const onNewBid = (event: NewBidEvent) => {
      setAuctions(prev => prev.map(a => 
        a.id === event.auctionId ? { ...a, currentPrice: event.amount.toFixed(2) } : a
      ));
    };

    const onAuctionSold = (event: AuctionSoldEvent) => {
      setAuctions(prev => prev.map(a => 
        a.id === event.auctionId ? { ...a, status: 'sold', winnerId: event.winnerId } : a
      ));
    };

    const onAuctionExpired = (data: { auctionId: string }) => {
      setAuctions(prev => prev.map(a => 
        a.id === data.auctionId ? { ...a, status: 'expired' } : a
      ));
    };

    socket.on('NEW_BID', onNewBid);
    socket.on('AUCTION_SOLD', onAuctionSold);
    socket.on('AUCTION_EXPIRED', onAuctionExpired);

    return () => {
      socket.off('NEW_BID', onNewBid);
      socket.off('AUCTION_SOLD', onAuctionSold);
      socket.off('AUCTION_EXPIRED', onAuctionExpired);
      disconnectSocket();
    };
  }, [fetchAuctions]);

  // Handlers
  const handleFilterChange = (newStatus: AuctionStatus) => {
    if (newStatus !== statusFilter) {
      setStatusFilter(newStatus);
      setPage(1); // Reset to first page on filter change
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold text-white">Auctions</h1>
          
          {/* Filter Tabs */}
          <div className="flex p-1 space-x-1 bg-slate-800/50 rounded-xl backdrop-blur-sm border border-slate-700/50">
            {(['active', 'sold', 'expired'] as AuctionStatus[]).map((status) => (
              <button
                key={status}
                onClick={() => handleFilterChange(status)}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 capitalize
                  ${statusFilter === status 
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}
                `}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg flex items-center gap-3 text-yellow-200">
            <span className="text-xl">⚠️</span>
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-96 rounded-2xl bg-slate-800/50 animate-pulse border border-slate-700/50" />
            ))}
          </div>
        ) : auctions.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {auctions.map((auction) => (
                <AuctionCard key={auction.id} auction={auction} />
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 border-t border-slate-700/50">
              <span className="text-sm text-slate-400">
                Showing <span className="font-medium text-white">{auctions.length}</span> of <span className="font-medium text-white">{totalItems}</span> results
              </span>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors border border-slate-700"
                >
                  Previous
                </button>
                
                <div className="flex items-center px-4 py-2 bg-slate-800/50 rounded-lg border border-slate-700">
                  <span className="text-sm text-slate-300">
                    Page <span className="font-bold text-white">{page}</span> of <span className="font-bold text-white">{totalPages}</span>
                  </span>
                </div>

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors border border-slate-700"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-20 bg-slate-800/30 rounded-3xl border border-slate-700/50 border-dashed">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-white mb-2">No auctions found</h3>
            <p className="text-slate-400">Try changing the filter status</p>
          </div>
        )}
      </div>
    </div>
  );
}
