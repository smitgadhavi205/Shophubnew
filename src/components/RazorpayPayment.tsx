import { useEffect, useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { toast } from 'sonner';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface RazorpayPaymentProps {
  orderId: string;
  amount: number;
  userInfo: {
    name: string;
    email: string;
    phone: string;
  };
  onSuccess: (paymentData: any) => void;
  onError: (error: any) => void;
  disabled?: boolean;
}

export function RazorpayPayment({ 
  orderId, 
  amount, 
  userInfo, 
  onSuccess, 
  onError,
  disabled = false 
}: RazorpayPaymentProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  
  const createRazorpayOrder = useMutation(api.orders.createRazorpayOrder);
  const verifyRazorpayPayment = useMutation(api.orders.verifyRazorpayPayment);

  useEffect(() => {
    // Load Razorpay script
    const loadRazorpayScript = () => {
      return new Promise((resolve) => {
        if (window.Razorpay) {
          setScriptLoaded(true);
          resolve(true);
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => {
          setScriptLoaded(true);
          resolve(true);
        };
        script.onerror = () => {
          console.error('Failed to load Razorpay script');
          resolve(false);
        };
        document.body.appendChild(script);
      });
    };

    loadRazorpayScript();
  }, []);

  const handlePayment = async () => {
    if (!scriptLoaded) {
      toast.error('Payment system is loading. Please try again.');
      return;
    }

    setIsLoading(true);
    
    try {
      // For demo purposes, we'll simulate successful payment
      // In production, you would integrate with actual Razorpay
      toast.success('Demo: Payment simulation started');
      
      // Simulate payment processing delay
      setTimeout(async () => {
        try {
          // Mock successful payment response
          const mockResponse = {
            razorpay_order_id: `order_${Math.random().toString(36).substr(2, 14)}`,
            razorpay_payment_id: `pay_${Math.random().toString(36).substr(2, 14)}`,
            razorpay_signature: `signature_${Math.random().toString(36).substr(2, 14)}`
          };

          // Verify payment (this will always succeed in demo mode)
          const verification = await verifyRazorpayPayment({
            orderId: orderId as any,
            razorpayOrderId: mockResponse.razorpay_order_id,
            razorpayPaymentId: mockResponse.razorpay_payment_id,
            razorpaySignature: mockResponse.razorpay_signature,
          });

          if (verification.success) {
            toast.success('Payment successful!');
            onSuccess(mockResponse);
          } else {
            toast.error('Payment verification failed');
            onError(new Error('Payment verification failed'));
          }
        } catch (error) {
          console.error('Payment verification error:', error);
          toast.error('Payment verification failed');
          onError(error);
        } finally {
          setIsLoading(false);
        }
      }, 2000); // 2 second delay to simulate processing
      
    } catch (error: any) {
      console.error('Payment initialization error:', error);
      toast.error(error.message || 'Failed to initialize payment');
      onError(error);
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={disabled || isLoading || !scriptLoaded}
      className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-semibold flex items-center justify-center gap-2"
    >
      {isLoading ? (
        <>
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          Processing Payment...
        </>
      ) : !scriptLoaded ? (
        'Loading Payment System...'
      ) : (
        <>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Pay ₹{amount.toFixed(2)}
        </>
      )}
    </button>
  );
}