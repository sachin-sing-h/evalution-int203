import { useState, useEffect } from 'react';
import { http } from '../api/http';
import { API_ROUTES } from '../api/routes';
import { connectSocket, disconnectSocket } from '../sockets/socket';
import type { User } from '../static/users';
import { staticCurrentUser } from '../static/users';
import type { BalanceUpdateEvent, AuctionSoldEvent } from '../types';
import { toast } from '../utils/toast';

interface WonAuction {
  id: string;
  title: string;
  description: string;
  finalPrice: string;
  soldAt: string;
  endsAt: string;
}

interface ApiUser {
  id: string;
  email: string;
  balance: string;
  createdAt: string;
  wonAuctions: WonAuction[];
}


export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserProfile();
    setupWebSocket();

    return () => {
      disconnectSocket();
    };
  }, []);

  const fetchUserProfile = async () => {
    try {
      // http.get returns the data directly as defined in our http helper
      const apiUser = await http.get<ApiUser>(API_ROUTES.user.me);

      const normalizedUser: any = {
        id: apiUser.id,
        email: apiUser.email,
        balance: apiUser.balance,
        wonAuctions: apiUser.wonAuctions ?? [],
        createdAt: apiUser.createdAt,
      };

      setUser(normalizedUser);
      setError('');
    } catch (err) {
      console.error('Failed to fetch user profile, using static data:', err);
      setUser(staticCurrentUser);
      setError('Using offline data. Connect to server for live profile.');
    } finally {
      setLoading(false);
    }
  };


  const setupWebSocket = () => {
    const socket = connectSocket();

    // Real-time balance updates
    socket.on('BALANCE_UPDATE', (data: BalanceUpdateEvent) => {
      setUser(prev => prev ? { ...prev, balance: data.balance.toFixed(2) } : null);
    });

    // Real-time won auctions updates
    socket.on('AUCTION_SOLD', (data: AuctionSoldEvent) => {
      // Check if current user won
      const currentUserEmail = user?.email;
      if (currentUserEmail && data.winnerEmail === currentUserEmail) {
        setUser(prev => {
          if (!prev) return null;
          return {
            ...prev,
            wonAuctions: [...prev.wonAuctions, data.auctionId],
          };
        });
        toast.success(`🎉 You won an auction! Final price: $${data.finalPrice}`, 10000);
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Failed to load profile</div>
      </div>
    );
  }

  // No longer filtering static auctions as we have full data from API
  const wonAuctions = user.wonAuctions as any[];
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {error && (
          <div className="bg-yellow-500/10 border border-yellow-500/50 text-yellow-400 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-8 mb-8">
          <div className="flex items-center space-x-6 mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-full flex items-center justify-center">
              <span className="text-white text-4xl font-bold">
                {user.email.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">{user.email}</h1>
              <p className="text-slate-400">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-700/30 rounded-lg p-6 transition-all duration-300 hover:bg-slate-700/50">
              <p className="text-slate-400 text-sm mb-2">Current Balance</p>
              <p className="text-4xl font-bold text-green-400 transition-all duration-500">
                ${Number(user.balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-slate-500 text-xs mt-2">Updates in real-time</p>
            </div>
            <div className="bg-slate-700/30 rounded-lg p-6 transition-all duration-300 hover:bg-slate-700/50">
              <p className="text-slate-400 text-sm mb-2">Auctions Won</p>
              <p className="text-4xl font-bold text-purple-400 transition-all duration-500">
                {user.wonAuctions.length}
              </p>
              <p className="text-slate-500 text-xs mt-2">Updates when you win</p>
            </div>
          </div>
        </div>

        {wonAuctions.length > 0 && (
          <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Won Auctions</h2>
            <div className="space-y-4">
              {wonAuctions.map((auction: any) => (
                <div
                  key={auction.id}
                  className="bg-slate-700/30 rounded-lg p-6 flex justify-between items-center hover:bg-slate-700/50 transition-colors"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">{auction.title}</h3>
                    <p className="text-slate-400 text-sm">{auction.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-purple-400">${auction.finalPrice}</p>
                    <p className="text-slate-400 text-sm">Final Price</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
