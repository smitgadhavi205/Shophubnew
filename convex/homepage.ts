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

// Get all homepage data for public display
export const getHomepageData = query({
  args: {},
  handler: async (ctx) => {
    console.log('getHomepageData: Starting to fetch homepage data');
    
    // Get active homepage sections
    const sections = await ctx.db
      .query("homepageSections")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    console.log('getHomepageData: Found', sections.length, 'active sections');
    sections.forEach(section => {
      console.log('Section:', section.title, 'Settings:', section.settings);
    });

    const sortedSections = sections.sort((a, b) => a.displayOrder - b.displayOrder);

    // Get data for each section
    const sectionsWithData = await Promise.all(
      sortedSections.map(async (section) => {
        let sectionData = { ...section, items: [] as any[] };

        if (section.sectionType === "product_grid" || 
            section.sectionType === "featured_products" ||
            section.sectionType === "deals_of_day" ||
            section.sectionType === "trending_products" ||
            section.sectionType === "new_arrivals" ||
            section.sectionType === "best_sellers" ||
            section.sectionType === "recommended_for_you" ||
            section.sectionType === "horizontal_scroll" ||
            section.sectionType === "category_showcase" ||
            section.sectionType === "brand_showcase") {
          console.log('Processing product_grid section:', section.title);
          
          // Check if this section uses category/brand/model filtering
          if (section.settings.category || section.settings.brand || section.settings.model || section.settings.models) {
            console.log('Using auto-filtering for section:', section.title);
            console.log('Filters:', {
              category: section.settings.category,
              brand: section.settings.brand,
              model: section.settings.model,
              models: section.settings.models
            });
            
            // Auto-populate products based on category/brand/model filters
            let productsQuery = ctx.db.query("products").filter((q) => q.eq(q.field("isActive"), true));
            
            if (section.settings.category) {
              productsQuery = productsQuery.filter((q) => q.eq(q.field("category"), section.settings.category));
            }
            
            if (section.settings.brand) {
              productsQuery = productsQuery.filter((q) => q.eq(q.field("brand"), section.settings.brand));
            }
            
            let filteredProducts = await productsQuery.collect();
            console.log('Products after category/brand filter:', filteredProducts.length);
            
            // Apply model filter if specified (text contains search)
            if (section.settings.model) {
              filteredProducts = filteredProducts.filter(product => 
                product.name.toLowerCase().includes(section.settings.model!.toLowerCase())
              );
              console.log('Products after model filter:', filteredProducts.length);
            }
            
            // Apply models filter if specified (text contains any of the models)
            if (section.settings.models && section.settings.models.length > 0) {
              filteredProducts = filteredProducts.filter(product =>
                section.settings.models!.some(model =>
                  product.name.toLowerCase().includes(model.toLowerCase())
                )
              );
              console.log('Products after models filter:', filteredProducts.length);
            }
            
            // Apply price range filter if specified
            if (section.settings.priceRange?.min || section.settings.priceRange?.max) {
              filteredProducts = filteredProducts.filter(product => {
                let passes = true;
                if (section.settings.priceRange?.min) {
                  passes = passes && product.price >= section.settings.priceRange.min;
                }
                if (section.settings.priceRange?.max) {
                  passes = passes && product.price <= section.settings.priceRange.max;
                }
                return passes;
              });
              console.log('Products after price range filter:', filteredProducts.length);
            }
            
            // Apply sorting
            if (section.settings.sortBy) {
              switch (section.settings.sortBy) {
                case 'price_low_high':
                  filteredProducts.sort((a, b) => a.price - b.price);
                  break;
                case 'price_high_low':
                  filteredProducts.sort((a, b) => b.price - a.price);
                  break;
                case 'rating':
                  filteredProducts.sort((a, b) => b.rating - a.rating);
                  break;
                case 'newest':
                  filteredProducts.sort((a, b) => b._creationTime - a._creationTime);
                  break;
                case 'random':
                  filteredProducts.sort(() => Math.random() - 0.5);
                  break;
                case 'popularity':
                default:
                  filteredProducts.sort((a, b) => (b.purchaseCount || 0) - (a.purchaseCount || 0));
                  break;
              }
              console.log('Products after sorting by', section.settings.sortBy);
            }
            
            const products = await Promise.all(
              filteredProducts
                .slice(0, section.settings.maxItems || 10)
                .map(async (product) => {
                  // Get product images
                  const imageUrls = await Promise.all(
                    product.images.map((imageId) => ctx.storage.getUrl(imageId))
                  );

                  return {
                    ...product,
                    imageUrls: imageUrls.filter(Boolean),
                  };
                })
            );
            
            sectionData.items = products;
            console.log('Final products for section', section.title, ':', products.length);
          } else {
            console.log('Using manual product selection for section:', section.title);
            
            // Get admin-selected products for this section
            const homepageProducts = await ctx.db
              .query("homepageProducts")
              .withIndex("by_section", (q) => q.eq("sectionId", section._id))
              .filter((q) => q.eq(q.field("isActive"), true))
              .collect();

            console.log('Found', homepageProducts.length, 'manually added products for section:', section.title);

            const products = await Promise.all(
              homepageProducts
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .slice(0, section.settings.maxItems || 10)
                .map(async (hp) => {
                  const product = await ctx.db.get(hp.productId);
                  if (!product || !product.isActive) return null;

                  // Get product images
                  const imageUrls = await Promise.all(
                    product.images.map((imageId) => ctx.storage.getUrl(imageId))
                  );

                  return {
                    ...product,
                    imageUrls: imageUrls.filter(Boolean),
                  };
                })
            );

            sectionData.items = products.filter(Boolean);
            console.log('Final manually selected products for section', section.title, ':', products.filter(Boolean).length);
          }
        } else if (section.sectionType === "promotional_cards") {
          // Get promotional cards for this section
          const cards = await ctx.db
            .query("promotionalCards")
            .withIndex("by_section", (q) => q.eq("sectionId", section._id))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

          const cardsWithImages = await Promise.all(
            cards
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map(async (card) => ({
                ...card,
                imageUrl: await ctx.storage.getUrl(card.image),
              }))
          );

          sectionData.items = cardsWithImages.filter(card => card.imageUrl);
        }

        return sectionData;
      })
    );

    return sectionsWithData;
  },
});

