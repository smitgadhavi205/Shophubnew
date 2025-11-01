// @ts-nocheck
import { query, mutation, action, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api, internal } from "./_generated/api";

// Create order
export const createOrder = mutation({
  args: {
    items: v.array(v.object({
      productId: v.id("products"),
      quantity: v.number(),
      // Add size option to order items
      size: v.optional(v.string()),
    })),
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
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Calculate total and prepare order items
    let totalAmount = 0;
    const orderItems = [];

    for (const item of args.items) {
      const product = await ctx.db.get(item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);
      
      // Check inventory based on product type
      if (product.category === "Clothing" && item.size && product.sizeOptions) {
        // For clothing products with size options, check size-specific inventory
        const sizeOption = product.sizeOptions.find(option => option.size === item.size);
        if (!sizeOption) {
          throw new Error(`Selected size ${item.size} is not available for ${product.name}`);
        }
        
        if (sizeOption.quantity < item.quantity) {
          throw new Error(`Insufficient inventory for size ${item.size} of ${product.name}`);
        }
      } else if (product.inventory < item.quantity) {
        throw new Error(`Insufficient inventory for ${product.name}`);
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        productId: item.productId,
        productName: product.name,
        price: product.price,
        quantity: item.quantity,
        // Add size to order items
        size: item.size,
      });

      // Update inventory based on product type
      if (product.category === "Clothing" && item.size && product.sizeOptions) {
        // For clothing products, update size-specific inventory
        const updatedSizeOptions = product.sizeOptions.map(option => 
          option.size === item.size 
            ? { ...option, quantity: option.quantity - item.quantity } 
            : option
        );
        
        await ctx.db.patch(item.productId, {
          sizeOptions: updatedSizeOptions,
          // Also update overall inventory
          inventory: product.inventory - item.quantity,
        });
      } else {
        // For non-clothing products, update overall inventory
        await ctx.db.patch(item.productId, {
          inventory: product.inventory - item.quantity,
        });
      }
    }

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create order
    const orderId = await ctx.db.insert("orders", {
      userId,
      orderNumber,
      items: orderItems,
      totalAmount,
      shippingAddress: args.shippingAddress,
      paymentMethod: args.paymentMethod,
      paymentStatus: "pending",
      orderStatus: "pending",
      estimatedDelivery: Date.now() + (7 * 24 * 60 * 60 * 1000), // 7 days from now
    });

    // Clear cart after successful order
    await ctx.runMutation(api.cart.clearCart, {});

    return { orderId, orderNumber };
  },
});

// Get user orders
export const getUserOrders = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    return orders;
  },
});

// Get user's delivered orders for review
export const getDeliveredOrdersForReview = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("orderStatus"), "delivered"))
      .order("desc")
      .collect();

    // Get existing reviews to filter out already reviewed items
    const allReviews = await ctx.db
      .query("reviews")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const reviewedItems = new Set(
      allReviews.map(review => `${review.orderId}-${review.productId}`)
    );

    // Filter out items that have already been reviewed
    const ordersWithReviewableItems = orders.map(order => ({
      ...order,
      reviewableItems: order.items.filter(item => 
        !reviewedItems.has(`${order._id}-${item.productId}`)
      ),
    })).filter(order => order.reviewableItems.length > 0);

    return ordersWithReviewableItems;
  },
});

// Get order by ID
export const getOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const order = await ctx.db.get(args.orderId);
    if (!order || order.userId !== userId) {
      throw new Error("Order not found");
    }

    return order;
  },
});

// Admin: Get all orders
export const getAllOrders = query({
  args: {
    status: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let orders;

    if (args.status) {
      orders = await ctx.db
        .query("orders")
        .withIndex("by_status", (q) => q.eq("orderStatus", args.status as any))
        .order("desc")
        .take(args.limit || 50);
    } else {
      orders = await ctx.db
        .query("orders")
        .order("desc")
        .take(args.limit || 50);
    }

    // Get user details for each order
    const ordersWithUsers = await Promise.all(
      orders.map(async (order) => {
        const user = await ctx.db.get(order.userId);
        return {
          ...order,
          user: user ? { email: user.email, name: user.name } : null,
        };
      })
    );

    return ordersWithUsers;
  },
});

