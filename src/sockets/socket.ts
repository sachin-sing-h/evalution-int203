import { io, type Socket } from 'socket.io-client';
import { toast } from '../utils/toast';
import type { 
  NewBidEvent, 
  AuctionSoldEvent, 
  AuctionExpiredEvent, 
  AuctionEndingSoonEvent, 
  ViewerCountEvent,
  AuctionExtendedEvent
} from '../types';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

let socket: Socket | null = null;

export const connectSocket = (): Socket => {
  if (socket?.connected) {
    return socket;
  }

  const token = localStorage.getItem('jwt');
  
  console.log('Connecting to socket:', SOCKET_URL);
  
  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    transports: ['websocket'], // Force websocket to avoid polling errors
    extraHeaders: {
      'ngrok-skip-browser-warning': 'true',
    },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: Infinity,
    timeout: 10000,
    forceNew: true, // Ensure a fresh connection
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  // Global Reminders/Notifications
  socket.on('NEW_BID', (data: NewBidEvent) => {
    console.log(`[Socket] New bid of $${data.amount} on auction ${data.auctionId}`);
    // If user is watching this auction in a different tab or on another page, they might want a notification
    // But we'll keep it as a log for now to avoid spamming every single bid unless it's a "watching" feature.
  });

  socket.on('VIEWER_COUNT', (data: ViewerCountEvent) => {
    console.log(`[Socket] Viewer count for ${data.auctionId}: ${data.count}`);
  });

  socket.on('AUCTION_ENDING_SOON', (data: AuctionEndingSoonEvent) => {
    toast.warning(`⏳ Auction ${data.auctionId.slice(0, 8)} is ending soon! Only ${data.secondsRemaining}s left!`, 5000);
  });

  socket.on('AUCTION_SOLD', (data: AuctionSoldEvent) => {
    const isWinner = data.winnerEmail === localStorage.getItem('email');
    if (isWinner) {
      toast.success(`🎉 Congratulations! You won the auction for $${data.finalPrice}!`, 10000);
    } else {
      toast.info(`🔨 Auction Closed: Item sold for $${data.finalPrice}.`, 5000);
    }
  });

  socket.on('AUCTION_EXPIRED', (data: AuctionExpiredEvent) => {
    toast.error(`⌛ Auction ${data.auctionId.slice(0, 8)} expired with no winner.`, 5000);
  });

  socket.on('AUCTION_EXTENDED', (data: AuctionExtendedEvent) => {
    const extensionMsg = data.extendedBy ? `extended by ${data.extendedBy}s!` : `extended!`;
    toast.warning(`⏱️ Auction ${data.auctionId.slice(0, 8)} ${extensionMsg}`, 5000);
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
    
    // If disconnected due to server, try to reconnect
    if (reason === 'io server disconnect') {
      socket?.connect();
    }
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  socket.on('reconnect', (attemptNumber) => {
    console.log('Socket reconnected after', attemptNumber, 'attempts');
  });

  socket.on('reconnect_attempt', (attemptNumber) => {
    console.log('Reconnection attempt:', attemptNumber);
  });

  socket.on('reconnect_failed', () => {
    console.error('Socket reconnection failed');
  });

  return socket;
};

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = (): Socket | null => {
  return socket;
};

