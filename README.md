# LiveBid - Real-Time Auction Platform

A production-ready React + Vite + TypeScript frontend for a real-time auction platform with advanced concurrency handling, anti-sniping, rate limiting, and WebSocket integration.

## Features

### Core Features

- ⚡ **Real-Time Bidding** - Live updates via Socket.IO with 50+ concurrent bid support
- 🔐 **JWT Authentication** - Secure login and registration
- 🎯 **Auction Management** - Create, browse, and bid on auctions
- 📊 **User Profile** - View balance and won auctions with real-time updates
- 📱 **Responsive Design** - Mobile-first Tailwind CSS styling
- 🔄 **Offline Support** - Fallback to static data when API unavailable

### Backend-Specific Features

- 🔄 **Concurrency Handling** - Queue-based bid processing for 50+ concurrent bids
- ⏱️ **Anti-Sniping** - Automatic 30-second extension for bids in last 10 seconds
- 🚦 **Bid Rate Limiting** - 3-second cooldown between bids per user
- 💰 **Escrow Balance** - Real-time balance validation and updates
- 🏆 **Auction Settlements** - Real-time status updates and settlement modals
- 🔌 **WebSocket Reliability** - Connection status indicator with auto-reconnect
- 🔔 **Toast Notifications** - Real-time feedback for all user actions
- 📈 **Performance Optimized** - Handles high-frequency updates without UI freezing

## Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Socket.IO Client** - WebSocket connection

## Getting Started

### Installation

```bash
npm install
```

### Environment Variables

The `.env` file contains API and WebSocket URLs:

```env
VITE_API_BASE_URL=http://example-api:3000
VITE_SOCKET_URL=http://example-api:3000
```

Update these URLs to point to your backend server.

### Development

```bash
npm run dev
```

The application will start at `http://localhost:5173`

### Build

```bash
npm run build
```

## Project Structure

```
src/
├── types/
│   └── index.ts          # TypeScript type definitions
├── utils/
│   ├── toast.ts          # Toast notification manager
│   └── bidRateLimiter.ts # Bid rate limiting utility
├── api/
│   ├── http.ts           # Axios wrapper with JWT
│   └── routes.ts         # Centralized API endpoints
├── auth/
│   ├── Login.tsx         # Login page
│   └── Register.tsx      # Registration page
├── auctions/
│   ├── AuctionList.tsx   # Browse auctions
│   ├── AuctionDetail.tsx # Live bidding page (enhanced)
│   └── CreateAuction.tsx # Create new auction
├── profile/
│   └── Profile.tsx       # User profile (enhanced)
├── sockets/
│   └── socket.ts         # Socket.IO client (enhanced)
├── components/
│   ├── Header.tsx        # Navigation header
│   ├── AuctionCard.tsx   # Auction card (enhanced)
│   ├── BidList.tsx       # Bid history component
│   ├── Toast.tsx         # Toast notification component
│   ├── ConnectionStatus.tsx # WebSocket status indicator
│   └── SettlementModal.tsx  # Auction end modal
├── pages/
│   ├── Home.tsx          # Landing page
│   └── AuctionPage.tsx   # Auction detail wrapper
├── static/
│   ├── auctions.ts       # Static auction data
│   └── users.ts          # Static user data
├── styles/
│   └── index.css         # Tailwind CSS + animations
├── App.tsx               # Main app with routing
└── main.tsx              # Entry point
```

## API Integration

### Endpoints

All API routes are centralized in `src/api/routes.ts`:

- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auctions` - List all auctions
- `GET /auctions/:id` - Get auction details
- `POST /auctions` - Create new auction
- `POST /auctions/:id/bid` - Place bid
- `GET /users/me` - Get current user profile

### WebSocket Events

The application listens for these Socket.IO events:

- `NEW_BID` - New bid placed (with queue processing)
- `AUCTION_ENDING_SOON` - Auction ending soon warning
- `AUCTION_SOLD` - Auction sold with winner
- `AUCTION_EXPIRED` - Auction expired without bids
- `VIEWER_COUNT` - Number of active viewers
- `BALANCE_UPDATE` - User balance changed
- `ANTI_SNIPING` - Auction extended due to late bid

## Advanced Features

### Concurrency Handling

- **Bid Queue System** - Processes bids in batches of 10
- **Async Processing** - 50ms intervals between batches
- **State Consistency** - Prevents race conditions
- **UI Responsiveness** - No freezing with 50+ concurrent bids

### Anti-Sniping Mechanism

- **Detection** - Identifies bids in last 10 seconds
- **Extension** - Adds 30 seconds to auction timer
- **Visual Feedback** - Extension counter badge
- **Notifications** - Toast alert on extension

### Bid Rate Limiting

- **Client-Side** - 3-second cooldown per auction
- **Visual Countdown** - Button shows "Wait 3s", "Wait 2s", etc.
- **Error Prevention** - Disabled button during cooldown
- **Per-Auction** - Independent limits for each auction

### Escrow Balance

- **Real-Time Display** - Balance shown in bidding UI
- **Live Updates** - WebSocket balance updates
- **Validation** - Prevents bids exceeding balance
- **Warning Toasts** - Alerts for insufficient funds

### Auction Settlements

- **Real-Time Status** - Instant sold/expired updates
- **Settlement Modal** - Different UI for won/lost/expired
- **Profile Updates** - Auto-adds won auctions
- **Notifications** - Toast and modal alerts

### WebSocket Reliability

- **Connection Indicator** - Shows connected/connecting/offline
- **Auto-Reconnect** - Infinite reconnection attempts
- **Graceful Degradation** - Falls back to offline mode
- **Event Recovery** - Resumes updates on reconnect

### Toast Notifications

- **Success** - Bid placed, auction won
- **Error** - Bid failed, insufficient balance
- **Warning** - Auction ending soon, anti-sniping
- **Info** - Auction ended, status changes

## User Experience

### Visual Feedback

- ✅ **Ending Soon Badges** - Pulse animation on cards < 5 minutes
- ✅ **Connection Status** - Top-left indicator
- ✅ **Toast Notifications** - Slide-in from right
- ✅ **Settlement Modals** - Gradient backgrounds
- ✅ **Bid Status** - Submitting → Success → Outbid
- ✅ **Countdown Timers** - Real-time updates

### Error Prevention

- ✅ **Rate Limiting** - Prevents bid spam
- ✅ **Balance Validation** - Prevents insufficient funds
- ✅ **Bid Validation** - Prevents invalid amounts
- ✅ **Offline Mode** - Graceful fallback

### Real-Time Updates

- ✅ **Live Bids** - Instant updates (50+ concurrent)
- ✅ **Live Balance** - Updates on bid placement
- ✅ **Live Viewer Count** - Active viewers display
- ✅ **Live Status** - Auction sold/expired
- ✅ **Live Timers** - Countdown with anti-sniping

## Security

- JWT tokens for authentication
- Protected routes
- Automatic logout on token expiration
- Secure WebSocket connection with token
- Client-side rate limiting
- Balance validation

## Performance

- Bid queue prevents UI freezing
- Batch processing for concurrent updates
- Efficient state management
- Optimized re-renders
- CSS animations for smooth transitions

## Testing

### Rate Limiting

1. Place a bid
2. Immediately try another bid
3. Verify button disabled with countdown

### Anti-Sniping

1. Wait until < 10 seconds remaining
2. Place a bid
3. Verify timer extends by 30 seconds

### Concurrency

1. Open multiple tabs
2. Place bids rapidly
3. Verify UI remains responsive

### Balance

1. Check balance in profile
2. Place a bid
3. Verify balance updates in real-time

## License

MIT
