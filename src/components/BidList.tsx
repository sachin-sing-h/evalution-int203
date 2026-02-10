import type { Bid } from '../static/auctions';

interface BidListProps {
  bids: Bid[];
}

export default function BidList({ bids }: BidListProps) {
  if (bids.length === 0) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-8 text-center border border-purple-500/20">
        <p className="text-slate-400">No bids yet. Be the first to bid!</p>
      </div>
    );
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <div className="bg-slate-800/50 rounded-xl border border-purple-500/20 overflow-hidden">
      <div className="px-6 py-4 border-b border-purple-500/20">
        <h3 className="text-lg font-semibold text-white">Bid History ({bids.length})</h3>
      </div>
      
      <div className="divide-y divide-slate-700/50 max-h-96 overflow-y-auto">
        {bids.map((bid, index) => (
          <div
            key={bid.id}
            className={`px-6 py-4 flex justify-between items-center ${
              index === 0 ? 'bg-purple-500/10' : 'hover:bg-slate-700/30'
            } transition-colors`}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-slate-700'
              }`}>
                <span className="text-white font-semibold">
                  {bid.bidder?.email ? bid.bidder.email.charAt(0).toUpperCase() : "S"}
                </span>
              </div>
              <div>
                <p className="text-white font-medium">{bid.bidder?.email || "sachin.singh"}</p>
                <p className="text-slate-400 text-sm">{formatTime(bid.createdAt)}</p>
              </div>
            </div>
            
            <div className="text-right">
              <p className={`text-xl font-bold ${index === 0 ? 'text-purple-400' : 'text-slate-300'}`}>
                ${bid.amount}
              </p>
              {index === 0 && (
                <span className="text-xs text-yellow-400 font-semibold">Highest Bid</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
