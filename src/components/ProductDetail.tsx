import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { formatPrice } from "../lib/utils";
import { RecentlyViewedProducts } from "./RecentlyViewedProducts";
import { addRecentlyViewedProduct, formatProductForStorage } from "../lib/recentlyViewed";
import { useParams } from "react-router-dom";

interface ProductDetailProps {
  productId?: string;
  onBack: () => void;
}

export function ProductDetail({ productId: propProductId, onBack }: ProductDetailProps) {
  const { productId: routeProductId } = useParams<{ productId: string }>();
  const productId = propProductId || routeProductId || '';
  
  const product = useQuery(api.products.getProduct, { productId: productId as any });
  const reviews = useQuery(api.reviews.getProductReviews, { productId: productId as any, limit: 10 });
  const isInWishlist = useQuery(api.wishlist.isInWishlist, { productId: productId as any });
  
  const addToCart = useMutation(api.cart.addToCart);
  const addToWishlist = useMutation(api.wishlist.addToWishlist);
  const removeFromWishlist = useMutation(api.wishlist.removeFromWishlist);
  
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  // Add state for selected size
  const [selectedSize, setSelectedSize] = useState<string | undefined>(undefined);

  // Track recently viewed products
  useEffect(() => {
    if (product) {
      const formattedProduct = formatProductForStorage(product);
      addRecentlyViewedProduct(formattedProduct);
    }
  }, [product]);

  const handleAddToCart = async () => {
    if (!product) return;
    
    // For clothing products, validate size selection
    if (product.category === "Clothing" && product.sizeOptions && product.sizeOptions.length > 0) {
      if (!selectedSize) {
        toast.error("Please select a size");
        return;
      }
      
      // Validate that selected size is available
      const sizeOption = product.sizeOptions.find(option => option.size === selectedSize);
      if (!sizeOption) {
        toast.error("Selected size is not available");
        return;
      }
      
      if (quantity > sizeOption.quantity) {
        toast.error(`Only ${sizeOption.quantity} items available in selected size`);
        return;
      }
    } else if (quantity > product.inventory) {
      toast.error(`Only ${product.inventory} items available in stock`);
      return;
    }
    
    try {
      await addToCart({ 
        productId: productId as any, 
        quantity,
        // Add size for clothing products
        size: product.category === "Clothing" ? (selectedSize || undefined) : undefined
      });
      toast.success("Added to cart!");
    } catch (error: any) {
      toast.error(error.message || "Failed to add to cart");
    }
  };

  const handleWishlistToggle = async () => {
    try {
      if (isInWishlist) {
        await removeFromWishlist({ productId: productId as any });
        toast.success("Removed from wishlist");
      } else {
        await addToWishlist({ productId: productId as any });
        toast.success("Added to wishlist!");
      }
    } catch (error) {
      toast.error("Failed to update wishlist");
    }
  };

  if (!product) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2874f0]"></div>
      </div>
    );
  }

  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Breadcrumb Navigation */ }
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-[#2874f0] hover:text-blue-800 text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Products
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Images - Flipkart Style */ }
          <div className="space-y-4">
            <div className="bg-white rounded-sm border">
              <div className="aspect-square bg-gray-50 relative p-8">
                {product.imageUrls && product.imageUrls.length > 0 ? (
                  <img
                    src={product.imageUrls[selectedImageIndex] || undefined}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
                
                {/* Discount Badge */ }
                {product.originalPrice && product.originalPrice > product.price && (
                  <div className="absolute top-4 left-4 bg-green-600 text-white text-sm font-bold px-3 py-1 rounded">
                    {discountPercentage}% OFF
                  </div>
                )}
                
                {/* Wishlist Button */ }
                <button
                  onClick={handleWishlistToggle}
                  className={`absolute top-4 right-4 p-2 rounded-full border-2 transition-colors ${
                    isInWishlist 
                      ? 'border-red-500 text-red-500 bg-red-50' 
                      : 'border-gray-300 text-gray-600 bg-white hover:border-red-500 hover:text-red-500'
                  }`}
                >
                  <svg className="w-5 h-5" fill={isInWishlist ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </button>
              </div>
            </div>
            
            {/* Thumbnail Images */ }
            {product.imageUrls && product.imageUrls.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.imageUrls.map((url, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded border-2 overflow-hidden ${
                      selectedImageIndex === index ? 'border-[#2874f0]' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img src={url || ''} alt={`${product.name} ${index + 1}`} className="w-16 h-16 object-contain rounded border" />
                  </button>
                ))}
              </div>
            )}

            {/* Action Buttons - Mobile Only */ }
            <div className="lg:hidden space-y-3">
              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={product.inventory === 0}
                  className="flex-1 bg-[#ff9f00] hover:bg-[#e88f00] text-white py-3 px-6 rounded-sm font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {product.inventory === 0 ? 'Out of Stock' : 'ADD TO CART'}
                </button>
                
                <button
                  onClick={handleAddToCart}
                  disabled={product.inventory === 0}
                  className="flex-1 bg-[#fb641b] hover:bg-[#e55a19] text-white py-3 px-6 rounded-sm font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {product.inventory === 0 ? 'Out of Stock' : 'BUY NOW'}
                </button>
              </div>
            </div>
          </div>

          {/* Product Information - Flipkart Style */ }
          <div className="space-y-6">
            <div className="bg-white rounded-sm border p-6">
              {/* Product Title and Brand */ }
              <div className="mb-4">
                <h1 className="text-xl font-medium text-gray-900 mb-2 leading-6">{product.name}</h1>
                <p className="text-sm text-gray-600">by {product.brand}</p>
              </div>

              {/* Rating and Reviews */ }
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded text-sm">
                    <span className="font-semibold">{product.rating.toFixed(1)}</span>
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-600">
                    {product.reviewCount > 0 ? `${product.reviewCount} Ratings & Reviews` : 'No reviews yet'}
                  </span>
                </div>
              </div>

              {/* Price Section - Flipkart Style */ }
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-3xl font-medium text-gray-900">{formatPrice(product.price)}</span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <>
                      <span className="text-lg text-gray-500 line-through">{formatPrice(product.originalPrice)}</span>
                      <span className="text-green-600 text-lg font-medium">
                        {discountPercentage}% off
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>+ ₹99 Secured Packaging Fee</span>
                </div>
              </div>

              {/* Availability and Purchase Info */ }
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2">
                  {product.inventory > 0 ? (
                    <>
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-green-700 font-medium text-sm">In stock</span>
                      {product.inventory < 10 && (
                        <span className="text-orange-600 text-sm">- Only {product.inventory} left!</span>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span className="text-red-700 font-medium text-sm">Currently unavailable</span>
                    </>
                  )}
                </div>
                
                {(product.purchaseCount && product.purchaseCount > 0) && (
                  <div className="text-sm text-gray-600">
                    <span className="text-green-600 font-medium">{product.purchaseCount}+ people</span> bought this in past month
                  </div>
                )}
              </div>

              {/* Size Selection for Clothing Products */ }
              {product.category === "Clothing" && product.sizeOptions && product.sizeOptions.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center gap-4 mb-3">
                    <span className="text-sm font-medium text-gray-700">Select Size:</span>
                    {selectedSize && (
                      <span className="text-sm text-gray-600">
                        Selected: <span className="font-medium">{selectedSize}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizeOptions.map((option) => (
                      <button
                        key={option.size}
                        onClick={() => setSelectedSize(option.size)}
                        disabled={option.quantity === 0}
                        className={`px-4 py-2 border rounded text-sm font-medium transition-colors ${
                          selectedSize === option.size
                            ? 'bg-[#2874f0] text-white border-[#2874f0]'
                            : option.quantity === 0
                            ? 'bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-[#2874f0] hover:text-[#2874f0]'
                        }`}
                      >
                        {option.size}
                        {option.quantity === 0 && (
                          <span className="block text-xs mt-1">Out of Stock</span>
                        )}
                      </button>
                    ))}
                  </div>
                  {selectedSize && (
                    <div className="mt-2 text-sm text-gray-600">
                      {(() => {
                        const sizeOption = product.sizeOptions.find(opt => opt.size === selectedSize);
                        return sizeOption && sizeOption.quantity > 0 
                          ? `${sizeOption.quantity} items available in this size`
                          : 'Selected size is out of stock';
                      })()}
                    </div>
                  )}
                </div>
              )}

              {/* Quantity Selector */ }
              <div className="mb-6">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-gray-700">Quantity:</span>
                  <div className="flex items-center border border-gray-300 rounded">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-1 hover:bg-gray-100 text-lg font-medium"
                      disabled={quantity <= 1}
                    >
                      −
                    </button>
                    <span className="px-4 py-1 border-x border-gray-300 font-medium">{quantity}</span>
                    <button
                      onClick={() => {
                        // Set max quantity based on product type
                        let maxQuantity = product.inventory;
                        if (product.category === "Clothing" && selectedSize && product.sizeOptions) {
                          const sizeOption = product.sizeOptions.find(option => option.size === selectedSize);
                          maxQuantity = sizeOption ? sizeOption.quantity : product.inventory;
                        }
                        setQuantity(Math.min(maxQuantity, quantity + 1));
                      }}
                      className="px-3 py-1 hover:bg-gray-100 text-lg font-medium"
                      disabled={
                        product.inventory === 0 ||
                        (product.category === "Clothing" && selectedSize && product.sizeOptions 
                          ? (() => {
                              const sizeOption = product.sizeOptions.find(option => option.size === selectedSize);
                              return quantity >= (sizeOption ? sizeOption.quantity : product.inventory);
                            })()
                          : quantity >= product.inventory)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons - Desktop */ }
              <div className="hidden lg:block space-y-3">
                <div className="flex gap-3">
                  <button
                    onClick={handleAddToCart}
                    disabled={product.inventory === 0}
                    className="flex-1 bg-[#ff9f00] hover:bg-[#e88f00] text-white py-3 px-6 rounded-sm font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    {product.inventory === 0 ? 'Out of Stock' : 'ADD TO CART'}
                  </button>
                  
                  <button
                    onClick={handleAddToCart}
                    disabled={product.inventory === 0}
                    className="flex-1 bg-[#fb641b] hover:bg-[#e55a19] text-white py-3 px-6 rounded-sm font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    {product.inventory === 0 ? 'Out of Stock' : 'BUY NOW'}
                  </button>
                </div>
              </div>
            </div>

            {/* Product Details */}
            <div className="bg-white rounded-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Details</h3>
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Description</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
                </div>
                
                {product.specifications && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-3 mt-6">Specifications</h4>
                    <div className="space-y-2">
                      {Object.entries(product.specifications).map(([key, value]) => 
                        value ? (
                          <div key={key} className="flex py-2 border-b border-gray-100 last:border-0">
                            <span className="text-sm text-gray-600 capitalize w-32 flex-shrink-0">{key}</span>
                            <span className="text-sm text-gray-900 font-medium">{value}</span>
                          </div>
                        ) : null
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section - Flipkart Style */}
        <div className="mt-8">
          <div className="bg-white rounded-sm border p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Ratings & Reviews</h2>
            
            {reviews && reviews.length > 0 ? (
              <div className="space-y-6">
                {reviews.map((review) => (
                  <div key={review._id} className="border-b border-gray-100 pb-6 last:border-0">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded text-xs">
                            <span className="font-semibold">{review.rating}</span>
                            <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          </div>
                          <h4 className="font-semibold text-gray-900 text-sm">{review.title}</h4>
                        </div>
                        <p className="text-xs text-gray-600">
                          By {review.user?.name || 'Anonymous'} • {new Date(review._creationTime).toLocaleDateString()}
                          {review.isVerifiedPurchase && (
                            <span className="ml-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                              ✓ Verified Purchase
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-700 mb-3 leading-relaxed">{review.comment}</p>
                    
                    {review.imageUrls && review.imageUrls.length > 0 && (
                      <div className="flex gap-2 mb-3">
                        {review.imageUrls.map((url, index) => (
                          <img
                            key={index}
                            src={url || undefined}
                            alt={`Review image ${index + 1}`}
                            className="w-16 h-16 object-contain rounded border"
                          />
                        ))}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <button className="flex items-center gap-1 hover:text-gray-900">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V18m-7-8a2 2 0 01-2-2V7a2 2 0 012-2h2.343M7 20L4.343 17.657A2 2 0 013 16.343V15a2 2 0 012-2h1m0 0l7-7h3a2 2 0 012 2v3l-7 7m-4-4h4" />
                        </svg>
                        <span>Helpful ({review.helpfulVotes})</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="mb-4">
                  <svg className="w-12 h-12 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p className="text-gray-600 text-sm">No reviews yet. Be the first to review this product!</p>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Recently Viewed Products */}
      <RecentlyViewedProducts />
    </div>
  );
}