import { FlipkartStyleProductListing } from "./FlipkartStyleProductListing";

export function FlipkartStyleDemo() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Flipkart-Style Product Listing Demo</h1>
          <p className="text-gray-600">
            E-commerce product listing in the style of Flipkart/Amazon with comprehensive specifications
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Features Implemented</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Product Header</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Full product name with brand and variant information</li>
                <li>• Star rating display with green badge background</li>
                <li>• Total number of ratings and reviews</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Product Image</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• High-quality product image with clean background</li>
                <li>• Product positioned at slight angle for depth</li>
                <li>• Color variant clearly displayed</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Pricing Section</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Current price in large, bold black text</li>
                <li>• Original price in strikethrough gray</li>
                <li>• Discount percentage in green text</li>
                <li>• Exchange offers and bank promotions</li>
                <li>• Assured badge trust indicator</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Key Specifications</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Memory & Storage details</li>
                <li>• Display specifications</li>
                <li>• Camera capabilities</li>
                <li>• Battery information</li>
                <li>• Processor details</li>
                <li>• Warranty information</li>
              </ul>
            </div>
          </div>
        </div>
        
        {/* Demo Product Listings */}
        <FlipkartStyleProductListing />
        
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Implementation Details</h2>
          <div className="prose prose-blue">
            <h3 className="text-lg font-semibold">Visual Layout</h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>Horizontal card layout with image on left (30%), details in center (50%), price on right (20%)</li>
              <li>White background with subtle shadow and rounded corners</li>
              <li>Clean padding and organized bullet points with consistent indentation</li>
              <li>Typography hierarchy: Product name (16-18px bold), specifications (13-14px regular), price (24px bold)</li>
            </ul>
            
            <h3 className="text-lg font-semibold mt-4">Interactive Elements</h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>"Add to Compare" checkbox functionality</li>
              <li>Wishlist/Heart icon with toggle state</li>
              <li>Clickable product cards for detailed view</li>
              <li>Compare bar that appears when items are selected</li>
            </ul>
            
            <h3 className="text-lg font-semibold mt-4">Color Scheme</h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>Green for offers and rating badges (#388e3c)</li>
              <li>Gray for strikethrough original prices</li>
              <li>Black for main text and current prices</li>
              <li>Blue for interactive elements and links</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}