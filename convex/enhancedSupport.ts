import { query, mutation, action } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";

// Get user's support tickets with enhanced data
export const getUserTickets = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const tickets = await ctx.db
      .query("supportTickets")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    // Enhance tickets with additional data
    const enhancedTickets = await Promise.all(
      tickets.map(async (ticket) => {
        // Get order details if linked
        const order = ticket.orderId ? await ctx.db.get(ticket.orderId) : null;
        
        // Get category details
        const category = ticket.categoryId ? await ctx.db.get(ticket.categoryId) : null;
        
        // Get attachment count
        const attachmentCount = ticket.orderId 
          ? await ctx.db.query("ticketAttachments")
              .withIndex("by_ticket", (q) => q.eq("ticketId", ticket._id))
              .collect()
              .then(attachments => attachments.length)
          : 0;
        
        // Get unread message count
        const unreadMessages = ticket.messages.filter(msg => 
          !msg.isAdmin && msg.senderId !== userId
        ).length;

        return {
          ...ticket,
          orderNumber: order ? order.orderNumber : null,
          categoryName: category ? category.name : null,
          attachmentCount,
          unreadMessages,
        };
      })
    );

    return enhancedTickets;
  },
});

// Create support ticket with enhanced features
export const createTicket = mutation({
  args: {
    subject: v.string(),
    description: v.string(),
    orderId: v.optional(v.id("orders")),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent")
    ),
    categoryId: v.optional(v.id("ticketCategories")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Verify order belongs to user if provided
    if (args.orderId) {
      const order = await ctx.db.get(args.orderId);
      if (!order || order.userId !== userId) {
        throw new Error("Order not found or doesn't belong to user");
      }
    }

    // Generate unique ticket number
    const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Get category SLA if category is provided
    let slaDeadline: number | undefined = undefined;
    if (args.categoryId) {
      const category = await ctx.db.get(args.categoryId);
      if (category && category.slaHours) {
        slaDeadline = Date.now() + (category.slaHours * 60 * 60 * 1000);
      }
    }

    const ticketId = await ctx.db.insert("supportTickets", {
      userId,
      orderId: args.orderId,
      subject: args.subject,
      description: args.description,
      status: "open",
      priority: args.priority,
      categoryId: args.categoryId,
      ticketNumber,
      messages: [
        {
          senderId: userId,
          message: args.description,
          timestamp: Date.now(),
          isAdmin: false,
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isRead: false,
      tags: [],
      slaDeadline,
    });

    // Create notification for high priority tickets
    if (args.priority === "high" || args.priority === "urgent") {
      // In a real implementation, you would notify support agents
      console.log(`High priority ticket created: ${ticketNumber}`);
    }

    return ticketId;
  },
});

// Add message to ticket with attachment support
export const addMessage = mutation({
  args: {
    ticketId: v.id("supportTickets"),
    message: v.string(),
    attachments: v.optional(v.array(v.object({
      fileName: v.string(),
      fileType: v.string(),
      fileSize: v.number(),
      storageId: v.id("_storage"),
    }))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket || (ticket.userId !== userId && !(await isAdmin(ctx, userId)))) {
      throw new Error("Ticket not found or access denied");
    }

    // Create message record
    const messageId = await ctx.db.insert("ticketMessages", {
      ticketId: args.ticketId,
      senderId: userId,
      senderType: (await isAdmin(ctx, userId)) ? "agent" : "customer",
      messageText: args.message,
      isInternalNote: false,
      createdAt: Date.now(),
    });

    // Add attachments if provided
    if (args.attachments) {
      for (const attachment of args.attachments) {
        await ctx.db.insert("ticketAttachments", {
          ticketId: args.ticketId,
          messageId,
          fileName: attachment.fileName,
          fileSize: attachment.fileSize,
          fileType: attachment.fileType,
          storageId: attachment.storageId,
          uploadedBy: userId,
          uploadedAt: Date.now(),
        });
      }
    }

    // Update ticket updated timestamp
    await ctx.db.patch(args.ticketId, {
      updatedAt: Date.now(),
    });

    return messageId;
  },
});

// Add internal note (agent only)
export const addInternalNote = mutation({
  args: {
    ticketId: v.id("supportTickets"),
    note: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Check if user is admin/agent
    if (!(await isAdmin(ctx, userId))) {
      throw new Error("Only agents can add internal notes");
    }

    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) {
      throw new Error("Ticket not found");
    }

    // Create internal note
    const noteId = await ctx.db.insert("ticketMessages", {
      ticketId: args.ticketId,
      senderId: userId,
      senderType: "agent",
      messageText: args.note,
      isInternalNote: true,
      createdAt: Date.now(),
    });

    // Update ticket updated timestamp
    await ctx.db.patch(args.ticketId, {
      updatedAt: Date.now(),
    });

    return noteId;
  },
});

// Update ticket status
export const updateTicketStatus = mutation({
  args: {
    ticketId: v.id("supportTickets"),
    status: v.union(
      v.literal("open"),
      v.literal("in_progress"),
      v.literal("resolved"),
      v.literal("closed")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Check admin access
    if (!(await isAdmin(ctx, userId))) {
      throw new Error("Admin access required");
    }

    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) throw new Error("Ticket not found");

    const updates: any = {
      status: args.status,
      updatedAt: Date.now(),
    };

    // Set resolved/closed timestamps
    if (args.status === "resolved" && !ticket.resolvedAt) {
      updates.resolvedAt = Date.now();
    } else if (args.status === "closed" && !ticket.closedAt) {
      updates.closedAt = Date.now();
    }

    await ctx.db.patch(args.ticketId, updates);

    // Add to history
    await ctx.db.insert("ticketHistory", {
      ticketId: args.ticketId,
      actionType: "status_change",
      oldValue: ticket.status,
      newValue: args.status,
      changedBy: userId,
      changedAt: Date.now(),
      fieldName: "status",
    });

    return args.ticketId;
  },
});

// Assign ticket to agent
export const assignTicket = mutation({
  args: {
    ticketId: v.id("supportTickets"),
    assignedTo: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Check admin access
    if (!(await isAdmin(ctx, userId))) {
      throw new Error("Admin access required");
    }

    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) throw new Error("Ticket not found");

    await ctx.db.patch(args.ticketId, {
      assignedTo: args.assignedTo,
      updatedAt: Date.now(),
    });

    // Add to history
    await ctx.db.insert("ticketHistory", {
      ticketId: args.ticketId,
      actionType: "assignment",
      oldValue: ticket.assignedTo ? ticket.assignedTo : undefined,
      newValue: args.assignedTo ? args.assignedTo : undefined,
      changedBy: userId,
      changedAt: Date.now(),
      fieldName: "assignedTo",
    });

    return args.ticketId;
  },
});

