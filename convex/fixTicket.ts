import { internalMutation } from "./_generated/server";

export const fixTicket = internalMutation({
  handler: async (ctx) => {
    // Get the specific ticket that's causing the issue
    const ticketId = "kn73jg33dqmaw8ptm787er51ss7sarap";
    const ticket: any = await ctx.db.get(ticketId as any);
    
    if (ticket && ticket.createdAt === undefined) {
      // Use the timestamp of the first message or current time as createdAt
      const createdAt = ticket.messages && ticket.messages.length > 0 
        ? ticket.messages[0].timestamp 
        : Date.now();
        
      await ctx.db.patch(ticketId as any, {
        createdAt: createdAt,
        updatedAt: createdAt, // Also ensure updatedAt is set
      });
      
      return `Fixed ticket ${ticketId}`;
    }
    
    return `Ticket ${ticketId} already has createdAt field or doesn't exist`;
  },
});