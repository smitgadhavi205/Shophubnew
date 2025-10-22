import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Subscribe an email to the newsletter
export const subscribeEmail = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if email already exists
    const existingSubscription = await ctx.db
      .query("emailSubscriptions")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();
      
    if (existingSubscription) {
      if (existingSubscription.isActive) {
        throw new Error("This email is already subscribed to our newsletter.");
      } else {
        // Re-activate the subscription
        await ctx.db.patch(existingSubscription._id, {
          isActive: true,
          subscribedAt: Date.now(),
        });
        return existingSubscription._id;
      }
    }

    // Create new subscription
    const subscriptionId = await ctx.db.insert("emailSubscriptions", {
      email: args.email,
      subscribedAt: Date.now(),
      isActive: true,
    });

    return subscriptionId;
  },
});

// Get all active email subscriptions (for admin use)
export const getActiveSubscriptions = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("emailSubscriptions")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();
  },
});

// Unsubscribe an email
export const unsubscribeEmail = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const subscription = await ctx.db
      .query("emailSubscriptions")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();
      
    if (!subscription) {
      throw new Error("Email not found in our subscription list.");
    }
    
    await ctx.db.patch(subscription._id, {
      isActive: false,
    });
    
    return subscription._id;
  },
});