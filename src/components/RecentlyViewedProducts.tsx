import { useState, useEffect, useRef } from "react";
import { getRecentlyViewedFromStorage } from "../lib/recentlyViewed";
import { formatPrice } from "../lib/utils";

interface RecentlyViewedProduct {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  imageUrls?: string[];
  brand: string;
  rating: number;
  reviewCount: number;
  _creationTime: number;
}

export function RecentlyViewedProducts() {
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedProduct[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const carouselRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  useEffect(() => {
    const fetchRecentlyViewed = () => {
      const products = getRecentlyViewedFromStorage();
      setRecentlyViewed(products);
    };

    fetchRecentlyViewed();
    
    // Listen for changes to recently viewed products
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'recentlyViewedProducts') {
        fetchRecentlyViewed();
      }
    };

    // Handle window resize for mobile detection
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Set the number of visible products based on screen size
  const visibleProducts = isMobile ? 2 : 5;

  // Navigation functions
  const goToPrev = () => {
    setCurrentIndex(prev => (prev === 0 ? Math.max(0, recentlyViewed.length - visibleProducts) : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex(prev => (prev >= recentlyViewed.length - visibleProducts ? 0 : prev + 1));
  };

  // Touch event handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    
    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      goToNext();
    } else if (isRightSwipe) {
      goToPrev();
    }
    
    // Reset touch positions
    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  if (recentlyViewed.length === 0) {
    return null;
  }

  // Get visible products
  const visibleItems = recentlyViewed.slice(currentIndex, currentIndex + visibleProducts);
  
  // Fill with empty items if needed
  const displayItems: (RecentlyViewedProduct | null)[] = [...visibleItems];
  while (displayItems.length < visibleProducts) {
    displayItems.push(null);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Recently Viewed Products</h2>
        {recentlyViewed.length > visibleProducts && (
          <div className="flex gap-2">
            <button
              onClick={goToPrev}
              className="p-2 rounded-full bg-white border border-gray-300 shadow-sm hover:bg-gray-50 flex items-center justify-center w-8 h-8"
              aria-label="Previous products"
            >
              <span className="text-gray-600 font-bold text-lg">&lt;</span>
            </button>
            <button
              onClick={goToNext}
              className="p-2 rounded-full bg-white border border-gray-300 shadow-sm hover:bg-gray-50 flex items-center justify-center w-8 h-8"
              aria-label="Next products"
            >
              <span className="text-gray-600 font-bold text-lg">&gt;</span>
            </button>
          </div>
        )}
      </div>
      
      <div 
        ref={carouselRef}
        className="relative overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex gap-4 transition-transform duration-300 ease-in-out">
          {displayItems.map((product, index) => (
            product ? (
              <div 
                key={product._id} 
                className={`flex-shrink-0 ${isMobile ? 'w-1/2' : 'w-1/5'} bg-white rounded-lg shadow-sm p-4 text-center hover:shadow-md transition-shadow cursor-pointer`}
                onClick={() => {
                  // Navigate to product detail page
                  const event = new CustomEvent('navigateToProduct', { detail: product._id });
                  window.dispatchEvent(event);
                }}
              >
                <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                  {product.imageUrls && product.imageUrls[0] ? (
                    <img 
                      src={product.imageUrls[0]} 
                      alt={product.name} 
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  )}
                </div>
                <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">{product.name}</h3>
                <p className="text-xs text-gray-500 mb-2">{product.brand}</p>
                <div className="flex items-center justify-center gap-1 mb-2">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-xs text-gray-600">({product.reviewCount})</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-sm font-semibold text-gray-900">{formatPrice(product.price)}</span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-xs text-gray-500 line-through">{formatPrice(product.originalPrice)}</span>
                  )}
                </div>
              </div>
            ) : (
              // Empty placeholder
              <div key={`empty-${index}`} className={`flex-shrink-0 ${isMobile ? 'w-1/2' : 'w-1/5'}`}></div>
            )
          ))}
        </div>
      </div>
    </div>
  );
}