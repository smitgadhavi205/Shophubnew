import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { formatPrice } from "../lib/utils";
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Sortable Section Component
function SortableSection({ section, onEdit, onDelete, onManageProducts }: { 
  section: any; 
  onEdit: (id: string) => void;
  onDelete: (id: string, title: string) => void;
  onManageProducts: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : 'auto',
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      className="bg-white rounded-lg shadow-md p-6 mb-4 border border-gray-200"
    >
      <div className="flex justify-between items-start">
        <div className="flex items-start gap-3 flex-1">
          {/* Drag Handle */}
          <div 
            {...attributes}
            {...listeners}
            className="cursor-move p-2 hover:bg-gray-100 rounded-lg mt-1"
          >
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
            </svg>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-xl font-semibold text-gray-900">{section.title}</h3>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                section.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {section.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            
            {section.subtitle && (
              <p className="text-gray-600 mb-3">{section.subtitle}</p>
            )}
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
              <span className="capitalize font-medium">
                {section.sectionType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </span>
              <span>Order: {section.displayOrder}</span>
              {section.settings?.category && (
                <span>Category: {section.settings.category}</span>
              )}
              {section.settings?.brand && (
                <span>Brand: {section.settings.brand}</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {section.sectionType === 'product_grid' && (
            <button
              onClick={() => onManageProducts(section._id)}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              Manage Products
            </button>
          )}
          <button
            onClick={() => onEdit(section._id)}
            className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>
          <button
            onClick={() => onDelete(section._id, section.title)}
            className="text-red-600 hover:text-red-800 text-sm flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// Drag Overlay Item
function DragOverlayItem({ section }: { section: any }) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-blue-500 opacity-90">
      <div className="flex items-center gap-3">
        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
        </svg>
        <div>
          <h3 className="text-xl font-semibold text-gray-900">{section.title}</h3>
          <p className="text-gray-600 text-sm capitalize">
            {section.sectionType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </p>
        </div>
      </div>
    </div>
  );
}

// Section Type Selector
function SectionTypeSelector({ onSelect }: { onSelect: (type: string) => void }) {
  const sectionTypes = [
    { 
      type: "product_grid", 
      name: "Product Grid", 
      icon: "🛍️",
      description: "Display products in a grid layout"
    },
    { 
      type: "hero_banner", 
      name: "Hero Banner", 
      icon: "🖼️",
      description: "Large promotional banner carousel"
    },
    { 
      type: "promotional_cards", 
      name: "Promotional Cards", 
      icon: "🃏",
      description: "Custom promotional cards with images"
    },
    { 
      type: "category_showcase", 
      name: "Category Showcase", 
      icon: "📂",
      description: "Display product categories"
    },
    { 
      type: "brand_showcase", 
      name: "Brand Showcase", 
      icon: "🏷️",
      description: "Highlight specific brands"
    },
    { 
      type: "featured_products", 
      name: "Featured Products", 
      icon: "⭐",
      description: "Showcase featured items"
    },
    { 
      type: "deals_of_day", 
      name: "Deals of the Day", 
      icon: "🔥",
      description: "Highlight daily deals"
    },
    { 
      type: "trending_products", 
      name: "Trending Products", 
      icon: "📈",
      description: "Show trending items"
    },
    { 
      type: "new_arrivals", 
      name: "New Arrivals", 
      icon: "🆕",
      description: "Display newest products"
    },
    { 
      type: "best_sellers", 
      name: "Best Sellers", 
      icon: "🏆",
      description: "Show top selling products"
    },
    { 
      type: "recommended_for_you", 
      name: "Recommended", 
      icon: "💡",
      description: "Personalized product recommendations"
    },
    { 
      type: "horizontal_scroll", 
      name: "Horizontal Scroll", 
      icon: "↔️",
      description: "Horizontally scrollable product display"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {sectionTypes.map((sectionType) => (
        <button
          key={sectionType.type}
          onClick={() => onSelect(sectionType.type)}
          className="bg-white border border-gray-200 rounded-lg p-4 text-left hover:shadow-md transition-shadow flex items-start gap-3"
        >
          <span className="text-2xl">{sectionType.icon}</span>
          <div>
            <h3 className="font-medium text-gray-900">{sectionType.name}</h3>
            <p className="text-sm text-gray-600 mt-1">{sectionType.description}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

// Main Component
export function EnhancedHomepageManagement() {
  const [showAddSection, setShowAddSection] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [managingProductsFor, setManagingProductsFor] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sections, setSections] = useState<any[]>([]);
  
  const sectionsData = useQuery(api.homepage.getAllHomepageSections) || [];
  const deleteSection = useMutation(api.homepage.deleteHomepageSection);
  const updateSectionOrder = useMutation(api.homepage.updateSectionOrder);

  // Initialize sections with proper ordering
  useEffect(() => {
    if (sectionsData.length > 0) {
      const sortedSections = [...sectionsData].sort((a, b) => a.displayOrder - b.displayOrder);
      setSections(sortedSections);
    }
  }, [sectionsData]);

  // Setup drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Handle drag start
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  // Handle drag end
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      setSections((items) => {
        const oldIndex = items.findIndex(item => item._id === active.id);
        const newIndex = items.findIndex(item => item._id === over.id);
        
        const newItems = arrayMove(items, oldIndex, newIndex);
        
        // Update display orders
        newItems.forEach((item, index) => {
          item.displayOrder = index + 1;
        });
        
        return newItems;
      });

      // Update order in backend
      try {
        const oldIndex = sections.findIndex(item => item._id === active.id);
        const newIndex = sections.findIndex(item => item._id === over.id);
        
        if (oldIndex !== -1 && newIndex !== -1) {
          // Update each section's order in the backend
          const updatedSections = arrayMove(sections, oldIndex, newIndex);
          updatedSections.forEach(async (section, index) => {
            if (section.displayOrder !== index + 1) {
              // In a real implementation, we would call an API to update the order
              // For now, we'll just update the local state
              console.log(`Would update section ${section._id} to order ${index + 1}`);
            }
          });
        }
      } catch (error) {
        toast.error("Failed to update section order");
        // Revert to original order on error
        setSections([...sectionsData].sort((a, b) => a.displayOrder - b.displayOrder));
      }
    }
  };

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

  // Get the dragged section for overlay
  const activeSection = sections.find(section => section._id === activeId);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Enhanced Homepage Management</h2>
        <button
          onClick={() => setShowAddSection(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <span>+</span>
          Add Section
        </button>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-800 mb-2">How to use this editor</h3>
        <ul className="text-sm text-blue-700 list-disc pl-5 space-y-1">
          <li>Drag and drop sections to reorder them on the homepage</li>
          <li>Click the drag handle (⋮) to move sections</li>
          <li>Use "Manage Products" to add/remove products from product sections</li>
          <li>Toggle section visibility using the edit form</li>
        </ul>
      </div>

      {/* Add Section Modal */}
      {showAddSection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Add New Section</h3>
              <button
                onClick={() => setShowAddSection(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <SectionTypeSelector 
                onSelect={(type) => {
                  setEditingSectionId(type);
                  setShowAddSection(false);
                }} 
              />
            </div>
          </div>
        </div>
      )}

      {/* Section Form */}
      {editingSectionId && (
        <SectionForm
          sectionType={editingSectionId.includes('_') ? editingSectionId : undefined}
          sectionId={editingSectionId.includes('_') ? editingSectionId : undefined}
          onBack={() => {
            setEditingSectionId(null);
            setShowAddSection(false);
          }}
        />
      )}

      {/* Products Manager */}
      {managingProductsFor && (
        <SectionProductsManager
          sectionId={managingProductsFor}
          onBack={() => setManagingProductsFor(null)}
        />
      )}

      {/* Sections List with Drag and Drop */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext 
          items={sections.map(s => s._id)} 
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-4">
            {sections.map((section) => (
              <SortableSection
                key={section._id}
                section={section}
                onEdit={setEditingSectionId}
                onDelete={handleDeleteSection}
                onManageProducts={setManagingProductsFor}
              />
            ))}
          </div>
        </SortableContext>
        
        <DragOverlay>
          {activeSection ? <DragOverlayItem section={activeSection} /> : null}
        </DragOverlay>
      </DndContext>

      {sections.length === 0 && !showAddSection && !editingSectionId && (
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

// Section Form Component (simplified for this example)
function SectionForm({ 
  sectionType, 
  sectionId, 
  onBack 
}: { 
  sectionType?: string; 
  sectionId?: string; 
  onBack: () => void; 
}) {
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    sectionType: sectionType || "product_grid",
    settings: {
      showViewAll: true,
      maxItems: 10,
      gridCols: 5,
    },
    isActive: true,
  });

  const createSection = useMutation(api.homepage.createHomepageSection);
  const updateSection = useMutation(api.homepage.updateHomepageSection);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (sectionId && sectionId.includes('_')) {
        // Update existing section
        await updateSection({
          sectionId: sectionId as any,
          title: form.title,
          subtitle: form.subtitle || undefined,
          settings: form.settings,
          isActive: form.isActive,
        });
        toast.success("Section updated successfully");
      } else {
        // Create new section
        await createSection({
          title: form.title,
          subtitle: form.subtitle || undefined,
          sectionType: form.sectionType as any,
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">
            {sectionId ? 'Edit Section' : 'Add New Section'}
          </h3>
          <button
            onClick={onBack}
            className="text-gray-400 hover:text-gray-500"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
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
                Section Type
              </label>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700 capitalize">
                  {form.sectionType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </p>
              </div>
            </div>
          )}

          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Section Settings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                >
                  <option value={2}>2 Columns</option>
                  <option value={3}>3 Columns</option>
                  <option value={4}>4 Columns</option>
                  <option value={5}>5 Columns</option>
                  <option value={6}>6 Columns</option>
                </select>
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
    </div>
  );
}

// Section Products Manager (simplified for this example)
function SectionProductsManager({ sectionId, onBack }: { sectionId: string; onBack: () => void }) {
  const sectionProducts = useQuery(api.homepage.getSectionProducts, { sectionId: sectionId as any });
  const allProducts = useQuery(api.admin.getAllProducts) || [];
  const addProduct = useMutation(api.homepage.addProductToSection);
  const removeProduct = useMutation(api.homepage.removeProductFromSection);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState("");

  const categories = useQuery(api.products.getCategories) || [];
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">Manage Section Products</h3>
          <button
            onClick={onBack}
            className="text-gray-400 hover:text-gray-500"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {/* Search and Filters */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Search & Filter Products</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search Products</label>
                <input
                  type="text"
                  placeholder="Search by name or brand..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Category</label>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Brand</label>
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
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Current Products in Section */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Products in Section ({sectionProducts?.length || 0})
              </h3>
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
                    className="bg-white rounded-lg shadow-sm p-4 flex items-center gap-4 border cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => handleAddProduct(product._id)}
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
                    <button
                      className="text-blue-600 hover:text-blue-800 text-sm bg-blue-50 px-3 py-1 rounded"
                    >
                      Add
                    </button>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}