// Admin: Update order status
export const updateOrderStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("processing"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    trackingNumber: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");
    
    const updates: any = { orderStatus: args.status };
    
    if (args.trackingNumber) {
      updates.trackingNumber = args.trackingNumber;
    }

    // If order is being marked as delivered, update purchase counts
    if (args.status === "delivered" && order.orderStatus !== "delivered") {
      for (const item of order.items) {
        const product = await ctx.db.get(item.productId);
        if (product) {
          await ctx.db.patch(item.productId, {
            purchaseCount: (product.purchaseCount || 0) + item.quantity,
          });
        }
      }
    }

    await ctx.db.patch(args.orderId, updates);
  },
});

// Create Razorpay order (Mock implementation for development)
export const createRazorpayOrder: any = action({
  args: {
    orderId: v.id("orders"),
    amount: v.number(), // Amount in paise
  },
  handler: async (ctx, args): Promise<any> => {
    const order: any = await ctx.runQuery(api.orders.getOrder, { orderId: args.orderId });
    if (!order) throw new Error("Order not found");

    // For development, create a mock Razorpay order
    // In production, you would use the actual Razorpay SDK
    const mockRazorpayOrder: any = {
      id: `order_${Math.random().toString(36).substr(2, 14)}`,
      entity: "order",
      amount: args.amount,
      amount_paid: 0,
      amount_due: args.amount,
      currency: "INR",
      receipt: `order_${order.orderNumber}`,
      status: "created",
      attempts: 0,
      notes: {
        orderId: args.orderId,
        orderNumber: order.orderNumber,
      },
      created_at: Math.floor(Date.now() / 1000)
    };

    // Store Razorpay order ID in our database
    await ctx.runMutation(internal.orders.updateRazorpayOrderId, {
      orderId: args.orderId,
      razorpayOrderId: mockRazorpayOrder.id,
    });

    return mockRazorpayOrder;
  },
});

// Verify Razorpay payment (Simplified for development)
export const verifyRazorpayPayment = mutation({
  args: {
    orderId: v.id("orders"),
    razorpayOrderId: v.string(),
    razorpayPaymentId: v.string(),
    razorpaySignature: v.string(),
  },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");

    // For development, we'll simulate successful payment verification
    // In production, you would verify the signature with Razorpay's webhook secret
    const isSignatureValid = true; // Mock verification

    if (isSignatureValid) {
      // Update payment status
      await ctx.db.patch(args.orderId, {
        paymentStatus: "paid" as const,
        orderStatus: "confirmed" as const,
        razorpayPaymentId: args.razorpayPaymentId,
        razorpayOrderId: args.razorpayOrderId,
      } as any);

      return { success: true, message: "Payment verified successfully" };
    } else {
      // Mark payment as failed
      await ctx.db.patch(args.orderId, {
        paymentStatus: "failed" as const,
      });

      return { success: false, message: "Payment verification failed" };
    }
  },
});

// Internal: Update Razorpay order ID
export const updateRazorpayOrderId = internalMutation({
  args: {
    orderId: v.id("orders"),
    razorpayOrderId: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orderId, {
      razorpayOrderId: args.razorpayOrderId,
    } as any);
  },
});

// Internal: Update payment status
export const updatePaymentStatus = internalMutation({
  args: {
    orderId: v.id("orders"),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed"),
      v.literal("refunded")
    ),
    paymentIntentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const updates: any = { paymentStatus: args.paymentStatus };
    
    if (args.paymentIntentId) {
      updates.stripePaymentIntentId = args.paymentIntentId;
    }

    // Auto-confirm order when payment is successful
    if (args.paymentStatus === "paid") {
      updates.orderStatus = "confirmed";
    }

    await ctx.db.patch(args.orderId, updates);
  },
});
