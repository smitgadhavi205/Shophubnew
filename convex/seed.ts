import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// Seed categories
export const seedCategories = mutation({
  args: {},
  handler: async (ctx) => {
    const categories = [
      {
        name: "Electronics",
        description: "Latest gadgets and electronic devices",
        isActive: true,
      },
      {
        name: "Clothing",
        description: "Fashion and apparel for all occasions",
        isActive: true,
      },
      {
        name: "Footwear",
        description: "Shoes, sneakers, and athletic footwear",
        isActive: true,
      },
      {
        name: "Home & Garden",
        description: "Everything for your home and garden",
        isActive: true,
      },
      {
        name: "Sports & Outdoors",
        description: "Sports equipment and outdoor gear",
        isActive: true,
      },
      {
        name: "Books",
        description: "Books, magazines, and educational materials",
        isActive: true,
      },
    ];

    for (const category of categories) {
      await ctx.db.insert("categories", category);
    }

    return "Categories seeded successfully";
  },
});

// Seed sample products
export const seedProducts = mutation({
  args: {},
  handler: async (ctx) => {
    const products = [
      {
        name: "iPhone 15 Pro",
        description: "The latest iPhone with advanced camera system and A17 Pro chip",
        price: 999,
        originalPrice: 1099,
        category: "Electronics",
        brand: "Apple",
        images: [],
        specifications: {
          weight: "187g",
          dimensions: "6.1 inches",
          color: "Natural Titanium",
          material: "Titanium",
        },
        inventory: 50,
        isActive: true,
        tags: ["smartphone", "apple", "premium"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "iPhone 15 Pro Apple Electronics smartphone apple premium Natural Titanium Titanium 6.1 inches 187g".toLowerCase(),
      },
      {
        name: "Samsung Galaxy S24 Ultra",
        description: "Premium Android smartphone with S Pen and advanced AI features",
        price: 1199,
        originalPrice: 1299,
        category: "Electronics",
        brand: "Samsung",
        images: [],
        specifications: {
          weight: "232g",
          dimensions: "6.8 inches",
          color: "Titanium Black",
          material: "Titanium",
        },
        inventory: 35,
        isActive: true,
        tags: ["smartphone", "samsung", "android"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "Samsung Galaxy S24 Ultra Samsung Electronics smartphone samsung android Titanium Black Titanium 6.8 inches 232g".toLowerCase(),
      },
      {
        name: "MacBook Air M3",
        description: "Ultra-thin laptop with M3 chip and all-day battery life",
        price: 1299,
        originalPrice: 1399,
        category: "Electronics",
        brand: "Apple",
        images: [],
        specifications: {
          weight: "1.24kg",
          dimensions: "13.6 inches",
          color: "Space Gray",
          material: "Aluminum",
        },
        inventory: 25,
        isActive: true,
        tags: ["laptop", "apple", "ultrabook"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "MacBook Air M3 Apple Electronics laptop apple ultrabook Space Gray Aluminum 13.6 inches 1.24kg".toLowerCase(),
      },
      {
        name: "Air Max Revolution",
        description: "Premium running shoes with advanced cushioning technology and breathable mesh upper",
        price: 129.99,
        originalPrice: 149.99,
        category: "Footwear",
        brand: "Nike",
        images: [],
        specifications: {
          weight: "285g",
          material: "Mesh and synthetic leather",
          color: "Black/White",
          care_instructions: "Machine washable, air dry recommended",
        },
        inventory: 45,
        isActive: true,
        tags: ["running", "athletic", "comfort", "breathable", "cushioned"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "Air Max Revolution Nike Footwear running athletic comfort breathable cushioned Black/White Mesh and synthetic leather 285g Machine washable air dry recommended".toLowerCase(),
      },
      {
        name: "Levi's 501 Original Jeans",
        description: "Classic straight-leg jeans with authentic fit and feel",
        price: 89,
        originalPrice: 110,
        category: "Clothing",
        brand: "Levi's",
        images: [],
        specifications: {
          weight: "500g",
          dimensions: "32x32",
          color: "Dark Blue",
          material: "100% Cotton",
        },
        inventory: 75,
        isActive: true,
        tags: ["jeans", "denim", "classic"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "Levi's 501 Original Jeans Levi's Clothing jeans denim classic Dark Blue 100% Cotton 32x32 500g".toLowerCase(),
      },
      {
        name: "KitchenAid Stand Mixer",
        description: "Professional-grade stand mixer for all your baking needs",
        price: 379,
        originalPrice: 429,
        category: "Home & Garden",
        brand: "KitchenAid",
        images: [],
        specifications: {
          weight: "10.9kg",
          dimensions: "14.2 x 8.7 x 14 inches",
          color: "Empire Red",
          material: "Die-cast Metal",
        },
        inventory: 20,
        isActive: true,
        tags: ["kitchen", "mixer", "baking"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "KitchenAid Stand Mixer KitchenAid Home & Garden kitchen mixer baking Empire Red Die-cast Metal 14.2 x 8.7 x 14 inches 10.9kg".toLowerCase(),
      },
      {
        name: "The Great Gatsby",
        description: "Classic American novel by F. Scott Fitzgerald",
        price: 12,
        originalPrice: 15,
        category: "Books",
        brand: "Scribner",
        images: [],
        specifications: {
          weight: "200g",
          dimensions: "5.5 x 8.2 inches",
          color: "Multi",
          material: "Paper",
        },
        inventory: 200,
        isActive: true,
        tags: ["book", "classic", "literature"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "The Great Gatsby Scribner Books book classic literature Multi Paper 5.5 x 8.2 inches 200g".toLowerCase(),
      },
      {
        name: "Nike Air Max 270",
        description: "Iconic Air Max cushioning with a lightweight upper",
        price: 150,
        originalPrice: 170,
        category: "Footwear",
        brand: "Nike",
        images: [],
        specifications: {
          weight: "315g",
          dimensions: "12 x 8 x 5 inches",
          color: "Black/White",
          material: "Synthetic/Mesh",
          size: "US 8-12",
        },
        inventory: 50,
        isActive: true,
        tags: ["running", "air", "cushioning", "sneakers"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "Nike Air Max 270 Nike Footwear running air cushioning sneakers Black/White Synthetic/Mesh US 8-12".toLowerCase(),
      },
      {
        name: "Apple iPhone 14 Pro",
        description: "Flagship smartphone with A16 Bionic chip and Dynamic Island",
        price: 999,
        originalPrice: 1099,
        category: "Electronics",
        brand: "Apple",
        images: [],
        specifications: {
          weight: "206g",
          dimensions: "147.5 x 71.5 x 7.85 mm",
          color: "Space Black",
          material: "Glass/Aluminum",
        },
        inventory: 25,
        isActive: true,
        tags: ["smartphone", "ios", "camera", "5g"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "Apple iPhone 14 Pro Apple Electronics smartphone ios camera 5g Space Black Glass/Aluminum".toLowerCase(),
      },
      {
        name: "Sony WH-1000XM5 Headphones",
        description: "Industry-leading noise canceling wireless headphones",
        price: 399,
        originalPrice: 449,
        category: "Electronics",
        brand: "Sony",
        images: [],
        specifications: {
          weight: "250g",
          dimensions: "Over-ear",
          color: "Black",
          material: "Plastic/Metal",
        },
        inventory: 45,
        isActive: true,
        tags: ["headphones", "wireless", "noise-canceling"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "Sony WH-1000XM5 Headphones Sony Electronics headphones wireless noise-canceling Black Plastic/Metal".toLowerCase(),
      },
      {
        name: "Adidas Ultraboost 22",
        description: "High-performance running shoes with responsive Boost midsole",
        price: 189.99,
        originalPrice: 220,
        category: "Footwear",
        brand: "Adidas",
        images: [],
        specifications: {
          weight: "320g",
          material: "Primeknit textile",
          color: "Core Black",
          care_instructions: "Hand wash recommended, air dry",
        },
        inventory: 38,
        isActive: true,
        tags: ["running", "boost", "performance", "lightweight"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "Adidas Ultraboost 22 Adidas Footwear running boost performance lightweight Core Black Primeknit textile Hand wash recommended, air dry".toLowerCase(),
      },
      {
        name: "Converse Chuck Taylor All Star",
        description: "Classic canvas sneakers with timeless design",
        price: 65,
        originalPrice: 75,
        category: "Footwear",
        brand: "Converse",
        images: [],
        specifications: {
          weight: "400g",
          material: "Canvas",
          color: "White",
          care_instructions: "Spot clean only",
        },
        inventory: 120,
        isActive: true,
        tags: ["casual", "classic", "canvas", "lifestyle"],
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
        searchableText: "Converse Chuck Taylor All Star Converse Footwear casual classic canvas lifestyle White Canvas Spot clean only".toLowerCase(),
      },
    ];

    for (const product of products) {
      await ctx.db.insert("products", product);
    }

    return "Products seeded successfully";
  },
});

// Create admin user
export const createAdminUser = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const existingProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (existingProfile) {
      await ctx.db.patch(existingProfile._id, { role: "admin" });
    } else {
      await ctx.db.insert("userProfiles", {
        userId: args.userId,
        role: "admin",
        addresses: [],
      });
    }

    return "Admin user created successfully";
  },
});

// Seed all data
export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    await ctx.runMutation(api.seed.seedCategories, {});
    await ctx.runMutation(api.seed.seedProducts, {});
    return "All data seeded successfully";
  },
});

// Set any user as admin by email
export const setAdminByEmail = mutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.email))
      .unique();
    
    if (!user) {
      return "User not found with email: " + args.email;
    }
    
    // Check if profile exists
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();
    
    if (profile) {
      await ctx.db.patch(profile._id, { role: "admin" });
    } else {
      await ctx.db.insert("userProfiles", {
        userId: user._id,
        role: "admin",
        addresses: [],
      });
    }
    
    return "User " + args.email + " has been granted admin access";
  },
});

