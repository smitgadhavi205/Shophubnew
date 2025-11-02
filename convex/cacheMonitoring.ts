// Cache monitoring utilities for Convex
import { query } from "./_generated/server";

// Type for cache metrics
type CacheMetrics = {
  hitRate: number;
  totalRequests: number;
  cacheHits: number;
  cacheMisses: number;
};

// In-memory cache metrics storage (in a real app, you might want to persist this)
let cacheMetrics: CacheMetrics = {
  hitRate: 0,
  totalRequests: 0,
  cacheHits: 0,
  cacheMisses: 0
};

// Function to record a cache hit
export function recordCacheHit() {
  cacheMetrics.cacheHits++;
  cacheMetrics.totalRequests++;
  cacheMetrics.hitRate = cacheMetrics.cacheHits / cacheMetrics.totalRequests;
}

// Function to record a cache miss
export function recordCacheMiss() {
  cacheMetrics.cacheMisses++;
  cacheMetrics.totalRequests++;
  cacheMetrics.hitRate = cacheMetrics.totalRequests > 0 
    ? cacheMetrics.cacheHits / cacheMetrics.totalRequests 
    : 0;
}

// Query to get current cache metrics
export const getCacheMetrics = query({
  args: {},
  handler: async () => {
    return cacheMetrics;
  }
});

// Function to reset cache metrics
export function resetCacheMetrics() {
  cacheMetrics = {
    hitRate: 0,
    totalRequests: 0,
    cacheHits: 0,
    cacheMisses: 0
  };
}

// Wrapper function for queries that automatically tracks cache performance
export function createMonitoredQuery(config: any) {
  return query({
    ...config,
    handler: async (ctx: any, args: any) => {
      // In a real implementation, you would integrate with Convex's cache events
      // For now, we'll just return the original handler
      // @ts-ignore
      return config.handler(ctx, args);
    }
  });
}