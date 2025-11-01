// Migration 003: Populate Searchable Text for Products
// This migration adds the searchableText field to existing products for enhanced search functionality

import { internalMutation } from "../_generated/server";

export const populateSearchableText = internalMutation({
  handler: async (ctx) => {
    // Get all products
    const products = await ctx.db.query("products").collect();
    
    let updatedCount = 0;
    
    // Update each product to add the searchableText field
    for (const product of products) {
      // Only update products that don't have searchableText field or have empty searchableText
      if (!product.searchableText || product.searchableText.trim() === '') {
        // Create searchable text by combining all relevant fields
        const searchableText = [
          product.name,
          product.brand,
          product.category,
          product.description,
          product.specifications?.color || '',
          product.specifications?.size || '',
          product.specifications?.material || '',
          ...(product.tags || [])
        ].join(' ').toLowerCase();
        
        await ctx.db.patch(product._id, {
          searchableText: searchableText,
        });
        
        updatedCount++;
      }
    }
    
    return `Updated searchableText for ${updatedCount} products`;
  },
});