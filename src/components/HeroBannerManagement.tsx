import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function HeroBannerManagement() {
  const [showAddBanner, setShowAddBanner] = useState(false);
  const [editingBanner, setEditingBanner] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const banners = useQuery(api.heroBanners.getAllHeroBanners) || [];
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const createBanner = useMutation(api.heroBanners.createHeroBanner);
  const updateBanner = useMutation(api.heroBanners.updateHeroBanner);
  const deleteBanner = useMutation(api.heroBanners.deleteHeroBanner);
  const toggleBannerStatus = useMutation(api.heroBanners.toggleBannerStatus);

  if (showAddBanner || editingBanner) {
    return (
      <BannerForm
        bannerId={editingBanner}
        onBack={() => {
          setShowAddBanner(false);
          setEditingBanner(null);
        }}
      />
    );
  }

  const handleToggleStatus = async (bannerId: string) => {
    try {
      await toggleBannerStatus({ bannerId: bannerId as any });
      toast.success("Banner status updated");
    } catch (error: any) {
      toast.error(error.message || "Failed to update banner status");
    }
  };

  const handleDeleteBanner = async (bannerId: string) => {
    if (!confirm("Are you sure you want to delete this banner? This action cannot be undone.")) {
      return;
    }

    try {
      await deleteBanner({ bannerId: bannerId as any });
      toast.success("Banner deleted successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete banner");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Hero Banner Management</h2>
        <button
          onClick={() => setShowAddBanner(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <span>+</span>
          Add Banner
        </button>
      </div>

      {/* Banners Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {banners.map((banner) => (
          <div key={banner._id} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="relative h-[210px] w-full">
              {banner.imageUrl ? (
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-400">No Image</span>
                </div>
              )}
              <div className="absolute top-2 right-2">
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    banner.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {banner.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-1 truncate">{banner.title}</h3>
              <p className="text-sm text-gray-600 mb-2 truncate">{banner.subtitle}</p>
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">{banner.description}</p>
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Order: {banner.displayOrder}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingBanner(banner._id)}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleToggleStatus(banner._id)}
                    className={`text-sm ${
                      banner.isActive ? 'text-orange-600 hover:text-orange-800' : 'text-green-600 hover:text-green-800'
                    }`}
                  >
                    {banner.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDeleteBanner(banner._id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {banners.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🖼️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hero banners yet</h3>
          <p className="text-gray-600 mb-4">Create your first banner to showcase promotions and featured products.</p>
          <button
            onClick={() => setShowAddBanner(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Add Your First Banner
          </button>
        </div>
      )}
    </div>
  );
}

function BannerForm({ bannerId, onBack }: { bannerId?: string | null; onBack: () => void }) {
  const [image, setImage] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [selectedProductId, setSelectedProductId] = useState<string>("");

  const allBanners = useQuery(api.heroBanners.getAllHeroBanners);
  const existingBanner = allBanners?.find((b: any) => b._id === bannerId);
  const products = useQuery(api.admin.getAllProducts) || [];

  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const createBanner = useMutation(api.heroBanners.createHeroBanner);
  const updateBanner = useMutation(api.heroBanners.updateHeroBanner);

  // Load existing banner data for editing
  useEffect(() => {
    if (existingBanner) {
      setIsActive(existingBanner.isActive);
      setSelectedProductId(existingBanner.linkedProductId || "");
    }
  }, [existingBanner]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      let imageId = existingBanner?.image;

      // Upload new image if provided
      if (image) {
        const uploadUrl = await generateUploadUrl();
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": image.type },
          body: image,
        });
        const { storageId } = await result.json();
        imageId = storageId;
      }

      if (!imageId && !existingBanner) {
        throw new Error("Please select an image for the banner");
      }

      if (bannerId && existingBanner) {
        // Update existing banner
        await updateBanner({
          bannerId: bannerId as any,
          title: "Hero Banner",
          subtitle: "Image Banner",
          description: "Full width hero banner image",
          linkedProductId: (selectedProductId || undefined) as any,
          image: imageId,
          isActive: isActive,
        });
        toast.success("Banner updated successfully");
      } else {
        // Create new banner
        await createBanner({
          title: "Hero Banner",
          subtitle: "Image Banner", 
          description: "Full width hero banner image",
          linkedProductId: (selectedProductId || undefined) as any,
          image: imageId as any,
          isActive: isActive,
        });
        toast.success("Banner created successfully");
      }

      onBack();
    } catch (error: any) {
      toast.error(error.message || "Failed to save banner");
    } finally {
      setUploading(false);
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
          Back to Banners
        </button>
        <h2 className="text-3xl font-bold text-gray-900">
          {bannerId ? 'Edit Banner' : 'Add New Banner'}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Banner Image *
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required={!existingBanner}
          />
          <p className="text-sm text-gray-500 mt-1">
            Recommended size: 1000x600px. Formats: JPG, PNG, WebP
          </p>
          {existingBanner?.imageUrl && !image && (
            <div className="mt-4">
              <img
                src={existingBanner.imageUrl}
                alt="Current banner"
                className="w-full max-w-md h-32 object-cover rounded border"
              />
              <p className="text-xs text-gray-500 mt-1">Current banner image</p>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Link to Product (Optional)
          </label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">No product link</option>
            {products.map((product: any) => (
              <option key={product._id} value={product._id}>
                {product.name} - {product.brand}
              </option>
            ))}
          </select>
          <p className="text-sm text-gray-500 mt-1">
            When users click the banner, they will be taken to this product
          </p>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isActive"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
            Make this banner active (visible to users)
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
            disabled={uploading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
          >
            {uploading ? 'Saving...' : bannerId ? 'Update Banner' : 'Create Banner'}
          </button>
        </div>
      </form>
    </div>
  );
}