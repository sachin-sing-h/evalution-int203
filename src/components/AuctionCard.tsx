import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Auction } from '../static/auctions';

interface AuctionCardProps {
  auction: Auction;
}

export default function AuctionCard({ auction }: Readonly<AuctionCardProps>) {
  const currentPrice = Number(auction.currentPrice);
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/20 text-green-400 border-green-500/50';
      case 'sold':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
      case 'expired':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/50';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/50';
    }
  };

  // State to force re-render every second for the countdown timer
  const [, setTick] = useState(0);

  useEffect(() => {
    if (auction.status !== 'active') return;
    
    const timer = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [auction.status]);

  const getTimeRemaining = () => {
    const now = new Date();
    const end = new Date(auction.endsAt);
    const diff = end.getTime() - now.getTime();

    if (diff <= 0) return 'Ended';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h ${minutes}m ${seconds}s remaining`;
    }

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s remaining`;
    }
    
    return `${minutes}m ${seconds}s remaining`;
  };

  const isEndingSoon = () => {
    const now = new Date();
    const end = new Date(auction.endsAt);
    const diff = end.getTime() - now.getTime();
    const fiveMinutes = 5 * 60 * 1000;
    
    return auction.status === 'active' && diff > 0 && diff <= fiveMinutes;
  };

  return (
    <Link to={`/auction/${auction.id}`}>
      <div className={`bg-slate-800/50 backdrop-blur-sm rounded-xl overflow-hidden border border-purple-500/20 hover:border-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10 card-hover ${isEndingSoon() ? 'ring-2 ring-orange-500 ring-opacity-50 animate-pulse' : ''}`}>
        <div className="h-48 bg-gradient-to-br from-purple-600/20 to-indigo-600/20 flex items-center justify-center relative">
          <div className="text-6xl">🏆</div>
          {isEndingSoon() && (
            <div className="absolute top-2 right-2 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
              🔥 ENDING SOON
            </div>
          )}
        </div>
        
        <div className="p-6">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-xl font-bold text-white">{auction.title}</h3>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(auction.status)}`}>
              {auction.status.toUpperCase()}
            </span>
          </div>
          
          <p className="text-slate-400 text-sm mb-4 line-clamp-2">{auction.description}</p>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Current Price</span>
              <span className="text-2xl font-bold text-purple-400">
                ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            
            {auction.status === 'active' && (
              <div className="text-sm text-slate-400 text-center pt-2 border-t border-slate-700">
                ⏱️ {getTimeRemaining()}
              </div>
            )}
            
            {(auction.status === 'sold' || auction.status === 'expired') && (
              <div className={`text-sm text-center pt-2 border-t border-slate-700 ${auction.status === 'sold' ? 'text-blue-400' : 'text-gray-400'}`}>
                {auction.status === 'sold' ? '✅ Sold' : '❌ Expired'}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
