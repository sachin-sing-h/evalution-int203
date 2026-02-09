export interface User {
  id: string;
  email: string;
  balance: string;
  wonAuctions: string[];
  createdAt: string;
}

export const staticUsers: Record<string, User> = {
  'user1': {
    id: 'user1',
    email: 'demo@example.com',
    balance: '5000',
    wonAuctions: ['3'],
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
  },
  'user2': {
    id: 'user2',
    email: 'john@example.com',
    balance: '3200',
    wonAuctions: [],
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
  },
};

export const staticCurrentUser: User = staticUsers['user1'];
