import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState, useEffect } from "react";
import { ProductCatalog } from "./components/ProductCatalog";
import { Cart } from "./components/Cart";
import { AdminDashboard } from "./components/AdminDashboard_fixed";
import { UserProfile } from "./components/UserProfile";
import { OrderHistory } from "./components/OrderHistory";
import { Wishlist } from "./components/Wishlist";
import { ResponsiveFooter } from "./components/ResponsiveFooter";
import { EnhancedSupport } from "./components/EnhancedSupport";
import { CategoryPage } from "./components/CategoryPage";
import SearchAutocomplete from "./components/SearchAutocomplete";
import { SearchResults } from "./components/SearchResults";
import { ProductListing } from "./components/ProductListing";
import { AuthModal } from "./components/AuthModal";
import { ProductDetail } from "./components/ProductDetail";
import RoutingTest from "./components/RoutingTest";
import TestComponent from "./components/TestComponent";
import { 
  Routes, 
  Route, 
  useNavigate as useReactRouterNavigate, 
  useLocation,
  Navigate
} from "react-router-dom";

import React from "react";

// Create a context for navigation
export const NavigationContext = React.createContext<{
  currentView: 'catalog' | 'cart' | 'profile' | 'orders' | 'wishlist' | 'admin' | 'support' | 'category' | 'search' | 'product' | 'productListing';
  setCurrentView: React.Dispatch<React.SetStateAction<'catalog' | 'cart' | 'profile' | 'orders' | 'wishlist' | 'admin' | 'support' | 'category' | 'search' | 'product' | 'productListing'>>;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  setSelectedCategory: React.Dispatch<React.SetStateAction<string | null>>;
  setSelectedProductId: React.Dispatch<React.SetStateAction<string | null>>;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
} | null>(null);

// Custom hook for navigation
export const useNavigate = () => {
  const context = React.useContext(NavigationContext);
  const routerNavigate = useReactRouterNavigate();
  
  if (!context) {
    throw new Error('useNavigate must be used within a NavigationProvider');
  }
  
  return {
    // Internal navigation (same tab)
    to: (view: 'catalog' | 'cart' | 'profile' | 'orders' | 'wishlist' | 'admin' | 'support' | 'category' | 'search' | 'product' | 'productListing', params?: { searchTerm?: string; categoryName?: string; searchQuery?: string; productId?: string }) => {
      context.setCurrentView(view);
      if (params?.searchTerm !== undefined) {
        context.setSearchTerm(params.searchTerm);
      }
      if (params?.categoryName !== undefined) {
        context.setSelectedCategory(params.categoryName);
      }
      if (params?.searchQuery !== undefined) {
        context.setSearchQuery(params.searchQuery);
      }
      if (params?.productId !== undefined) {
        context.setSelectedProductId(params.productId);
      }
      
      // Update URL based on view to match Amazon.com structure
      switch (view) {
        case 'catalog':
          routerNavigate('/');
          break;
        case 'cart':
          routerNavigate('/cart');
          break;
        case 'profile':
          routerNavigate('/profile');
          break;
        case 'orders':
          routerNavigate('/orders');
          break;
        case 'wishlist':
          routerNavigate('/wishlist');
          break;
        case 'admin':
          routerNavigate('/admindashboard');
          break;
        case 'support':
          routerNavigate('/support');
          break;
        case 'category':
          if (params?.categoryName) {
            routerNavigate(`/category/${params.categoryName}`);
          } else {
            routerNavigate('/');
          }
          break;
        case 'search':
          routerNavigate('/search');
          break;
        case 'product':
          if (params?.productId) {
            routerNavigate(`/product/${params.productId}`);
          } else {
            routerNavigate('/');
          }
          break;
        case 'productListing':
          routerNavigate('/products');
          break;
        default:
          routerNavigate('/');
      }
    },
    
    // External navigation (new tab)
    toNewTab: (view: 'catalog' | 'cart' | 'profile' | 'orders' | 'wishlist' | 'admin' | 'support' | 'category' | 'search' | 'product' | 'productListing', params?: { searchTerm?: string; categoryName?: string; searchQuery?: string; productId?: string }) => {
      // Generate URL based on view to match Amazon.com structure
      let url = '';
      switch (view) {
        case 'catalog':
          url = '/';
          break;
        case 'cart':
          url = '/cart';
          break;
        case 'profile':
          url = '/profile';
          break;
        case 'orders':
          url = '/orders';
          break;
        case 'wishlist':
          url = '/wishlist';
          break;
        case 'admin':
          url = '/admindashboard';
          break;
        case 'support':
          url = '/support';
          break;
        case 'category':
          if (params?.categoryName) {
            url = `/category/${params.categoryName}`;
          } else {
            url = '/';
          }
          break;
        case 'search':
          url = '/search';
          break;
        case 'product':
          if (params?.productId) {
            url = `/product/${params.productId}`;
          } else {
            url = '/';
          }
          break;
        case 'productListing':
          url = '/products';
          break;
        default:
          url = '/';
      }
      
      // Open in new tab with full URL
      const fullUrl = `${window.location.origin}${url}`;
      window.open(fullUrl, '_blank');
    }
  };
};

