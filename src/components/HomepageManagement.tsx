import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { formatPrice } from "../lib/utils";

// Model Selector Component
function ModelSelector({ 
  selectedCategory, 
  selectedBrand, 
  products, 
  onAddModel 
}: {
  selectedCategory: string;
  selectedBrand: string;
  products: any[];
  onAddModel: (model: string) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const filteredProducts = products
    .filter(p => {
      const matchesCategory = !selectedCategory || p.category === selectedCategory;
      const matchesBrand = !selectedBrand || p.brand === selectedBrand;
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesBrand && matchesSearch;
    })
    .slice(0, 10); // Limit to 10 results

  const handleAddModel = (productName: string) => {
    onAddModel(productName);
    setSearchTerm("");
    setShowDropdown(false);
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setShowDropdown(true);
        }}
        onFocus={() => setShowDropdown(true)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        placeholder="Search models to add..."
      />
      {showDropdown && searchTerm && filteredProducts.length > 0 && (
        <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto">
          {filteredProducts.map((product) => (
            <button
              key={product._id}
              type="button"
              onClick={() => handleAddModel(product.name)}
              className="w-full text-left px-4 py-2 hover:bg-gray-100 border-b border-gray-100 last:border-b-0"
            >
              <div className="font-medium text-gray-900">{product.name}</div>
              <div className="text-sm text-gray-600">{product.brand} • {formatPrice(product.price)}</div>
            </button>
          ))}
        </div>
      )}
      {/* Click outside to close dropdown */}
      {showDropdown && (
        <div 
          className="fixed inset-0 z-5" 
          onClick={() => setShowDropdown(false)}
        ></div>
      )}
    </div>
  );
}

