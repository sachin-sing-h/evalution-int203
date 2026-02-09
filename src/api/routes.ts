export const API_ROUTES = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
  },
  auctions: {
    list: '/auctions',
    detail: (id: string) => `/auctions/${id}`,
    bid: (id: string) => `/auctions/${id}/bid`,
    create: '/auctions',
  },
  user: {
    me: '/users/me',
  },
};
