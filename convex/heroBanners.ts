import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Check if user is admin
async function requireAdmin(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Must be logged in");

  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .unique();

  if (!profile || profile.role !== "admin") {
    throw new Error("Admin access required");
  }

  return userId;
}

// Get all active hero banners for public display
export const getActiveHeroBanners = query({
  args: {},
  handler: async (ctx) => {
    const banners = await ctx.db
      .query("heroBanners")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("asc")
      .collect();

    // Get image URLs for banners and sort by display order
    const bannersWithImages = await Promise.all(
      banners
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map(async (banner) => ({
          ...banner,
          imageUrl: await ctx.storage.getUrl(banner.image),
        }))
    );

    return bannersWithImages.filter(banner => banner.imageUrl);
  },
});

// Admin: Get all hero banners
export const getAllHeroBanners = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const banners = await ctx.db
      .query("heroBanners")
      .order("asc")
      .collect();

    // Get image URLs for banners and sort by display order
    const bannersWithImages = await Promise.all(
      banners
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map(async (banner) => ({
          ...banner,
          imageUrl: await ctx.storage.getUrl(banner.image),
        }))
    );

    return bannersWithImages;
  },
});

// Admin: Create new hero banner
export const createHeroBanner = mutation({
  args: {
    title: v.string(),
    subtitle: v.string(),
    description: v.string(),
    buttonText: v.optional(v.string()),
    buttonUrl: v.optional(v.string()),
    linkedProductId: v.optional(v.id("products")),
    image: v.id("_storage"),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    // Get the next display order
    const existingBanners = await ctx.db.query("heroBanners").collect();
    const maxOrder = existingBanners.reduce((max, banner) => 
      Math.max(max, banner.displayOrder), 0);

    const bannerId = await ctx.db.insert("heroBanners", {
      ...args,
      displayOrder: maxOrder + 1,
    });

    return bannerId;
  },
});

// Admin: Update hero banner
export const updateHeroBanner = mutation({
  args: {
    bannerId: v.id("heroBanners"),
    title: v.string(),
    subtitle: v.string(),
    description: v.string(),
    buttonText: v.optional(v.string()),
    buttonUrl: v.optional(v.string()),
    linkedProductId: v.optional(v.id("products")),
    image: v.optional(v.id("_storage")),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const { bannerId, ...updateData } = args;
    
    // Remove undefined values
    const cleanUpdateData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== undefined)
    );

    await ctx.db.patch(bannerId, cleanUpdateData);
    return bannerId;
  },
});

// Admin: Delete hero banner
export const deleteHeroBanner = mutation({
  args: {
    bannerId: v.id("heroBanners"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const banner = await ctx.db.get(args.bannerId);
    if (!banner) throw new Error("Banner not found");

    // Delete the image from storage
    await ctx.storage.delete(banner.image);
    
    // Delete the banner
    await ctx.db.delete(args.bannerId);
    
    return { success: true };
  },
});

// Admin: Update banner display order
export const updateBannerOrder = mutation({
  args: {
    bannerId: v.id("heroBanners"),
    newOrder: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    await ctx.db.patch(args.bannerId, {
      displayOrder: args.newOrder,
    });

    return { success: true };
  },
});

// Admin: Toggle banner active status
export const toggleBannerStatus = mutation({
  args: {
    bannerId: v.id("heroBanners"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const banner = await ctx.db.get(args.bannerId);
    if (!banner) throw new Error("Banner not found");

    await ctx.db.patch(args.bannerId, {
      isActive: !banner.isActive,
    });

    return { success: true };
  },
});