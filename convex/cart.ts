import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get user's cart items
export const getCartItems = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const itemsWithProducts = await Promise.all(
      cartItems.map(async (item) => {
        const product = await ctx.db.get(item.productId);
        if (!product) return null;

        const imageUrls = await Promise.all(
          product.images.map(async (imageId) => await ctx.storage.getUrl(imageId))
        );

        return {
          ...item,
          product: {
            ...product,
            imageUrls,
          },
        };
      })
    );

    return itemsWithProducts.filter((item): item is NonNullable<typeof item> => item !== null);
  },
});

// Add item to cart
export const addToCart = mutation({
  args: {
    productId: v.id("products"),
    quantity: v.number(),
    // Add size option
    size: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Check product availability and stock
    const product = await ctx.db.get(args.productId);
    if (!product) throw new Error("Product not found");
    if (!product.isActive) throw new Error("Product is not available");
    
    // Check if product has size options and validate size selection for clothing
    if (product.category === "Clothing" && product.sizeOptions && product.sizeOptions.length > 0) {
      if (!args.size) {
        throw new Error("Please select a size for this product");
      }
      
      // Validate that selected size is available
      const sizeOption = product.sizeOptions.find(option => option.size === args.size);
      if (!sizeOption) {
        throw new Error("Selected size is not available for this product");
      }
      
      if (sizeOption.quantity <= 0) {
        throw new Error("Selected size is out of stock");
      }
      
      if (args.quantity > sizeOption.quantity) {
        throw new Error(`Only ${sizeOption.quantity} items available in selected size`);
      }
    } else if (product.inventory <= 0) {
      throw new Error("Product is out of stock");
    } else if (args.quantity > product.inventory) {
      throw new Error(`Only ${product.inventory} items available in stock`);
    }

    // Check if item already exists in cart (considering size for clothing products)
    let existingItemQuery = ctx.db
      .query("cartItems")
      .withIndex("by_user_product", (q) => q.eq("userId", userId).eq("productId", args.productId));
      
    // For clothing products with size options, also filter by size
    if (product.category === "Clothing" && args.size) {
      existingItemQuery = existingItemQuery.filter((q) => q.eq(q.field("size"), args.size));
    } else if (product.category === "Clothing" && product.sizeOptions && product.sizeOptions.length > 0) {
      // If it's a clothing product but no size was selected, filter for items without size
      existingItemQuery = existingItemQuery.filter((q) => q.eq(q.field("size"), null));
    }

    const existingItem = await existingItemQuery.unique();

    if (existingItem) {
      // Calculate new quantity based on product type
      let newQuantity = existingItem.quantity + args.quantity;
      let maxQuantity = product.inventory;
      
      if (product.category === "Clothing" && args.size && product.sizeOptions) {
        const sizeOption = product.sizeOptions.find(option => option.size === args.size);
        maxQuantity = sizeOption ? sizeOption.quantity : product.inventory;
      }
      
      if (newQuantity > maxQuantity) {
        throw new Error(`Only ${maxQuantity} items available in ${args.size ? 'selected size' : 'stock'}`);
      }
      
      // Update quantity
      await ctx.db.patch(existingItem._id, {
        quantity: newQuantity,
      });
      return existingItem._id;
    } else {
      // Calculate max quantity based on product type
      let maxQuantity = product.inventory;
      
      if (product.category === "Clothing" && args.size && product.sizeOptions) {
        const sizeOption = product.sizeOptions.find(option => option.size === args.size);
        maxQuantity = sizeOption ? sizeOption.quantity : product.inventory;
      }
      
      if (args.quantity > maxQuantity) {
        throw new Error(`Only ${maxQuantity} items available in ${args.size ? 'selected size' : 'stock'}`);
      }
      
      // Add new item
      return await ctx.db.insert("cartItems", {
        userId,
        productId: args.productId,
        quantity: args.quantity,
        // Add size for clothing products
        size: product.category === "Clothing" ? args.size : undefined,
      });
    }
  },
});

// Update cart item quantity
export const updateCartItemQuantity = mutation({
  args: {
    itemId: v.id("cartItems"),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const item = await ctx.db.get(args.itemId);
    if (!item || item.userId !== userId) {
      throw new Error("Cart item not found");
    }

    if (args.quantity <= 0) {
      await ctx.db.delete(args.itemId);
    } else {
      // Check stock availability
      const product = await ctx.db.get(item.productId);
      if (!product) throw new Error("Product not found");
      
      let maxQuantity = product.inventory;
      
      // For clothing products with size options, check size-specific inventory
      if (product.category === "Clothing" && item.size && product.sizeOptions) {
        const sizeOption = product.sizeOptions.find(option => option.size === item.size);
        maxQuantity = sizeOption ? sizeOption.quantity : product.inventory;
      }
      
      if (args.quantity > maxQuantity) {
        throw new Error(`Only ${maxQuantity} items available in ${item.size ? 'selected size' : 'stock'}`);
      }
      
      await ctx.db.patch(args.itemId, { quantity: args.quantity });
    }
  },
});

// Remove item from cart
export const removeFromCart = mutation({
  args: { itemId: v.id("cartItems") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const item = await ctx.db.get(args.itemId);
    if (!item || item.userId !== userId) {
      throw new Error("Cart item not found");
    }

    await ctx.db.delete(args.itemId);
  },
});

// Clear cart
export const clearCart = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    await Promise.all(cartItems.map((item) => ctx.db.delete(item._id)));
  },
});

// Get cart total
export const getCartTotal = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { total: 0, itemCount: 0 };

    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    let total = 0;
    let itemCount = 0;

    // Use Promise.all to fetch products in parallel for better performance
    const productPromises = cartItems.map(item => ctx.db.get(item.productId));
    const products = await Promise.all(productPromises);
    
    // Create a map for quick lookup
    const productMap = new Map();
    products.forEach((product, index) => {
      if (product) {
        productMap.set(cartItems[index].productId, product);
      }
    });

    for (const item of cartItems) {
      const product = productMap.get(item.productId);
      if (product) {
        total += product.price * item.quantity;
        itemCount += item.quantity;
      }
    }

    return { total, itemCount };
  },
});
