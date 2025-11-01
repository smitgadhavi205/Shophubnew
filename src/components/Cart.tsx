import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { RazorpayPayment } from "./RazorpayPayment";
import { formatPrice } from "../lib/utils";

export function Cart() {
  const cartItems = useQuery(api.cart.getCartItems) || [];
  const cartTotal = useQuery(api.cart.getCartTotal);
  const userProfile = useQuery(api.userProfile.getUserProfile);
  const loggedInUser = useQuery(api.auth.loggedInUser);
  
  const updateQuantity = useMutation(api.cart.updateCartItemQuantity);
  const removeFromCart = useMutation(api.cart.removeFromCart);
  const createOrder = useMutation(api.orders.createOrder);
  
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [orderCreated, setOrderCreated] = useState<{orderId: string, orderNumber: string} | null>(null);

  // Check if user is authenticated
  const isAuthenticated = !!loggedInUser;

  const handleQuantityChange = async (itemId: string, newQuantity: number, maxInventory: number) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to manage your cart");
      return;
    }
    
    if (newQuantity > maxInventory) {
      toast.error(`Only ${maxInventory} items available in stock`);
      return;
    }
    if (newQuantity < 1) {
      toast.error("Quantity cannot be less than 1");
      return;
    }
    try {
      await updateQuantity({ itemId: itemId as any, quantity: newQuantity });
    } catch (error: any) {
      toast.error(error.message || "Failed to update quantity");
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to manage your cart");
      return;
    }
    
    try {
      await removeFromCart({ itemId: itemId as any });
      toast.success("Item removed from cart");
    } catch (error) {
      toast.error("Failed to remove item");
    }
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to place an order");
      return;
    }
    
    if (!selectedAddress) {
      toast.error("Please select a shipping address");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setIsCheckingOut(true);
    try {
      const address = userProfile?.addresses.find((addr: any) => addr.id === selectedAddress);
      if (!address) {
        toast.error("Selected address not found");
        setIsCheckingOut(false);
        return;
      }

      const orderItems = cartItems.map((item: any) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));

      // Validate items before creating order
      if (orderItems.length === 0) {
        toast.error("No items to order");
        setIsCheckingOut(false);
        return;
      }

      // Remove the 'id' and 'isDefault' fields from the address before sending
      const { id, isDefault, ...shippingAddress } = address;
      
      const result = await createOrder({
        items: orderItems,
        shippingAddress,
        paymentMethod,
      });

      if (result && result.orderNumber) {
        if (paymentMethod === "razorpay") {
          // Set order for Razorpay payment
          setOrderCreated({ orderId: result.orderId, orderNumber: result.orderNumber });
          toast.success(`Order created! Please complete payment.`);
        } else if (paymentMethod === "cod") {
          // Cash on delivery - order is complete
          toast.success(`Order placed successfully! Order #${result.orderNumber}`);
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        } else {
          toast.success(`Order created successfully! Order #${result.orderNumber}`);
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        }
      } else {
        toast.error("Order was not created properly");
      }
    } catch (error: any) {
      console.error("Order creation error:", error);
      toast.error(error.message || "Failed to create order. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handlePaymentSuccess = (paymentData: any) => {
    toast.success("Payment completed successfully!");
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  const handlePaymentError = (error: any) => {
    console.error("Payment error:", error);
    toast.error("Payment failed. Please try again.");
  };

  // Show a message for unauthenticated users
  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l-1.5 6m0 0h9m-9 0V19a2 2 0 002 2h7a2 2 0 002-2v-.5" />
          </svg>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Sign in to view your cart</h2>
          <p className="text-gray-600 mb-6">Please sign in to manage your cart and place orders.</p>
          <button
            onClick={() => {
              // This would typically trigger the auth modal in the parent component
              const event = new CustomEvent('openAuthModal', { detail: 'signIn' });
              window.dispatchEvent(event);
            }}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l-1.5 6m0 0h9m-9 0V19a2 2 0 002 2h7a2 2 0 002-2v-.5" />
          </svg>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-600">Add some products to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md">
            {cartItems.map((item: any) => (
              <div key={item._id} className="p-6 border-b border-gray-200 last:border-b-0">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden">
                    {item.product?.imageUrls?.[0] ? (
                      <img
                        src={item.product.imageUrls[0]}
                        alt={item.product.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        No Image
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{item.product?.name}</h3>
                    <p className="text-sm text-gray-600">{item.product?.brand}</p>
                    {/* Display size for clothing products */}
                    {item.size && (
                      <p className="text-sm text-gray-500">Size: <span className="font-medium">{item.size}</span></p>
                    )}
                    <p className="text-lg font-bold text-gray-900 mt-1">{formatPrice(item.product?.price || 0)}</p>
                    {item.product && item.product.inventory === 0 && (
                      <p className="text-sm text-red-600 font-medium mt-1">Out of Stock</p>
                    )}
                    {item.product && item.product.inventory > 0 && item.product.inventory < 10 && (
                      <p className="text-sm text-orange-600 font-medium mt-1">Only {item.product.inventory} left</p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-gray-300 rounded-lg">
                      <button
                        onClick={() => handleQuantityChange(item._id, item.quantity - 1, item.product?.inventory || 0)}
                        className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={item.quantity <= 1 || (item.product?.inventory || 0) === 0}
                      >
                        -
                      </button>
                      <span className="px-3 py-1 border-x border-gray-300 min-w-[3rem] text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item._id, item.quantity + 1, item.product?.inventory || 0)}
                        className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={item.quantity >= (item.product?.inventory || 0) || (item.product?.inventory || 0) === 0}
                      >
                        +
                      </button>
                    </div>
                    {(item.product?.inventory || 0) === 0 && (
                      <span className="text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded">Out of Stock</span>
                    )}
                    
                    <button
                      onClick={() => handleRemoveItem(item._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span>Subtotal ({cartTotal?.itemCount} items)</span>
                <span>{formatPrice(cartTotal?.total || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{formatPrice(cartTotal?.total || 0)}</span>
              </div>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Shipping Address
              </label>
              <select
                value={selectedAddress}
                onChange={(e) => setSelectedAddress(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select an address</option>
                {userProfile?.addresses.map((address: any) => (
                  <option key={address.id} value={address.id}>
                    {address.fullName} - {address.addressLine1}, {address.city}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="razorpay">Razorpay (Credit/Debit Card, UPI, Net Banking)</option>
                <option value="cod">Cash on Delivery</option>
              </select>
            </div>
            
            {!orderCreated ? (
              <button
                onClick={handleCheckout}
                disabled={isCheckingOut || !selectedAddress}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-semibold"
              >
                {isCheckingOut ? "Creating Order..." : "Create Order"}
              </button>
            ) : paymentMethod === "razorpay" ? (
              <RazorpayPayment
                orderId={orderCreated.orderId}
                amount={cartTotal?.total || 0}
                userInfo={{
                  name: userProfile?.addresses.find((addr: any) => addr.id === selectedAddress)?.fullName || "Customer",
                  email: loggedInUser?.email || "customer@example.com",
                  phone: userProfile?.addresses.find((addr: any) => addr.id === selectedAddress)?.phone || "9999999999"
                }}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
              />
            ) : (
              <div className="text-center text-green-600 font-semibold">
                ✓ Order placed successfully!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}