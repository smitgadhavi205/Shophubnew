// Migration 002: Fix Support Tickets Schema
// This migration adds the missing createdAt field to existing support tickets

import { internalMutation } from "../_generated/server";

export const fixSupportTicketsSchema = internalMutation({
  handler: async (ctx) => {
    // Get all support tickets
    const tickets = await ctx.db.query("supportTickets").collect();
    
    // Update each ticket to add the missing createdAt field
    for (const ticket of tickets) {
      // Only update tickets that don't have createdAt field
      if (ticket.createdAt === undefined) {
        // Use the timestamp of the first message or current time as createdAt
        const createdAt = ticket.messages && ticket.messages.length > 0 
          ? ticket.messages[0].timestamp 
          : Date.now();
          
        await ctx.db.patch(ticket._id, {
          createdAt: createdAt,
          updatedAt: createdAt, // Also ensure updatedAt is set
        });
      }
    }
    
    return `Fixed ${tickets.length} support tickets`;
  },
});