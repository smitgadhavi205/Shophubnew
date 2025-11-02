import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { CategoryManagement } from "./CategoryManagement";
import { BulkProductUpload } from "./BulkProductUpload";
import { HeroBannerManagement } from "./HeroBannerManagement";
import { HomepageManagement } from "./HomepageManagement";
import { EnhancedHomepageManagement } from "./EnhancedHomepageManagement";
import { formatPrice } from "../lib/utils";

type AdminView = 'overview' | 'products' | 'categories' | 'orders' | 'customers' | 'support' | 'heroBanners' | 'homepage' | 'enhancedHomepage';

export function AdminDashboard() {
  // Remove excessive logging
  // console.log('AdminDashboard rendered');
  
  const [activeView, setActiveView] = useState<AdminView>('overview');
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);

  const analytics = useQuery(api.admin.getAnalytics);
  const products = useQuery(api.admin.getAllProducts);
  const orders = useQuery(api.admin.getAllOrders);
  const customers = useQuery(api.admin.getAllCustomers);
  const supportTickets = useQuery(api.support.getAllTickets, { limit: 20 });

  const navigation = [
    { id: 'overview', name: 'Overview', icon: '📊' },
    { id: 'homepage', name: 'Homepage', icon: '🏠' },
    { id: 'enhancedHomepage', name: 'Enhanced Homepage', icon: '✨' },
    { id: 'products', name: 'Products', icon: '📦' },
    { id: 'categories', name: 'Categories', icon: '📁' },
    { id: 'heroBanners', name: 'Hero Banners', icon: '🖼️' },
    { id: 'orders', name: 'Orders', icon: '🛒' },
    { id: 'customers', name: 'Customers', icon: '👥' },
    { id: 'support', name: 'Support', icon: '🎧' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Remove debug CSS test to reduce visual clutter */}
      {/* <div style={{ backgroundColor: "blue", color: "white", padding: "10px", margin: "10px" }}>
        Admin Dashboard CSS Test: If you can see this blue box, CSS is working!
      </div> */}
      
      <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg">
        <div className="flex items-center justify-center h-16 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
        </div>
        
        <nav className="mt-8">
          {navigation.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id as AdminView)}
              className={`w-full flex items-center px-6 py-3 text-left hover:bg-gray-50 ${
                activeView === item.id ? 'bg-blue-50 border-r-2 border-blue-500 text-blue-700' : 'text-gray-700'
              }`}
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>
      </div>

      <div className="ml-64 p-8">
        {activeView === 'overview' && <OverviewView analytics={analytics} />}
        {activeView === 'homepage' && <HomepageManagement />}
        {activeView === 'enhancedHomepage' && <EnhancedHomepageManagement />}
        {activeView === 'products' && (
          <ProductsView 
            products={products} 
            selectedProduct={selectedProduct}
            setSelectedProduct={setSelectedProduct}
            showAddProduct={showAddProduct}
            setShowAddProduct={setShowAddProduct}
            showBulkUpload={showBulkUpload}
            setShowBulkUpload={setShowBulkUpload}
          />
        )}
        {activeView === 'categories' && <CategoryManagement onBack={() => setActiveView('products')} />}
        {activeView === 'heroBanners' && <HeroBannerManagement />}
        {activeView === 'orders' && (
          <OrdersView 
            orders={orders}
            selectedOrder={selectedOrder}
            setSelectedOrder={setSelectedOrder}
          />
        )}
        {activeView === 'customers' && <CustomersView customers={customers} />}
        {activeView === 'support' && <SupportView tickets={supportTickets} />}
      </div>
    </div>
  );
}

