import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { ProductDetail } from "./ProductDetail";
import { formatPrice } from "../lib/utils";

interface ProductCatalogProps {
  searchTerm?: string;
}

export function ProductCatalog({ searchTerm: propSearchTerm = "" }: ProductCatalogProps) {
  const [localSearchTerm, setLocalSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [sortBy, setSortBy] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  // Use prop search term if provided, otherwise use local search term
  const effectiveSearchTerm = propSearchTerm || localSearchTerm;

  // Demo banner data - in real app this would come from database
  const bannerImages = [
    {
      title: "Biggest Deal Of The Year",
      subtitle: "iPhone 15",
      price: "From ₹51,999*",
      description: "Buy Now & Get ₹5000/mo",
      image: "/api/placeholder/300/200"
    },
    {
      title: "Samsung Galaxy Sale",
      subtitle: "Galaxy S24 Ultra", 
      price: "From ₹89,999*",
      description: "No Cost EMI Available",
      image: "/api/placeholder/300/200"
    },
    {
      title: "MacBook Pro Offers",
      subtitle: "MacBook Air M3",
      price: "From ₹1,14,900*",
      description: "Student Discount Available", 
      image: "/api/placeholder/300/200"
    }
  ];

  // Auto-rotate banner every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % bannerImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [bannerImages.length]);

  const categories = useQuery(api.products.getCategories) || [];
  
  const productsResult = useQuery(api.products.getProducts, {
    paginationOpts: { numItems: 20, cursor: null },
    category: selectedCategory || undefined,
    brand: selectedBrand || undefined,
    minPrice: priceRange.min ? parseFloat(priceRange.min) : undefined,
    maxPrice: priceRange.max ? parseFloat(priceRange.max) : undefined,
    sortBy: sortBy || undefined,
  });

  const searchResults = useQuery(api.products.searchProducts, 
    effectiveSearchTerm ? {
      searchTerm: effectiveSearchTerm,
      category: selectedCategory || undefined,
      paginationOpts: { numItems: 20, cursor: null },
    } : "skip"
  );

  const products = effectiveSearchTerm ? searchResults?.page : productsResult?.page;

  const addToCart = useMutation(api.cart.addToCart);
  const addToWishlist = useMutation(api.wishlist.addToWishlist);

  const handleAddToCart = async (productId: string) => {
    try {
      await addToCart({ productId: productId as any, quantity: 1 });
      toast.success("Added to cart!");
    } catch (error: any) {
      toast.error(error.message || "Failed to add to cart");
    }
  };

  const handleAddToWishlist = async (productId: string) => {
    try {
      await addToWishlist({ productId: productId as any });
      toast.success("Added to wishlist!");
    } catch (error) {
      toast.error("Failed to add to wishlist");
    }
  };

  // Get unique brands from products for filter
  const brands = products ? [...new Set(products.map(p => p.brand))] : [];

  // Show product detail if a product is selected
  if (selectedProductId) {
    return (
      <ProductDetail 
        productId={selectedProductId} 
        onBack={() => setSelectedProductId(null)} 
      />
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero Banner Section - Flipkart Style with Carousel */}
      <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-blue-600 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between relative">
            <div className="flex-1 z-10">
              <h2 className="text-2xl font-bold mb-2">{bannerImages[currentBannerIndex].title}</h2>
              <p className="text-lg mb-4">{bannerImages[currentBannerIndex].subtitle}</p>
              <p className="text-3xl font-bold mb-2">{bannerImages[currentBannerIndex].price}</p>
              <p className="text-sm opacity-90 mb-4">{bannerImages[currentBannerIndex].description}</p>
              <div className="flex gap-2">
                <span className="bg-white text-purple-600 px-2 py-1 rounded text-xs font-bold">No Cost EMI</span>
                <span className="bg-white text-purple-600 px-2 py-1 rounded text-xs font-bold">Exchange Offer</span>
              </div>
            </div>
            <div className="hidden md:block relative z-10">
              <div className="w-64 h-48 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center">
                <svg className="w-32 h-32 text-white opacity-80" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17 2H7C5.9 2 5 2.9 5 4V20C5 21.1 5.9 22 7 22H17C18.1 22 19 21.1 19 20V4C19 2.9 18.1 2 17 2ZM17 18H7V6H17V18Z"/>
                </svg>
              </div>
            </div>
          </div>
          
          {/* Banner Navigation Arrows */}
          <button 
            onClick={() => setCurrentBannerIndex((prev) => (prev - 1 + bannerImages.length) % bannerImages.length)}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <button 
            onClick={() => setCurrentBannerIndex((prev) => (prev + 1) % bannerImages.length)}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
          
          {/* Banner Indicators */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
            {bannerImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentBannerIndex(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentBannerIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Section Header */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Best deals on smartphones</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {products ? `${products.length} products found` : 'Loading...'}
            </span>
          </div>
        </div>

        {/* Products Grid - Flipkart Style */}
        {products ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {products.map((product) => (
              <div key={product._id} className="bg-white rounded-sm shadow-sm overflow-hidden hover:shadow-md transition-shadow border">
                <div 
                  className={`aspect-square bg-gray-50 relative cursor-pointer group ${
                    product.inventory === 0 ? 'opacity-75' : ''
                  }`}
                  onClick={() => setSelectedProductId(product._id)}
                >
                  {product.imageUrls && product.imageUrls[0] ? (
                    <img
                      src={product.imageUrls[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  {product.inventory === 0 && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <span className="text-white font-bold text-sm">OUT OF STOCK</span>
                    </div>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToWishlist(product._id);
                    }}
                    className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow-sm hover:bg-gray-50 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                  
                  {/* Discount Badge */}
                  {product.originalPrice && product.originalPrice > product.price && (
                    <div className="absolute top-2 left-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
                      {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% off
                    </div>
                  )}
                </div>
                
                <div className="p-3">
                  <h3 
                    className="font-medium text-gray-900 text-sm mb-1 line-clamp-2 cursor-pointer hover:text-[#2874f0] leading-5"
                    onClick={() => setSelectedProductId(product._id)}
                  >
                    {product.name}
                  </h3>
                  <p className="text-xs text-gray-600 mb-2">{product.brand}</p>
                  
                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <svg
                          key={i}
                          className={`w-3 h-3 ${
                            i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-xs text-gray-600">
                      {product.reviewCount > 0 ? `(${product.reviewCount})` : ''}
                    </span>
                  </div>

                  {/* Purchase Count */}
                  {(product.purchaseCount && product.purchaseCount > 0) && (
                    <div className="mb-2">
                      <span className="text-xs text-green-600 font-medium">
                        {product.purchaseCount} bought in past month
                      </span>
                    </div>
                  )}

                  {/* Price Section - Flipkart Style */}
                  <div className="mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg font-semibold text-gray-900">{formatPrice(product.price)}</span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="text-sm text-gray-500 line-through">{formatPrice(product.originalPrice)}</span>
                      )}
                    </div>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-xs text-green-600 font-medium">
                        {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% off
                      </span>
                    )}
                  </div>

                  {/* Stock Status */}
                  <div className="mb-3">
                    {product.inventory === 0 ? (
                      <span className="text-xs text-red-600 font-bold bg-red-50 px-2 py-1 rounded">OUT OF STOCK</span>
                    ) : product.inventory < 10 ? (
                      <span className="text-xs text-orange-600 font-medium bg-orange-50 px-2 py-1 rounded">Only {product.inventory} left</span>
                    ) : (
                      <span className="text-xs text-green-600 font-medium">In Stock</span>
                    )}
                  </div>

                  {/* Add to Cart Button - Flipkart Style */}
                  <button
                    onClick={() => handleAddToCart(product._id)}
                    disabled={product.inventory === 0}
                    className="w-full bg-[#ff9f00] hover:bg-[#e88f00] text-white py-2 px-3 rounded-sm text-sm font-medium transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    {product.inventory === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2874f0]"></div>
          </div>
        )}

        {/* No Products Found */}
        {products && products.length === 0 && (
          <div className="text-center py-12">
            <div className="mb-4">
              <svg className="w-16 h-16 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <p className="text-gray-500 text-lg mb-2">No products found</p>
            <p className="text-gray-400 text-sm">Try adjusting your search or filter to find what you're looking for.</p>
          </div>
        )}
      </div>
    </div>
  );
}
