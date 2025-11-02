// Utility functions for managing recently viewed products
// Supports both localStorage for guests and database for logged-in users

interface RecentlyViewedProduct {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  imageUrls?: string[];
  brand: string;
  rating: number;
  reviewCount: number;
  _creationTime: number; // Timestamp when viewed
}

const RECENTLY_VIEWED_KEY = 'recentlyViewedProducts';
const MAX_RECENTLY_VIEWED = 15;

// Get recently viewed products from localStorage
export const getRecentlyViewedFromStorage = (): RecentlyViewedProduct[] => {
  try {
    const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading recently viewed products from storage:', error);
    return [];
  }
};

// Save recently viewed products to localStorage
export const saveRecentlyViewedToStorage = (products: RecentlyViewedProduct[]) => {
  try {
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(products));
  } catch (error) {
    console.error('Error saving recently viewed products to storage:', error);
  }
};

// Add a product to recently viewed (for guests)
export const addRecentlyViewedProduct = (product: RecentlyViewedProduct) => {
  const current = getRecentlyViewedFromStorage();
  
  // Remove duplicates
  const filtered = current.filter(p => p._id !== product._id);
  
  // Add new product to the beginning
  const updated = [product, ...filtered].slice(0, MAX_RECENTLY_VIEWED);
  
  saveRecentlyViewedToStorage(updated);
  return updated;
};

// Remove a product from recently viewed
export const removeRecentlyViewedProduct = (productId: string) => {
  const current = getRecentlyViewedFromStorage();
  const updated = current.filter(p => p._id !== productId);
  saveRecentlyViewedToStorage(updated);
  return updated;
};

// Clear all recently viewed products
export const clearRecentlyViewedProducts = () => {
  localStorage.removeItem(RECENTLY_VIEWED_KEY);
};

// Format product for storage (extract only necessary fields)
export const formatProductForStorage = (product: any): RecentlyViewedProduct => {
  return {
    _id: product._id,
    name: product.name,
    price: product.price,
    originalPrice: product.originalPrice,
    imageUrls: product.imageUrls,
    brand: product.brand,
    rating: product.rating,
    reviewCount: product.reviewCount,
    _creationTime: Date.now()
  };
};