function OverviewView({ analytics }: { analytics: any }) {
  const recentOrders = useQuery(api.admin.getRecentOrders, { limit: 5 });

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <span className="text-2xl">💰</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatPrice(analytics?.totalSales || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <span className="text-2xl">📦</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.totalOrders?.toLocaleString() || '0'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <span className="text-2xl">👥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.totalCustomers?.toLocaleString() || '0'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <span className="text-2xl">📈</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatPrice(analytics?.averageOrderValue || 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentOrders?.map((order) => (
                <tr key={order._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{order.orderNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.user?.name || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatPrice(order.totalAmount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getOrderStatusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(order._creationTime).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Products Management Component with Delete Functionality
function ProductsView({ 
  products, 
  selectedProduct, 
  setSelectedProduct, 
  showAddProduct, 
  setShowAddProduct,
  showBulkUpload,
  setShowBulkUpload
}: any) {
  const deleteProduct = useMutation(api.admin.deleteProduct);
  const updateProduct = useMutation(api.admin.updateProduct);
  const toggleProductStatus = useMutation(api.admin.toggleProductStatus);
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());

  const handleDeleteProduct = async (productId: string, productName: string) => {
    if (window.confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone and will remove the product from all customer carts and wishlists.`)) {
      try {
        await deleteProduct({ productId: productId as any });
        toast.success("Product deleted successfully");
        // Remove from selected products if it was selected
        const newSelected = new Set(selectedProducts);
        newSelected.delete(productId);
        setSelectedProducts(newSelected);
      } catch (error: any) {
        toast.error(error.message || "Failed to delete product");
      }
    }
  };

  const handleSelectProduct = (productId: string) => {
    const newSelected = new Set(selectedProducts);
    if (newSelected.has(productId)) {
      newSelected.delete(productId);
    } else {
      newSelected.add(productId);
    }
    setSelectedProducts(newSelected);
  };

  const handleSelectAllProducts = () => {
    if (selectedProducts.size === products?.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(products?.map((p: any) => p._id) || []));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedProducts.size === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedProducts.size} product(s)? This action cannot be undone.`)) {
      try {
        const productArray = Array.from(selectedProducts);
        for (const productId of productArray) {
          await deleteProduct({ productId: productId as any });
        }
        toast.success(`${productArray.length} product(s) deleted successfully`);
        setSelectedProducts(new Set());
      } catch (error: any) {
        toast.error(error.message || "Failed to delete products");
      }
    }
  };

  const handleBulkStatusToggle = async () => {
    if (selectedProducts.size === 0) return;
    
    try {
      const productArray = Array.from(selectedProducts);
      for (const productId of productArray) {
        await toggleProductStatus({ productId: productId as any });
      }
      toast.success(`Status updated for ${productArray.length} product(s)`);
      setSelectedProducts(new Set());
    } catch (error: any) {
      toast.error(error.message || "Failed to update product status");
    }
  };

  const handleExportProducts = () => {
    if (selectedProducts.size === 0) return;
    
    try {
      // Filter products based on selected IDs
      const selectedProductsData = products?.filter((product: any) => selectedProducts.has(product._id)) || [];
      
      // Prepare data for export
      const exportData = selectedProductsData.map((product: any) => ({
        "Product ID": product._id,
        "Name": product.name,
        "Brand": product.brand,
        "Category": product.category,
        "Price": product.price,
        "Original Price": product.originalPrice || '',
        "Inventory": product.inventory,
        "Status": product.isActive ? 'Active' : 'Inactive',
        "Rating": product.rating,
        "Review Count": product.reviewCount,
        "Purchase Count": product.purchaseCount,
        "Tags": product.tags?.join(', ') || '',
        "Created At": new Date(product._creationTime).toLocaleString()
      }));
      
      // Dynamically import xlsx to avoid potential issues
      import('xlsx').then(XLSX => {
        // Convert to Excel
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
        
        // Create download link
        const fileName = `products_export_${new Date().toISOString().slice(0, 10)}.xlsx`;
        XLSX.writeFile(workbook, fileName);
        
        toast.success(`Exported ${selectedProducts.size} product(s) to Excel`);
      }).catch(error => {
        console.error('Error importing xlsx library:', error);
        toast.error('Failed to export products. Please try again.');
      });
    } catch (error) {
      console.error('Error exporting products:', error);
      toast.error('Failed to export products. Please try again.');
    }
  };

  const handleExportAllProducts = () => {
    try {
      // Prepare data for export
      const exportData = products?.map((product: any) => ({
        "Product ID": product._id,
        "Name": product.name,
        "Brand": product.brand,
        "Category": product.category,
        "Price": product.price,
        "Original Price": product.originalPrice || '',
        "Inventory": product.inventory,
        "Status": product.isActive ? 'Active' : 'Inactive',
        "Rating": product.rating,
        "Review Count": product.reviewCount,
        "Purchase Count": product.purchaseCount,
        "Tags": product.tags?.join(', ') || '',
        "Created At": new Date(product._creationTime).toLocaleString()
      })) || [];
      
      // Dynamically import xlsx to avoid potential issues
      import('xlsx').then(XLSX => {
        // Convert to Excel
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
        
        // Create download link
        const fileName = `all_products_export_${new Date().toISOString().slice(0, 10)}.xlsx`;
        XLSX.writeFile(workbook, fileName);
        
        toast.success(`Exported ${products?.length || 0} product(s) to Excel`);
      }).catch(error => {
        console.error('Error importing xlsx library:', error);
        toast.error('Failed to export products. Please try again.');
      });
    } catch (error) {
      console.error('Error exporting all products:', error);
      toast.error('Failed to export products. Please try again.');
    }
  };

  if (showAddProduct || selectedProduct) {
    return (
      <ProductForm 
        productId={selectedProduct}
        onBack={() => {
          setSelectedProduct(null);
          setShowAddProduct(false);
        }}
      />
    );
  }

  if (showBulkUpload) {
    return (
      <BulkProductUpload 
        onBack={() => setShowBulkUpload(false)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Products Management</h2>
        <div className="flex gap-3">
          <button
            onClick={handleExportAllProducts}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <span>📊</span>
            Export All
          </button>
          <button
            onClick={() => setShowBulkUpload(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <span>📁</span>
            Bulk Upload
          </button>
          <button
            onClick={() => setShowAddProduct(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <span>+</span>
            Add Product
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedProducts.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="text-blue-800">
              {selectedProducts.size} product(s) selected
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleExportProducts}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <span>📤</span>
                Export Selected
              </button>
              <button
                onClick={handleBulkStatusToggle}
                className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 flex items-center gap-2"
              >
                <span>🔄</span>
                Toggle Status
              </button>
              <button
                onClick={handleBulkDelete}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center gap-2"
              >
                <span>🗑️</span>
                Delete Selected
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selectedProducts.size === products?.length && products?.length > 0}
                    onChange={handleSelectAllProducts}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products?.map((product: any) => (
                <tr key={product._id} className={selectedProducts.has(product._id) ? 'bg-blue-50' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedProducts.has(product._id)}
                      onChange={() => handleSelectProduct(product._id)}
                      className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0">
                        {product.imageUrls?.[0] ? (
                          <img className="h-10 w-10 rounded-lg object-contain" src={product.imageUrls[0]} alt="" />
                        ) : (
                          <div className="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-400 text-xs">No img</span>
                          </div>
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{product.name}</div>
                        <div className="text-sm text-gray-500">{product.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {product.category}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatPrice(product.price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {product.inventory}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      product.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => setSelectedProduct(product._id)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteProduct(product._id, product.name)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Product Form Component for Add/Edit functionality
function ProductForm({ productId, onBack }: { productId?: string; onBack: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    category: '',
    brand: '',
    inventory: '',
    imageUrls: [''],
    isActive: true,
    tags: '',
    specifications: {
      weight: '',
      dimensions: '',
      color: '',
      material: ''
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [imageFiles, setImageFiles] = useState<FileList | null>(null);

  // Fetch categories for the dropdown (using public query to avoid auth issues)
  const allCategories = useQuery(api.categories.getAllCategoriesPublic) || [];
  console.log('Categories query result:', allCategories); // Debug line
  
  // Filter out duplicate categories and only show active ones
  const categories = allCategories
    .filter(category => category.isActive)
    .filter((category, index, self) => 
      index === self.findIndex(c => c.name === category.name)
    );

  // Debug: Log categories to see what's being fetched
  useEffect(() => {
    console.log('=== Category Debug Info ===');
    console.log('All fetched categories:', allCategories);
    console.log('Filtered categories:', categories);
    console.log('Category names:', categories.map(c => c.name));
    console.log('Active categories:', allCategories.filter(c => c.isActive).map(c => c.name));
    console.log('Inactive categories:', allCategories.filter(c => !c.isActive).map(c => c.name));
    console.log('========================');
  }, [allCategories, categories]);

  // Get existing product data for editing
  const existingProduct = useQuery(api.products.getProduct, 
    productId ? { productId: productId as any } : "skip"
  );

  const addProduct = useMutation(api.admin.createProduct);
  const updateProduct = useMutation(api.admin.updateProduct);
  const generateUploadUrl = useMutation(api.admin.generateUploadUrl);

  // Load existing product data when editing
  useEffect(() => {
    if (existingProduct) {
      setFormData({
        name: existingProduct.name || '',
        description: existingProduct.description || '',
        price: existingProduct.price?.toString() || '',
        originalPrice: existingProduct.originalPrice?.toString() || '',
        category: existingProduct.category || '',
        brand: existingProduct.brand || '',
        inventory: existingProduct.inventory?.toString() || '',
        imageUrls: existingProduct.imageUrls?.filter(url => url != null) || [''],
        isActive: existingProduct.isActive ?? true,
        tags: existingProduct.tags?.join(', ') || '',
        specifications: {
          weight: existingProduct.specifications?.weight || '',
          dimensions: existingProduct.specifications?.dimensions || '',
          color: existingProduct.specifications?.color || '',
          material: existingProduct.specifications?.material || ''
        }
      });
    }
  }, [existingProduct]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (name.startsWith('specifications.')) {
      const specField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        specifications: {
          ...prev.specifications,
          [specField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
      }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageFiles(e.target.files);
  };

  const uploadImages = async (): Promise<any[]> => {
    // If editing and no new files selected, keep existing images
    if (!imageFiles && productId && existingProduct?.images) {
      return existingProduct.images;
    }
    
    // If no files selected and creating new product, return empty array
    if (!imageFiles) return [];
    
    const imageIds = [];
    for (let i = 0; i < Math.min(imageFiles.length, 5); i++) {
      const file = imageFiles[i];
      const uploadUrl = await generateUploadUrl();
      
      const result = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      });
      
      if (result.ok) {
        const { storageId } = await result.json();
        imageIds.push(storageId);
      }
    }
    
    return imageIds;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const imageIds = await uploadImages();
      
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
        category: formData.category,
        brand: formData.brand,
        inventory: parseInt(formData.inventory),
        images: imageIds as any,
        isActive: formData.isActive,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0),
        specifications: formData.specifications
      };

      if (productId) {
        // Update existing product
        await updateProduct({
          productId: productId as any,
          ...productData
        });
        toast.success('Product updated successfully!');
      } else {
        // Add new product
        await addProduct(productData);
        toast.success('Product added successfully!');
      }
      
      onBack();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save product');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <button 
          onClick={onBack} 
          className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          ← Back to Products
        </button>
        <h2 className="text-2xl font-bold text-gray-900">
          {productId ? 'Edit Product' : 'Add New Product'}
        </h2>
        {productId && (
          <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800 text-sm">
              📝 <strong>Editing Mode:</strong> All fields are pre-filled with current values. Modify only what you need to change.
            </p>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-lg p-6 space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Converse Chuck Taylor All Star"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Brand *
            </label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Converse"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={categories.length === 0}
              key={`category-dropdown-${categories.length}`} // Force re-render when categories change
            >
              <option value="">
                {categories.length === 0 ? "Loading categories..." : "Select Category"}
              </option>
              {categories
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((category) => (
                  <option key={category._id} value={category.name}>
                    {category.name}
                  </option>
                ))}
            </select>
            {/* Debug: Show categories in dropdown */}
            <div className="text-xs text-gray-500 mt-1">
              Available categories: {categories.length} (Total fetched: {allCategories.length})
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price *
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              required
              min="0"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="65"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Original Price
            </label>
            <input
              type="number"
              name="originalPrice"
              value={formData.originalPrice}
              onChange={handleInputChange}
              min="0"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="75"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stock Quantity *
            </label>
            <input
              type="number"
              name="inventory"
              value={formData.inventory}
              onChange={handleInputChange}
              required
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="120"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            required
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Classic canvas sneakers with timeless design"
          />
        </div>

        {/* Product Images */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Images
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              className="w-full"
            />
            <p className="text-sm text-gray-500 mt-2">
              Upload up to 5 images. Current images will be replaced if new files are selected.
            </p>
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tags (comma separated)
          </label>
          <input
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="casual, classic, canvas, lifestyle"
          />
        </div>

        {/* Specifications */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Product Specifications</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Weight
              </label>
              <input
                type="text"
                name="specifications.weight"
                value={formData.specifications.weight}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="400g"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dimensions
              </label>
              <input
                type="text"
                name="specifications.dimensions"
                value={formData.specifications.dimensions}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="30cm x 20cm x 12cm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Color
              </label>
              <input
                type="text"
                name="specifications.color"
                value={formData.specifications.color}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="White"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Material
              </label>
              <input
                type="text"
                name="specifications.material"
                value={formData.specifications.material}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Canvas"
              />
            </div>
          </div>
        </div>

        {/* Active Status */}
        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleInputChange}
              className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            />
            <span className="ml-2 text-sm font-medium text-gray-700">Product is active and visible to customers</span>
          </label>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Saving...' : (productId ? 'Update Product' : 'Add Product')}
          </button>
        </div>
      </form>
    </div>
  );
}

function OrdersView({ orders, selectedOrder, setSelectedOrder }: any) {
  const updateOrderStatus = useMutation(api.admin.updateOrderStatus);
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderStatus({ orderId: orderId as any, status: newStatus as any });
      toast.success('Order status updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update order status');
    }
  };

  const handleSelectOrder = (orderId: string) => {
    const newSelected = new Set(selectedOrders);
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId);
    } else {
      newSelected.add(orderId);
    }
    setSelectedOrders(newSelected);
  };

  const handleSelectAllOrders = () => {
    if (selectedOrders.size === orders?.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(orders?.map((o: any) => o._id) || []));
    }
  };

  const handleBulkStatusUpdate = async (newStatus: string) => {
    if (selectedOrders.size === 0) return;
    
    try {
      const orderArray = Array.from(selectedOrders);
      for (const orderId of orderArray) {
        await updateOrderStatus({ orderId: orderId as any, status: newStatus as any });
      }
      toast.success(`Status updated for ${orderArray.length} order(s)`);
      setSelectedOrders(new Set());
    } catch (error: any) {
      toast.error(error.message || 'Failed to update order status');
    }
  };

  const handleExportOrders = () => {
    if (selectedOrders.size === 0) return;
    
    try {
      // Filter orders based on selected IDs
      const selectedOrdersData = orders?.filter((order: any) => selectedOrders.has(order._id)) || [];
      
      // Prepare data for export
      const exportData = selectedOrdersData.map((order: any) => ({
        "Order ID": order.orderNumber,
        "Customer Name": order.user?.name || 'Unknown',
        "Customer Email": order.user?.email || 'Unknown',
        "Total Amount": order.totalAmount,
        "Order Status": order.orderStatus,
        "Payment Status": order.paymentStatus,
        "Items Count": order.items?.length || 0,
        "Order Date": new Date(order._creationTime).toLocaleString()
      }));
      
      // Dynamically import xlsx to avoid potential issues
      import('xlsx').then(XLSX => {
        // Convert to Excel
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');
        
        // Create download link
        const fileName = `orders_export_${new Date().toISOString().slice(0, 10)}.xlsx`;
        XLSX.writeFile(workbook, fileName);
        
        toast.success(`Exported ${selectedOrders.size} order(s) to Excel`);
      }).catch(error => {
        console.error('Error importing xlsx library:', error);
        toast.error('Failed to export orders. Please try again.');
      });
    } catch (error) {
      console.error('Error exporting orders:', error);
      toast.error('Failed to export orders. Please try again.');
    }
  };

  const handleExportAllOrders = () => {
    try {
      // Prepare data for export
      const exportData = orders?.map((order: any) => ({
        "Order ID": order.orderNumber,
        "Customer Name": order.user?.name || 'Unknown',
        "Customer Email": order.user?.email || 'Unknown',
        "Total Amount": order.totalAmount,
        "Order Status": order.orderStatus,
        "Payment Status": order.paymentStatus,
        "Items Count": order.items?.length || 0,
        "Order Date": new Date(order._creationTime).toLocaleString()
      })) || [];
      
      // Dynamically import xlsx to avoid potential issues
      import('xlsx').then(XLSX => {
        // Convert to Excel
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');
        
        // Create download link
        const fileName = `all_orders_export_${new Date().toISOString().slice(0, 10)}.xlsx`;
        XLSX.writeFile(workbook, fileName);
        
        toast.success(`Exported ${orders?.length || 0} order(s) to Excel`);
      }).catch(error => {
        console.error('Error importing xlsx library:', error);
        toast.error('Failed to export orders. Please try again.');
      });
    } catch (error) {
      console.error('Error exporting all orders:', error);
      toast.error('Failed to export orders. Please try again.');
    }
  };

  if (selectedOrder) {
    const order = orders?.find((o: any) => o._id === selectedOrder);
    if (!order) return <div>Order not found</div>;

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSelectedOrder(null)}
            className="text-blue-600 hover:text-blue-800 flex items-center gap-2"
          >
            ← Back to Orders
          </button>
          <h2 className="text-2xl font-bold text-gray-900">Order #{order.orderNumber}</h2>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Order Details</h3>
              <div className="space-y-2">
                <p><span className="font-medium">Order ID:</span> #{order.orderNumber}</p>
                <p><span className="font-medium">Customer:</span> {order.user?.name || 'Unknown'}</p>
                <p><span className="font-medium">Email:</span> {order.user?.email || 'Unknown'}</p>
                <p><span className="font-medium">Total Amount:</span> {formatPrice(order.totalAmount)}</p>
                <p><span className="font-medium">Order Date:</span> {new Date(order._creationTime).toLocaleDateString()}</p>
                <p><span className="font-medium">Payment Status:</span> 
                  <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${
                    order.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                    order.paymentStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {order.paymentStatus}
                  </span>
                </p>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Order Status</h3>
              <select
                value={order.orderStatus}
                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-4">Items</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {order.items.map((item: any, index: number) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.productName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatPrice(item.price)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.quantity}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatPrice(item.price * item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-4">Shipping Address</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="font-medium">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
              <p>{order.shippingAddress.country}</p>
              <p>Phone: {order.shippingAddress.phone}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Orders Management</h2>
        <button
          onClick={handleExportAllOrders}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
        >
          <span>📊</span>
          Export All to Excel Orders
        </button>
      </div>

      {/* Bulk Actions */}
      {selectedOrders.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="text-blue-800">
              {selectedOrders.size} order(s) selected
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleExportOrders}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <span>📤</span>
                Export Selected
              </button>
              <select
                onChange={(e) => handleBulkStatusUpdate(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                defaultValue=""
              >
                <option value="" disabled>Bulk Update Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selectedOrders.size === orders?.length && orders?.length > 0}
                    onChange={handleSelectAllOrders}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders?.map((order: any) => (
                <tr key={order._id} className={selectedOrders.has(order._id) ? 'bg-blue-50' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedOrders.has(order._id)}
                      onChange={() => handleSelectOrder(order._id)}
                      className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{order.orderNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.user?.name || 'Unknown'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatPrice(order.totalAmount)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getOrderStatusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      order.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                      order.paymentStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(order._creationTime).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => setSelectedOrder(order._id)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function CustomersView({ customers }: any) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Customers Management</h2>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Orders</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Spent</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Join Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {customers?.map((customer: any) => (
                <tr key={customer._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-800">
                            {customer.name?.charAt(0)?.toUpperCase() || 'U'}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{customer.name || 'Unknown'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.orderCount || 0}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatPrice(customer.totalSpent || 0)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(customer._creationTime).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {customers?.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">👥</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No customers yet</h3>
          <p className="text-gray-500">Customers will appear here when they sign up and place orders.</p>
        </div>
      )}
    </div>
  );
}

function SupportView({ tickets }: any) {
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const updateTicketStatus = useMutation(api.support.updateTicketStatus);
  const addAdminMessage = useMutation(api.support.addMessage);

  const handleStatusUpdate = async (ticketId: string, newStatus: string) => {
    try {
      await updateTicketStatus({ ticketId: ticketId as any, status: newStatus as any });
      toast.success('Ticket status updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update ticket status');
    }
  };

  const handleAddMessage = async (ticketId: string) => {
    if (!newMessage.trim()) return;
    
    setIsLoading(true);
    try {
      await addAdminMessage({ 
        ticketId: ticketId as any, 
        message: newMessage.trim() 
      });
      setNewMessage('');
      toast.success('Message sent successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredTickets = tickets?.filter((ticket: any) => 
    statusFilter === 'all' || ticket.status === statusFilter
  ) || [];

  const selectedTicketData = selectedTicket 
    ? tickets?.find((t: any) => t._id === selectedTicket)
    : null;

  if (selectedTicket && selectedTicketData) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSelectedTicket(null)}
            className="text-blue-600 hover:text-blue-800 flex items-center gap-2"
          >
            ← Back to Support Tickets
          </button>
          <h2 className="text-2xl font-bold text-gray-900">Ticket #{selectedTicketData._id.slice(-6)}</h2>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Ticket Details</h3>
              <div className="space-y-2">
                <p><span className="font-medium">Subject:</span> {selectedTicketData.subject}</p>
                <p><span className="font-medium">Customer:</span> {selectedTicketData.user?.name || 'Unknown'}</p>
                <p><span className="font-medium">Email:</span> {selectedTicketData.user?.email || 'Unknown'}</p>
                <p><span className="font-medium">Created:</span> {new Date(selectedTicketData._creationTime).toLocaleDateString()}</p>
                <p><span className="font-medium">Priority:</span> 
                  <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(selectedTicketData.priority)}`}>
                    {selectedTicketData.priority.toUpperCase()}
                  </span>
                </p>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Status Management</h3>
              <select
                value={selectedTicketData.status}
                onChange={(e) => handleStatusUpdate(selectedTicketData._id, e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Description</h3>
            <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{selectedTicketData.description}</p>
          </div>

          <div className="border-t pt-6 mt-6">
            <h3 className="text-lg font-semibold mb-4">Messages</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {selectedTicketData.messages?.map((message: any, index: number) => (
                <div key={index} className={`p-4 rounded-lg ${
                  message.isAdmin ? 'bg-blue-50 ml-8' : 'bg-gray-50 mr-8'
                }`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-medium text-sm">
                      {message.isAdmin ? 'Admin' : selectedTicketData.user?.name || 'Customer'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(message.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-gray-700">{message.message}</p>
                </div>
              )) || []}
            </div>
            
            <div className="mt-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your reply..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddMessage(selectedTicketData._id)}
                />
                <button
                  onClick={() => handleAddMessage(selectedTicketData._id)}
                  disabled={!newMessage.trim() || isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {isLoading ? 'Sending...' : 'Send'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Support Management</h2>
        <div className="flex gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Tickets</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ticket</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTickets.map((ticket: any) => (
                <tr key={ticket._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{ticket._id.slice(-6)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {ticket.user?.name || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                    {ticket.subject}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(ticket.status)}`}>
                      {ticket.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(ticket._creationTime).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => setSelectedTicket(ticket._id)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredTickets.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🎧</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No support tickets</h3>
          <p className="text-gray-500">
            {statusFilter === 'all' 
              ? 'No support tickets have been created yet.' 
              : `No tickets with status "${statusFilter}" found.`
            }
          </p>
        </div>
      )}
    </div>
  );
}

// Utility functions for status colors
function getOrderStatusColor(status: string) {
  switch (status) {
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'confirmed': return 'bg-blue-100 text-blue-800';
    case 'processing': return 'bg-purple-100 text-purple-800';
    case 'shipped': return 'bg-indigo-100 text-indigo-800';
    case 'delivered': return 'bg-green-100 text-green-800';
    case 'cancelled': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
}