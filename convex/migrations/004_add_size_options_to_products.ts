// Migration 004: Add Size Options to Products
// This migration adds the sizeOptions field to existing products, particularly for clothing products

import { internalMutation } from "../_generated/server";

export const addSizeOptionsToProducts = internalMutation({
  handler: async (ctx) => {
    // Get all products
    const products = await ctx.db.query("products").collect();
    
    let updatedCount = 0;
    
    // Update each product to add the sizeOptions field if it doesn't exist
    for (const product of products) {
      // Only update products that don't have sizeOptions field
      if (!product.sizeOptions) {
        // For clothing products, we might want to initialize with some default sizes
        // For now, we'll just add an empty array
        await ctx.db.patch(product._id, {
          sizeOptions: [],
        });
        
        updatedCount++;
      }
    }
    
    return `Added sizeOptions field to ${updatedCount} products`;
  },
});