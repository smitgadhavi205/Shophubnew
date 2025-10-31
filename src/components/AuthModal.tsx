import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { toast } from "sonner";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess?: () => void;
  initialView?: 'signIn' | 'signUp'; // Add this to show context
}

type FormFlow = "signIn" | "signUp" | "forgotPassword" | { email: string; step: "resetVerification" };

export function AuthModal({ isOpen, onClose, onAuthSuccess, initialView = 'signIn' }: AuthModalProps) {
  const { signIn } = useAuthActions();
  const [flow, setFlow] = useState<FormFlow>(initialView);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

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
        toast.success(flow === "signIn" ? "Signed in successfully!" : "Account created successfully!");
        onAuthSuccess?.();
        onClose();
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
            ? "Could not sign in. Please check your credentials or sign up."
            : "Could not sign up. Please try a different email or sign in.";
      }
      toast.error(toastTitle);
    } finally {
      setSubmitting(false);
    }
  };

  // Forgot Password Form
  if (flow === "forgotPassword") {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Reset Password</h2>
              <button 
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-600">Enter your email address and we'll send you a reset code</p>
            </div>
            
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type="email"
                  name="email"
                  placeholder="Email"
                  required
                />
              </div>
              
              <div className="flex gap-3">
                <button 
                  type="button"
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  onClick={() => setFlow("signIn")}
                >
                  Back
                </button>
                <button 
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                  type="submit" 
                  disabled={submitting}
                >
                  {submitting ? "Sending..." : "Send Reset Code"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Reset Verification Form
  if (typeof flow === "object" && flow.step === "resetVerification") {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Enter Reset Code</h2>
              <button 
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-600">Enter the code sent to {flow.email}</p>
              <p className="text-sm text-orange-600 mt-1">Development: Check the browser console for the reset code</p>
            </div>
            
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type="text"
                  name="code"
                  placeholder="Reset Code"
                  required
                />
              </div>
              <div>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type="password"
                  name="newPassword"
                  placeholder="New Password"
                  required
                />
              </div>
              
              <div className="flex gap-3">
                <button 
                  type="button"
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  onClick={() => setFlow("forgotPassword")}
                >
                  Back
                </button>
                <button 
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                  type="submit" 
                  disabled={submitting}
                >
                  {submitting ? "Resetting..." : "Reset Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Sign In/Sign Up Form
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              {flow === "signIn" ? "Sign In" : "Sign Up"}
            </h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Context message for users trying to access protected features */}
          {initialView === "signIn" && (
            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                Sign in to access your cart, place orders, and get support.
              </p>
            </div>
          )}
          
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <input
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="email"
                name="email"
                placeholder="Email"
                required
              />
            </div>
            <div>
              <input
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="password"
                name="password"
                placeholder="Password"
                required
              />
            </div>
            
            <button 
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
              type="submit" 
              disabled={submitting}
            >
              {submitting ? "Please wait..." : (flow === "signIn" ? "Sign in" : "Sign up")}
            </button>
            
            {/* Forgot Password Link - only show on sign in */}
            {flow === "signIn" && (
              <button
                type="button"
                className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
                onClick={() => setFlow("forgotPassword")}
              >
                Forgot your password?
              </button>
            )}
            
            <div className="text-center text-sm text-gray-600">
              <span>
                {flow === "signIn"
                  ? "Don't have an account? "
                  : "Already have an account? "}
              </span>
              <button
                type="button"
                className="text-blue-600 hover:text-blue-800 font-medium"
                onClick={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}
              >
                {flow === "signIn" ? "Sign up" : "Sign in"}
              </button>
            </div>
          </form>
          
          <div className="flex items-center justify-center my-4">
            <hr className="flex-1 border-gray-200" />
            <span className="mx-4 text-gray-500 text-sm">or</span>
            <hr className="flex-1 border-gray-200" />
          </div>
          
          <button 
            className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            onClick={() => {
              void signIn("anonymous");
              onAuthSuccess?.();
              onClose();
            }}
          >
            Sign in anonymously
          </button>
        </div>
      </div>
    </div>
  );
}