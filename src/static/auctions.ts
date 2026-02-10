export interface User {
  id: string;
  email: string;
  username?: string;
  balance?: string; // API returns decimal string
  createdAt?: string;
}

export interface Bid {
  id: string;
  amount: string; // API returns decimal string
  createdAt: string;
  bidder: {
    id: string;
    email: string;
  };
}

export interface Auction {
  id: string;
  title: string;
  description: string;
  startingPrice: string;
  currentPrice: string;
  status: 'active' | 'sold' | 'expired';
  endsAt: string;
  createdAt: string;
  updatedAt?: string;
  version?: number;
  creatorId: string;
  winnerId?: string | null;
  creator: User;
  winner?: {
    id: string;
    email: string;
  } | null;
  bids: Bid[];
  finalPrice?: string;
}

export const staticAuctions: Auction[] = [
  {
    id: '1',
    title: 'Vintage Camera Collection',
    description: 'Rare collection of vintage cameras from the 1960s',
    startingPrice: '500.00',
    currentPrice: '1250.00',
    status: 'active',
    endsAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    creatorId: 'user1',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    creator: { id: 'user1', email: 'user1@example.com' },
    winner: null,
    bids: [
      {
        id: 'b1',
        amount: '1250.00',
        createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
        bidder: { id: 'user2', email: 'john@example.com' }
      },
      {
        id: 'b2',
        amount: '1000.00',
        createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        bidder: { id: 'user3', email: 'jane@example.com' }
      }
    ]
  },
  {
    id: '2',
    title: 'Limited Edition Sneakers',
    description: 'Nike Air Jordan 1 Retro High OG - Size 10',
    startingPrice: '200.00',
    currentPrice: '450.00',
    status: 'active',
    endsAt: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
    creatorId: 'user2',
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    creator: { id: 'user2', email: 'user2@example.com' },
    winner: null,
    bids: []
  },
  // ... other auctions would follow similar structure
];

export const staticBids: Record<string, Bid[]> = {}; // Deprecated, bids are now inside auction