// Reset all products to fresh state (0 ratings, 0 purchase counts)
export const resetProductStats = mutation({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db.query("products").collect();
    
    let updateCount = 0;
    for (const product of products) {
      await ctx.db.patch(product._id, {
        rating: 0,
        reviewCount: 0,
        purchaseCount: 0,
      });
      updateCount++;
    }
    
    return `Reset ${updateCount} products to fresh state (0 ratings, 0 purchase counts)`;
  },
});

// Clear all products from the database
export const clearAllProducts = mutation({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db.query("products").collect();
    
    let deleteCount = 0;
    for (const product of products) {
      await ctx.db.delete(product._id);
      deleteCount++;
    }
    
    return `Deleted ${deleteCount} products`;
  },
});

// Clear all categories from the database
export const clearAllCategories = mutation({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();
    
    let deleteCount = 0;
    for (const category of categories) {
      await ctx.db.delete(category._id);
      deleteCount++;
    }
    
    return `Deleted ${deleteCount} categories`;
  },
});

// Clear all data and re-seed
export const resetAndSeedAll = mutation({
  args: {},
  handler: async (ctx) => {
    // Clear existing data
    await ctx.runMutation(api.seed.clearAllProducts, {});
    await ctx.runMutation(api.seed.clearAllCategories, {});
    
    // Re-seed all data
    await ctx.runMutation(api.seed.seedCategories, {});
    await ctx.runMutation(api.seed.seedProducts, {});
    
    return "Database cleared and re-seeded successfully";
  },
});
