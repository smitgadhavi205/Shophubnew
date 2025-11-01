import { useState } from "react";
import { EnhancedProductCard } from "./EnhancedProductCard";

// Sample product data for horizontal listing
const sampleProducts = [
  {
    _id: "1",
    name: "Apple iPhone 13 Pro Max",
    brand: "Apple",
    price: 119999,
    originalPrice: 129999,
    rating: 4.8,
    reviewCount: 1245,
    inventory: 15,
    category: "Electronics",
    imageUrls: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80"],
    specifications: {
      screenSize: "6.7 inches",
      storage: "256GB",
      camera: "Triple 12MP",
      battery: "4352mAh"
    },
    features: [
      "A15 Bionic chip",
      "Cinematic mode recording",
      "5G capable",
      "Face ID"
    ],
    colors: ["Graphite", "Gold", "Silver", "Sierra Blue"],
    deliveryInfo: {
      estimatedDelivery: "2-3 business days",
      shippingFee: 0
    },
    seller: {
      name: "Apple Store",
      rating: 4.9,
      reviewCount: 5678
    }
  },
  {
    _id: "2",
    name: "Samsung 55\" 4K Smart TV",
    brand: "Samsung",
    price: 54999,
    rating: 4.6,
    reviewCount: 2103,
    inventory: 8,
    category: "Electronics",
    imageUrls: ["https://images.unsplash.com/photo-1593305841991-05c297ba4575?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80"],
    specifications: {
      screenSize: "55 inches",
      resolution: "3840 x 2160 (4K UHD)",
      smartTV: "Yes",
      hdr: "HDR10+"
    },
    features: [
      "Quantum Dot technology",
      "Smart TV with voice control",
      "Motion Xcelerator for smooth motion",
      "Ambient Mode"
    ],
    colors: ["Black"],
    deliveryInfo: {
      estimatedDelivery: "5-7 business days",
      shippingFee: 0
    },
    seller: {
      name: "Samsung Electronics",
      rating: 4.8,
      reviewCount: 4567
    }
  },
  {
    _id: "3",
    name: "Nike Air Max 270",
    brand: "Nike",
    price: 12999,
    originalPrice: 15999,
    rating: 4.5,
    reviewCount: 876,
    inventory: 25,
    category: "Footwear",
    imageUrls: ["https://images.unsplash.com/photo-1600269452121-4f2416e55c28?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80"],
    specifications: {
      size: "US 9",
      material: "Synthetic Leather",
      color: "Black/White",
      weight: "350g"
    },
    features: [
      "Air Max unit for cushioning",
      "Breathable mesh upper",
      "Rubber outsole for traction",
      "Pull tab for easy on/off"
    ],
    variants: [
      { name: "Size", value: "US 8" },
      { name: "Size", value: "US 9" },
      { name: "Size", value: "US 10" }
    ],
    deliveryInfo: {
      estimatedDelivery: "3-5 business days",
      shippingFee: 499
    },
    seller: {
      name: "Nike Official Store",
      rating: 4.7,
      reviewCount: 2341
    }
  }
];

export function HorizontalProductListing() {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const handleProductClick = (productId: string) => {
    setSelectedProductId(productId);
    // In a real app, this would navigate to the product detail page
    console.log("Product clicked:", productId);
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Horizontal Product Listing</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Products are displayed one per row in a horizontal layout. Hover over any product card to see the enhanced details panel.
          </p>
        </div>

        <div className="space-y-6">
          {sampleProducts.map((product) => (
            <div key={product._id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
              <EnhancedProductCard
                product={product as any}
                onProductClick={handleProductClick}
                imageFit="cover"
                imagePosition="center"
              />
            </div>
          ))}
        </div>

        <div className="mt-16 bg-white rounded-lg shadow-sm p-8 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Horizontal Product Listing Implementation</h2>
          <div className="prose prose-blue">
            <h3 className="text-lg font-semibold">Features</h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>One product per row in a horizontal layout</li>
              <li>Enhanced product card with hover effects</li>
              <li>Compact initial view with expandable details panel</li>
              <li>Professional e-commerce design similar to Flipkart</li>
              <li>Responsive layout that works on all screen sizes</li>
            </ul>
            
            <h3 className="text-lg font-semibold mt-6">Technical Implementation</h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>Uses flexbox for horizontal layout</li>
              <li>Each product card is wrapped in a container for consistent spacing</li>
              <li>EnhancedProductCard component provides hover functionality</li>
              <li>CSS transitions for smooth animations</li>
              <li>Mobile-responsive design</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}