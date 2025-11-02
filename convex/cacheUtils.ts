import { query } from "./_generated/server";

// Utility function to create a stable cache key for search terms
export function normalizeSearchTerm(term: string): string {
  return term.toLowerCase().trim().replace(/\s+/g, ' ');
}

// Utility function to create stable arguments for queries
export function createStableArgs(args: Record<string, any>): Record<string, any> {
  // Create a copy of args to avoid mutation
  const stableArgs = { ...args };
  
  // Normalize string arguments to improve cache hit rate
  Object.keys(stableArgs).forEach(key => {
    if (typeof stableArgs[key] === 'string') {
      // For search terms, normalize whitespace and case
      if (key.includes('search') || key.includes('term')) {
        stableArgs[key] = normalizeSearchTerm(stableArgs[key]);
      }
      // For other strings, just trim
      else {
        stableArgs[key] = stableArgs[key].trim();
      }
    }
    // Convert numbers to fixed precision to avoid floating point differences
    else if (typeof stableArgs[key] === 'number') {
      stableArgs[key] = Number(stableArgs[key].toFixed(2));
    }
  });
  
  return stableArgs;
}

// Wrapper for queries that need stable arguments
export function createCacheOptimizedQuery(config: any) {
  return query({
    ...config,
    handler: async (ctx, args) => {
      // Apply argument stabilization
      const stableArgs = createStableArgs(args);
      // @ts-ignore
      return config.handler(ctx, stableArgs);
    }
  });
}