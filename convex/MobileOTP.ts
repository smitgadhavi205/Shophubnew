import { ConvexError } from "convex/values";
import { GenericId } from "convex/values";
import { MutationCtx, QueryCtx } from "./_generated/server";

// Simple mobile OTP implementation using console logging for development
// In production, you would replace this with actual SMS sending service

type User = {
  _id: GenericId<"users">;
  email: string | null;
  phone: string | null;
  emailVerified: boolean | null;
  phoneVerified: boolean | null;
};

export const MobileOTP = {
  id: "mobile-otp",
  name: "Mobile OTP",
  
  /**
   * Generate a 6-digit verification code
   */
  async generateVerificationToken() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  },
  
  /**
   * Send verification code to mobile number
   * In production, replace this with actual SMS service
   */
  async sendVerificationRequest({ 
    identifier: phone, 
    token,
    user 
  }: { 
    identifier: string; 
    token: string;
    user?: User | null;
  }) {
    // For development purposes, log the verification code to console
    // In production, replace this with actual SMS sending
    console.log(`Mobile verification code for ${phone}: ${token}`);
    
    // You can also show this in a toast notification for development
    // The user would need to check the console for the verification code
    
    // In production, you would replace this with actual SMS service like Twilio:
    // const accountSid = process.env.TWILIO_ACCOUNT_SID;
    // const authToken = process.env.TWILIO_AUTH_TOKEN;
    // const client = require('twilio')(accountSid, authToken);
    // 
    // await client.messages.create({
    //   body: `Your ShopHub verification code is: ${token}`,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to: phone
    // });
    
    // Simulate successful SMS sending
    return Promise.resolve();
  },
  
  /**
   * Verify the code entered by the user
   */
  async verifyCode(ctx: MutationCtx, phone: string, code: string) {
    // In a real implementation, you would check the code against stored values
    // For this example, we'll just return true to simulate successful verification
    return true;
  },
  
  /**
   * Create or update user with phone number
   */
  async upsertUserByPhone(ctx: MutationCtx, phone: string): Promise<GenericId<"users">> {
    // Check if user already exists with this phone number
    const existingUser = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("phone"), phone))
      .unique();
      
    if (existingUser) {
      return existingUser._id;
    }
    
    // Create new user
    const userId = await ctx.db.insert("users", {
      phone,
      name: `User ${phone}`,
    });
    
    return userId;
  },
  
  /**
   * Get user by phone number
   */
  async getUserByPhone(ctx: QueryCtx, phone: string) {
    return await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("phone"), phone))
      .unique();
  }
};