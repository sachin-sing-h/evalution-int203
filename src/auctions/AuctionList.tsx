import { useState, useEffect } from 'react';
import { http } from '../api/http';
import { API_ROUTES } from '../api/routes';
import type { Auction } from '../static/auctions';
import { staticAuctions } from '../static/auctions';
import AuctionCard from '../components/AuctionCard';

export default function AuctionList() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [filteredAuctions, setFilteredAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'sold' | 'expired'>('all');
  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    fetchAuctions();
  }, []);

  useEffect(() => {
    filterAuctions();
  }, [auctions, statusFilter]);

  const fetchAuctions = async () => {
    try {
      const data = await http.get<Auction[]>(API_ROUTES.auctions.list);
      setAuctions(data);
      setError('');
    } catch (err) {
      console.error('Failed to fetch auctions, using static data:', err);
      setAuctions(staticAuctions);
      setError('Using offline data. Connect to server for live auctions.');
    } finally {
      setLoading(false);
    }
  };

  const filterAuctions = () => {
    if (statusFilter === 'all') {
      setFilteredAuctions(auctions);
    } else {
      setFilteredAuctions(auctions.filter(a => a.status === statusFilter));
    }
    setPage(1);
  };

  const paginatedAuctions = filteredAuctions.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const totalPages = Math.ceil(filteredAuctions.length / itemsPerPage);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading auctions...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Live Auctions</h1>
          
          {error && (
            <div className="bg-yellow-500/10 border border-yellow-500/50 text-yellow-400 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                statusFilter === 'all'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                statusFilter === 'active'
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setStatusFilter('sold')}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                statusFilter === 'sold'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              Sold
            </button>
            <button
              onClick={() => setStatusFilter('expired')}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                statusFilter === 'expired'
                  ? 'bg-gray-600 text-white shadow-lg'
                  : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              Expired
            </button>
          </div>
        </div>

        {filteredAuctions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 text-lg">No auctions found for this filter.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {paginatedAuctions.map((auction) => (
                <AuctionCard key={auction.id} auction={auction} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-4">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-slate-800/50 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-700/50 transition-colors"
                >
                  Previous
                </button>
                <span className="text-white">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 bg-slate-800/50 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-700/50 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
