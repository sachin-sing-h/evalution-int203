import { Link, useNavigate } from 'react-router-dom';
import { disconnectSocket } from '../sockets/socket';

export default function Header() {
  const navigate = useNavigate();
  const isAuthenticated = !!localStorage.getItem('jwt');

  const handleLogout = () => {
    localStorage.removeItem('jwt');
    disconnectSocket();
    navigate('/login');
  };

  return (
    <header className="bg-slate-900/95 backdrop-blur-sm border-b border-purple-500/20 sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">LB</span>
            </div>
            <span className="text-2xl font-bold text-white">LiveBid</span>
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center space-x-6">
              <Link
                to="/auctions"
                className="text-slate-300 hover:text-white transition-colors font-medium"
              >
                Auctions
              </Link>
              <Link
                to="/create-auction"
                className="text-slate-300 hover:text-white transition-colors font-medium"
              >
                Create Auction
              </Link>
              <Link
                to="/profile"
                className="text-slate-300 hover:text-white transition-colors font-medium"
              >
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="text-slate-300 hover:text-white transition-colors font-medium"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-lg transition-all font-medium shadow-lg"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
