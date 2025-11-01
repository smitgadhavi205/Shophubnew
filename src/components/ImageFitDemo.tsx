import { ProductCard } from "./ProductCard";

// Sample product data for demonstration
const sampleProducts = [
  {
    _id: "1",
    name: "Wireless Bluetooth Headphones",
    brand: "SoundMax",
    price: 89.99,
    originalPrice: 129.99,
    rating: 4.5,
    reviewCount: 124,
    inventory: 15,
    imageUrls: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80"]
  },
  {
    _id: "2",
    name: "Smart Watch with Fitness Tracker",
    brand: "TechWear",
    price: 199.99,
    originalPrice: 249.99,
    rating: 4.2,
    reviewCount: 89,
    inventory: 0, // Out of stock
    imageUrls: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80"]
  },
  {
    _id: "3",
    name: "Portable External SSD 1TB",
    brand: "DataSpeed",
    price: 129.99,
    originalPrice: 149.99,
    rating: 4.8,
    reviewCount: 203,
    inventory: 8,
    imageUrls: ["https://images.unsplash.com/photo-1593642632823-8f785ba67e45?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80"]
  },
  {
    _id: "4",
    name: "Professional Camera Lens",
    brand: "PhotoPro",
    price: 499.99,
    originalPrice: 599.99,
    rating: 4.9,
    reviewCount: 42,
    inventory: 3,
    imageUrls: ["https://images.unsplash.com/photo-1516035069371-29a1b244cc32?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80"]
  }
];

export function ImageFitDemo() {
  const handleProductClick = (productId: string) => {
    console.log("Product clicked:", productId);
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Image Fit Comparison</h1>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Compare how different object-fit values handle images of various aspect ratios in product cards.
          </p>
        </div>

        {/* Cover Mode Example */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Object-Fit: Cover (Default)</h2>
            <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              Recommended for E-commerce
            </div>
          </div>
          <p className="text-gray-600 mb-8 max-w-3xl">
            Images completely fill the container without empty space. The central part of the image is always visible. 
            This creates a uniform, magazine-style grid layout similar to Instagram or modern e-commerce sites.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sampleProducts.map((product) => (
              <ProductCard 
                key={product._id} 
                product={product} 
                onProductClick={handleProductClick}
                imageFit="cover"
                imagePosition="center"
              />
            ))}
          </div>
        </div>

        {/* Contain Mode Example */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Object-Fit: Contain (Alternative)</h2>
            <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              With Background Fill
            </div>
          </div>
          <p className="text-gray-600 mb-8 max-w-3xl">
            Images are scaled to fit entirely within the container while maintaining aspect ratio. 
            Empty space is filled with a subtle background color for a uniform appearance.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sampleProducts.map((product) => (
              <ProductCard 
                key={product._id} 
                product={product} 
                onProductClick={handleProductClick}
                imageFit="contain"
                imagePosition="center"
              />
            ))}
          </div>
        </div>

        {/* Explanation */}
        <div className="bg-white rounded-lg shadow-sm p-6 max-w-4xl mx-auto">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Implementation Details</h3>
          <div className="space-y-4 text-gray-600">
            <p>
              <span className="font-semibold">Object-Fit: Cover</span> is the recommended approach for e-commerce product grids because:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Creates a perfectly uniform grid with no empty spaces</li>
              <li>Ensures the most important part of each product is visible</li>
              <li>Gives a professional, magazine-style appearance</li>
              <li>Works well with hover effects and animations</li>
            </ul>
            
            <p className="mt-4">
              <span className="font-semibold">Object-Fit: Contain</span> is useful when:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>You want to show the entire product without any cropping</li>
              <li>Products have vastly different aspect ratios</li>
              <li>You prefer a more "gallery-like" presentation</li>
            </ul>
            
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="font-medium text-blue-800">
                Pro Tip: The ProductCard component now accepts imageFit and imagePosition props, 
                allowing you to easily switch between these modes for different sections of your site.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}