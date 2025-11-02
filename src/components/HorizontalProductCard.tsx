import { useState } from "react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { formatPrice } from "../lib/utils";
import { ReactNode } from "react";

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
}

interface HorizontalProductCardProps {
  product: Product;
  onProductClick?: (productId: string) => void;
  highlightKeywords?: (text: string, keywords: string[]) => ReactNode;
  imageFit?: 'cover' | 'contain';
  imagePosition?: 'center' | 'top' | 'bottom';
}

export function HorizontalProductCard({ 
  product, 
  onProductClick, 
  highlightKeywords,
  imageFit = 'contain',
  imagePosition = 'center'
}: HorizontalProductCardProps) {
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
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
      return highlightKeywords(product.name, []);
    }
    return product.name;
  };

  const getBackgroundClass = () => {
    if (imageFit === 'contain') {
      return 'bg-gray-100';
    }
    return 'bg-gray-100';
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

  return (
    <div 
      className="bg-white rounded-lg shadow-sm overflow-hidden border hover:shadow-lg transition-all duration-300 flex group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Fixed Width Image Container */}
      <div 
        className={`relative cursor-pointer overflow-hidden ${getBackgroundClass()}`}
        style={{ width: '250px', height: '250px' }}
        onClick={handleProductClick}
      >
        {product.imageUrls && product.imageUrls[0] && product.imageUrls[0] !== null ? (
          <img
            src={product.imageUrls[0]}
            alt={product.name}
            className="w-full h-full object-contain"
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
      
      {/* Product Details Section */}
      <div className="flex-1 p-4 flex flex-col">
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
        
        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleAddToCart}
            disabled={product.inventory === 0}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              product.inventory === 0
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-[#FF9800] text-white hover:bg-[#FB8C00] active:bg-[#F57C00]"
            }`}
          >
            {product.inventory === 0 ? "Out of Stock" : "Add to Cart"}
          </button>
          <button
            onClick={handleProductClick}
            className="flex-1 py-2 text-sm font-medium rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            View Details
          </button>
        </div>
      </div>
      
      {/* Hover Details Panel */}
      <div 
        className={`absolute inset-0 bg-white rounded-lg shadow-xl transition-all duration-300 ease-in-out z-10 overflow-hidden ${
          isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'
        }`}
        style={{ left: '250px', width: 'calc(100% - 250px)' }}
      >
        <div className="h-full flex flex-col p-4 overflow-y-auto">
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 mb-2">{product.name}</h3>
            
            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="mb-3">
                <h4 className="text-sm font-semibold text-gray-700 mb-1">Specifications</h4>
                <ul className="text-xs text-gray-600 space-y-1">
                  {Object.entries(product.specifications)
                    .slice(0, 4)
                    .map(([key, value]) => (
                      <li key={key}>{formatSpecification(key, value)}</li>
                    ))}
                </ul>
              </div>
            )}
            
            {/* Key Features */}
            {product.features && product.features.length > 0 && (
              <div className="mb-3">
                <h4 className="text-sm font-semibold text-gray-700 mb-1">Key Features</h4>
                <ul className="text-xs text-gray-600 space-y-1">
                  {product.features.slice(0, 3).map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-500 mr-1">•</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Colors/Variants */}
            {(product.colors || product.variants) && (
              <div className="mb-3">
                <h4 className="text-sm font-semibold text-gray-700 mb-1">
                  {product.colors ? 'Available Colors' : 'Variants'}
                </h4>
                <div className="flex flex-wrap gap-1">
                  {product.colors ? (
                    product.colors.slice(0, 5).map((color, index) => (
                      <span 
                        key={index} 
                        className="text-xs px-2 py-1 bg-gray-100 rounded"
                      >
                        {color}
                      </span>
                    ))
                  ) : product.variants ? (
                    product.variants.slice(0, 3).map((variant, index) => (
                      <span 
                        key={index} 
                        className="text-xs px-2 py-1 bg-gray-100 rounded"
                      >
                        {variant.name}: {variant.value}
                      </span>
                    ))
                  ) : null}
                </div>
              </div>
            )}
            
            {/* Delivery Information */}
            {product.deliveryInfo && (
              <div className="mb-3">
                <h4 className="text-sm font-semibold text-gray-700 mb-1">Delivery</h4>
                <p className="text-xs text-gray-600">
                  Estimated delivery: {product.deliveryInfo.estimatedDelivery}
                </p>
                <p className="text-xs text-gray-600">
                  Shipping: {product.deliveryInfo.shippingFee === 0 ? 'Free' : formatPrice(product.deliveryInfo.shippingFee)}
                </p>
              </div>
            )}
            
            {/* Seller Details */}
            {product.seller && (
              <div className="mb-3">
                <h4 className="text-sm font-semibold text-gray-700 mb-1">Seller</h4>
                <div className="flex items-center text-xs text-gray-600">
                  <span className="font-medium">{product.seller.name}</span>
                  <div className="flex items-center ml-2">
                    <svg className="w-3 h-3 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="ml-1">{product.seller.rating} ({product.seller.reviewCount} reviews)</span>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-2 mt-2">
            <button
              onClick={handleAddToCart}
              disabled={product.inventory === 0}
              className={`flex-1 py-2 text-xs font-medium rounded transition-colors ${
                product.inventory === 0
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : "bg-[#FF9800] text-white hover:bg-[#FB8C00]"
              }`}
            >
              Add to Cart
            </button>
            <button
              onClick={handleProductClick}
              className="flex-1 py-2 text-xs font-medium rounded border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}