import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState } from "react";
import { ProductCatalog } from "./components/ProductCatalog";
import { Cart } from "./components/Cart";
import { AdminDashboard } from "./components/AdminDashboard";
import { UserProfile } from "./components/UserProfile";
import { OrderHistory } from "./components/OrderHistory";
import { Wishlist } from "./components/Wishlist";

export default function App() {
  const [currentView, setCurrentView] = useState<'catalog' | 'cart' | 'profile' | 'orders' | 'wishlist' | 'admin'>('catalog');
  const [searchTerm, setSearchTerm] = useState("");
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const userProfile = useQuery(api.userProfile.getUserProfile);
  const isUserAdmin = useQuery(api.userProfile.isAdmin);
  const cartTotal = useQuery(api.cart.getCartTotal);

  const isAdmin = isUserAdmin === true;
  
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Main Header - Flipkart Style */}
      <header className="sticky top-0 z-50 bg-[#2874f0] shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          {/* Top Header */}
          <div className="h-14 flex justify-between items-center">
            <div className="flex items-center gap-6">
              <h1 
                className="text-white text-xl font-bold cursor-pointer flex items-center gap-2"
                onClick={() => setCurrentView('catalog')}
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L2 7v10c0 5.55 3.84 10 9 11 1.06-.02 2.06-.23 3-.64-.94.41-1.94.62-3 .64-5.16-1-9-5.45-9-11V7l10-5z"/>
                </svg>
                ShopHub
                <span className="text-xs text-yellow-300 italic">Explore Plus</span>
              </h1>
            </div>

            <div className="flex items-center gap-6">
              <Authenticated>
                {/* Login Button Style */}
                <button
                  onClick={() => setCurrentView('profile')}
                  className="flex items-center gap-1 text-white text-sm font-medium hover:bg-blue-600 px-2 py-1 rounded transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Login</span>
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>

                {/* More */}
                <div className="flex items-center gap-1 text-white text-sm font-medium">
                  <span>More</span>
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>

                {/* Cart */}
                <button
                  onClick={() => setCurrentView('cart')}
                  className="flex items-center gap-2 text-white text-sm font-medium hover:bg-blue-600 px-2 py-1 rounded transition-colors"
                >
                  <div className="relative">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l-1.5 6m0 0h9m-9 0V19a2 2 0 002 2h7a2 2 0 002-2v-.5" />
                    </svg>
                    {cartTotal && cartTotal.itemCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                        {cartTotal.itemCount}
                      </span>
                    )}
                  </div>
                  <span>Cart</span>
                </button>

                {/* Become a Seller */}
                {isAdmin && (
                  <button
                    onClick={() => setCurrentView('admin')}
                    className="text-white text-sm font-medium hover:bg-blue-600 px-2 py-1 rounded transition-colors"
                  >
                    Seller Dashboard
                  </button>
                )}
              </Authenticated>
              
              <SignOutButton />
            </div>
          </div>

          {/* Search Bar Section */}
          <Authenticated>
            <div className="pb-3">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <div className="flex bg-white rounded-sm overflow-hidden shadow-sm">
                    <input
                      type="text"
                      placeholder="Search for products, brands and more"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-1 px-4 py-2.5 text-sm focus:outline-none"
                    />
                    <button className="bg-[#2874f0] px-6 py-2.5 text-white hover:bg-blue-600 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Authenticated>
        </div>
      </header>

      {/* Navigation Categories - Flipkart Style */}
      <Authenticated>
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between py-3 overflow-x-auto">
              <div className="flex items-center gap-8 min-w-max">
                <button
                  onClick={() => setCurrentView('catalog')}
                  className={`flex flex-col items-center gap-1 text-xs font-medium transition-colors min-w-16 ${
                    currentView === 'catalog' ? 'text-[#2874f0]' : 'text-gray-700 hover:text-[#2874f0]'
                  }`}
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M7 4V2C7 1.45 7.45 1 8 1H16C16.55 1 17 1.45 17 2V4H20C20.55 4 21 4.45 21 5S20.55 6 20 6H19V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V6H4C3.45 6 3 5.55 3 5S3.45 4 4 4H7ZM9 3V4H15V3H9ZM7 6V19H17V6H7Z"/>
                    </svg>
                  </div>
                  <span>Products</span>
                </button>

                <button
                  onClick={() => setCurrentView('wishlist')}
                  className={`flex flex-col items-center gap-1 text-xs font-medium transition-colors min-w-16 ${
                    currentView === 'wishlist' ? 'text-[#2874f0]' : 'text-gray-700 hover:text-[#2874f0]'
                  }`}
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-pink-500 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.27 2 8.5C2 5.41 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.08C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.41 22 8.5C22 12.27 18.6 15.36 13.45 20.03L12 21.35Z"/>
                    </svg>
                  </div>
                  <span>Wishlist</span>
                </button>

                <button
                  onClick={() => setCurrentView('orders')}
                  className={`flex flex-col items-center gap-1 text-xs font-medium transition-colors min-w-16 ${
                    currentView === 'orders' ? 'text-[#2874f0]' : 'text-gray-700 hover:text-[#2874f0]'
                  }`}
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 7H16V6A4 4 0 0 0 8 6V7H5A1 1 0 0 0 4 8V19A3 3 0 0 0 7 22H17A3 3 0 0 0 20 19V8A1 1 0 0 0 19 7ZM10 6A2 2 0 0 1 14 6V7H10V6ZM18 19A1 1 0 0 1 17 20H7A1 1 0 0 1 6 19V9H8V10A1 1 0 0 0 10 10A1 1 0 0 0 10 9V9H14V10A1 1 0 0 0 16 10A1 1 0 0 0 14 9V9H18V19Z"/>
                    </svg>
                  </div>
                  <span>Orders</span>
                </button>

                {isAdmin && (
                  <button
                    onClick={() => setCurrentView('admin')}
                    className={`flex flex-col items-center gap-1 text-xs font-medium transition-colors min-w-16 ${
                      currentView === 'admin' ? 'text-[#2874f0]' : 'text-gray-700 hover:text-[#2874f0]'
                    }`}
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-500 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 1L3 5V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V5L12 1ZM12 7C13.1 7 14 7.9 14 9S13.1 11 12 11 10 10.1 10 9 10.9 7 12 7ZM12 17C10.67 17 8.67 16.33 8 15C8 13.67 10.67 13 12 13S16 13.67 16 15C15.33 16.33 13.33 17 12 17Z"/>
                      </svg>
                    </div>
                    <span>Admin</span>
                  </button>
                )}

                <div className="flex flex-col items-center gap-1 text-xs font-medium text-gray-700 min-w-16">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-500 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2A3 3 0 0 0 9 5V6H5V8H19V6H15V5A3 3 0 0 0 12 2ZM11 4.5A.5.5 0 0 1 11.5 4H12.5A.5.5 0 0 1 13 4.5V6H11V4.5ZM6 10V20A2 2 0 0 0 8 22H16A2 2 0 0 0 18 20V10H6Z"/>
                    </svg>
                  </div>
                  <span>Fashion</span>
                </div>

                <div className="flex flex-col items-center gap-1 text-xs font-medium text-gray-700 min-w-16">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L14.09 8.26L22 9L16 14.74L17.18 22L12 18.74L6.82 22L8 14.74L2 9L9.91 8.26L12 2Z"/>
                    </svg>
                  </div>
                  <span>Home & Kitchen</span>
                </div>

                <div className="flex flex-col items-center gap-1 text-xs font-medium text-gray-700 min-w-16">
                  <div className="w-16 h-16 bg-gradient-to-br from-red-400 to-red-500 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M21 8V7L12 2L3 7V8H21ZM4 10V21H20V10H4ZM6 19V12H8V19H6ZM10 19V12H12V19H10ZM14 19V12H16V19H14ZM18 19V12H18V19Z"/>
                    </svg>
                  </div>
                  <span>Beauty & Personal Care</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Authenticated>

      <main className="flex-1">
        <Unauthenticated>
          <div className="min-h-[80vh] flex items-center justify-center p-8">
            <div className="w-full max-w-md mx-auto">
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to ShopHub</h1>
                <p className="text-xl text-gray-600">Your one-stop e-commerce destination</p>
              </div>
              <SignInForm />
            </div>
          </div>
        </Unauthenticated>

        <Authenticated>
          {currentView === 'catalog' && <ProductCatalog searchTerm={searchTerm} />}
          {currentView === 'cart' && <Cart />}
          {currentView === 'profile' && <UserProfile />}
          {currentView === 'orders' && <OrderHistory />}
          {currentView === 'wishlist' && <Wishlist />}
          {currentView === 'admin' && isAdmin && <AdminDashboard />}
        </Authenticated>
      </main>

      <Toaster />
    </div>
  );
}

