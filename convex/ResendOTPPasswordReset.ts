import Resend from "@auth/core/providers/resend";

// Simple password reset implementation using console logging for development
// In production, you would replace this with actual email sending service like Resend
export const ResendOTPPasswordReset = Resend({
  id: "resend-otp",
  apiKey: process.env.AUTH_RESEND_KEY || "development-key",
  async generateVerificationToken() {
    // Generate a simple 6-digit code for development
    return Math.floor(100000 + Math.random() * 900000).toString();
  },
  async sendVerificationRequest({ identifier: email, provider, token }) {
    // For development purposes, log the reset code to console
    // In production, replace this with actual email sending
    console.log(`Password reset code for ${email}: ${token}`);
    
    // You can also show this in a toast notification for development
    // The user would need to check the console for the reset code
    
    // In production, you would replace this with:
    // const resend = new ResendAPI(provider.apiKey);
    // const { error } = await resend.emails.send({
    //   from: "ShopHub <noreply@shophub.com>",
    //   to: [email],
    //   subject: `Reset your password in ShopHub`,
    //   html: `<p>Your password reset code is: <strong>${token}</strong></p>
    //          <p>This code will expire in 10 minutes.</p>`,
    // });
    // 
    // if (error) {
    //   throw new Error("Could not send email");
    // }
    
    // Simulate successful email sending
    return Promise.resolve();
  },
});