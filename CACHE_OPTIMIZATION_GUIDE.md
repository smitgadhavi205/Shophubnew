# Convex Cache Optimization Guide for E-commerce Applications

This guide explains how to diagnose and fix unstable cache hit rates in Convex queries for e-commerce applications.

## Understanding Convex Caching

Convex automatically caches query results based on:
1. Query function name
2. Query arguments
3. Data dependencies

When any of these change, Convex may need to re-execute the query, resulting in a cache miss.

## Common Causes of Poor Cache Hit Rate

### 1. Dynamic Query Parameters
Search queries with frequently changing terms create new cache entries:
```javascript
// BAD: Creates new cache entry for every search term variation
useQuery(api.products.searchProducts, { searchTerm: userInput });

// GOOD: Normalize input to reduce cache variations
const normalizedTerm = userInput.toLowerCase().trim();
useQuery(api.products.searchProducts, { searchTerm: normalizedTerm });
```

### 2. Authenticated Queries
Each user gets their own cache entries:
```javascript
// Every user gets separate cache entries
const user = useQuery(api.auth.loggedInUser);
```

### 3. Data Invalidation
When products or cart items are updated, related cache entries are invalidated.

### 4. Argument Inconsistency
Small variations in arguments bypass cache:
```javascript
// BAD: Spaces and case differences create cache misses
{ searchTerm: "iPhone 15 " }
{ searchTerm: " iphone 15" }
{ searchTerm: "iPhone 15" }

// GOOD: Normalize arguments
{ searchTerm: "iphone 15" }
```

## Implemented Fixes

### 1. Search Term Normalization
In [convex/products.ts](file:///C:/Users/Lenovo/Desktop/Timepass/Shophub/convex/products.ts):
- Added `normalizeSearchTerm` utility to standardize search inputs
- Trim whitespace and convert to lowercase consistently

### 2. Cart Query Optimization
In [convex/cart.ts](file:///C:/Users/Lenovo/Desktop/Timepass/Shophub/convex/cart.ts):
- Use `Promise.all` to fetch products in parallel
- Reduce database calls from N+1 to 2 queries

### 3. Frontend Input Normalization
In components like [ProductCatalog.tsx](file:///C:/Users/Lenovo/Desktop/Timepass/Shophub/src/components/ProductCatalog.tsx) and [SearchResults.tsx](file:///C:/Users/Lenovo/Desktop/Timepass/Shophub/src/components/SearchResults.tsx):
- Normalize search terms before passing to queries

### 4. Cache Utilities
Created [convex/cacheUtils.ts](file:///C:/Users/Lenovo/Desktop/Timepass/Shophub/convex/cacheUtils.ts) with:
- `normalizeSearchTerm` function
- `createStableArgs` function for consistent argument formatting
- `createCacheOptimizedQuery` wrapper

## Best Practices for Cache Optimization

### 1. Normalize Dynamic Arguments
```typescript
// In convex functions
const normalizedTerm = term.toLowerCase().trim().replace(/\s+/g, ' ');

// In frontend components
const searchTerm = userInput.toLowerCase().trim();
```

### 2. Batch Related Queries
```typescript
// Instead of multiple individual queries
const productPromises = cartItems.map(item => ctx.db.get(item.productId));
const products = await Promise.all(productPromises);
```

### 3. Use Stable Identifiers
```typescript
// Avoid volatile values in query arguments
// BAD
{ timestamp: Date.now() }

// GOOD
{ date: new Date().toISOString().split('T')[0] }
```

### 4. Limit Pagination Results
```typescript
// Use reasonable page sizes
paginationOpts: { numItems: 20, cursor: null }
```

## Monitoring Cache Performance

### 1. Convex Dashboard
- Monitor "Cache Hit Rate" graph
- Look for patterns in cache misses
- Check query execution times

### 2. Local Development
```bash
# Run with verbose logging to see cache behavior
npx convex dev --verbose
```

### 3. Custom Metrics (Optional)
Use [convex/cacheMonitoring.ts](file:///C:/Users/Lenovo/Desktop/Timepass/Shophub/convex/cacheMonitoring.ts) to track:
- Hit rates
- Cache miss patterns
- Performance trends

## Query-Specific Optimizations

### searchProducts
- Normalize search terms consistently
- Use search indexes effectively
- Limit result sets with pagination

### loggedInUser
- This is inherently user-specific
- Cache hits will be per-user
- No optimization needed beyond standard practices

### getCartTotal
- Batch product fetches
- Use indexes for cart items
- Minimize database round trips

## How to Verify Fixes

### 1. Check Convex Dashboard
After deploying changes:
1. Monitor the "Cache Hit Rate" graph
2. Look for improved stability (less 0% spikes)
3. Check query execution times

### 2. Test Search Functionality
1. Perform the same searches multiple times
2. Verify faster response on repeated searches
3. Test with various term formats (uppercase, extra spaces)

### 3. Monitor Cart Operations
1. Add/remove items from cart
2. Verify consistent performance
3. Check multiple users simultaneously

## Additional Recommendations

### 1. Warm Up Cache
Preload common queries:
```typescript
// In a startup function
await ctx.db.query("products")
  .withSearchIndex("search_products", q => q.search("searchableText", "popular"))
  .take(10);
```

### 2. Use Convex System Queries
For certain operations, consider system queries:
```typescript
// For admin operations that don't need caching
ctx.db.system.query("products")
```

### 3. Optimize Schema Design
Ensure proper indexes:
```typescript
// In schema.ts
products: defineTable({
  // ... fields
})
.index("by_category", ["category"])
.index("by_brand", ["brand"])
.searchIndex("search_products", {
  searchField: "searchableText",
  filterFields: ["category", "brand", "isActive"],
})
```

## Troubleshooting

### If Cache Hit Rate Remains Unstable:

1. **Check for Data Churn**
   - Are products frequently updated?
   - Do updates invalidate many cache entries?

2. **Review Query Arguments**
   - Log actual arguments being passed
   - Look for unexpected variations

3. **Monitor User Patterns**
   - Are users making unique queries?
   - Consider implementing search suggestions

4. **Check for Background Processes**
   - Scheduled mutations may be invalidating cache
   - Review cron jobs or automated updates

### Performance Monitoring Commands:

```bash
# Check build and deployment
npm run build

# Run development server with cache logging
npx convex dev --verbose

# Check for TypeScript errors
npx tsc --noEmit
```

By implementing these optimizations, you should see a significant improvement in your cache hit rate stability and overall application performance.