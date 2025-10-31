import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { ProductDetail } from "./ProductDetail";
import { formatPrice } from "../lib/utils";

interface SearchResultsProps {
  searchTerm: string;
}

export function SearchResults({ searchTerm }: SearchResultsProps) {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
  const [selectedCategory, setSelectedCategory] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [availability, setAvailability] = useState<"all" | "inStock" | "outOfStock">("all");
  const [sortBy, setSortBy] = useState("relevance");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(24);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Get search results
  const searchResults = useQuery(api.products.searchProducts, {
    searchTerm: localSearchTerm,
    paginationOpts: { numItems: itemsPerPage, cursor: null },
  });

  const products = searchResults?.page || [];
  const totalResults = products.length;

  // Get categories for filter
  const categories = useQuery(api.products.getCategories) || [];

  // Get unique brands from products
  const brands = [...new Set(products.map(p => p.brand))];

  // Get unique sizes and colors from products
  const sizes = [...new Set(products.flatMap(p => 
    p.specifications?.size ? [p.specifications.size] : []
  ))];

  const colors = [...new Set(products.flatMap(p => 
    p.specifications?.color ? [p.specifications.color] : []
  ))];

  // Add to cart and wishlist mutations
  const addToCart = useMutation(api.cart.addToCart);
  const addToWishlist = useMutation(api.wishlist.addToWishlist);

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // The search is automatically handled by the query above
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

  // Toggle category filter
  const toggleCategory = (category: string) => {
    setSelectedCategory(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category) 
        : [...prev, category]
    );
  };

  // Toggle brand filter
  const toggleBrand = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) 
        ? prev.filter(b => b !== brand) 
        : [...prev, brand]
    );
  };

  // Toggle size filter
  const toggleSize = (size: string) => {
    setSelectedSizes(prev => 
      prev.includes(size) 
        ? prev.filter(s => s !== size) 
        : [...prev, size]
    );
  };

  // Toggle color filter
  const toggleColor = (color: string) => {
    setSelectedColors(prev => 
      prev.includes(color) 
        ? prev.filter(c => c !== color) 
        : [...prev, color]
    );
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedCategory([]);
    setSelectedBrands([]);
    setPriceRange({ min: "", max: "" });
    setSelectedSizes([]);
    setSelectedColors([]);
    setMinRating(0);
    setAvailability("all");
  };

  // Filter products based on selected filters
  const filteredProducts = products.filter(product => {
    // Category filter
    if (selectedCategory.length > 0 && !selectedCategory.includes(product.category)) {
      return false;
    }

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

    // Size filter
    if (selectedSizes.length > 0 && 
        (!product.specifications?.size || !selectedSizes.includes(product.specifications.size))) {
      return false;
    }

    // Color filter
    if (selectedColors.length > 0 && 
        (!product.specifications?.color || !selectedColors.includes(product.specifications.color))) {
      return false;
    }

    // Rating filter
    if (minRating > 0 && product.rating < minRating) {
      return false;
    }

    // Availability filter
    if (availability === "inStock" && product.inventory === 0) {
      return false;
    }
    if (availability === "outOfStock" && product.inventory > 0) {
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

  // Simple spell check suggestion function
  const getSuggestion = (term: string): string | null => {
    // This is a basic implementation - in a real app, you would use a more sophisticated spell check
    // For now, we'll just check for common typos
    const commonTypos: Record<string, string> = {
      'iphne': 'iphone',
      'samsng': 'samsung',
      'nikke': 'nike',
      'addids': 'adidas',
      'sonny': 'sony',
      'canon': 'cannon',
      'lenova': 'lenovo',
      'dell': 'dell',
      'appl': 'apple',
      'googl': 'google'
    };
    
    const lowerTerm = term.toLowerCase().trim();
    return commonTypos[lowerTerm] || null;
  };

  // Highlight matching keywords in product titles
  const highlightKeywords = (text: string, keywords: string[]) => {
    if (!keywords.length) return text;
    
    // Split search term into individual words for better matching
    const searchWords = localSearchTerm.toLowerCase().split(' ').filter(word => word.length > 0);
    
    const regex = new RegExp(`(${searchWords.join('|')})`, 'gi');
    const parts = text.split(regex);
    
    return (
      <>
        {parts.map((part, i) => 
          regex.test(part) ? (
            <span key={i} className="font-semibold text-blue-600">{part}</span>
          ) : (
            part
          )
        )}
      </>
    );
  };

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
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <nav className="text-sm text-gray-500">
          <ol className="flex items-center space-x-2">
            <li>
              <a href="#" className="hover:text-gray-700">Home</a>
            </li>
            <li className="text-gray-300">/</li>
            <li>
              <a href="#" className="hover:text-gray-700">Search</a>
            </li>
            <li className="text-gray-300">/</li>
            <li className="text-gray-900 font-medium">
              {localSearchTerm}
            </li>
          </ol>
        </nav>
      </div>

      {/* Search Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Search results for: <span className="text-blue-600">"{localSearchTerm}"</span>
              </h1>
              <p className="text-gray-600 mt-1">
                Found {totalResults} {totalResults === 1 ? 'product' : 'products'}
              </p>
              {/* Mobile filter button */}
              <button 
                className="lg:hidden mt-2 inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                onClick={() => setIsMobileFilterOpen(true)}
              >
                <svg className="-ml-1 mr-1 h-4 w-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filters
              </button>
              {/* Did you mean suggestion */}
              {getSuggestion(localSearchTerm) && (
                <p className="text-gray-600 mt-1">
                  Did you mean: <button 
                    className="text-blue-600 hover:underline"
                    onClick={() => {
                      setLocalSearchTerm(getSuggestion(localSearchTerm)!);
                    }}
                  >
                    "{getSuggestion(localSearchTerm)}"
                  </button>?
                </p>
              )}
            </div>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
              <div className="flex rounded-md shadow-sm">
                <input
                  type="text"
                  value={localSearchTerm}
                  onChange={(e) => setLocalSearchTerm(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Search for products..."
                />
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2 rounded-r-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Mobile filter modal */}
      {isMobileFilterOpen && (
        <div className="lg:hidden fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={() => setIsMobileFilterOpen(false)}></div>
            </div>
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:rounded-lg">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Filters</h3>
                  <button 
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div className="mt-2 max-h-[70vh] overflow-y-auto pr-2">
                  {/* Categories Filter */}
                  <div className="mb-6">
                    <h3 className="font-medium text-gray-900 mb-3">Categories</h3>
                    <div className="space-y-2">
                      {categories.map((category) => (
                        <div key={category._id} className="flex items-center">
                          <input
                            id={`mobile-category-${category._id}`}
                            type="checkbox"
                            checked={selectedCategory.includes(category.name)}
                            onChange={() => toggleCategory(category.name)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <label 
                            htmlFor={`mobile-category-${category._id}`} 
                            className="ml-3 text-sm text-gray-600"
                          >
                            {category.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Price Range Filter */}
                  <div className="mb-6">
                    <h3 className="font-medium text-gray-900 mb-3">Price Range</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          placeholder="Min"
                          value={priceRange.min}
                          onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <span className="text-gray-500">to</span>
                        <input
                          type="number"
                          placeholder="Max"
                          value={priceRange.max}
                          onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Size Filter */}
                  <div className="mb-6">
                    <h3 className="font-medium text-gray-900 mb-3">Size</h3>
                    <div className="flex flex-wrap gap-2">
                      {['S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                        <button
                          key={size}
                          onClick={() => toggleSize(size)}
                          className={`px-3 py-1.5 text-sm rounded-md border ${
                            selectedSizes.includes(size)
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color Filter */}
                  <div className="mb-6">
                    <h3 className="font-medium text-gray-900 mb-3">Color</h3>
                    <div className="flex flex-wrap gap-2">
                      {colors.slice(0, 8).map((color) => (
                        <button
                          key={color}
                          onClick={() => toggleColor(color)}
                          className={`w-8 h-8 rounded-full border-2 ${
                            selectedColors.includes(color)
                              ? 'border-blue-600 ring-2 ring-blue-300'
                              : 'border-gray-300'
                          }`}
                          style={{ backgroundColor: color.toLowerCase() }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Brand Filter */}
                  <div className="mb-6">
                    <h3 className="font-medium text-gray-900 mb-3">Brand</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {brands.map((brand) => (
                        <div key={brand} className="flex items-center">
                          <input
                            id={`mobile-brand-${brand}`}
                            type="checkbox"
                            checked={selectedBrands.includes(brand)}
                            onChange={() => toggleBrand(brand)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <label 
                            htmlFor={`mobile-brand-${brand}`} 
                            className="ml-3 text-sm text-gray-600"
                          >
                            {brand}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rating Filter */}
                  <div className="mb-6">
                    <h3 className="font-medium text-gray-900 mb-3">Rating</h3>
                    <div className="space-y-2">
                      {[4, 3, 2, 1].map((rating) => (
                        <div key={rating} className="flex items-center">
                          <input
                            id={`mobile-rating-${rating}`}
                            type="radio"
                            name="rating"
                            checked={minRating === rating}
                            onChange={() => setMinRating(rating)}
                            className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                          />
                          <label 
                            htmlFor={`mobile-rating-${rating}`} 
                            className="ml-3 flex items-center text-sm text-gray-600"
                          >
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <svg
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < rating ? 'text-yellow-400' : 'text-gray-300'
                                  }`}
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                              <span className="ml-1">& Up</span>
                            </div>
                          </label>
                        </div>
                      ))}
                      <div className="flex items-center">
                        <input
                          id="mobile-rating-all"
                          type="radio"
                          name="rating"
                          checked={minRating === 0}
                          onChange={() => setMinRating(0)}
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label 
                          htmlFor="mobile-rating-all" 
                          className="ml-3 text-sm text-gray-600"
                        >
                          All Ratings
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Availability Filter */}
                  <div className="mb-6">
                    <h3 className="font-medium text-gray-900 mb-3">Availability</h3>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <input
                          id="mobile-availability-all"
                          type="radio"
                          name="availability"
                          checked={availability === "all"}
                          onChange={() => setAvailability("all")}
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label 
                          htmlFor="mobile-availability-all" 
                          className="ml-3 text-sm text-gray-600"
                        >
                          All
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input
                          id="mobile-availability-in-stock"
                          type="radio"
                          name="availability"
                          checked={availability === "inStock"}
                          onChange={() => setAvailability("inStock")}
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label 
                          htmlFor="mobile-availability-in-stock" 
                          className="ml-3 text-sm text-gray-600"
                        >
                          In Stock
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input
                          id="mobile-availability-out-of-stock"
                          type="radio"
                          name="availability"
                          checked={availability === "outOfStock"}
                          onChange={() => setAvailability("outOfStock")}
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label 
                          htmlFor="mobile-availability-out-of-stock" 
                          className="ml-3 text-sm text-gray-600"
                        >
                          Out of Stock
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => setIsMobileFilterOpen(false)}
                >
                  Apply Filters
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={clearAllFilters}
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filter Pills */}
          {(selectedCategory.length > 0 || selectedBrands.length > 0 || priceRange.min || priceRange.max || selectedSizes.length > 0 || selectedColors.length > 0 || minRating > 0 || availability !== "all") && (
            <div className="w-full mb-4">
              <div className="flex flex-wrap gap-2">
                {selectedCategory.map((category) => (
                  <span key={category} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {category}
                    <button 
                      onClick={() => toggleCategory(category)}
                      className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-200 text-blue-800 hover:bg-blue-300"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {selectedBrands.map((brand) => (
                  <span key={brand} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {brand}
                    <button 
                      onClick={() => toggleBrand(brand)}
                      className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-200 text-blue-800 hover:bg-blue-300"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {selectedSizes.map((size) => (
                  <span key={size} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Size: {size}
                    <button 
                      onClick={() => toggleSize(size)}
                      className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-200 text-blue-800 hover:bg-blue-300"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {selectedColors.map((color) => (
                  <span key={color} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Color: {color}
                    <button 
                      onClick={() => toggleColor(color)}
                      className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-200 text-blue-800 hover:bg-blue-300"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {minRating > 0 && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Rating: {minRating}+
                    <button 
                      onClick={() => setMinRating(0)}
                      className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-200 text-blue-800 hover:bg-blue-300"
                    >
                      ×
                    </button>
                  </span>
                )}
                {priceRange.min && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Min Price: {priceRange.min}
                    <button 
                      onClick={() => setPriceRange({...priceRange, min: ""})}
                      className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-200 text-blue-800 hover:bg-blue-300"
                    >
                      ×
                    </button>
                  </span>
                )}
                {priceRange.max && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Max Price: {priceRange.max}
                    <button 
                      onClick={() => setPriceRange({...priceRange, max: ""})}
                      className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-200 text-blue-800 hover:bg-blue-300"
                    >
                      ×
                    </button>
                  </span>
                )}
                {availability !== "all" && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Availability: {availability === "inStock" ? "In Stock" : "Out of Stock"}
                    <button 
                      onClick={() => setAvailability("all")}
                      className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-200 text-blue-800 hover:bg-blue-300"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
            </div>
          )}
          
          {/* Filter Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <button 
                  onClick={clearAllFilters}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Clear All
                </button>
              </div>

              {/* Categories Filter */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Categories</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <div key={category._id} className="flex items-center">
                      <input
                        id={`category-${category._id}`}
                        type="checkbox"
                        checked={selectedCategory.includes(category.name)}
                        onChange={() => toggleCategory(category.name)}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label 
                        htmlFor={`category-${category._id}`} 
                        className="ml-3 text-sm text-gray-600"
                      >
                        {category.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Price Range</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder="Min"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <span className="text-gray-500">to</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Size Filter */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Size</h3>
                <div className="flex flex-wrap gap-2">
                  {['S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                    <button
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`px-3 py-1.5 text-sm rounded-md border ${
                        selectedSizes.includes(size)
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Filter */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Color</h3>
                <div className="flex flex-wrap gap-2">
                  {colors.slice(0, 8).map((color) => (
                    <button
                      key={color}
                      onClick={() => toggleColor(color)}
                      className={`w-8 h-8 rounded-full border-2 ${
                        selectedColors.includes(color)
                          ? 'border-blue-600 ring-2 ring-blue-300'
                          : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color.toLowerCase() }}
                      title={color}
                    />
                  ))}
                </div>
              </div>

              {/* Brand Filter */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Brand</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {brands.map((brand) => (
                    <div key={brand} className="flex items-center">
                      <input
                        id={`brand-${brand}`}
                        type="checkbox"
                        checked={selectedBrands.includes(brand)}
                        onChange={() => toggleBrand(brand)}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label 
                        htmlFor={`brand-${brand}`} 
                        className="ml-3 text-sm text-gray-600"
                      >
                        {brand}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rating Filter */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Rating</h3>
                <div className="space-y-2">
                  {[4, 3, 2, 1].map((rating) => (
                    <div key={rating} className="flex items-center">
                      <input
                        id={`rating-${rating}`}
                        type="radio"
                        name="rating"
                        checked={minRating === rating}
                        onChange={() => setMinRating(rating)}
                        className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <label 
                        htmlFor={`rating-${rating}`} 
                        className="ml-3 flex items-center text-sm text-gray-600"
                      >
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <svg
                              key={i}
                              className={`w-4 h-4 ${
                                i < rating ? 'text-yellow-400' : 'text-gray-300'
                              }`}
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                          <span className="ml-1">&amp; Up</span>
                        </div>
                      </label>
                    </div>
                  ))}
                  <div className="flex items-center">
                    <input
                      id="rating-all"
                      type="radio"
                      name="rating"
                      checked={minRating === 0}
                      onChange={() => setMinRating(0)}
                      className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <label 
                      htmlFor="rating-all" 
                      className="ml-3 text-sm text-gray-600"
                    >
                      All Ratings
                    </label>
                  </div>
                </div>
              </div>

              {/* Availability Filter */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Availability</h3>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <input
                      id="availability-all"
                      type="radio"
                      name="availability"
                      checked={availability === "all"}
                      onChange={() => setAvailability("all")}
                      className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <label 
                      htmlFor="availability-all" 
                      className="ml-3 text-sm text-gray-600"
                    >
                      All
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      id="availability-in-stock"
                      type="radio"
                      name="availability"
                      checked={availability === "inStock"}
                      onChange={() => setAvailability("inStock")}
                      className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <label 
                      htmlFor="availability-in-stock" 
                      className="ml-3 text-sm text-gray-600"
                    >
                      In Stock
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      id="availability-out-of-stock"
                      type="radio"
                      name="availability"
                      checked={availability === "outOfStock"}
                      onChange={() => setAvailability("outOfStock")}
                      className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <label 
                      htmlFor="availability-out-of-stock" 
                      className="ml-3 text-sm text-gray-600"
                    >
                      Out of Stock
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            {/* Sorting and View Options */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedProducts.length)} of {sortedProducts.length} products
                </span>
              </div>
              
              <div className="flex items-center gap-4">
                {/* View Toggle */}
                <div className="flex items-center border border-gray-300 rounded-md">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 ${viewMode === "grid" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 ${viewMode === "list" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  </button>
                </div>
                
                {/* Sort By */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-medium text-gray-900 mb-2">No products found for "{localSearchTerm}"</h3>
                <p className="text-gray-500 mb-6">Try different keywords or browse our categories</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={clearAllFilters}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    Clear All Filters
                  </button>
                  <button
                    onClick={() => {
                      setLocalSearchTerm("");
                      clearAllFilters();
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    Browse Categories
                  </button>
                </div>
                
                {/* Search Tips */}
                <div className="mt-8 pt-8 border-t border-gray-200">
                  <h4 className="font-medium text-gray-900 mb-4">Search Tips</h4>
                  <ul className="text-sm text-gray-500 space-y-2">
                    <li>• Check your spelling</li>
                    <li>• Try using more general terms</li>
                    <li>• Try using different words that mean the same thing</li>
                    <li>• Try using fewer words</li>
                  </ul>
                </div>
                
                {/* Popular Searches */}
                <div className="mt-8 pt-8 border-t border-gray-200">
                  <h4 className="font-medium text-gray-900 mb-4">Popular Searches</h4>
                  <div className="flex flex-wrap gap-2">
                    {['smartphone', 'laptop', 'headphones', 'watch', 'camera', 'speaker'].map((term) => (
                      <button
                        key={term}
                        onClick={() => setLocalSearchTerm(term)}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Product Grid/List */}
                <div className={viewMode === "grid" 
                  ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                  : "space-y-6"
                }>
                  {paginatedProducts.map((product) => (
                    <div 
                      key={product._id} 
                      className={`bg-white rounded-lg shadow-sm overflow-hidden border hover:shadow-md transition-shadow ${
                        viewMode === "list" ? "flex" : ""
                      }`}
                    >
                      {/* Product Image */}
                      <div className={`relative ${
                        viewMode === "list" ? "w-1/3" : ""
                      }`}>
                        <div 
                          className={`bg-gray-100 relative group cursor-pointer ${
                            viewMode === "list" ? "h-full" : "h-48"
                          }`}
                          onClick={() => setSelectedProductId(product._id)}
                        >
                          {product.imageUrls && product.imageUrls[0] ? (
                            <img
                              src={product.imageUrls[0]}
                              alt={product.name}
                              className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-200 ${
                                viewMode === "list" ? "object-contain" : ""
                              }`}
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
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddToWishlist(product._id);
                            }}
                            className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-sm hover:bg-gray-50"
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
                      </div>
                      
                      {/* Product Details */}
                      <div className={`p-4 ${viewMode === "list" ? "flex-1" : ""}`}>
                        <div 
                          className={`${
                            viewMode === "list" ? "flex flex-col h-full" : ""
                          }`}
                        >
                          <div className={`${viewMode === "list" ? "flex-1" : ""}`}>
                            <h3 
                              className="font-medium text-gray-900 mb-1 cursor-pointer hover:text-blue-600"
                              onClick={() => setSelectedProductId(product._id)}
                            >
                              {highlightKeywords(product.name, localSearchTerm.toLowerCase().split(' '))}
                            </h3>
                            <p className="text-sm text-gray-500 mb-2">{product.brand}</p>
                            
                            {/* Rating */}
                            <div className="flex items-center gap-1 mb-2">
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
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                  </svg>
                                ))}
                              </div>
                              <span className="text-sm text-gray-600">
                                {product.reviewCount > 0 ? `(${product.reviewCount})` : ''}
                              </span>
                            </div>
                          </div>
                          
                          {/* Price and Actions */}
                          <div className={`${viewMode === "list" ? "mt-4" : ""}`}>
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-lg font-semibold text-gray-900">{formatPrice(product.price)}</span>
                              {product.originalPrice && product.originalPrice > product.price && (
                                <span className="text-sm text-gray-500 line-through">{formatPrice(product.originalPrice)}</span>
                              )}
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleAddToCart(product._id)}
                                disabled={product.inventory === 0}
                                className={`flex-1 py-2 px-3 text-sm rounded-md ${
                                  product.inventory === 0
                                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                                    : "bg-blue-600 text-white hover:bg-blue-700"
                                }`}
                              >
                                {product.inventory === 0 ? "Out of Stock" : "Add to Cart"}
                              </button>
                              
                              <button
                                onClick={() => setSelectedProductId(product._id)}
                                className="py-2 px-3 text-sm border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                              >
                                Quick View
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-between">
                    <div className="text-sm text-gray-700">
                      Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, sortedProducts.length)} of {sortedProducts.length} results
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className={`px-3 py-2 text-sm rounded-md ${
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
                            className={`px-3 py-2 text-sm rounded-md ${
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
                        className={`px-3 py-2 text-sm rounded-md ${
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
            )}
          </div>
        </div>
      </div>
      
      {/* Recently Viewed Products */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Recently Viewed Products</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {/* Placeholder for recently viewed products */}
          {[1, 2, 3, 4, 5, 6].map((index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-4 text-center">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-2" />
              <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto"></div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Customers who searched this also bought */}
      <div className="max-w-7xl mx-auto px-4 py-8 bg-gray-50">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Customers who searched this also bought</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {/* Placeholder for related products */}
          {[1, 2, 3, 4, 5, 6].map((index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-4 text-center">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-2" />
              <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}