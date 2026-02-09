import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { http } from '../api/http';
import { API_ROUTES } from '../api/routes';

interface CreateAuctionData {
  title: string;
  description: string;
  startingPrice: number;
  endsAt: string;
}

export default function CreateAuction() {
  const [formData, setFormData] = useState<CreateAuctionData>({
    title: '',
    description: '',
    startingPrice: 0,
    endsAt: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('jwt');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    console.log('Form data:', formData);

    // Basic Validation
    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }

    if (!formData.description.trim()) {
      setError('Description is required');
      return;
    }

    if (formData.startingPrice <= 0) {
      setError('Starting price must be greater than 0');
      return;
    }

    if (!formData.endsAt) {
      setError('End date is required');
      return;
    }

    const endsAtDate = new Date(formData.endsAt);
    const now = new Date();

    if (isNaN(endsAtDate.getTime())) {
      setError('Invalid end date');
      return;
    }

    if (endsAtDate <= now) {
      setError('End date must be in the future');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...formData,
        description: formData.description.trim(),
        title: formData.title.trim(),
        endsAt: endsAtDate.toISOString(),
      };
      
      console.log('Sending payload:', payload);

      await http.post(API_ROUTES.auctions.create, payload);
      navigate('/auctions');
    } catch (err: unknown) {
      console.error('Create auction error:', err);
      if (err instanceof Error) {
        setError(err.message || 'Failed to create auction. Please try again.');
      } else if (typeof err === 'object' && err && 'response' in err) {
         const response = (err as any).response;
         setError(response?.data?.message || 'Failed to create auction. Please try again.');
      } else {
        setError('Failed to create auction. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'startingPrice' ? parseFloat(value) || 0 : value,
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl shadow-2xl border border-purple-500/20 p-8">
          <h1 className="text-3xl font-bold text-white mb-6">Create New Auction</h1>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-2">
                Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="Enter auction title"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-2">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                required
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                placeholder="Describe your item"
              />
            </div>

            <div>
              <label htmlFor="startingPrice" className="block text-sm font-medium text-slate-300 mb-2">
                Starting Price ($)
              </label>
              <input
                type="number"
                id="startingPrice"
                name="startingPrice"
                required
                min="0"
                step="0.01"
                value={formData.startingPrice || ''}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="0.00"
              />
            </div>

            <div>
              <label htmlFor="endsAt" className="block text-sm font-medium text-slate-300 mb-2">
                End Date & Time
              </label>
              <input
                type="datetime-local"
                id="endsAt"
                name="endsAt"
                required
                value={formData.endsAt}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : 'Create Auction'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/auctions')}
                className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
