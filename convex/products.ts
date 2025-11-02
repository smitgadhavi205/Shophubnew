import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { paginationOptsValidator } from "convex/server";
import { normalizeSearchTerm } from "./cacheUtils";

// Get all products with pagination and filters
export const getProducts = query({
  args: {
    paginationOpts: paginationOptsValidator,
    category: v.optional(v.string()),
    brand: v.optional(v.string()),
    minPrice: v.optional(v.number()),
    maxPrice: v.optional(v.number()),
    sortBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("products").withIndex("by_active", (q) => q.eq("isActive", true));

    if (args.category && args.brand) {
      // If both category and brand are specified, use category index and filter by brand
      query = ctx.db.query("products").withIndex("by_category", (q) => q.eq("category", args.category!));
    } else if (args.category) {
      query = ctx.db.query("products").withIndex("by_category", (q) => q.eq("category", args.category!));
    } else if (args.brand) {
      query = ctx.db.query("products").withIndex("by_brand", (q) => q.eq("brand", args.brand!));
    }

    let products = await query.collect();

    // Apply brand filter if category was used for index
    if (args.category && args.brand) {
      products = products.filter(product => product.brand === args.brand);
    }

    // Apply price filters
    if (args.minPrice !== undefined || args.maxPrice !== undefined) {
      products = products.filter(product => {
        if (args.minPrice !== undefined && product.price < args.minPrice) return false;
        if (args.maxPrice !== undefined && product.price > args.maxPrice) return false;
        return true;
      });
    }

    // Apply sorting
    if (args.sortBy) {
      switch (args.sortBy) {
        case "price_low":
          products.sort((a, b) => a.price - b.price);
          break;
        case "price_high":
          products.sort((a, b) => b.price - a.price);
          break;
        case "rating":
          products.sort((a, b) => b.rating - a.rating);
          break;
        case "newest":
          products.sort((a, b) => b._creationTime - a._creationTime);
          break;
      }
    }

    // Get image URLs for products
    const productsWithImages = await Promise.all(
      products.map(async (product) => ({
        ...product,
        imageUrls: await Promise.all(
          product.images.map(async (imageId) => await ctx.storage.getUrl(imageId))
        ),
      }))
    );

    // Manual pagination
    const startIndex = (args.paginationOpts.cursor ? parseInt(args.paginationOpts.cursor) : 0);
    const endIndex = startIndex + args.paginationOpts.numItems;
    const paginatedProducts = productsWithImages.slice(startIndex, endIndex);

    return {
      page: paginatedProducts,
      isDone: endIndex >= productsWithImages.length,
      continueCursor: endIndex >= productsWithImages.length ? null : endIndex.toString(),
    };
  },
});

// Search products
export const searchProducts = query({
  args: {
    searchTerm: v.string(),
    category: v.optional(v.string()),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    // Normalize search term to improve cache hit rate
    const normalizedSearchTerm = normalizeSearchTerm(args.searchTerm);
    
    // Split the search term into individual words for better matching
    const searchTerms = normalizedSearchTerm.split(/\s+/);
    
    // Create a more comprehensive search by searching multiple fields explicitly
    const results = await ctx.db
      .query("products")
      .withSearchIndex("search_products", (q) => {
        let search = q.search("searchableText", normalizedSearchTerm);
        if (args.category) {
          search = search.eq("category", args.category);
        }
        return search.eq("isActive", true);
      })
      .paginate(args.paginationOpts);

    const productsWithImages = await Promise.all(
      results.page.map(async (product) => ({
        ...product,
        imageUrls: await Promise.all(
          product.images.map(async (imageId) => await ctx.storage.getUrl(imageId))
        ),
      }))
    );

    return {
      ...results,
      page: productsWithImages,
    };
  },
});

// Get single product by ID
export const getProduct = query({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);
    if (!product) return null;

    const imageUrls = await Promise.all(
      product.images.map(async (imageId) => await ctx.storage.getUrl(imageId))
    );

    return {
      ...product,
      imageUrls,
    };
  },
});

