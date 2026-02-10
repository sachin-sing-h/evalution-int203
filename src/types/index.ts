export interface NewBidEvent {
  id?: string;
  bidId?: string;
  auctionId: string;
  userId?: string;
  bidderId?: string;
  userEmail?: string;
  bidderEmail?: string;
  amount: number;
  createdAt?: string;
  timestamp?: string;
  endsAt?: string;
}

export interface AuctionSoldEvent {
  auctionId: string;
  winnerId: string;
  winnerEmail: string;
  finalPrice: number;
}

export interface AuctionExpiredEvent {
  auctionId: string;
}

export interface AuctionEndingSoonEvent {
  auctionId: string;
  secondsRemaining: number;
}

export interface ViewerCountEvent {
  auctionId?: string;
  room?: string;
  count: number;
}

export interface BalanceUpdateEvent {
  userId: string;
  balance: number;
}

export interface AntiSnipingEvent {
  auctionId: string;
  newEndsAt?: string;
  endsAt?: string;
  extendedBy: number;
}

export interface AuctionExtendedEvent {
  auctionId: string;
  newEndsAt?: string;
  endsAt?: string;
  message?: string;
  timestamp?: string;
  extendedBy?: number;
  triggeredByBidId?: string;
}

// API Responses
export interface BidResponse {
  success: boolean;
  message?: string;
  bid?: {
    id: string;
    amount: number;
    createdAt: string;
  };
  currentPrice?: number;
  balance?: number;
}

export interface BidRejectionError {
  statusCode: number;
  message: string;
  error: string;
}

// Connection Status
export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'reconnecting';

// Toast Types
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

// Bid State
export type BidStatus = 'idle' | 'submitting' | 'success' | 'outbid' | 'error';