// Update ticket priority
export const updateTicketPriority = mutation({
  args: {
    ticketId: v.id("supportTickets"),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Check admin access
    if (!(await isAdmin(ctx, userId))) {
      throw new Error("Admin access required");
    }

    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) throw new Error("Ticket not found");

    await ctx.db.patch(args.ticketId, {
      priority: args.priority,
      updatedAt: Date.now(),
    });

    // Add to history
    await ctx.db.insert("ticketHistory", {
      ticketId: args.ticketId,
      actionType: "priority_change",
      oldValue: ticket.priority,
      newValue: args.priority,
      changedBy: userId,
      changedAt: Date.now(),
      fieldName: "priority",
    });

    // Create notification for high priority tickets
    if (args.priority === "high" || args.priority === "urgent") {
      await createNotification(ctx, ticket.userId, args.ticketId, 
        `Urgent: High priority ticket #${ticket.ticketNumber} created`, 
        "high_priority");
    }

    return args.ticketId;
  },
});

export const markTicketAsRead = mutation({
  args: { ticketId: v.id("supportTickets") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket || ticket.userId !== userId) {
      throw new Error("Ticket not found or access denied");
    }

    // Mark ticket as read
    // if (!ticket.isRead && ticket.userId === userId) {
    //   await ctx.db.patch(args.ticketId, { isRead: true });
    // }

    // Get messages
    const messages = await ctx.db
      .query("ticketMessages")
      .withIndex("by_ticket", (q) => q.eq("ticketId", args.ticketId))
      .order("asc")
      .collect();

    // Get attachments for each message
    const messagesWithAttachments = await Promise.all(
      messages.map(async (message) => {
        const attachments = await ctx.db
          .query("ticketAttachments")
          .withIndex("by_message", (q) => q.eq("messageId", message._id))
          .collect();
        
        return {
          ...message,
          attachments,
        };
      })
    );

    // Get order details if linked
    const order = ticket.orderId ? await ctx.db.get(ticket.orderId) : null;

    // Get category details
    const category = ticket.categoryId ? await ctx.db.get(ticket.categoryId) : null;

    // Get ticket history
    const history = await ctx.db
      .query("ticketHistory")
      .withIndex("by_ticket", (q) => q.eq("ticketId", args.ticketId))
      .order("desc")
      .collect();

    return {
      ...ticket,
      messages: messagesWithAttachments,
      order,
      category,
      history,
    };
  },
});