// Get categories
export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db
      .query("categories")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    return Promise.all(
      categories.map(async (category) => ({
        ...category,
        imageUrl: category.image ? await ctx.storage.getUrl(category.image) : null,
      }))
    );
  },
});

// Admin: Add product
export const addProduct = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    price: v.number(),
    originalPrice: v.optional(v.number()),
    category: v.string(),
    subcategory: v.optional(v.string()),
    brand: v.string(),
    images: v.array(v.id("_storage")),
    specifications: v.object({
      weight: v.optional(v.string()),
      dimensions: v.optional(v.string()),
      color: v.optional(v.string()),
      material: v.optional(v.string()),
      size: v.optional(v.string()),
    }),
    // Add size options argument
    sizeOptions: v.optional(v.array(v.object({
      size: v.string(),
      quantity: v.number(),
    }))),
    inventory: v.number(),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    // Create searchable text by combining all relevant fields
    // Include brand name multiple times to increase its search weight
    const searchableText = [
      args.name,
      args.brand,
      args.brand, // Add brand twice to increase its weight in search results
      args.category,
      args.description,
      args.specifications.color || '',
      args.specifications.size || '',
      args.specifications.material || '',
      ...args.tags
    ].join(' ').toLowerCase();

    return await ctx.db.insert("products", {
      ...args,
      searchableText,
      isActive: true,
      rating: 0,
      reviewCount: 0,
      purchaseCount: 0,
    });
  },
});

// Admin: Update product
export const updateProduct = mutation({
  args: {
    productId: v.id("products"),
    updates: v.object({
      name: v.optional(v.string()),
      description: v.optional(v.string()),
      price: v.optional(v.number()),
      originalPrice: v.optional(v.number()),
      category: v.optional(v.string()),
      subcategory: v.optional(v.string()),
      brand: v.optional(v.string()),
      // Add size options to updates
      sizeOptions: v.optional(v.array(v.object({
        size: v.string(),
        quantity: v.number(),
      }))),
      inventory: v.optional(v.number()),
      isActive: v.optional(v.boolean()),
      tags: v.optional(v.array(v.string())),
    }),
  },
  handler: async (ctx, args) => {
    // If any searchable fields are being updated, we need to update searchableText as well
    const product = await ctx.db.get(args.productId);
    if (!product) return;
    
    // Check if we need to update searchableText
    if (args.updates.name || args.updates.brand || args.updates.category || args.updates.description || args.updates.tags) {
      // Get the current product data
      const currentData = { ...product, ...args.updates };
      
      // Create searchable text by combining all relevant fields
      // Include brand name multiple times to increase its search weight
      const searchableText = [
        currentData.name || '',
        currentData.brand || '',
        currentData.brand || '', // Add brand twice to increase its weight in search results
        currentData.category || '',
        currentData.description || '',
        currentData.specifications?.color || '',
        currentData.specifications?.size || '',
        currentData.specifications?.material || '',
        ...(currentData.tags || [])
      ].join(' ').toLowerCase();
      
      // Update with searchableText
      await ctx.db.patch(args.productId, { ...args.updates, searchableText });
    } else {
      // Just update normally
      await ctx.db.patch(args.productId, args.updates);
    }
  },
});

// Generate upload URL for product images
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

// Migration function to populate searchableText for existing products
export const populateSearchableText = mutation({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db.query("products").collect();
    
    for (const product of products) {
      // Create searchable text by combining all relevant fields
      // Include brand name multiple times to increase its search weight
      const searchableText = [
        product.name,
        product.brand,
        product.brand, // Add brand twice to increase its weight in search results
        product.category,
        product.description,
        product.specifications?.color || '',
        product.specifications?.size || '',
        product.specifications?.material || '',
        ...(product.tags || [])
      ].join(' ').toLowerCase();
      
      // Update the product with searchableText
      await ctx.db.patch(product._id, { searchableText });
    }
    
    return { success: true, updatedProducts: products.length };
  },
});
