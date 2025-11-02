import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { formatPrice } from "../lib/utils";

interface Product {
  _id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  imageUrls: (string | null)[];
  inventory: number;
  category: string;
  specifications?: {
    [key: string]: string | string[];
  };
  features?: string[];
  colors?: string[];
  variants?: {
    name: string;
    value: string;
  }[];
  deliveryInfo?: {
    estimatedDelivery: string;
    shippingFee: number;
  };
  seller?: {
    name: string;
    rating: number;
    reviewCount: number;
  };
  warranty?: string;
  processor?: string;
  memory?: string;
  storage?: string;
  display?: string;
  camera?: string;
  battery?: string;
  connectivity?: string[];
  modelNumber?: string;
  yearOfRelease?: number;
  weight?: string;
  dimensions?: string;
}

interface FlipkartStyleProductListingProps {
  searchTerm?: string;
  category?: string;
}

export function FlipkartStyleProductListing({ searchTerm = "", category = "" }: FlipkartStyleProductListingProps) {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [wishlistItems, setWishlistItems] = useState<string[]>([]);
  
  // Get search results
  const searchResults = useQuery(api.products.searchProducts, {
    searchTerm: searchTerm,
    category: category || undefined,
    paginationOpts: { numItems: 20, cursor: null },
  });

  const products = searchResults?.page || [];

  // Mutations
  const addToCart = useMutation(api.cart.addToCart);
  const addToWishlist = useMutation(api.wishlist.addToWishlist);
  const removeFromWishlist = useMutation(api.wishlist.removeFromWishlist);

  // Handle add to cart
  const handleAddToCart = async (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await addToCart({ productId: productId as any, quantity: 1 });
      toast.success("Added to cart!");
    } catch (error: any) {
      toast.error(error.message || "Failed to add to cart");
    }
  };

  // Handle wishlist toggle
  const handleWishlistToggle = async (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (wishlistItems.includes(productId)) {
        await removeFromWishlist({ productId: productId as any });
        setWishlistItems(wishlistItems.filter(id => id !== productId));
        toast.success("Removed from wishlist");
      } else {
        await addToWishlist({ productId: productId as any });
        setWishlistItems([...wishlistItems, productId]);
        toast.success("Added to wishlist!");
      }
    } catch (error: any) {
      toast.error("Failed to update wishlist");
    }
  };

  // Toggle compare checkbox
  const toggleCompare = (productId: string) => {
    if (compareList.includes(productId)) {
      setCompareList(compareList.filter(id => id !== productId));
    } else {
      setCompareList([...compareList, productId]);
    }
  };

  // Format specifications for display
  const formatSpecification = (key: string, value: string | string[]) => {
    const formattedKey = key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase());
    
    // Handle array values
    const formattedValue = Array.isArray(value) ? value.join(', ') : value;
    
    return `${formattedKey}: ${formattedValue}`;
  };

  // Get discount percentage
  const getDiscountPercentage = (product: Product) => {
    if (product.originalPrice && product.originalPrice > product.price) {
      return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    }
    return 0;
  };

  // Render star rating
  const renderStarRating = (rating: number) => {
    return (
      <div className="flex items-center">
        <div className="flex items-center bg-green-600 text-white px-1 py-0.5 rounded text-xs">
          <span className="font-semibold">{rating.toFixed(1)}</span>
          <svg className="w-2.5 h-2.5 fill-current ml-0.5" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.371-.87-.588-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </div>
      </div>
    );
  };

  // Render product card in Flipkart/Amazon style
  const renderProductCard = (product: Product) => {
    const discountPercentage = getDiscountPercentage(product);
    const isInWishlist = wishlistItems.includes(product._id);
    
    return (
      <div 
        className="bg-white rounded shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 p-2"
        onClick={() => setSelectedProductId(product._id)}
      >
        <div className="flex">
          {/* Left: Image (30%) with Wishlist Symbol */}
          <div className="w-2/5 pr-3 relative">
            <div className="bg-gray-100 rounded flex items-center justify-center h-28 relative">
              {/* Wishlist Symbol on Image */}
              <button
                onClick={(e) => handleWishlistToggle(product._id, e)}
                className="absolute top-2 right-2 z-10 p-1.5 bg-white rounded-full shadow-md hover:bg-gray-50"
              >
                <svg 
                  className={`w-5 h-5 ${isInWishlist ? "text-red-500 fill-current" : "text-gray-400"}`} 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
              
              {product.imageUrls && product.imageUrls[0] ? (
                <img 
                  src={product.imageUrls[0]} 
                  alt={product.name} 
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <div className="text-gray-400">
                  <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>
          </div>
          
          {/* Center: Specifications (50%) */}
          <div className="w-3/5 pr-3">
            {/* Product Name */}
            <h2 className="text-base font-medium text-gray-900 mb-0.5">{product.name}</h2>
            
            {/* Rating */}
            <div className="flex items-center mb-1">
              {renderStarRating(product.rating)}
              <span className="text-xs text-gray-600 ml-2">
                {product.reviewCount > 0 ? `${product.reviewCount} Ratings & ${product.reviewCount > 100 ? Math.floor(product.reviewCount/10) : product.reviewCount} Reviews` : 'No reviews yet'}
              </span>
            </div>
            
            {/* Key Specifications */}
            <ul className="space-y-1 text-xs text-gray-700 mb-1.5">
              {product.specifications && Object.keys(product.specifications).slice(0, 5).map((key) => (
                <li key={key} className="flex items-start">
                  <span className="text-gray-400 mr-1">•</span>
                  <span>{formatSpecification(key, product.specifications![key])}</span>
                </li>
              ))}
              
              {/* Additional specific specs if available */}
              {product.memory && (
                <li className="flex items-start">
                  <span className="text-gray-400 mr-1">•</span>
                  <span>{product.memory}</span>
                </li>
              )}
              {product.storage && (
                <li className="flex items-start">
                  <span className="text-gray-400 mr-1">•</span>
                  <span>{product.storage}</span>
                </li>
              )}
              {product.display && (
                <li className="flex items-start">
                  <span className="text-gray-400 mr-1">•</span>
                  <span>{product.display}</span>
                </li>
              )}
              {product.camera && (
                <li className="flex items-start">
                  <span className="text-gray-400 mr-1">•</span>
                  <span>{product.camera}</span>
                </li>
              )}
              {product.battery && (
                <li className="flex items-start">
                  <span className="text-gray-400 mr-1">•</span>
                  <span>{product.battery}</span>
                </li>
              )}
              {product.processor && (
                <li className="flex items-start">
                  <span className="text-gray-400 mr-1">•</span>
                  <span>{product.processor}</span>
                </li>
              )}
              {product.warranty && (
                <li className="flex items-start">
                  <span className="text-gray-400 mr-1">•</span>
                  <span>{product.warranty}</span>
                </li>
              )}
            </ul>
            
            {/* Interactive Elements */}
            <div className="flex items-center mb-3">
              <input
                type="checkbox"
                id={`compare-${product._id}`}
                checked={compareList.includes(product._id)}
                onChange={() => toggleCompare(product._id)}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                onClick={(e) => e.stopPropagation()}
              />
              <label 
                htmlFor={`compare-${product._id}`} 
                className="ml-2 text-sm text-gray-700"
                onClick={(e) => e.stopPropagation()}
              >
                Add to Compare
              </label>
            </div>
          </div>
          
          {/* Right: Pricing (20%) */}
          <div className="w-2/5">
            {/* Price Section */}
            <div className="mb-3">
              <div className="flex items-baseline">
                <span className="text-xl font-bold text-gray-900">{formatPrice(product.price)}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-xs text-gray-500 line-through ml-2">{formatPrice(product.originalPrice)}</span>
                )}
              </div>
              {discountPercentage > 0 && (
                <div className="text-sm font-medium text-green-600 mt-1">
                  {discountPercentage}% off
                </div>
              )}
            </div>
            
            {/* Exchange Offer */}
            <div className="text-xs text-gray-600 mb-2">
              Upto ₹10,000 Off on Exchange
            </div>
            
            {/* Bank Offer */}
            <div className="text-xs text-gray-600 mb-3">
              Bank Offer
            </div>
            
            {/* Assured Badge */}
            <div className="flex items-center mb-3">
              <svg className="w-4 h-4 text-green-600 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs text-green-600 font-medium">Assured Quality</span>
            </div>
            
            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                onClick={(e) => handleAddToCart(product._id, e)}
                disabled={product.inventory === 0}
                className={`w-full py-1.5 text-xs font-medium rounded transition-colors ${
                  product.inventory === 0
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                    : "bg-[#FF9800] text-white hover:bg-[#FB8C00] active:bg-[#F57C00]"
                }`}
              >
                {product.inventory === 0 ? "Out of Stock" : "Add to Cart"}
              </button>
              
              {/* Removed Wishlist Button as it's now on the image */}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen py-4">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-xl font-bold text-gray-900">
            {searchTerm ? `Search Results for "${searchTerm}"` : category ? `${category} Products` : "All Products"}
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            {products.length} {products.length === 1 ? 'product' : 'products'} found
          </p>
        </div>
        
        {/* Compare Bar */}
        {compareList.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-3 mb-4 flex items-center justify-between">
            <div className="text-xs text-gray-700">
              {compareList.length} {compareList.length === 1 ? 'item' : 'items'} selected for comparison
            </div>
            <button className="px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors">
              Compare
            </button>
          </div>
        )}
        
        {/* Product Listings */}
        <div className="space-y-4">
          {products.map((product) => (
            <div key={product._id}>
              {renderProductCard(product as any)}
            </div>
          ))}
        </div>
        
        {/* No Results */}
        {products.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              {searchTerm 
                ? `No products found for "${searchTerm}"` 
                : "No products found"}
            </h3>
            <p className="text-gray-500 mb-6">Try different keywords or browse our categories</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}