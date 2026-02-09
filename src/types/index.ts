// WebSocket Events
export interface NewBidEvent {
  id: string;
  auctionId: string;
  userId: string;
  userEmail: string;
  amount: number;
  createdAt: string;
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
  auctionId: string;
  count: number;
}

export interface BalanceUpdateEvent {
  userId: string;
  balance: number;
}

export interface AntiSnipingEvent {
  auctionId: string;
  newEndsAt: string;
  extendedBy: number;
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
