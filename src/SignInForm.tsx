"use client";
import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { toast } from "sonner";

type FormFlow = "signIn" | "signUp" | "forgotPassword" | { email: string; step: "resetVerification" };

export function SignInForm() {
  const { signIn } = useAuthActions();
  const [flow, setFlow] = useState<FormFlow>("signIn");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    
    try {
      if (flow === "forgotPassword") {
        formData.set("flow", "reset");
        await signIn("password", formData);
        const email = formData.get("email") as string;
        setFlow({ email, step: "resetVerification" });
        toast.success("Password reset code sent! Check the console for the code (development mode).");
      } else if (typeof flow === "object" && flow.step === "resetVerification") {
        formData.set("flow", "reset-verification");
        formData.set("email", flow.email);
        await signIn("password", formData);
        toast.success("Password reset successful! You can now sign in with your new password.");
        setFlow("signIn");
      } else {
        const flowString = typeof flow === "string" ? flow : "signIn";
        formData.set("flow", flowString);
        await signIn("password", formData);
      }
    } catch (error: any) {
      let toastTitle = "";
      if (error.message.includes("Invalid password")) {
        toastTitle = "Invalid password. Please try again.";
      } else if (error.message.includes("Invalid code")) {
        toastTitle = "Invalid reset code. Please try again.";
      } else if (flow === "forgotPassword") {
        toastTitle = "Could not send reset code. Please check your email address.";
      } else {
        toastTitle =
          flow === "signIn"
            ? "Could not sign in, did you mean to sign up?"
            : "Could not sign up, did you mean to sign in?";
      }
      toast.error(toastTitle);
    } finally {
      setSubmitting(false);
    }
  };

  // Forgot Password Form
  if (flow === "forgotPassword") {
    return (
      <div className="w-full">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Reset Password</h2>
          <p className="text-gray-600 mt-2">Enter your email address and we'll send you a reset code</p>
        </div>
        <form className="flex flex-col gap-form-field" onSubmit={handleSubmit}>
          <input
            className="auth-input-field"
            type="email"
            name="email"
            placeholder="Email"
            required
          />
          <button className="auth-button" type="submit" disabled={submitting}>
            {submitting ? "Sending..." : "Send Reset Code"}
          </button>
          <button
            type="button"
            className="text-center text-sm text-primary hover:text-primary-hover hover:underline font-medium cursor-pointer"
            onClick={() => setFlow("signIn")}
          >
            Back to Sign In
          </button>
        </form>
      </div>
    );
  }

  // Reset Verification Form
  if (typeof flow === "object" && flow.step === "resetVerification") {
    return (
      <div className="w-full">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Enter Reset Code</h2>
          <p className="text-gray-600 mt-2">Enter the code sent to {flow.email}</p>
          <p className="text-sm text-orange-600 mt-1">Development: Check the browser console for the reset code</p>
        </div>
        <form className="flex flex-col gap-form-field" onSubmit={handleSubmit}>
          <input
            className="auth-input-field"
            type="text"
            name="code"
            placeholder="Reset Code"
            required
          />
          <input
            className="auth-input-field"
            type="password"
            name="newPassword"
            placeholder="New Password"
            required
          />
          <button className="auth-button" type="submit" disabled={submitting}>
            {submitting ? "Resetting..." : "Reset Password"}
          </button>
          <button
            type="button"
            className="text-center text-sm text-primary hover:text-primary-hover hover:underline font-medium cursor-pointer"
            onClick={() => setFlow("forgotPassword")}
          >
            Back to Email Entry
          </button>
        </form>
      </div>
    );
  }

  // Sign In/Sign Up Form
  return (
    <div className="w-full">
      <form
        className="flex flex-col gap-form-field"
        onSubmit={handleSubmit}
      >
        <input
          className="auth-input-field"
          type="email"
          name="email"
          placeholder="Email"
          required
        />
        <input
          className="auth-input-field"
          type="password"
          name="password"
          placeholder="Password"
          required
        />
        <button className="auth-button" type="submit" disabled={submitting}>
          {submitting ? "Please wait..." : (flow === "signIn" ? "Sign in" : "Sign up")}
        </button>
        
        {/* Forgot Password Link - only show on sign in */}
        {flow === "signIn" && (
          <button
            type="button"
            className="text-center text-sm text-primary hover:text-primary-hover hover:underline font-medium cursor-pointer"
            onClick={() => setFlow("forgotPassword")}
          >
            Forgot your password?
          </button>
        )}
        
        <div className="text-center text-sm text-secondary">
          <span>
            {flow === "signIn"
              ? "Don't have an account? "
              : "Already have an account? "}
          </span>
          <button
            type="button"
            className="text-primary hover:text-primary-hover hover:underline font-medium cursor-pointer"
            onClick={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}
          >
            {flow === "signIn" ? "Sign up instead" : "Sign in instead"}
          </button>
        </div>
      </form>
      <div className="flex items-center justify-center my-3">
        <hr className="my-4 grow border-gray-200" />
        <span className="mx-4 text-secondary">or</span>
        <hr className="my-4 grow border-gray-200" />
      </div>
      <button className="auth-button" onClick={() => void signIn("anonymous")}>
        Sign in anonymously
      </button>
    </div>
  );
}
