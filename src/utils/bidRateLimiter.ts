class BidRateLimiter {
  private lastBidTime: Map<string, number> = new Map();
  private readonly cooldownMs = 3000; // 3 seconds

  canBid(auctionId: string): boolean {
    const lastBid = this.lastBidTime.get(auctionId);
    if (!lastBid) return true;

    const now = Date.now();
    return now - lastBid >= this.cooldownMs;
  }

  getRemainingCooldown(auctionId: string): number {
    const lastBid = this.lastBidTime.get(auctionId);
    if (!lastBid) return 0;

    const now = Date.now();
    const elapsed = now - lastBid;
    const remaining = this.cooldownMs - elapsed;

    return Math.max(0, Math.ceil(remaining / 1000));
  }

  recordBid(auctionId: string): void {
    this.lastBidTime.set(auctionId, Date.now());
  }

  reset(auctionId: string): void {
    this.lastBidTime.delete(auctionId);
  }

  resetAll(): void {
    this.lastBidTime.clear();
  }
}

export const bidRateLimiter = new BidRateLimiter();