// Debug endpoint to check homepage data
export const debugHomepageData = query({
  args: {},
  handler: async (ctx) => {
    // Get all sections (not just active)
    const allSections = await ctx.db.query("homepageSections").collect();
    const activeSections = allSections.filter(s => s.isActive);
    
    // Get all products for comparison
    const allProducts = await ctx.db.query("products").collect();
    const activeProducts = allProducts.filter(p => p.isActive);
    
    // Get all homepage products
    const homepageProducts = await ctx.db.query("homepageProducts").collect();
    
    return {
      totalSections: allSections.length,
      activeSections: activeSections.length,
      totalProducts: allProducts.length,
      activeProducts: activeProducts.length,
      homepageProducts: homepageProducts.length,
      sectionsData: allSections.map(s => ({
        id: s._id,
        title: s.title,
        isActive: s.isActive,
        sectionType: s.sectionType,
        settings: s.settings
      })),
      sampleProducts: activeProducts.slice(0, 3).map(p => ({
        id: p._id,
        name: p.name,
        category: p.category,
        brand: p.brand,
        isActive: p.isActive
      }))
    };
  },
});

// Admin: Get all homepage sections
export const getAllHomepageSections = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const sections = await ctx.db
      .query("homepageSections")
      .collect();

    return sections.sort((a, b) => a.displayOrder - b.displayOrder);
  },
});

// Admin: Create homepage section
export const createHomepageSection = mutation({
  args: {
    title: v.string(),
    subtitle: v.optional(v.string()),
    sectionType: v.union(
      v.literal("hero_banner"),
      v.literal("product_grid"),
      v.literal("category_showcase"),
      v.literal("brand_showcase"),
      v.literal("promotional_cards"),
      v.literal("featured_products"),
      v.literal("deals_of_day"),
      v.literal("trending_products"),
      v.literal("new_arrivals"),
      v.literal("best_sellers"),
      v.literal("recommended_for_you"),
      v.literal("horizontal_scroll")
    ),
    settings: v.object({
      showViewAll: v.optional(v.boolean()),
      maxItems: v.optional(v.number()),
      gridCols: v.optional(v.number()),
      category: v.optional(v.string()),
      brand: v.optional(v.string()),
      model: v.optional(v.string()),
      models: v.optional(v.array(v.string())),
      layout: v.optional(v.union(
        v.literal("grid"),
        v.literal("horizontal_scroll"),
        v.literal("large_cards"),
        v.literal("compact_list")
      )),
      backgroundColor: v.optional(v.string()),
      textColor: v.optional(v.string()),
      sortBy: v.optional(v.union(
        v.literal("price_low_high"),
        v.literal("price_high_low"),
        v.literal("rating"),
        v.literal("popularity"),
        v.literal("newest"),
        v.literal("random")
      )),
      priceRange: v.optional(v.object({
        min: v.optional(v.number()),
        max: v.optional(v.number())
      })),
      showPriceOnly: v.optional(v.boolean()),
      showDiscountBadge: v.optional(v.boolean()),
      showRating: v.optional(v.boolean()),
    }),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    // Get the next display order
    const existingSections = await ctx.db.query("homepageSections").collect();
    const maxOrder = existingSections.reduce((max, section) => 
      Math.max(max, section.displayOrder), 0);

    const sectionId = await ctx.db.insert("homepageSections", {
      ...args,
      displayOrder: maxOrder + 1,
    });

    return sectionId;
  },
});

