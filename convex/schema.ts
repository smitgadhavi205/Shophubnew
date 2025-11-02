import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // Products table
  products: defineTable({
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
      brand_model: v.optional(v.string()),
      care_instructions: v.optional(v.string()),
      fabric_type: v.optional(v.string()),
      fit_type: v.optional(v.string()),
      fit: v.optional(v.string()),
      care: v.optional(v.string()),
      fabric_weight: v.optional(v.string()),
      collar_type: v.optional(v.string()),
      display_size: v.optional(v.string()),
      battery_life: v.optional(v.string()),
      connectivity: v.optional(v.array(v.string())),
      warranty: v.optional(v.string()),
      power_consumption: v.optional(v.string()),
      origin_country: v.optional(v.string()),
      warranty_period: v.optional(v.string()),
    }),
    // Add size options for clothing products
    sizeOptions: v.optional(v.array(v.object({
      size: v.string(),
      quantity: v.number(),
    }))),
    inventory: v.number(),
    isActive: v.boolean(),
    tags: v.array(v.string()),
    rating: v.number(),
    reviewCount: v.number(),
    purchaseCount: v.optional(v.number()),
    searchableText: v.optional(v.string()),
  })
    .index("by_category", ["category"])
    .index("by_brand", ["brand"])
    .index("by_active", ["isActive"])
    .searchIndex("search_products", {
      searchField: "searchableText",
      filterFields: ["category", "brand", "isActive"],
    }),

  // Categories table
  categories: defineTable({
    name: v.string(),
    description: v.string(),
    image: v.optional(v.id("_storage")),
    parentCategory: v.optional(v.id("categories")),
    isActive: v.boolean(),
  }).index("by_parent", ["parentCategory"]),

  // Shopping cart
  cartItems: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
    quantity: v.number(),
    // Add size option to cart items
    size: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_product", ["userId", "productId"]),

  // Wishlist
  wishlistItems: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
  })
    .index("by_user", ["userId"])
    .index("by_user_product", ["userId", "productId"]),

  // Orders
  orders: defineTable({
    userId: v.id("users"),
    orderNumber: v.string(),
    items: v.array(v.object({
      productId: v.id("products"),
      productName: v.string(),
      price: v.number(),
      quantity: v.number(),
      actualPriceAtPurchase: v.optional(v.number()),
      sellingPriceAtPurchase: v.optional(v.number()),
      discountPerItem: v.optional(v.number()),
      // Add size option to order items
      size: v.optional(v.string()),
    })),
    totalAmount: v.number(),
    shippingAddress: v.object({
      fullName: v.string(),
      addressLine1: v.string(),
      addressLine2: v.optional(v.string()),
      city: v.string(),
      state: v.string(),
      zipCode: v.string(),
      country: v.string(),
      phone: v.string(),
    }),
    paymentMethod: v.string(),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed"),
      v.literal("refunded")
    ),
    orderStatus: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("processing"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    trackingNumber: v.optional(v.string()),
    estimatedDelivery: v.optional(v.number()),
    stripePaymentIntentId: v.optional(v.string()),
    razorpayOrderId: v.optional(v.string()),
    razorpayPaymentId: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_order_number", ["orderNumber"])
    .index("by_status", ["orderStatus"]),

  // Reviews
  reviews: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
    orderId: v.id("orders"),
    rating: v.number(),
    title: v.string(),
    comment: v.string(),
    images: v.optional(v.array(v.id("_storage"))),
    isVerifiedPurchase: v.boolean(),
    helpfulVotes: v.number(),
  })
    .index("by_product", ["productId"])
    .index("by_user", ["userId"])
    .index("by_order", ["orderId"]),

  // User profiles (extends auth users)
  userProfiles: defineTable({
    userId: v.id("users"),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    phone: v.optional(v.string()),
    dateOfBirth: v.optional(v.string()),
    gender: v.optional(v.string()),
    addresses: v.array(v.object({
      id: v.string(),
      fullName: v.string(),
      addressLine1: v.string(),
      addressLine2: v.optional(v.string()),
      city: v.string(),
      state: v.string(),
      zipCode: v.string(),
      country: v.string(),
      phone: v.string(),
      isDefault: v.boolean(),
    })),
    role: v.union(v.literal("customer"), v.literal("admin")),
  }).index("by_user", ["userId"]),

  // Admin analytics
  analytics: defineTable({
    date: v.string(), // YYYY-MM-DD format
    totalSales: v.number(),
    totalOrders: v.number(),
    totalCustomers: v.number(),
    topProducts: v.array(v.object({
      productId: v.id("products"),
      sales: v.number(),
    })),
    categoryBreakdown: v.array(v.object({
      category: v.string(),
      sales: v.number(),
    })),
  }).index("by_date", ["date"]),

  // Support tickets
  supportTickets: defineTable({
    userId: v.id("users"),
    orderId: v.optional(v.id("orders")),
    subject: v.string(),
    description: v.string(),
    status: v.union(
      v.literal("open"),
      v.literal("in_progress"),
      v.literal("resolved"),
      v.literal("closed")
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent")
    ),
    assignedTo: v.optional(v.id("users")),
    messages: v.array(v.object({
      senderId: v.id("users"),
      message: v.string(),
      timestamp: v.number(),
      isAdmin: v.boolean(),
    })),
    // New fields for enhanced support system
    ticketNumber: v.optional(v.string()), // Unique auto-generated ticket number
    categoryId: v.optional(v.id("ticketCategories")), // Category reference
    satisfactionRating: v.optional(v.number()), // 1-5 star rating
    satisfactionFeedback: v.optional(v.string()), // Optional feedback text
    createdAt: v.optional(v.number()), // Ticket creation timestamp
    updatedAt: v.optional(v.number()), // Last updated timestamp
    resolvedAt: v.optional(v.number()), // When ticket was resolved
    closedAt: v.optional(v.number()), // When ticket was closed
    slaDeadline: v.optional(v.number()), // SLA deadline timestamp
    isRead: v.optional(v.boolean()), // Whether ticket has been read
    tags: v.optional(v.array(v.string())), // Tags for categorization
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_assigned", ["assignedTo"])
    .index("by_ticket_number", ["ticketNumber"])
    .index("by_priority", ["priority"])
    .index("by_created_at", ["createdAt"]),

  // Ticket categories
  ticketCategories: defineTable({
    name: v.string(),
    description: v.string(),
    isActive: v.boolean(),
    slaHours: v.number(), // SLA in hours
    autoAssignTo: v.optional(v.id("users")), // Auto-assign to specific agent
  })
    .index("by_active", ["isActive"]),

  // Ticket attachments
  ticketAttachments: defineTable({
    ticketId: v.id("supportTickets"),
    messageId: v.optional(v.id("ticketMessages")), // Optional link to specific message
    fileName: v.string(),
    fileSize: v.number(),
    fileType: v.string(),
    storageId: v.id("_storage"), // Reference to stored file
    uploadedBy: v.id("users"),
    uploadedAt: v.number(),
  })
    .index("by_ticket", ["ticketId"])
    .index("by_message", ["messageId"]),

  // Ticket messages (separate table for better querying)
  ticketMessages: defineTable({
    ticketId: v.id("supportTickets"),
    senderId: v.id("users"),
    senderType: v.union(
      v.literal("customer"),
      v.literal("agent"),
      v.literal("system")
    ),
    messageText: v.string(),
    isInternalNote: v.boolean(), // Internal notes only visible to agents
    createdAt: v.number(),
    readAt: v.optional(v.number()), // When message was read
  })
    .index("by_ticket", ["ticketId"])
    .index("by_sender", ["senderId"]),

  // Ticket history for audit trail
  ticketHistory: defineTable({
    ticketId: v.id("supportTickets"),
    actionType: v.string(), // status_change, assignment, priority_change, etc.
    oldValue: v.optional(v.string()),
    newValue: v.optional(v.string()),
    changedBy: v.id("users"),
    changedAt: v.number(),
    fieldName: v.optional(v.string()), // Which field was changed
  })
    .index("by_ticket", ["ticketId"])
    .index("by_changed_by", ["changedBy"]),

  // User notification preferences
  userNotificationPreferences: defineTable({
    userId: v.id("users"),
    emailNotifications: v.boolean(),
    smsNotifications: v.boolean(),
    pushNotifications: v.boolean(),
    inAppNotifications: v.boolean(),
  })
    .index("by_user", ["userId"]),

  // Ticket notifications
  ticketNotifications: defineTable({
    userId: v.id("users"),
    ticketId: v.id("supportTickets"),
    message: v.string(),
    isRead: v.boolean(),
    createdAt: v.number(),
    notificationType: v.union(
      v.literal("sla_warning"),
      v.literal("new_message"),
      v.literal("status_change"),
      v.literal("assignment"),
      v.literal("high_priority")
    ),
  })
    .index("by_user", ["userId"])
    .index("by_ticket", ["ticketId"])
    .index("by_read", ["isRead"]),

  // Email subscriptions for newsletter
  emailSubscriptions: defineTable({
    email: v.string(),
    subscribedAt: v.number(),
    isActive: v.boolean(),
  })
    .index("by_email", ["email"])
    .index("by_active", ["isActive"]),

  // Hero banners for homepage
  heroBanners: defineTable({
    title: v.string(),
    subtitle: v.string(),
    description: v.string(),
    buttonText: v.optional(v.string()),
    buttonUrl: v.optional(v.string()),
    linkedProductId: v.optional(v.id("products")), // Add product linking
    image: v.id("_storage"),
    isActive: v.boolean(),
    displayOrder: v.number(),
    // Analytics fields
    views: v.optional(v.number()),
    clicks: v.optional(v.number()),
    lastModified: v.optional(v.number()),
  })
    .index("by_active", ["isActive"])
    .index("by_order", ["displayOrder"]),

  // Banner analytics tracking
  bannerAnalytics: defineTable({
    bannerId: v.id("heroBanners"),
    date: v.string(), // YYYY-MM-DD format
    views: v.number(),
    clicks: v.number(),
  })
    .index("by_banner", ["bannerId"])
    .index("by_date", ["date"])
    .index("by_banner_date", ["bannerId", "date"]),

  // Homepage sections managed by admin
  homepageSections: defineTable({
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
    displayOrder: v.number(),
    isActive: v.boolean(),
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
  })
    .index("by_active", ["isActive"])
    .index("by_order", ["displayOrder"]),

  // Admin-selected products for homepage sections
  homepageProducts: defineTable({
    sectionId: v.id("homepageSections"),
    productId: v.id("products"),
    displayOrder: v.number(),
    isActive: v.boolean(),
  })
    .index("by_section", ["sectionId"])
    .index("by_section_order", ["sectionId", "displayOrder"]),

  // Promotional cards for homepage
  promotionalCards: defineTable({
    sectionId: v.id("homepageSections"),
    title: v.string(),
    subtitle: v.optional(v.string()),
    description: v.optional(v.string()),
    image: v.id("_storage"),
    backgroundColor: v.optional(v.string()),
    textColor: v.optional(v.string()),
    buttonText: v.optional(v.string()),
    actionType: v.union(
      v.literal("product"),
      v.literal("category"),
      v.literal("external_url")
    ),
    actionValue: v.string(), // product ID, category name, or URL
    displayOrder: v.number(),
    isActive: v.boolean(),
  })
    .index("by_section", ["sectionId"])
    .index("by_section_order", ["sectionId", "displayOrder"]),

  // Analytics reset tracking
  analyticsResets: defineTable({
    timestamp: v.number(),
    performedBy: v.string(),
    note: v.optional(v.string()),
  })
    .index("by_timestamp", ["timestamp"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});