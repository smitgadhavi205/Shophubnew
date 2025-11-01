import { useState } from "react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { formatPrice } from "../lib/utils";
import { ReactNode } from "react";

interface ProductCardProps {
  product: any;
  onProductClick?: (productId: string) => void;
  highlightKeywords?: (text: string, keywords: string[]) => ReactNode;
  imageFit?: 'cover' | 'contain'; // New prop to control image fit behavior
  imagePosition?: 'center' | 'top' | 'bottom'; // New prop to control image position
}

export function ProductCard({ 
  product, 
  onProductClick, 
  highlightKeywords,
  imageFit = 'contain', // Changed default to 'contain' as requested
  imagePosition = 'center' // Default to 'center' for focusing on middle of image
}: ProductCardProps) {
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  
  const addToCart = useMutation(api.cart.addToCart);
  const addToWishlist = useMutation(api.wishlist.addToWishlist);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await addToCart({ productId: product._id as any, quantity: 1 });
      toast.success("Added to cart!");
    } catch (error: any) {
      toast.error(error.message || "Failed to add to cart");
    }
  };

  const handleAddToWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsWishlistLoading(true);
    try {
      await addToWishlist({ productId: product._id as any });
      toast.success("Added to wishlist!");
    } catch (error: any) {
      toast.error("Failed to add to wishlist");
    } finally {
      setIsWishlistLoading(false);
    }
  };

  const handleProductClick = () => {
    if (onProductClick) {
      onProductClick(product._id);
    }
  };

  const renderProductName = () => {
    if (highlightKeywords && typeof highlightKeywords === 'function') {
      // For search results, we need to pass the search keywords
      // Since we don't have access to them here, we'll pass an empty array
      // The SearchResults component passes its own highlightKeywords function
      return highlightKeywords(product.name, []);
    }
    return product.name;
  };

  // Determine background color based on imageFit mode
  const getBackgroundClass = () => {
    if (imageFit === 'contain') {
      // For contain mode, add a subtle background to fill empty space
      return 'bg-gray-100';
    }
    return 'bg-gray-100'; // Default background
  };

  return (
    <div 
      className="bg-white rounded-lg shadow-sm overflow-hidden border hover:shadow-md transition-shadow duration-300 flex flex-col group"
      style={{ width: '100%', maxWidth: '300px', height: '400px' }}
    >
      {/* Fixed Height Image Container */}
      <div 
        className={`relative cursor-pointer overflow-hidden ${getBackgroundClass()}`}
        style={{ height: '250px' }}
        onClick={handleProductClick}
      >
        {product.imageUrls && product.imageUrls[0] ? (
          <img
            src={product.imageUrls[0]}
            alt={product.name}
            className="w-full h-full object-contain" // Changed to object-contain as requested
            style={{ 
              objectFit: imageFit,
              objectPosition: `${imagePosition} center`
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        
        {/* Discount Badge */}
        {product.originalPrice && product.originalPrice > product.price && (
          <div className="absolute top-2 left-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
            {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% off
          </div>
        )}
        
        {/* Wishlist Icon */}
        <button
          onClick={handleAddToWishlist}
          disabled={isWishlistLoading}
          className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-sm hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        
        {/* Out of Stock Overlay */}
        {product.inventory === 0 && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="text-white font-bold text-sm">OUT OF STOCK</span>
          </div>
        )}
      </div>
      
      {/* Product Details Section - Fixed Height */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex-1">
          {/* Product Name with text overflow handling */}
          <h3 
            className="font-bold text-gray-900 mb-1 cursor-pointer line-clamp-2 hover:text-blue-600 transition-colors"
            onClick={handleProductClick}
          >
            {renderProductName()}
          </h3>
          
          <p className="text-sm text-gray-500 mb-2">{product.brand}</p>
          
          {/* Star Rating */}
          <div className="flex items-center mb-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <svg
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-xs text-gray-600 ml-2">
              {product.reviewCount > 0 ? `(${product.reviewCount})` : 'No reviews'}
            </span>
          </div>
        </div>
        
        {/* Price Section */}
        <div className="mb-3">
          <div className="flex items-center">
            <span className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm text-gray-500 line-through ml-2">{formatPrice(product.originalPrice)}</span>
            )}
          </div>
        </div>
        
        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={product.inventory === 0}
          className={`w-full py-2 text-sm font-medium rounded-md transition-colors ${
            product.inventory === 0
              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
              : "bg-[#FF9800] text-white hover:bg-[#FB8C00] active:bg-[#F57C00]"
          }`}
        >
          {product.inventory === 0 ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}