export interface Auction {
  id: string;
  title: string;
  description: string;
  startingPrice: number;
  currentPrice: number;
  status: 'active' | 'sold' | 'expired';
  endsAt: string;
  createdBy: string;
  winnerId?: string;
  createdAt: string;
}

export interface Bid {
  id: string;
  auctionId: string;
  userId: string;
  userEmail: string;
  amount: number;
  createdAt: string;
}

export const staticAuctions: Auction[] = [
  {
    id: '1',
    title: 'Vintage Camera Collection',
    description: 'Rare collection of vintage cameras from the 1960s',
    startingPrice: 500,
    currentPrice: 1250,
    status: 'active',
    endsAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
    createdBy: 'user1',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    title: 'Limited Edition Sneakers',
    description: 'Nike Air Jordan 1 Retro High OG - Size 10',
    startingPrice: 200,
    currentPrice: 450,
    status: 'active',
    endsAt: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(), // 5 hours from now
    createdBy: 'user2',
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    title: 'Antique Pocket Watch',
    description: 'Gold-plated pocket watch from 1890',
    startingPrice: 800,
    currentPrice: 1500,
    status: 'sold',
    endsAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
    createdBy: 'user3',
    winnerId: 'user5',
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '4',
    title: 'Gaming Console Bundle',
    description: 'PlayStation 5 with 5 games and extra controller',
    startingPrice: 400,
    currentPrice: 400,
    status: 'expired',
    endsAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
    createdBy: 'user4',
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '5',
    title: 'Signed Baseball Card',
    description: 'Babe Ruth signed baseball card - authenticated',
    startingPrice: 2000,
    currentPrice: 3500,
    status: 'active',
    endsAt: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(), // 1 hour from now
    createdBy: 'user1',
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
];

export const staticBids: Record<string, Bid[]> = {
  '1': [
    {
      id: 'b1',
      auctionId: '1',
      userId: 'user2',
      userEmail: 'john@example.com',
      amount: 550,
      createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    },
    {
      id: 'b2',
      auctionId: '1',
      userId: 'user3',
      userEmail: 'jane@example.com',
      amount: 650,
      createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    },
    {
      id: 'b3',
      auctionId: '1',
      userId: 'user4',
      userEmail: 'bob@example.com',
      amount: 800,
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    },
    {
      id: 'b4',
      auctionId: '1',
      userId: 'user5',
      userEmail: 'alice@example.com',
      amount: 1000,
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
    {
      id: 'b5',
      auctionId: '1',
      userId: 'user2',
      userEmail: 'john@example.com',
      amount: 1250,
      createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    },
  ],
  '2': [
    {
      id: 'b6',
      auctionId: '2',
      userId: 'user3',
      userEmail: 'jane@example.com',
      amount: 250,
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
    {
      id: 'b7',
      auctionId: '2',
      userId: 'user4',
      userEmail: 'bob@example.com',
      amount: 350,
      createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    },
    {
      id: 'b8',
      auctionId: '2',
      userId: 'user5',
      userEmail: 'alice@example.com',
      amount: 450,
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    },
  ],
  '5': [
    {
      id: 'b9',
      auctionId: '5',
      userId: 'user2',
      userEmail: 'john@example.com',
      amount: 2200,
      createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    },
    {
      id: 'b10',
      auctionId: '5',
      userId: 'user3',
      userEmail: 'jane@example.com',
      amount: 2800,
      createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    },
    {
      id: 'b11',
      auctionId: '5',
      userId: 'user4',
      userEmail: 'bob@example.com',
      amount: 3500,
      createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    },
  ],
};