export function HomepageManagement() {
  const [showAddSection, setShowAddSection] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [managingProductsFor, setManagingProductsFor] = useState<string | null>(null);

  const sections = useQuery(api.homepage.getAllHomepageSections) || [];
  const deleteSection = useMutation(api.homepage.deleteHomepageSection);

  if (showAddSection || editingSectionId) {
    return (
      <SectionForm
        sectionId={editingSectionId}
        onBack={() => {
          setShowAddSection(false);
          setEditingSectionId(null);
        }}
      />
    );
  }

  if (managingProductsFor) {
    return (
      <SectionProductsManager
        sectionId={managingProductsFor}
        onBack={() => setManagingProductsFor(null)}
      />
    );
  }

  const handleDeleteSection = async (sectionId: string, sectionTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${sectionTitle}"? This will remove all associated products and promotional cards.`)) {
      return;
    }

    try {
      await deleteSection({ sectionId: sectionId as any });
      toast.success("Section deleted successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete section");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Homepage Management</h2>
        <button
          onClick={() => setShowAddSection(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <span>+</span>
          Add Section
        </button>
      </div>

      {/* Sections List */}
      <div className="space-y-4">
        {sections.map((section) => (
          <div key={section._id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-1">{section.title}</h3>
                {section.subtitle && (
                  <p className="text-gray-600 mb-2">{section.subtitle}</p>
                )}
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="capitalize">{section.sectionType.replace('_', ' ')}</span>
                  <span>Order: {section.displayOrder}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    section.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {section.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {section.sectionType === 'product_grid' && (
                  <button
                    onClick={() => setManagingProductsFor(section._id)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Manage Products
                  </button>
                )}
                <button
                  onClick={() => setEditingSectionId(section._id)}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteSection(section._id, section.title)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Section Settings Preview */}
            <div className="text-sm text-gray-600">
              <p><strong>Max Items:</strong> {section.settings.maxItems || 'Unlimited'}</p>
              {section.settings.category && (
                <p><strong>Category Filter:</strong> {section.settings.category}</p>
              )}
              {section.settings.brand && (
                <p><strong>Brand Filter:</strong> {section.settings.brand}</p>
              )}
              {section.settings.model && (
                <p><strong>Model Filter:</strong> {section.settings.model}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {sections.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🏠</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No homepage sections yet</h3>
          <p className="text-gray-600 mb-4">Create sections to showcase products and content on your homepage.</p>
          <button
            onClick={() => setShowAddSection(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Add Your First Section
          </button>
        </div>
      )}
    </div>
  );
}

function SectionForm({ sectionId, onBack }: { sectionId?: string | null; onBack: () => void }) {
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    sectionType: "product_grid" as "hero_banner" | "product_grid" | "category_showcase" | "brand_showcase" | "promotional_cards" | "featured_products" | "deals_of_day" | "trending_products" | "new_arrivals" | "best_sellers" | "recommended_for_you" | "horizontal_scroll",
    settings: {
      showViewAll: true,
      maxItems: 10,
      gridCols: 5,
      category: "",
      brand: "",
      models: [] as string[],
      layout: "grid" as "grid" | "horizontal_scroll" | "large_cards" | "compact_list",
      backgroundColor: "",
      textColor: "",
      sortBy: "popularity" as "price_low_high" | "price_high_low" | "rating" | "popularity" | "newest" | "random",
      priceRange: {
        min: undefined as number | undefined,
        max: undefined as number | undefined,
      },
      showPriceOnly: false,
      showDiscountBadge: true,
      showRating: true,
    },
    isActive: true,
  });

  const sections = useQuery(api.homepage.getAllHomepageSections);
  const existingSection = sections?.find(s => s._id === sectionId);
  const categories = useQuery(api.products.getCategories) || [];
  const products = useQuery(api.admin.getAllProducts) || [];
  
  const createSection = useMutation(api.homepage.createHomepageSection);
  const updateSection = useMutation(api.homepage.updateHomepageSection);

  // Load existing section data for editing
  useState(() => {
    if (existingSection) {
      setForm({
        title: existingSection.title,
        subtitle: existingSection.subtitle || "",
        sectionType: existingSection.sectionType as any,
        settings: { 
          showViewAll: existingSection.settings.showViewAll ?? true,
          maxItems: existingSection.settings.maxItems ?? 10,
          gridCols: existingSection.settings.gridCols ?? 5,
          category: existingSection.settings.category ?? "",
          brand: existingSection.settings.brand ?? "",
          models: existingSection.settings.models ?? [],
          layout: (existingSection.settings.layout as any) ?? "grid",
          backgroundColor: existingSection.settings.backgroundColor ?? "",
          textColor: existingSection.settings.textColor ?? "",
          sortBy: (existingSection.settings.sortBy as any) ?? "popularity",
          priceRange: {
            min: existingSection.settings.priceRange?.min,
            max: existingSection.settings.priceRange?.max,
          },
          showPriceOnly: existingSection.settings.showPriceOnly ?? false,
          showDiscountBadge: existingSection.settings.showDiscountBadge ?? true,
          showRating: existingSection.settings.showRating ?? true,
        },
        isActive: existingSection.isActive,
      });
    }
  });

  const brands = [...new Set(products.map(p => p.brand))];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (sectionId && existingSection) {
        await updateSection({
          sectionId: sectionId as any,
          title: form.title,
          subtitle: form.subtitle || undefined,
          settings: form.settings,
          isActive: form.isActive,
        });
        toast.success("Section updated successfully");
      } else {
        await createSection({
          title: form.title,
          subtitle: form.subtitle || undefined,
          sectionType: form.sectionType,
          settings: form.settings,
          isActive: form.isActive,
        });
        toast.success("Section created successfully");
      }

      onBack();
    } catch (error: any) {
      toast.error(error.message || "Failed to save section");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
        >
          <span>←</span>
          Back to Sections
        </button>
        <h2 className="text-3xl font-bold text-gray-900">
          {sectionId ? 'Edit Section' : 'Add New Section'}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Section Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Best deals on smartphones"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subtitle (Optional)
            </label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm(prev => ({ ...prev, subtitle: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Top picks for you"
            />
          </div>
        </div>

        {!sectionId && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Section Type *
            </label>
            <select
              value={form.sectionType}
              onChange={(e) => setForm(prev => ({ ...prev, sectionType: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <optgroup label="Product Sections">
                <option value="product_grid">Product Grid</option>
                <option value="featured_products">Featured Products</option>
                <option value="deals_of_day">Deals of the Day</option>
                <option value="trending_products">Trending Products</option>
                <option value="new_arrivals">New Arrivals</option>
                <option value="best_sellers">Best Sellers</option>
                <option value="recommended_for_you">Recommended for You</option>
                <option value="horizontal_scroll">Horizontal Scroll Products</option>
              </optgroup>
              <optgroup label="Showcase Sections">
                <option value="category_showcase">Category Showcase</option>
                <option value="brand_showcase">Brand Showcase</option>
                <option value="promotional_cards">Promotional Cards</option>
              </optgroup>
              <optgroup label="Special Sections">
                <option value="hero_banner">Hero Banner Section</option>
              </optgroup>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Choose the type of content this section will display. Each type has different settings and layouts.
            </p>
          </div>
        )}

        {/* Settings */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Section Settings</h3>
          
          {/* Layout Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Layout Style
              </label>
              <select
                value={form.settings.layout}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, layout: e.target.value as any }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="grid">Grid Layout</option>
                <option value="horizontal_scroll">Horizontal Scroll</option>
                <option value="large_cards">Large Cards</option>
                <option value="compact_list">Compact List</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Items to Show
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={form.settings.maxItems}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, maxItems: parseInt(e.target.value) || 10 }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Grid Columns
              </label>
              <select
                value={form.settings.gridCols}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, gridCols: parseInt(e.target.value) }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                disabled={form.settings.layout !== 'grid'}
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
                <option value={5}>5 Columns</option>
                <option value={6}>6 Columns</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort Products By
              </label>
              <select
                value={form.settings.sortBy}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, sortBy: e.target.value as any }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="popularity">Popularity</option>
                <option value="price_low_high">Price: Low to High</option>
                <option value="price_high_low">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
                <option value="newest">Newest First</option>
                <option value="random">Random</option>
              </select>
            </div>
          </div>

          {/* Appearance Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Background Color (Optional)
              </label>
              <input
                type="color"
                value={form.settings.backgroundColor || "#ffffff"}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, backgroundColor: e.target.value }
                }))}
                className="w-full h-10 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Text Color (Optional)
              </label>
              <input
                type="color"
                value={form.settings.textColor || "#000000"}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, textColor: e.target.value }
                }))}
                className="w-full h-10 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Price Filter (Optional)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.settings.priceRange.min || ""}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { 
                    ...prev.settings, 
                    priceRange: { 
                      ...prev.settings.priceRange, 
                      min: e.target.value ? parseFloat(e.target.value) : undefined 
                    }
                  }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Price Filter (Optional)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.settings.priceRange.max || ""}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { 
                    ...prev.settings, 
                    priceRange: { 
                      ...prev.settings.priceRange, 
                      max: e.target.value ? parseFloat(e.target.value) : undefined 
                    }
                  }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="999.99"
              />
            </div>
          </div>

          {/* Display Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="showViewAll"
                checked={form.settings.showViewAll}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, showViewAll: e.target.checked }
                }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="showViewAll" className="ml-2 text-sm text-gray-700">
                Show "View All" button
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="showPriceOnly"
                checked={form.settings.showPriceOnly}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, showPriceOnly: e.target.checked }
                }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="showPriceOnly" className="ml-2 text-sm text-gray-700">
                Show price only (minimal)
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="showDiscountBadge"
                checked={form.settings.showDiscountBadge}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, showDiscountBadge: e.target.checked }
                }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="showDiscountBadge" className="ml-2 text-sm text-gray-700">
                Show discount badges
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="showRating"
                checked={form.settings.showRating}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, showRating: e.target.checked }
                }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="showRating" className="ml-2 text-sm text-gray-700">
                Show product ratings
              </label>
            </div>
          </div>

          {/* Enhanced Product Filters */}
          <div className="border-t pt-6">
            <h4 className="text-md font-medium text-gray-900 mb-4">Product Filters & Selection</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Auto-Filter by Category (Optional)
              </label>
              <select
                value={form.settings.category}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, category: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Manual product selection</option>
                {categories.map((category) => (
                  <option key={category._id} value={category.name}>
                    Auto-show products from: {category.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                If category is selected, products will be automatically filtered. Otherwise, use "Manage Products" to manually select.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Auto-Filter by Brand (Optional)
              </label>
              <select
                value={form.settings.brand}
                onChange={(e) => setForm(prev => ({ 
                  ...prev, 
                  settings: { ...prev.settings, brand: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Brands</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    Only show: {brand}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Further filter products by specific brand within the selected category.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Auto-Filter by Models (Optional)
              </label>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2 mb-2">
                  {form.settings.models.map((model, index) => (
                    <div key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                      <span>{model}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const newModels = form.settings.models.filter((_, i) => i !== index);
                          setForm(prev => ({ 
                            ...prev, 
                            settings: { ...prev.settings, models: newModels }
                          }));
                        }}
                        className="text-blue-600 hover:text-blue-800 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <ModelSelector
                  selectedCategory={form.settings.category}
                  selectedBrand={form.settings.brand}
                  products={products}
                  onAddModel={(model) => {
                    if (!form.settings.models.includes(model)) {
                      setForm(prev => ({ 
                        ...prev, 
                        settings: { ...prev.settings, models: [...prev.settings.models, model] }
                      }));
                    }
                  }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Select multiple specific models. Products matching any of these models will be shown.
              </p>
            </div>
          </div>
        </div>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isActive"
            checked={form.isActive}
            onChange={(e) => setForm(prev => ({ ...prev, isActive: e.target.checked }))}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
            Make this section active (visible to users)
          </label>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {sectionId ? 'Update Section' : 'Create Section'}
          </button>
        </div>
      </form>
    </div>
  );
}

function SectionProductsManager({ sectionId, onBack }: { sectionId: string; onBack: () => void }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [draggedProduct, setDraggedProduct] = useState<string | null>(null);
  
  const sectionProducts = useQuery(api.homepage.getSectionProducts, { sectionId: sectionId as any });
  const allProducts = useQuery(api.admin.getAllProducts) || [];
  const categories = useQuery(api.products.getCategories) || [];
  const addProduct = useMutation(api.homepage.addProductToSection);
  const removeProduct = useMutation(api.homepage.removeProductFromSection);

  // Get unique brands from all products
  const brands = [...new Set(allProducts.map(p => p.brand))];

  const availableProducts = allProducts.filter(product => {
    const notInSection = !sectionProducts?.some(sp => sp?._id === product._id);
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.brand.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || product.category === categoryFilter;
    const matchesBrand = !brandFilter || product.brand === brandFilter;
    
    return notInSection && matchesSearch && matchesCategory && matchesBrand;
  });

  const handleAddProduct = async (productId: string) => {
    try {
      await addProduct({ sectionId: sectionId as any, productId: productId as any });
      toast.success("Product added to section");
    } catch (error: any) {
      toast.error(error.message || "Failed to add product");
    }
  };

  const handleRemoveProduct = async (productId: string) => {
    try {
      await removeProduct({ sectionId: sectionId as any, productId: productId as any });
      toast.success("Product removed from section");
    } catch (error: any) {
      toast.error(error.message || "Failed to remove product");
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, productId: string) => {
    setDraggedProduct(productId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedProduct) {
      handleAddProduct(draggedProduct);
      setDraggedProduct(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
        >
          <span>←</span>
          Back to Sections
        </button>
        <h2 className="text-3xl font-bold text-gray-900">Manage Section Products</h2>
      </div>

      {/* Enhanced Search and Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Search & Filter Products</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Products</label>
            <input
              type="text"
              placeholder="Search by name or brand..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Brand</label>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Brands</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-600">
          <p>💡 <strong>Tip:</strong> You can drag products from the available list and drop them in the "Products in Section" area to add them quickly!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Current Products in Section */}
        <div
          className="bg-white rounded-lg shadow p-6"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Products in Section ({sectionProducts?.length || 0})
          </h3>
          <div className="border-2 border-dashed border-blue-300 rounded-lg p-4 mb-4 bg-blue-50">
            <p className="text-blue-600 text-center text-sm font-medium">
              📦 Drop products here to add them to the section
            </p>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {sectionProducts?.filter(product => product != null).map((product) => (
              <div key={product._id} className="bg-gray-50 rounded-lg shadow-sm p-4 flex items-center gap-4 border">
                <div className="w-16 h-16 flex-shrink-0">
                  {product.imageUrls?.[0] ? (
                    <img 
                      src={product.imageUrls[0]} 
                      alt={product.name}
                      className="w-full h-full object-contain rounded"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 rounded flex items-center justify-center">
                      <span className="text-gray-400 text-xs">No img</span>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{product.name}</h4>
                  <p className="text-sm text-gray-600">{product.brand} • {product.category}</p>
                  <p className="text-sm font-semibold text-gray-900">{formatPrice(product.price)}</p>
                </div>
                <button
                  onClick={() => handleRemoveProduct(product._id)}
                  className="text-red-600 hover:text-red-800 text-sm bg-red-50 px-3 py-1 rounded"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          {(!sectionProducts || sectionProducts.length === 0) && (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">📦</div>
              <p>No products in this section yet</p>
              <p className="text-sm">Drag products from the right or use the "Add" button</p>
            </div>
          )}
        </div>

        {/* Available Products to Add */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Available Products ({availableProducts.length})
          </h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {availableProducts.slice(0, 50).map((product) => (
              <div 
                key={product._id} 
                className="bg-white rounded-lg shadow-sm p-4 flex items-center gap-4 border cursor-move hover:shadow-md transition-shadow"
                draggable
                onDragStart={(e) => handleDragStart(e, product._id)}
              >
                <div className="w-16 h-16 flex-shrink-0">
                  {product.imageUrls?.[0] ? (
                    <img 
                      src={product.imageUrls[0]} 
                      alt={product.name}
                      className="w-full h-full object-contain rounded"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 rounded flex items-center justify-center">
                      <span className="text-gray-400 text-xs">No img</span>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{product.name}</h4>
                  <p className="text-sm text-gray-600">{product.brand} • {product.category}</p>
                  <p className="text-sm font-semibold text-gray-900">{formatPrice(product.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-sm">🖱️</span>
                  <button
                    onClick={() => handleAddProduct(product._id)}
                    className="text-blue-600 hover:text-blue-800 text-sm bg-blue-50 px-3 py-1 rounded"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
          {availableProducts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🔍</div>
              <p>No products found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          )}
          {availableProducts.length > 50 && (
            <div className="mt-4 text-center text-sm text-gray-500">
              Showing first 50 results. Use filters to narrow down.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}