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

// Admin: Get all hero banners with analytics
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

    // Get analytics for each banner
    const bannersWithAnalytics = await Promise.all(
      bannersWithImages.map(async (banner) => {
        // Get today's date in YYYY-MM-DD format
        const today = new Date().toISOString().split('T')[0];
        
        // Get today's analytics for this banner
        const todayAnalytics = await ctx.db
          .query("bannerAnalytics")
          .withIndex("by_banner_date", (q) => 
            q.eq("bannerId", banner._id).eq("date", today)
          )
          .unique();
        
        return {
          ...banner,
          views: banner.views || 0,
          clicks: banner.clicks || 0,
          todayViews: todayAnalytics?.views || 0,
          todayClicks: todayAnalytics?.clicks || 0,
          ctr: banner.views && banner.views > 0 
            ? ((banner.clicks || 0) / banner.views * 100).toFixed(2) + '%' 
            : '0%'
        };
      })
    );

    return bannersWithAnalytics;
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
      views: 0,
      clicks: 0,
      lastModified: Date.now(),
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

    await ctx.db.patch(bannerId, {
      ...cleanUpdateData,
      lastModified: Date.now(),
    });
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

// Admin: Update banner display order (reorder banners)
export const updateBannerOrder = mutation({
  args: {
    bannerId: v.id("heroBanners"),
    newOrder: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    // Get all banners
    const allBanners = await ctx.db.query("heroBanners").collect();
    
    // Find the banner we're moving
    const bannerToMove = allBanners.find(b => b._id === args.bannerId);
    if (!bannerToMove) throw new Error("Banner not found");
    
    const oldOrder = bannerToMove.displayOrder;
    const newOrder = args.newOrder;
    
    // Adjust orders of other banners
    if (newOrder > oldOrder) {
      // Moving down: decrease order of banners between old and new position
      const bannersToAdjust = allBanners.filter(b => 
        b.displayOrder > oldOrder && b.displayOrder <= newOrder
      );
      
      for (const banner of bannersToAdjust) {
        await ctx.db.patch(banner._id, {
          displayOrder: banner.displayOrder - 1,
        });
      }
    } else if (newOrder < oldOrder) {
      // Moving up: increase order of banners between new and old position
      const bannersToAdjust = allBanners.filter(b => 
        b.displayOrder >= newOrder && b.displayOrder < oldOrder
      );
      
      for (const banner of bannersToAdjust) {
        await ctx.db.patch(banner._id, {
          displayOrder: banner.displayOrder + 1,
        });
      }
    }
    
    // Update the moved banner
    await ctx.db.patch(args.bannerId, {
      displayOrder: newOrder,
      lastModified: Date.now(),
    });

    return { success: true };
  },
});

// Admin: Set banner as priority (move to first position)
export const setBannerAsPriority = mutation({
  args: {
    bannerId: v.id("heroBanners"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    // Get all banners
    const allBanners = await ctx.db.query("heroBanners").collect();
    
    // Find the banner we're setting as priority
    const bannerToPrioritize = allBanners.find(b => b._id === args.bannerId);
    if (!bannerToPrioritize) throw new Error("Banner not found");
    
    // If already priority, do nothing
    if (bannerToPrioritize.displayOrder === 1) {
      return { success: true, message: "This banner is already first" };
    }
    
    // Move all other banners down by one position
    const bannersToAdjust = allBanners.filter(b => b.displayOrder < bannerToPrioritize.displayOrder);
    
    for (const banner of bannersToAdjust) {
      await ctx.db.patch(banner._id, {
        displayOrder: banner.displayOrder + 1,
      });
    }
    
    // Set the selected banner as first
    await ctx.db.patch(args.bannerId, {
      displayOrder: 1,
      lastModified: Date.now(),
    });

    return { success: true, message: "Banner order updated successfully! Changes are live." };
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
      lastModified: Date.now(),
    });

    return { success: true };
  },
});

// Public: Track banner view
export const trackBannerView = mutation({
  args: {
    bannerId: v.id("heroBanners"),
  },
  handler: async (ctx, args) => {
    const banner = await ctx.db.get(args.bannerId);
    if (!banner) throw new Error("Banner not found");

    // Update total views
    await ctx.db.patch(args.bannerId, {
      views: (banner.views || 0) + 1,
    });

    // Update daily analytics
    const today = new Date().toISOString().split('T')[0];
    const todayAnalytics = await ctx.db
      .query("bannerAnalytics")
      .withIndex("by_banner_date", (q) => 
        q.eq("bannerId", args.bannerId).eq("date", today)
      )
      .unique();

    if (todayAnalytics) {
      await ctx.db.patch(todayAnalytics._id, {
        views: todayAnalytics.views + 1,
      });
    } else {
      await ctx.db.insert("bannerAnalytics", {
        bannerId: args.bannerId,
        date: today,
        views: 1,
        clicks: 0,
      });
    }

    return { success: true };
  },
});

// Public: Track banner click
export const trackBannerClick = mutation({
  args: {
    bannerId: v.id("heroBanners"),
  },
  handler: async (ctx, args) => {
    const banner = await ctx.db.get(args.bannerId);
    if (!banner) throw new Error("Banner not found");

    // Update total clicks
    await ctx.db.patch(args.bannerId, {
      clicks: (banner.clicks || 0) + 1,
    });

    // Update daily analytics
    const today = new Date().toISOString().split('T')[0];
    const todayAnalytics = await ctx.db
      .query("bannerAnalytics")
      .withIndex("by_banner_date", (q) => 
        q.eq("bannerId", args.bannerId).eq("date", today)
      )
      .unique();

    if (todayAnalytics) {
      await ctx.db.patch(todayAnalytics._id, {
        clicks: todayAnalytics.clicks + 1,
      });
    } else {
      await ctx.db.insert("bannerAnalytics", {
        bannerId: args.bannerId,
        date: today,
        views: 0,
        clicks: 1,
      });
    }

    return { success: true };
  },
});