import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function HomepageDebug() {
  const debugData = useQuery(api.homepage.debugHomepageData);

  if (!debugData) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 m-4">
        <p className="text-yellow-800">Loading debug data...</p>
      </div>
    );
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 m-4">
      <h2 className="text-xl font-bold text-blue-900 mb-4">🔍 Homepage Debug Information</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border">
          <h3 className="font-semibold text-gray-700">Sections</h3>
          <p className="text-2xl font-bold text-blue-600">{debugData.activeSections}/{debugData.totalSections}</p>
          <p className="text-xs text-gray-500">Active/Total</p>
        </div>
        
        <div className="bg-white rounded-lg p-4 border">
          <h3 className="font-semibold text-gray-700">Products</h3>
          <p className="text-2xl font-bold text-green-600">{debugData.activeProducts}/{debugData.totalProducts}</p>
          <p className="text-xs text-gray-500">Active/Total</p>
        </div>
        
        <div className="bg-white rounded-lg p-4 border">
          <h3 className="font-semibold text-gray-700">Manual Products</h3>
          <p className="text-2xl font-bold text-purple-600">{debugData.homepageProducts}</p>
          <p className="text-xs text-gray-500">Added to sections</p>
        </div>
        
        <div className="bg-white rounded-lg p-4 border">
          <h3 className="font-semibold text-gray-700">Status</h3>
          <p className="text-lg font-bold text-gray-800">
            {debugData.activeSections > 0 ? '✅ Ready' : '❌ No Sections'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-4 border">
          <h3 className="font-semibold text-gray-700 mb-3">Homepage Sections</h3>
          {debugData.sectionsData.length === 0 ? (
            <p className="text-gray-500 italic">No sections created yet</p>
          ) : (
            <div className="space-y-2">
              {debugData.sectionsData.map((section) => (
                <div key={section.id} className={`p-3 rounded border-l-4 ${
                  section.isActive ? 'border-green-400 bg-green-50' : 'border-red-400 bg-red-50'
                }`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{section.title}</h4>
                      <p className="text-sm text-gray-600 capitalize">{section.sectionType.replace('_', ' ')}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      section.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {section.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  {section.settings && (
                    <div className="mt-2 text-xs text-gray-600">
                      {section.settings.category && <span className="mr-3">📂 {section.settings.category}</span>}
                      {section.settings.brand && <span className="mr-3">🏷️ {section.settings.brand}</span>}
                      {section.settings.model && <span className="mr-3">📱 {section.settings.model}</span>}
                      {section.settings.models && section.settings.models.length > 0 && (
                        <span className="mr-3">📱 {section.settings.models.join(', ')}</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg p-4 border">
          <h3 className="font-semibold text-gray-700 mb-3">Sample Products</h3>
          {debugData.sampleProducts.length === 0 ? (
            <p className="text-gray-500 italic">No active products found</p>
          ) : (
            <div className="space-y-2">
              {debugData.sampleProducts.map((product) => (
                <div key={product.id} className="p-3 rounded border bg-gray-50">
                  <h4 className="font-medium">{product.name}</h4>
                  <p className="text-sm text-gray-600">{product.brand} • {product.category}</p>
                </div>
              ))}
              <p className="text-xs text-gray-500 mt-2">
                Showing first 3 of {debugData.activeProducts} active products
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
        <h4 className="font-semibold text-yellow-800 mb-2">💡 Troubleshooting Tips:</h4>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• If sections show but no products: Check if your filters are too restrictive</li>
          <li>• If no sections: Create sections in Admin Dashboard → Homepage</li>
          <li>• If no products: Add products in Admin Dashboard → Products</li>
          <li>• Check browser console for detailed logs</li>
        </ul>
      </div>
    </div>
  );
}