// Create a separate component for the admin dashboard route that handles loading states
const AdminDashboardRoute: React.FC = () => {
  const isUserAdmin = useQuery(api.userProfile.isAdmin);
  const navigate = useReactRouterNavigate();
  
  // If we don't have the admin status yet, show a loading state
  if (isUserAdmin === undefined) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  // If user is admin, show the dashboard
  if (isUserAdmin === true) {
    return <AdminDashboard />;
  }
  
  // If user is not admin, redirect to home
  navigate('/');
  return null;
};

// Create a separate component for the app content to ensure proper context provider setup
const AppContent: React.FC<{
  currentView: 'catalog' | 'cart' | 'profile' | 'orders' | 'wishlist' | 'admin' | 'support' | 'category' | 'search' | 'product' | 'productListing';
  setCurrentView: React.Dispatch<React.SetStateAction<'catalog' | 'cart' | 'profile' | 'orders' | 'wishlist' | 'admin' | 'support' | 'category' | 'search' | 'product' | 'productListing'>>;
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  selectedCategory: string | null;
  setSelectedCategory: React.Dispatch<React.SetStateAction<string | null>>;
  selectedProductId: string | null;
  setSelectedProductId: React.Dispatch<React.SetStateAction<string | null>>;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
}> = ({ 
  currentView, 
  setCurrentView, 
  searchTerm, 
  setSearchTerm, 
  selectedCategory, 
  setSelectedCategory, 
  selectedProductId, 
  setSelectedProductId, 
  searchQuery, 
  setSearchQuery 
}) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalView, setAuthModalView] = useState<'signIn' | 'signUp'>('signIn');
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const userProfile = useQuery(api.userProfile.getUserProfile);
  const isUserAdmin = useQuery(api.userProfile.isAdmin);
  const cartTotal = useQuery(api.cart.getCartTotal);
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = isUserAdmin === true;
  
  // Handle navigation to support page from footer and category navigation
  useEffect(() => {
    const handleNavigateToSupport = () => {
      navigate.to('support');
    };
    
    const handleNavigateToCategory = (event: CustomEvent) => {
      navigate.to('category', { categoryName: event.detail });
    };
    
    const handleNavigateToProduct = (event: CustomEvent) => {
      navigate.to('product', { productId: event.detail });
    };
    
    // Handle opening auth modal from child components
    const handleOpenAuthModal = (event: CustomEvent) => {
      const view = event.detail || 'signIn';
      setAuthModalView(view);
      setIsAuthModalOpen(true);
    };
    
    window.addEventListener('navigateToSupport', handleNavigateToSupport);
    window.addEventListener('navigateToCategory', handleNavigateToCategory as EventListener);
    window.addEventListener('navigateToProduct', handleNavigateToProduct as EventListener);
    window.addEventListener('openAuthModal', handleOpenAuthModal as EventListener);
    return () => {
      window.removeEventListener('navigateToSupport', handleNavigateToSupport);
      window.removeEventListener('navigateToCategory', handleNavigateToCategory as EventListener);
      window.removeEventListener('navigateToProduct', handleNavigateToProduct as EventListener);
      window.removeEventListener('openAuthModal', handleOpenAuthModal as EventListener);
    };
  }, []);

  // Sync currentView with URL changes
  useEffect(() => {
    const path = location.pathname;
    
    if (path === '/' || path === '/products') {
      setCurrentView('catalog');
      setSelectedCategory(null);
      setSelectedProductId(null);
    } else if (path === '/cart') {
      setCurrentView('cart');
      setSelectedCategory(null);
      setSelectedProductId(null);
    } else if (path === '/profile') {
      setCurrentView('profile');
      setSelectedCategory(null);
      setSelectedProductId(null);
    } else if (path === '/orders') {
      setCurrentView('orders');
      setSelectedCategory(null);
      setSelectedProductId(null);
    } else if (path === '/wishlist') {
      setCurrentView('wishlist');
      setSelectedCategory(null);
      setSelectedProductId(null);
    } else if (path === '/admindashboard') {
      if (isAdmin) {
        setCurrentView('admin');
      } else {
        // Redirect non-admin users to home
        navigate.to('catalog');
      }
      setSelectedCategory(null);
      setSelectedProductId(null);
    } else if (path === '/support') {
      setCurrentView('support');
      setSelectedCategory(null);
      setSelectedProductId(null);
    } else if (path.startsWith('/category/')) {
      const categoryName = path.split('/')[2];
      setCurrentView('category');
      setSelectedCategory(categoryName);
      setSelectedProductId(null);
    } else if (path.startsWith('/product/')) {
      const productId = path.split('/')[2];
      setCurrentView('product');
      setSelectedProductId(productId);
      setSelectedCategory(null);
    } else if (path === '/search') {
      setCurrentView('search');
      setSelectedCategory(null);
      setSelectedProductId(null);
    } else {
      // Default to catalog for unknown routes
      setCurrentView('catalog');
      setSelectedCategory(null);
      setSelectedProductId(null);
    }
  }, [location, isAdmin, setCurrentView, setSelectedCategory, setSelectedProductId]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* <DebugRender /> */}
      {/* Main Header - Modern Style */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-100 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 py-3">
          {/* Top Header */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-start">
              <h1 
                className="text-blue-600 text-2xl font-black tracking-tight cursor-pointer flex items-center gap-2 hover:opacity-80 transition-opacity"
                onClick={() => navigate.to('catalog')}
              >
                <svg className="w-8 h-8 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L2 7v10c0 5.55 3.84 10 9 11 1.06-.02 2.06-.23 3-.64-.94.41-1.94.62-3 .64-5.16-1-9-5.45-9-11V7l10-5z"/>
                </svg>
                ShopHub
              </h1>

              {/* Mobile Cart/Menu could go here */}
            </div>

            {/* Search Bar - Center */}
            <div className="flex-1 max-w-2xl w-full">
              <SearchAutocomplete />
            </div>

            <div className="flex items-center gap-4">
              <Authenticated>
                {/* User Profile Button */}
                <button
                  onClick={() => navigate.to('profile')}
                  className="flex items-center gap-2 text-gray-700 hover:text-blue-600 text-sm font-medium hover:bg-gray-50 px-3 py-2 rounded-full transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <span className="hidden lg:inline">Profile</span>
                </button>

                {/* More Dropdown */}
                <div className="relative group">
                  <div className="flex items-center gap-1 text-gray-700 hover:text-blue-600 text-sm font-medium cursor-pointer hover:bg-gray-50 px-3 py-2 rounded-full transition-all">
                    <span>More</span>
                    <svg className="w-3 h-3 transition-transform group-hover:rotate-180" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 transform origin-top-right">
                    <div className="p-2">
                      {/* Admin Dashboard Link - Only show for admins */}
                      {isAdmin && (
                        <button
                          onClick={() => navigate.to('admin')}
                          className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors font-medium"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                          </svg>
                          Admin Dashboard
                        </button>
                      )}
                      <button
                        onClick={() => navigate.to('wishlist')}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.27 2 8.5C2 5.41 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.08C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.41 22 8.5C22 12.27 18.6 15.36 13.45 20.03L12 21.35Z"/>
                        </svg>
                        Wishlist
                      </button>
                      <button
                        onClick={() => navigate.to('catalog')}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M7 4V2C7 1.45 7.45 1 8 1H16C16.55 1 17 1.45 17 2V4H20C20.55 4 21 4.45 21 5S20.55 6 20 6H19V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V6H4C3.45 6 3 5.55 3 5S3.45 4 4 4H7ZM9 3V4H15V3H9ZM7 6V19H17V6H7Z"/>
                        </svg>
                        Products
                      </button>
                      <button
                        onClick={() => navigate.to('orders')}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M19 7H16V6A4 4 0 0 0 8 6V7H5A1 1 0 0 0 4 8V19A3 3 0 0 0 7 22H17A3 3 0 0 0 20 19V8A1 1 0 0 0 19 7ZM10 6A2 2 0 0 1 14 6V7H10V6ZM18 19A1 1 0 0 1 17 20H7A1 1 0 0 1 6 19V9H8V10A1 1 0 0 0 10 10A1 1 0 0 0 10 9V9H14V10A1 1 0 0 0 16 10A1 1 0 0 0 14 9V9H18V19Z"/>
                        </svg>
                        Orders
                      </button>
                      <button
                        onClick={() => navigate.to('support')}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/>
                        </svg>
                        Support
                      </button>
                      <div className="border-t border-gray-100 my-1"></div>
                      <div className="px-2">
                        <SignOutButton className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cart */}
                <button
                  onClick={() => navigate.toNewTab('cart')}
                  className="flex items-center gap-2 text-gray-700 hover:text-blue-600 text-sm font-medium hover:bg-gray-50 px-3 py-2 rounded-full transition-all group"
                >
                  <div className="relative">
                    <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    {cartTotal && cartTotal.itemCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center border-2 border-white">
                        {cartTotal.itemCount}
                      </span>
                    )}
                  </div>
                  <span className="hidden lg:inline">Cart</span>
                </button>
              </Authenticated>
              
              <Unauthenticated>
                {/* For unauthenticated users, show simplified header with login option */}
                <div className="flex items-center gap-4">
                  {/* Cart button that prompts login */}
                  <button
                    onClick={() => {
                      setAuthModalView('signIn');
                      setIsAuthModalOpen(true);
                    }}
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600 text-sm font-medium hover:bg-gray-50 px-3 py-2 rounded-full transition-all group"
                  >
                    <div className="relative">
                      <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      {cartTotal && cartTotal.itemCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center border-2 border-white">
                          {cartTotal.itemCount}
                        </span>
                      )}
                    </div>
                    <span className="hidden lg:inline">Cart</span>
                  </button>
                  
                  {/* Support button that prompts login */}
                  <button
                    onClick={() => {
                      setAuthModalView('signIn');
                      setIsAuthModalOpen(true);
                    }}
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600 text-sm font-medium hover:bg-gray-50 px-3 py-2 rounded-full transition-all"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/>
                    </svg>
                    <span className="hidden lg:inline">Support</span>
                  </button>
                  
                  <div className="h-6 w-px bg-gray-200 mx-2"></div>

                  {/* Sign In/Sign Up buttons */}
                  <button
                    onClick={() => {
                      setAuthModalView('signIn');
                      setIsAuthModalOpen(true);
                    }}
                    className="text-gray-700 hover:text-blue-600 text-sm font-bold px-3 py-2 rounded-full hover:bg-gray-50 transition-colors"
                  >
                    Log in
                  </button>
                  <button
                    onClick={() => {
                      setAuthModalView('signUp');
                      setIsAuthModalOpen(true);
                    }}
                    className="bg-blue-600 text-white text-sm font-bold px-5 py-2.5 rounded-full shadow-md hover:bg-blue-700 hover:shadow-lg transition-all transform hover:-translate-y-0.5"
                  >
                    Sign Up
                  </button>
                </div>
              </Unauthenticated>
            </div>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<ProductCatalog searchTerm={searchQuery} />} />
          <Route path="/products" element={<ProductCatalog searchTerm={searchQuery} />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/orders" element={<OrderHistory />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/admindashboard" element={<AdminDashboardRoute />} />
          <Route path="/support" element={<EnhancedSupport />} />
          <Route path="/category/:categoryName" element={<CategoryPage onBack={() => navigate.to('catalog')} />} />
          <Route path="/search" element={<SearchResults searchTerm={searchQuery} />} />
          <Route path="/product/:productId" element={<ProductDetail onBack={() => navigate.to('catalog')} />} />
          <Route path="/routing-test" element={<RoutingTest />} />
          <Route path="*" element={<ProductCatalog searchTerm={searchQuery} />} />
        </Routes>
      </main>
      
      {/* Footer */}
      <footer className="mt-auto">
        <ResponsiveFooter />
      </footer>
      
      <Toaster position="top-right" />
      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialView={authModalView}
        onAuthSuccess={() => {
          setIsAuthModalOpen(false);
          // Refresh the current view if needed
          if (currentView === 'cart' || currentView === 'support') {
            // Force a refresh of the current view
            setCurrentView(currentView);
          }
        }}
      />
    </div>
  );
};

export default function App() {
  const [currentView, setCurrentView] = useState<'catalog' | 'cart' | 'profile' | 'orders' | 'wishlist' | 'admin' | 'support' | 'category' | 'search' | 'product' | 'productListing'>('catalog');
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <NavigationContext.Provider value={{ 
      currentView, 
      setCurrentView: setCurrentView as React.Dispatch<React.SetStateAction<'catalog' | 'cart' | 'profile' | 'orders' | 'wishlist' | 'admin' | 'support' | 'category' | 'search' | 'product' | 'productListing'>>, 
      setSearchTerm, 
      setSelectedCategory, 
      setSelectedProductId, 
      setSearchQuery 
    }}>
      <AppContent 
        currentView={currentView}
        setCurrentView={setCurrentView}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedProductId={selectedProductId}
        setSelectedProductId={setSelectedProductId}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
    </NavigationContext.Provider>
  );
}