/**
 * Backend Reference Implementation for Auction Extension (Anti-Sniping)
 * 
 * Technology: Node.js + Socket.IO
 * 
 * This snippet demonstrates how to handle a new bid and extend the auction 
 * if it's within the final 30 seconds.
 */

const EXTENSION_SECONDS = 30;

/**
 * Handles a new bid placement
 * @param {Object} io - Socket.IO instance
 * @param {Object} auction - Auction object from database
 * @param {Object} bid - New bid object
 */
async function handleNewBid(io, auction, bid) {
  const now = new Date();
  const endsAt = new Date(auction.endsAt);
  const diffInSeconds = (endsAt - now) / 1000;

  // 1. Ensure the auction hasn't already ended
  if (diffInSeconds <= 0) {
    throw new Error('Auction has already ended');
  }

  // 2. Check if bid is in the final 30 seconds
  if (diffInSeconds <= 30) {
    // 3. Prevent race conditions using an atomic update or a lock
    // Example: Use a transaction or a conditional update in your DB
    // e.g., UPDATE auctions SET endsAt = :newEndsAt WHERE id = :id AND endsAt = :oldEndsAt
    
    // Logic: Extend so that EXACTLY 30 seconds remain from NOW
    const newEndsAt = new Date(now.getTime() + EXTENSION_SECONDS * 1000);
    
    // We only extend if the new end time is actually further in the future 
    // (Idempotent check to avoid shortening time if multiple bids arrive)
    if (newEndsAt > endsAt) {
      const extendedBy = Math.round((newEndsAt - endsAt) / 1000);
      
      // Update the auction in your database here
      // await db.auctions.update({ id: auction.id, endsAt: newEndsAt });

      // 4. Emit the AUCTION_EXTENDED event to all clients
      io.to(`auction:${auction.id}`).emit('AUCTION_EXTENDED', {
        auctionId: auction.id,
        newEndsAt: newEndsAt.toISOString(),
        extendedBy: extendedBy,
        triggeredByBidId: bid.id
      });

      console.log(`[Anti-Sniping] Auction ${auction.id} extended by ${extendedBy}s due to bid ${bid.id}`);
    }
  }

  // ... continue with normal bid processing (emitting NEW_BID, etc.)
}

module.exports = { handleNewBid };
