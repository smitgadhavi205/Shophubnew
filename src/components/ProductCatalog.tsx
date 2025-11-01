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

  // Get hero banners from database
  const heroBanners = useQuery(api.heroBanners.getActiveHeroBanners) || [];
  const homepageData = useQuery(api.homepage.getHomepageData) || [];
  
  // Debug homepage data
  console.log('Homepage sections loaded:', homepageData?.length || 0);
  console.log('Homepage sections data:', homepageData);

  // Debug: Check authentication state
  const loggedInUser = useQuery(api.auth.loggedInUser);
  console.log('Current user:', loggedInUser);

  // Navigation functions
  const goToPrevBanner = () => {
    setCurrentBannerIndex((prev) => 
      prev === 0 ? heroBanners.length - 1 : prev - 1
    );
  };

  const goToNextBanner = () => {
    setCurrentBannerIndex((prev) => (prev + 1) % heroBanners.length);
  };

  // Handle banner click - navigate to linked product
  const handleBannerClick = () => {
    const currentBanner = heroBanners[currentBannerIndex];
    if (currentBanner?.linkedProductId) {
      setSelectedProductId(currentBanner.linkedProductId);
    }
  };

  // Auto-rotate banner every 5 seconds
  useEffect(() => {
    if (heroBanners.length > 1) {
      const interval = setInterval(() => {
        setCurrentBannerIndex((prev) => (prev + 1) % heroBanners.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [heroBanners.length]);

  // Reset animation when banner index changes
  useEffect(() => {
    // This will trigger a re-render of the progress bar, effectively resetting the animation
  }, [currentBannerIndex]);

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
    console.log('Attempting to add product to cart:', productId);
    try {
      await addToCart({ productId: productId as any, quantity: 1 });
      toast.success("Added to cart!");
      console.log('Successfully added to cart');
    } catch (error: any) {
      console.error('Add to cart error:', error);
      toast.error(error.message || "Failed to add to cart");
    }
  };

  const handleAddToWishlist = async (productId: string) => {
    console.log('Attempting to add product to wishlist:', productId);
    try {
      await addToWishlist({ productId: productId as any });
      toast.success("Added to wishlist!");
      console.log('Successfully added to wishlist');
    } catch (error: any) {
      console.error('Add to wishlist error:', error);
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

  // Function to handle category click - this will navigate to the category page
  const handleCategoryClick = (categoryName: string) => {
    // Dispatch a custom event to notify the App component to switch to category view
    const event = new CustomEvent('navigateToCategory', { detail: categoryName });
    window.dispatchEvent(event);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Category Navigation - Flipkart Style (Above Hero Banner) */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex overflow-x-auto py-3 hide-scrollbar">
            {[
              { name: "Grains", icon: "🌾" },
              { name: "Masala & Spices", icon: "🌶️" },
              { name: "Oils & Ghee", icon: "🛢️" },
              { name: "Snacks & Namkeen", icon: "🍿" },
              { name: "Beverages", icon: "🥤" },
              { name: "Home & Cleaning", icon: "🏠" },
              { name: "Dry Fruits", icon: "🥜" },
              { name: "Other", icon: "📦" }
            ].map((category, index) => (
              <button
                key={index}
                className="flex flex-col items-center justify-center flex-shrink-0 w-24 md:w-32 py-2 hover:bg-gray-50 rounded-lg transition-colors mx-2"
                onClick={() => {
                  if (category.name === "Other") {
                    setSelectedCategory("");
                  } else {
                    // Navigate to category page
                    handleCategoryClick(category.name);
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span className="text-2xl mb-1">{category.icon}</span>
                <span className="text-xs md:text-sm text-center text-gray-700 font-medium">{category.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Banner Section - Flipkart Style with Navigation */}
      {heroBanners.length > 0 ? (
        <div className="relative w-full overflow-hidden bg-white">
          <div className="relative w-full h-[205px] cursor-pointer" onClick={handleBannerClick}>
            <img
              src={heroBanners[currentBannerIndex]?.imageUrl ?? ''}
              alt="Hero Banner"
              className="w-full h-full object-contain"
            />
            
            {/* Left Arrow */}
            {heroBanners.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToPrevBanner();
                }}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                aria-label="Previous banner"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            
            {/* Right Arrow */}
            {heroBanners.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToNextBanner();
                }}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                aria-label="Next banner"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}
            
            {/* Banner Indicators - Flipkart Style with Animated Progress Bars */}
            {heroBanners.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-2">
                {heroBanners.map((_, index) => (
                  <div
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentBannerIndex(index);
                    }}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer shadow-sm ${
                      index === currentBannerIndex
                        ? 'w-12 bg-[#2874f0] relative overflow-hidden'
                        : 'w-3 bg-white/70'
                    }`}
                    aria-label={`Go to banner ${index + 1}`}
                  >
                    {index === currentBannerIndex && (
                      <div 
                        key={`progress-${index}-${currentBannerIndex}`} 
                        className="absolute top-0 left-0 h-full bg-white rounded-full w-0 animate-progress"
                      ></div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Clickable area indicator */}
            {heroBanners[currentBannerIndex]?.linkedProductId && (
              <div className="absolute top-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                Click to view product
              </div>
            )}
          </div>
        </div>
      ) : (
        // Default banner when no admin banners are available
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-4">Welcome to ShopHub</h2>
              <p className="text-lg mb-2">Your Premier Shopping Destination</p>
              <p className="text-sm opacity-90">Discover amazing deals and quality products</p>
            </div>
          </div>
        </div>
      )}

      {/* Admin-Managed Homepage Sections */}
      {homepageData && homepageData.length > 0 ? (
        homepageData.map((section) => {
          console.log('Rendering section:', section.title, 'with items:', section.items?.length || 0);
          console.log('Section settings:', section.settings);
          console.log('Section data:', section);
          return (
            <div key={section._id}>
              <HomepageSection
                section={section}
                onProductClick={setSelectedProductId}
                onAddToCart={handleAddToCart}
                onAddToWishlist={handleAddToWishlist}
              />
            </div>
          );
        })
      ) : (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center py-8 bg-white rounded-lg shadow-sm">
            <div className="text-gray-400 text-4xl mb-2">🏠</div>
            <p className="text-gray-600">No homepage sections configured yet.</p>
            <p className="text-sm text-gray-500 mt-1">Admin can add sections from the dashboard.</p>
            <div className="mt-4">
              <p className="text-xs text-gray-400">Debug: homepageData length = {homepageData?.length || 0}</p>
            </div>
          </div>
        </div>
      )}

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

        {/* Products Grid */}
        {products ? (
          <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
            {products.map((product) => (
              <div key={product._id} className="bg-white rounded-sm shadow-sm overflow-hidden hover:shadow-md transition-shadow border">
                <div 
                  className={`h-[170px] bg-gray-50 relative cursor-pointer group ${
                    product.inventory === 0 ? 'opacity-75' : ''
                  }`}
                  onClick={() => setSelectedProductId(product._id)}
                >
                  {product.imageUrls && product.imageUrls[0] ? (
                    <img
                      src={product.imageUrls[0]}
                      alt={product.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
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

                  {/* Price Section */}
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

// Homepage Section Component
function HomepageSection({ 
  section, 
  onProductClick, 
  onAddToCart, 
  onAddToWishlist 
}: {
  section: any;
  onProductClick: (productId: string) => void;
  onAddToCart: (productId: string) => void;
  onAddToWishlist: (productId: string) => void;
}) {
  // Always show the section, even if it has no items
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Section Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{section.title}</h2>
          {section.subtitle && (
            <p className="text-gray-600 mt-1">{section.subtitle}</p>
          )}
        </div>
        {section.settings.showViewAll && (
          <button className="text-blue-600 hover:text-blue-800 font-medium">
            View All
          </button>
        )}
      </div>

      {/* Show section even if no items - for debugging */}
      {(!section.items || section.items.length === 0) ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="text-gray-400 text-4xl mb-4">📦</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No products in this section</h3>
          <p className="text-gray-600 mb-2">Section: "{section.title}"</p>
          <div className="text-sm text-gray-500">
            <p>Section Type: {section.sectionType}</p>
            <p>Active: {section.isActive ? 'Yes' : 'No'}</p>
            {section.settings.category && <p>Category Filter: {section.settings.category}</p>}
            {section.settings.brand && <p>Brand Filter: {section.settings.brand}</p>}
            {section.settings.model && <p>Model Filter: {section.settings.model}</p>}
            {section.settings.models && section.settings.models.length > 0 && (
              <p>Models Filter: {section.settings.models.join(', ')}</p>
            )}
          </div>
        </div>
      ) : (
        <>          
          {/* Product Grid - Handle all product-related section types */}
          {(section.sectionType === 'product_grid' || 
            section.sectionType === 'category_showcase' ||
            section.sectionType === 'brand_showcase' ||
            section.sectionType === 'featured_products' ||
            section.sectionType === 'deals_of_day' ||
            section.sectionType === 'trending_products' ||
            section.sectionType === 'new_arrivals' ||
            section.sectionType === 'best_sellers' ||
            section.sectionType === 'recommended_for_you' ||
            section.sectionType === 'horizontal_scroll') && (
            <ProductCarousel 
              products={section.items} 
              onProductClick={onProductClick}
              settings={section.settings}
            />
          )}

      {/* Promotional Cards */}
      {section.sectionType === 'promotional_cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {section.items.map((card: any) => (
            <div 
              key={card._id} 
              className="relative rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
              style={{ backgroundColor: card.backgroundColor || '#6366f1' }}
            >
              <img
                src={card.imageUrl}
                alt={card.title}
                className="w-full h-full object-contain"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="text-xl font-bold mb-1">{card.title}</h3>
                {card.subtitle && (
                  <p className="text-sm opacity-90 mb-2">{card.subtitle}</p>
                )}
                {card.buttonText && (
                  <button className="bg-white text-gray-900 px-4 py-2 rounded font-medium text-sm hover:bg-gray-100 transition-colors">
                    {card.buttonText}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
}

// Product Carousel Component
function ProductCarousel({ 
  products, 
  onProductClick,
  settings
}: {
  products: any[];
  onProductClick: (productId: string) => void;
  settings: any;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  // Set the number of visible products based on screen size
  const visibleProducts = isMobile ? 3 : 5;

  // Update isMobile state on window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Navigation functions
  const goToPrev = () => {
    setCurrentIndex(prev => (prev === 0 ? Math.max(0, products.length - visibleProducts) : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex(prev => (prev >= products.length - visibleProducts ? 0 : prev + 1));
  };

  // Get visible products
  const visibleItems = products.slice(currentIndex, currentIndex + visibleProducts);
  
  // Fill with empty items if needed
  while (visibleItems.length < visibleProducts) {
    visibleItems.push(null);
  }

  return (
    <div className="relative">
      {/* Carousel Container */}
      <div className="relative overflow-hidden">
        <div className="flex gap-4 transition-transform duration-300 ease-in-out">
          {visibleItems.map((product, index) => (
            product ? (
              <div 
                key={product._id} 
                className={`flex-shrink-0 ${isMobile ? 'w-1/3' : 'w-1/5'} bg-white rounded-sm shadow-sm overflow-hidden hover:shadow-md transition-shadow border cursor-pointer`}
                onClick={() => onProductClick(product._id)}
              >
                <div className="h-[170px] bg-gray-50 relative">
                  {product.imageUrls && product.imageUrls[0] ? (
                    <img
                      src={product.imageUrls[0]}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>
                
                <div className="p-3">
                  <h3 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2">
                    {product.name}
                  </h3>
                  
                  {/* Price Section - Minimal */}
                  <div className="mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-gray-900">{formatPrice(product.price)}</span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="text-xs text-green-600 font-medium">
                          {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% off
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Small description */}
                  {product.description && (
                    <p className="text-xs text-gray-600 line-clamp-2">
                      {product.description}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              // Empty placeholder
              <div key={`empty-${index}`} className={`flex-shrink-0 ${isMobile ? 'w-1/3' : 'w-1/5'}`}></div>
            )
          ))}
        </div>
      </div>
      
      {/* Navigation Arrows */}
      {products.length > visibleProducts && (
        <>
          <button
            onClick={goToPrev}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow"
            aria-label="Previous products"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <button
            onClick={goToNext}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow"
            aria-label="Next products"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}