// Admin: Update homepage section
export const updateHomepageSection = mutation({
  args: {
    sectionId: v.id("homepageSections"),
    title: v.string(),
    subtitle: v.optional(v.string()),
    settings: v.object({
      showViewAll: v.optional(v.boolean()),
      maxItems: v.optional(v.number()),
      gridCols: v.optional(v.number()),
      category: v.optional(v.string()),
      brand: v.optional(v.string()),
      model: v.optional(v.string()),
      models: v.optional(v.array(v.string())),
      layout: v.optional(v.union(
        v.literal("grid"),
        v.literal("horizontal_scroll"),
        v.literal("large_cards"),
        v.literal("compact_list")
      )),
      backgroundColor: v.optional(v.string()),
      textColor: v.optional(v.string()),
      sortBy: v.optional(v.union(
        v.literal("price_low_high"),
        v.literal("price_high_low"),
        v.literal("rating"),
        v.literal("popularity"),
        v.literal("newest"),
        v.literal("random")
      )),
      priceRange: v.optional(v.object({
        min: v.optional(v.number()),
        max: v.optional(v.number())
      })),
      showPriceOnly: v.optional(v.boolean()),
      showDiscountBadge: v.optional(v.boolean()),
      showRating: v.optional(v.boolean()),
    }),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const { sectionId, ...updateData } = args;
    await ctx.db.patch(sectionId, updateData);
    return sectionId;
  },
});

// Admin: Delete homepage section
export const deleteHomepageSection = mutation({
  args: {
    sectionId: v.id("homepageSections"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    // Delete associated products and cards
    const homepageProducts = await ctx.db
      .query("homepageProducts")
      .withIndex("by_section", (q) => q.eq("sectionId", args.sectionId))
      .collect();

    const promotionalCards = await ctx.db
      .query("promotionalCards")
      .withIndex("by_section", (q) => q.eq("sectionId", args.sectionId))
      .collect();

    // Delete all associated data
    await Promise.all([
      ...homepageProducts.map((hp) => ctx.db.delete(hp._id)),
      ...promotionalCards.map((pc) => ctx.db.delete(pc._id)),
    ]);

    // Delete the section
    await ctx.db.delete(args.sectionId);
    
    return { success: true };
  },
});

// Admin: Add product to homepage section
export const addProductToSection = mutation({
  args: {
    sectionId: v.id("homepageSections"),
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    // Check if product is already in this section
    const existing = await ctx.db
      .query("homepageProducts")
      .withIndex("by_section", (q) => q.eq("sectionId", args.sectionId))
      .filter((q) => q.eq(q.field("productId"), args.productId))
      .unique();

    if (existing) {
      throw new Error("Product is already in this section");
    }

    // Get the next display order for this section
    const sectionProducts = await ctx.db
      .query("homepageProducts")
      .withIndex("by_section", (q) => q.eq("sectionId", args.sectionId))
      .collect();

    const maxOrder = sectionProducts.reduce((max, sp) => 
      Math.max(max, sp.displayOrder), 0);

    const homepageProductId = await ctx.db.insert("homepageProducts", {
      sectionId: args.sectionId,
      productId: args.productId,
      displayOrder: maxOrder + 1,
      isActive: true,
    });

    return homepageProductId;
  },
});

// Admin: Remove product from homepage section
export const removeProductFromSection = mutation({
  args: {
    sectionId: v.id("homepageSections"),
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const homepageProduct = await ctx.db
      .query("homepageProducts")
      .withIndex("by_section", (q) => q.eq("sectionId", args.sectionId))
      .filter((q) => q.eq(q.field("productId"), args.productId))
      .unique();

    if (!homepageProduct) {
      throw new Error("Product not found in this section");
    }

    await ctx.db.delete(homepageProduct._id);
    return { success: true };
  },
});

// Admin: Get products in a section
export const getSectionProducts = query({
  args: {
    sectionId: v.id("homepageSections"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const homepageProducts = await ctx.db
      .query("homepageProducts")
      .withIndex("by_section", (q) => q.eq("sectionId", args.sectionId))
      .collect();

    const products = await Promise.all(
      homepageProducts
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map(async (hp) => {
          const product = await ctx.db.get(hp.productId);
          if (!product) return null;

          // Get product images
          const imageUrls = await Promise.all(
            product.images.map((imageId) => ctx.storage.getUrl(imageId))
          );

          return {
            ...product,
            homepageProductId: hp._id,
            displayOrder: hp.displayOrder,
            isActiveInSection: hp.isActive,
            imageUrls: imageUrls.filter(Boolean),
          };
        })
    );

    return products.filter(Boolean);
  },
});

// Admin: Update product order in section
export const updateProductOrderInSection = mutation({
  args: {
    homepageProductId: v.id("homepageProducts"),
    newOrder: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    await ctx.db.patch(args.homepageProductId, {
      displayOrder: args.newOrder,
    });

    return { success: true };
  },
});