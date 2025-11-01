import { useState } from "react";
import { EnhancedProductCard } from "./EnhancedProductCard";

// Sample product data for demo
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
    name: "Nike Air Max 270",
    brand: "Nike",
    price: 12999,
    originalPrice: 15999,
    rating: 4.5,
    reviewCount: 876,
    inventory: 0,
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
  },
  {
    _id: "3",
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
  }
];

export function EnhancedProductCardDemo() {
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
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Enhanced Product Card Demo</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Hover over any product card to see the enhanced details panel with additional information.
            This implementation saves screen space by hiding detailed information until the user shows interest.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {sampleProducts.map((product) => (
            <EnhancedProductCard
              key={product._id}
              product={product as any}
              onProductClick={handleProductClick}
              imageFit="cover"
              imagePosition="center"
            />
          ))}
        </div>

        <div className="mt-16 bg-white rounded-lg shadow-sm p-8 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Implementation Details</h2>
          <div className="prose prose-blue">
            <h3 className="text-lg font-semibold">Features</h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>Clean, modern UI with smooth transitions</li>
              <li>Space-efficient layout (compact by default)</li>
              <li>Hover animation that feels natural and responsive</li>
              <li>Reveals additional product details on hover:
                <ul className="list-circle pl-5 mt-2">
                  <li>Full product specifications</li>
                  <li>Key features list</li>
                  <li>Available colors/variants</li>
                  <li>Delivery information</li>
                  <li>Seller details</li>
                </ul>
              </li>
              <li>Works on desktop (hover functionality)</li>
              <li>Responsive design for all screen sizes</li>
            </ul>
            
            <h3 className="text-lg font-semibold mt-6">Technical Implementation</h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>Uses CSS transitions for smooth hover effects</li>
              <li>Absolute positioning for the details panel</li>
              <li>State management for hover detection</li>
              <li>Flexible component props for customization</li>
              <li>TypeScript interfaces for strong typing</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}