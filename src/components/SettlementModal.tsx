interface SettlementModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: 'won' | 'lost' | 'expired';
  auctionTitle: string;
  finalPrice?: number;
  winnerEmail?: string;
}

export default function SettlementModal({
  isOpen,
  onClose,
  status,
  auctionTitle,
  finalPrice,
  winnerEmail,
}: SettlementModalProps) {
  if (!isOpen) return null;

  const getContent = () => {
    switch (status) {
      case 'won':
        return {
          title: '🎉 Congratulations!',
          message: `You won the auction for "${auctionTitle}"!`,
          detail: `Final price: $${finalPrice}`,
          bgColor: 'from-green-600 to-emerald-600',
        };
      case 'lost':
        return {
          title: '😔 Auction Ended',
          message: `The auction for "${auctionTitle}" has been won by another bidder.`,
          detail: winnerEmail ? `Winner: ${winnerEmail}` : `Final price: $${finalPrice}`,
          bgColor: 'from-blue-600 to-indigo-600',
        };
      case 'expired':
        return {
          title: '⏰ Auction Expired',
          message: `The auction for "${auctionTitle}" has expired without any bids.`,
          detail: 'No winner',
          bgColor: 'from-gray-600 to-slate-600',
        };
    }
  };

  const content = getContent();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden border border-purple-500/20">
        <div className={`bg-gradient-to-r ${content.bgColor} p-6 text-center`}>
          <h2 className="text-3xl font-bold text-white mb-2">{content.title}</h2>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-white text-lg text-center">{content.message}</p>
          <p className="text-slate-400 text-center">{content.detail}</p>

          <div className="flex space-x-4 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors font-medium"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                window.location.href = '/profile';
              }}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-lg transition-all font-medium shadow-lg"
            >
              View Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
