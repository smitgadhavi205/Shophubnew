import { useState, useEffect, useContext } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { ProductDetail } from "./ProductDetail";
import { formatPrice } from "../lib/utils";
import { NavigationContext } from "../App";
import { RecentlyViewedProducts } from "./RecentlyViewedProducts";
import { ProductCard } from "./ProductCard";
import { FlipkartStyleProductListing } from "./FlipkartStyleProductListing";

interface ProductListingProps {
  searchTerm?: string;
  category?: string;
}

export function ProductListing({ searchTerm = "", category = "" }: ProductListingProps) {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
  const [selectedCategory, setSelectedCategory] = useState(category);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [sortBy, setSortBy] = useState("relevance");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [viewMode, setViewMode] = useState<"grid" | "flipkart">("grid"); // Added view mode toggle

  // Get navigation context
  const navigationContext = useContext(NavigationContext);
  
  // Update local search term when prop changes
  useEffect(() => {
    setLocalSearchTerm(searchTerm);
    setSelectedCategory(category);
    // Reset pagination when search term changes
    setCurrentPage(1);
  }, [searchTerm, category]);

  // Get search results
  const searchResults = useQuery(api.products.searchProducts, {
    searchTerm: localSearchTerm,
    category: selectedCategory || undefined,
    paginationOpts: { numItems: itemsPerPage, cursor: null },
  });

  const products = searchResults?.page || [];
  const totalResults = products.length;

  // Get categories for filter
  const categories = useQuery(api.products.getCategories) || [];

  // Get unique brands from products
  const brands = [...new Set(products.map(p => p.brand))];

  // Add to cart and wishlist mutations
  const addToCart = useMutation(api.cart.addToCart);
  const addToWishlist = useMutation(api.wishlist.addToWishlist);

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Update the search in the parent context
    if (navigationContext) {
      navigationContext.setSearchQuery(localSearchTerm);
    }
  };

  // Handle add to cart
  const handleAddToCart = async (productId: string) => {
    try {
      await addToCart({ productId: productId as any, quantity: 1 });
      toast.success("Added to cart!");
    } catch (error: any) {
      toast.error(error.message || "Failed to add to cart");
    }
  };

  // Handle add to wishlist
  const handleAddToWishlist = async (productId: string) => {
    try {
      await addToWishlist({ productId: productId as any });
      toast.success("Added to wishlist!");
    } catch (error: any) {
      toast.error("Failed to add to wishlist");
    }
  };

  // Toggle brand filter
  const toggleBrand = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) 
        ? prev.filter(b => b !== brand) 
        : [...prev, brand]
    );
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedBrands([]);
    setPriceRange({ min: "", max: "" });
  };

  // Filter products based on selected filters
  const filteredProducts = products.filter(product => {
    // Brand filter
    if (selectedBrands.length > 0 && !selectedBrands.includes(product.brand)) {
      return false;
    }

    // Price filter
    if (priceRange.min && product.price < parseFloat(priceRange.min)) {
      return false;
    }
    if (priceRange.max && product.price > parseFloat(priceRange.max)) {
      return false;
    }

    return true;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "priceLowHigh":
        return a.price - b.price;
      case "priceHighLow":
        return b.price - a.price;
      case "newest":
        return b._creationTime - a._creationTime;
      case "rating":
        return b.rating - a.rating;
      case "nameAZ":
        return a.name.localeCompare(b.name);
      case "nameZA":
        return b.name.localeCompare(a.name);
      default:
        return 0; // Relevance (default)
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = sortedProducts.slice(startIndex, startIndex + itemsPerPage);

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
      <div className="max-w-7xl mx-auto px-2 py-3 md:px-4 md:py-6">
        <div className="flex flex-row gap-3 md:gap-6">
          {/* Filter Sidebar */}
          <div className="w-2/5 md:w-3/10">
            <div className="bg-white rounded-lg shadow-sm p-3 md:p-6 sticky top-4 md:top-6">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h2 className="text-base md:text-lg font-semibold text-gray-900">Filters</h2>
                <button 
                  onClick={clearAllFilters}
                  className="text-xs md:text-sm text-blue-600 hover:text-blue-800"
                >
                  Clear All
                </button>
              </div>

              {/* Price Range Filter */}
              <div className="mb-4 md:mb-6">
                <h3 className="font-medium text-gray-900 mb-2 md:mb-3 text-sm md:text-base">Price Range</h3>
                <div className="space-y-2 md:space-y-3">
                  <div className="flex items-center gap-2 md:gap-3">
                    <input
                      type="number"
                      placeholder="Min"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                      className="w-full px-2 py-1 md:px-3 md:py-2 border border-gray-300 rounded-md text-xs md:text-sm focus:outline-none focus:ring-1 md:focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <span className="text-gray-500 text-xs md:text-sm">to</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                      className="w-full px-2 py-1 md:px-3 md:py-2 border border-gray-300 rounded-md text-xs md:text-sm focus:outline-none focus:ring-1 md:focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Brand Filter */}
              <div className="mb-4 md:mb-6">
                <h3 className="font-medium text-gray-900 mb-2 md:mb-3 text-sm md:text-base">Brand</h3>
                <div className="space-y-1 md:space-y-2 max-h-32 md:max-h-40 overflow-y-auto">
                  {brands.map((brand) => (
                    <div key={brand} className="flex items-center">
                      <input
                        id={`brand-${brand}`}
                        type="checkbox"
                        checked={selectedBrands.includes(brand)}
                        onChange={() => toggleBrand(brand)}
                        className="h-3 w-3 md:h-4 md:w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label 
                        htmlFor={`brand-${brand}`} 
                        className="ml-2 md:ml-3 text-xs md:text-sm text-gray-600"
                      >
                        {brand}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="w-3/5 md:w-7/10">
            {/* Sorting Options */}
            <div className="bg-white rounded-lg shadow-sm p-3 md:p-4 mb-4 md:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-4">
              <div className="flex items-center gap-3 md:gap-4">
                <span className="text-xs md:text-sm text-gray-600">
                  Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedProducts.length)} of {sortedProducts.length} products
                </span>
              </div>
  
              <div className="flex items-center gap-3 md:gap-4">
                {/* View Mode Toggle */}
                <div className="flex items-center border border-gray-300 rounded-md">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`px-2 py-1 md:px-3 md:py-1.5 text-xs md:text-sm ${
                      viewMode === "grid" 
                        ? "bg-blue-600 text-white" 
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    Grid View
                  </button>
                  <button
                    onClick={() => setViewMode("flipkart")}
                    className={`px-2 py-1 md:px-3 md:py-1.5 text-xs md:text-sm ${
                      viewMode === "flipkart" 
                        ? "bg-blue-600 text-white" 
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    Detailed View
                  </button>
                </div>
                
                {/* Sort By */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 rounded-md px-2 py-1 md:px-3 md:py-2 text-xs md:text-sm focus:outline-none focus:ring-1 md:focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="relevance">Relevance</option>
                  <option value="priceLowHigh">Price: Low to High</option>
                  <option value="priceHighLow">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                  <option value="rating">Top Rated</option>
                  <option value="nameAZ">A-Z</option>
                  <option value="nameZA">Z-A</option>
                </select>
              </div>
            </div>

            {/* No Results State */}
            {sortedProducts.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-6 md:p-12 text-center">
                <div className="mx-auto w-16 h-16 md:w-24 md:h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4 md:mb-6">
                  <svg className="w-8 h-8 md:w-12 md:h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-lg md:text-xl font-medium text-gray-900 mb-2">
                  {localSearchTerm 
                    ? `No products found for "${localSearchTerm}"` 
                    : "No products found"}
                </h3>
                <p className="text-gray-500 text-sm md:text-base mb-4 md:mb-6">Try different keywords or browse our categories</p>
                <button
                  onClick={clearAllFilters}
                  className="px-3 py-1.5 md:px-4 md:py-2 bg-blue-600 text-white text-sm md:text-base rounded-md hover:bg-blue-700 focus:outline-none focus:ring-1 md:focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 md:focus:ring-offset-2"
                >
                  Clear All Filters
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <>
                {/* Product List - Grid Layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                  {paginatedProducts.map((product) => (
                    <ProductCard 
                      key={product._id} 
                      product={product} 
                      onProductClick={setSelectedProductId}
                      imageFit="contain" // Use contain to match the requirement
                      imagePosition="center" // Focus on center of image
                    />
                  ))}
                </div>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-4 md:mt-8 flex items-center justify-between">
                    <div className="text-xs md:text-sm text-gray-700">
                      Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, sortedProducts.length)} of {sortedProducts.length} results
                    </div>
                    
                    <div className="flex items-center space-x-1 md:space-x-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className={`px-2 py-1 md:px-3 md:py-2 text-xs md:text-sm rounded-md ${
                          currentPage === 1
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        Previous
                      </button>
                      
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const pageNum = i + 1;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`px-2 py-1 md:px-3 md:py-2 text-xs md:text-sm rounded-md ${
                              currentPage === pageNum
                                ? "bg-blue-600 text-white"
                                : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className={`px-2 py-1 md:px-3 md:py-2 text-xs md:text-sm rounded-md ${
                          currentPage === totalPages
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Flipkart Style Product Listing */
              <FlipkartStyleProductListing 
                searchTerm={localSearchTerm} 
                category={selectedCategory} 
              />
            )}
          </div>
        </div>
      </div>
      
      {/* Recently Viewed Products */}
      <RecentlyViewedProducts />
    </div>
  );
}