// Submit satisfaction rating
export const submitSatisfactionRating = mutation({
  args: {
    ticketId: v.id("supportTickets"),
    rating: v.number(),
    feedback: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket || ticket.userId !== userId) {
      throw new Error("Ticket not found or access denied");
    }

    // Can only rate resolved tickets
    if (ticket.status !== "resolved") {
      throw new Error("Can only rate resolved tickets");
    }

    // Validate rating (1-5)
    if (args.rating < 1 || args.rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }

    await ctx.db.patch(args.ticketId, {
      satisfactionRating: args.rating,
      satisfactionFeedback: args.feedback,
      updatedAt: Date.now(),
    });

    return args.ticketId;
  },
});

// Get ticket details with messages and attachments
export const getTicketDetails = query({
  args: { ticketId: v.id("supportTickets") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket || (ticket.userId !== userId && !(await isAdmin(ctx, userId)))) {
      throw new Error("Ticket not found or access denied");
    }

    // Mark ticket as read
    // if (!ticket.isRead && ticket.userId === userId) {
    //   await ctx.db.patch(args.ticketId, { isRead: true });
    // }

    // Get messages
    const messages = await ctx.db
      .query("ticketMessages")
      .withIndex("by_ticket", (q) => q.eq("ticketId", args.ticketId))
      .order("asc")
      .collect();

    // Get attachments for each message
    const messagesWithAttachments = await Promise.all(
      messages.map(async (message) => {
        const attachments = await ctx.db
          .query("ticketAttachments")
          .withIndex("by_message", (q) => q.eq("messageId", message._id))
          .collect();
        
        return {
          ...message,
          attachments,
        };
      })
    );

    // Get order details if linked
    const order = ticket.orderId ? await ctx.db.get(ticket.orderId) : null;

    // Get category details
    const category = ticket.categoryId ? await ctx.db.get(ticket.categoryId) : null;

    // Get ticket history
    const history = await ctx.db
      .query("ticketHistory")
      .withIndex("by_ticket", (q) => q.eq("ticketId", args.ticketId))
      .order("desc")
      .collect();

    return {
      ...ticket,
      messages: messagesWithAttachments,
      order,
      category,
      history,
    };
  },
});

// Get ticket analytics
export const getTicketAnalytics = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Check admin access
    if (!(await isAdmin(ctx, userId))) {
      throw new Error("Admin access required");
    }

    // Get all tickets
    const tickets = await ctx.db.query("supportTickets").collect();

    // Calculate analytics
    const totalTickets = tickets.length;
    const statusBreakdown = {
      open: tickets.filter(t => t.status === "open").length,
      in_progress: tickets.filter(t => t.status === "in_progress").length,
      resolved: tickets.filter(t => t.status === "resolved").length,
      closed: tickets.filter(t => t.status === "closed").length,
    };

    const priorityBreakdown = {
      low: tickets.filter(t => t.priority === "low").length,
      medium: tickets.filter(t => t.priority === "medium").length,
      high: tickets.filter(t => t.priority === "high").length,
      urgent: tickets.filter(t => t.priority === "urgent").length,
    };

    // Average satisfaction score
    const ratedTickets = tickets.filter(t => t.satisfactionRating !== undefined);
    const avgSatisfaction = ratedTickets.length > 0 
      ? ratedTickets.reduce((sum, t) => sum + (t.satisfactionRating || 0), 0) / ratedTickets.length
      : 0;

    // Tickets by category
    const categoryBreakdown: Record<string, number> = {};
    for (const ticket of tickets) {
      const categoryName = ticket.categoryId ? 
        (await ctx.db.get(ticket.categoryId))?.name || "Uncategorized" : 
        "Uncategorized";
      categoryBreakdown[categoryName] = (categoryBreakdown[categoryName] || 0) + 1;
    }

    return {
      totalTickets,
      statusBreakdown,
      priorityBreakdown,
      avgSatisfaction: Math.round(avgSatisfaction * 10) / 10,
      categoryBreakdown,
    };
  },
});

// Helper function to check if user is admin
async function isAdmin(ctx: any, userId: string) {
  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .unique();

  return profile && profile.role === "admin";
}

// Helper function to create notification
async function createNotification(ctx: any, userId: string, ticketId: string, message: string, type: string) {
  await ctx.db.insert("ticketNotifications", {
    userId,
    ticketId,
    message,
    isRead: false,
    createdAt: Date.now(),
    notificationType: type,
  });
}