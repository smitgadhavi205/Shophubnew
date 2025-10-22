import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function HeroBannerManagement() {
  const [showAddBanner, setShowAddBanner] = useState(false);
  const [editingBanner, setEditingBanner] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [draggedBanner, setDraggedBanner] = useState<string | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const [reorderAnimation, setReorderAnimation] = useState<{[key: string]: string}>({});
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  
  const banners = useQuery(api.heroBanners.getAllHeroBanners) || [];
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const createBanner = useMutation(api.heroBanners.createHeroBanner);
  const updateBanner = useMutation(api.heroBanners.updateHeroBanner);
  const deleteBanner = useMutation(api.heroBanners.deleteHeroBanner);
  const toggleBannerStatus = useMutation(api.heroBanners.toggleBannerStatus);
  const setBannerAsPriority = useMutation(api.heroBanners.setBannerAsPriority);
  const updateBannerOrder = useMutation(api.heroBanners.updateBannerOrder);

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

  // Mobile swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsSwiping(true);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwiping) return;
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!isSwiping) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    
    if (isLeftSwipe && activeBannerIndex < banners.length - 1) {
      setActiveBannerIndex(prev => prev + 1);
    } else if (isRightSwipe && activeBannerIndex > 0) {
      setActiveBannerIndex(prev => prev - 1);
    }
    
    setIsSwiping(false);
    setTouchStart(0);
    setTouchEnd(0);
  };

  const handleToggleStatus = async (bannerId: string) => {
    try {
      await toggleBannerStatus({ bannerId: bannerId as any });
      toast.success("Banner status updated");
    } catch (error: any) {
      toast.error(error.message || "Failed to update banner status");
    }
  };

  const handleSetPriority = async (bannerId: string) => {
    try {
      setIsReordering(true);
      // Add animation to show the banner moving to first position
      setReorderAnimation({ [bannerId]: 'animate-pulse ring-4 ring-yellow-400' });
      
      const result: any = await setBannerAsPriority({ bannerId: bannerId as any });
      
      // Remove animation after a delay
      setTimeout(() => {
        setReorderAnimation({});
        setIsReordering(false);
      }, 1000);
      
      if (result.message) {
        toast.success(result.message);
      } else {
        toast.success("Banner set as priority successfully!");
      }
    } catch (error: any) {
      setIsReordering(false);
      setReorderAnimation({});
      toast.error(error.message || "Failed to set banner as priority");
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

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, bannerId: string) => {
    e.dataTransfer.setData("bannerId", bannerId);
    setDraggedBanner(bannerId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetBannerId: string) => {
    e.preventDefault();
    const draggedBannerId = e.dataTransfer.getData("bannerId");
    
    if (draggedBannerId === targetBannerId) return;
    
    try {
      setIsReordering(true);
      // Add animations to show the banners moving
      setReorderAnimation({ 
        [draggedBannerId]: 'animate-pulse ring-4 ring-blue-400',
        [targetBannerId]: 'animate-pulse ring-4 ring-green-400'
      });
      
      // Find the target banner to get its position
      const targetBanner = banners.find(b => b._id === targetBannerId);
      if (targetBanner) {
        await updateBannerOrder({ 
          bannerId: draggedBannerId as any, 
          newOrder: targetBanner.displayOrder 
        });
        
        // Remove animations after a delay
        setTimeout(() => {
          setReorderAnimation({});
          setIsReordering(false);
        }, 1000);
        
        toast.success("Banner order updated successfully!");
      }
    } catch (error: any) {
      setIsReordering(false);
      setReorderAnimation({});
      toast.error(error.message || "Failed to update banner order");
    } finally {
      setDraggedBanner(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Hero Banner Management</h2>
        <button
          onClick={() => setShowAddBanner(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          disabled={isReordering}
        >
          <span>+</span>
          Add Banner
        </button>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 hidden md:block">
        <h3 className="font-medium text-blue-800 mb-2">Banner Management Tips</h3>
        <ul className="text-sm text-blue-700 list-disc pl-5 space-y-1">
          <li>Drag and drop banners to reorder them</li>
          <li>Click "Set as First" to make any banner appear first</li>
          <li>Click the star icon ⭐ to quickly set as priority</li>
        </ul>
      </div>

      {/* Mobile Banner Carousel */}
      <div className="md:hidden">
        <div className="relative">
          {/* Banner Carousel */}
          <div 
            className="relative overflow-hidden rounded-lg"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {banners.length > 0 ? (
              <div className="relative h-64">
                {banners.map((banner, index) => (
                  <div 
                    key={banner._id}
                    className={`absolute inset-0 transition-transform duration-300 ease-in-out ${
                      index === activeBannerIndex ? 'translate-x-0' : 
                      index < activeBannerIndex ? '-translate-x-full' : 'translate-x-full'
                    }`}
                  >
                    <div className="h-full w-full relative">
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
                      
                      {/* Banner Info Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                        <h3 className="font-semibold text-white mb-1 truncate">{banner.title}</h3>
                        <p className="text-sm text-gray-200 truncate">{banner.subtitle}</p>
                        
                        {/* Status Badges */}
                        <div className="flex items-center gap-2 mt-2">
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${
                              banner.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {banner.isActive ? 'Active' : 'Inactive'}
                          </span>
                          {banner.displayOrder === 1 && (
                            <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                              Priority
                            </span>
                          )}
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                            #{banner.displayOrder}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">🖼️</div>
                  <p className="text-gray-500">No banners available</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Navigation Dots - Updated style with grey indicators */}
          {banners.length > 1 && (
            <div className="flex justify-center mt-4 space-x-2">
              {banners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveBannerIndex(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === activeBannerIndex 
                      ? 'bg-gray-300 w-8' 
                      : 'bg-gray-300/50'
                  }`}
                  aria-label={`Go to banner ${index + 1}`}
                />
              ))}
            </div>
          )}
          
          {/* Swipe Instructions */}
          <div className="text-center text-xs text-gray-500 mt-2">
            Swipe left or right to navigate
          </div>
        </div>
        
        {/* Mobile Banner Actions */}
        {banners.length > 0 && (
          <div className="mt-4 bg-white rounded-lg shadow p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-medium text-gray-900">
                {banners[activeBannerIndex]?.title}
              </h3>
              <span className="text-sm text-gray-500">
                Banner {activeBannerIndex + 1} of {banners.length}
              </span>
            </div>
            
            {/* Analytics Info - Compact for Mobile */}
            <div className="grid grid-cols-4 gap-2 mb-4 text-xs">
              <div className="bg-gray-100 p-2 rounded text-center">
                <div className="text-gray-500">Views</div>
                <div className="font-medium">{banners[activeBannerIndex]?.views || 0}</div>
              </div>
              <div className="bg-gray-100 p-2 rounded text-center">
                <div className="text-gray-500">Clicks</div>
                <div className="font-medium">{banners[activeBannerIndex]?.clicks || 0}</div>
              </div>
              <div className="bg-gray-100 p-2 rounded text-center">
                <div className="text-gray-500">CTR</div>
                <div className="font-medium">{banners[activeBannerIndex]?.ctr}</div>
              </div>
              <div className="bg-gray-100 p-2 rounded text-center">
                <div className="text-gray-500">Order</div>
                <div className="font-medium">#{banners[activeBannerIndex]?.displayOrder}</div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleSetPriority(banners[activeBannerIndex]._id)}
                className="flex-1 min-w-[100px] bg-yellow-500 text-white px-3 py-2 rounded text-sm font-medium flex items-center justify-center gap-1"
                disabled={isReordering}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                Priority
              </button>
              <button
                onClick={() => setEditingBanner(banners[activeBannerIndex]._id)}
                className="flex-1 min-w-[100px] bg-blue-600 text-white px-3 py-2 rounded text-sm font-medium flex items-center justify-center gap-1"
                disabled={isReordering}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </button>
              <button
                onClick={() => handleToggleStatus(banners[activeBannerIndex]._id)}
                className={`flex-1 min-w-[100px] px-3 py-2 rounded text-sm font-medium flex items-center justify-center gap-1 ${
                  banners[activeBannerIndex]?.isActive 
                    ? 'bg-orange-500 text-white' 
                    : 'bg-green-500 text-white'
                }`}
                disabled={isReordering}
              >
                {banners[activeBannerIndex]?.isActive ? (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Deactivate
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Activate
                  </>
                )}
              </button>
              <button
                onClick={() => handleDeleteBanner(banners[activeBannerIndex]._id)}
                className="flex-1 min-w-[100px] bg-red-600 text-white px-3 py-2 rounded text-sm font-medium flex items-center justify-center gap-1"
                disabled={isReordering}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Banners Grid */}
      <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {banners.map((banner) => (
          <div 
            key={banner._id} 
            className={`bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300 banner-card ${
              draggedBanner === banner._id ? 'opacity-50' : ''
            } ${banner.displayOrder === 1 ? 'ring-2 ring-yellow-400' : ''} ${
              reorderAnimation[banner._id] || ''
            }`}
            draggable
            onDragStart={(e) => handleDragStart(e, banner._id)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, banner._id)}
          >
            {/* Banner Image */}
            <div className="relative h-[200px] w-full">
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
              
              {/* Status and Priority Badges */}
              <div className="absolute top-2 right-2 flex gap-2">
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    banner.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {banner.isActive ? 'Active' : 'Inactive'}
                </span>
                {banner.displayOrder === 1 && (
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                    Priority
                  </span>
                )}
              </div>
              
              {/* Position Badge */}
              <div className="absolute top-2 left-2">
                <span className="px-2 py-1 text-xs font-bold rounded-full bg-blue-600 text-white">
                  {banner.displayOrder}
                </span>
              </div>
              
              {/* Drag Handle */}
              <div className="absolute bottom-2 right-2 cursor-move opacity-70 hover:opacity-100">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </div>
            </div>
            
            {/* Banner Details */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-1 truncate">{banner.title}</h3>
              <p className="text-sm text-gray-600 mb-2 truncate">{banner.subtitle}</p>
              
              {/* Analytics Info */}
              <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                <div className="bg-gray-100 p-2 rounded">
                  <div className="text-gray-500">Views</div>
                  <div className="font-medium">{banner.views || 0}</div>
                </div>
                <div className="bg-gray-100 p-2 rounded">
                  <div className="text-gray-500">Clicks</div>
                  <div className="font-medium">{banner.clicks || 0}</div>
                </div>
                <div className="bg-gray-100 p-2 rounded">
                  <div className="text-gray-500">CTR</div>
                  <div className="font-medium">{banner.ctr}</div>
                </div>
                <div className="bg-gray-100 p-2 rounded">
                  <div className="text-gray-500">Last Modified</div>
                  <div className="font-medium">
                    {banner.lastModified 
                      ? new Date(banner.lastModified).toLocaleDateString() 
                      : 'N/A'}
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Order: {banner.displayOrder}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSetPriority(banner._id)}
                    className="text-yellow-500 hover:text-yellow-600 text-sm p-1"
                    title="Set as First"
                    style={{ color: "#F39C12" }}
                    disabled={isReordering}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setEditingBanner(banner._id)}
                    className="text-blue-600 hover:text-blue-800 text-sm p-1"
                    title="Edit banner"
                    disabled={isReordering}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleToggleStatus(banner._id)}
                    className={`text-sm p-1 ${
                      banner.isActive 
                        ? 'text-orange-600 hover:text-orange-800' 
                        : 'text-green-600 hover:text-green-800'
                    }`}
                    title={banner.isActive ? 'Deactivate banner' : 'Activate banner'}
                    disabled={isReordering}
                  >
                    {banner.isActive ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                  <button
                    onClick={() => handleDeleteBanner(banner._id)}
                    className="text-red-600 hover:text-red-800 text-sm p-1"
                    title="Delete banner"
                    disabled={isReordering}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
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
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    buttonText: "Shop Now",
    buttonUrl: "",
    linkedProductId: "",
    isActive: true,
  });
  const [image, setImage] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const allBanners = useQuery(api.heroBanners.getAllHeroBanners);
  const existingBanner = allBanners?.find((b: any) => b._id === bannerId);
  const products = useQuery(api.admin.getAllProducts) || [];

  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const createBanner = useMutation(api.heroBanners.createHeroBanner);
  const updateBanner = useMutation(api.heroBanners.updateHeroBanner);

  // Load existing banner data for editing
  useEffect(() => {
    if (existingBanner) {
      setFormData({
        title: existingBanner.title || "",
        subtitle: existingBanner.subtitle || "",
        description: existingBanner.description || "",
        buttonText: existingBanner.buttonText || "Shop Now",
        buttonUrl: existingBanner.buttonUrl || "",
        linkedProductId: existingBanner.linkedProductId || "",
        isActive: existingBanner.isActive,
      });
    }
  }, [existingBanner]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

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
          title: formData.title,
          subtitle: formData.subtitle,
          description: formData.description,
          buttonText: formData.buttonText,
          buttonUrl: formData.buttonUrl || undefined,
          linkedProductId: (formData.linkedProductId || undefined) as any,
          image: imageId,
          isActive: formData.isActive,
        });
        toast.success("Banner updated successfully");
      } else {
        // Create new banner
        await createBanner({
          title: formData.title,
          subtitle: formData.subtitle,
          description: formData.description,
          buttonText: formData.buttonText,
          buttonUrl: formData.buttonUrl || undefined,
          linkedProductId: (formData.linkedProductId || undefined) as any,
          image: imageId as any,
          isActive: formData.isActive,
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Banner Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              maxLength={60}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Summer Sale Up to 50% Off"
            />
            <p className="text-xs text-gray-500 mt-1">Max 60 characters</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subtitle
            </label>
            <input
              type="text"
              name="subtitle"
              value={formData.subtitle}
              onChange={handleInputChange}
              maxLength={120}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Limited time offer on selected items"
            />
            <p className="text-xs text-gray-500 mt-1">Max 120 characters</p>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Detailed description of the promotion or featured products"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Button Text
            </label>
            <input
              type="text"
              name="buttonText"
              value={formData.buttonText}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Shop Now"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Button URL
            </label>
            <input
              type="text"
              name="buttonUrl"
              value={formData.buttonUrl}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="/products"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Link to Product (Optional)
            </label>
            <select
              name="linkedProductId"
              value={formData.linkedProductId}
              onChange={handleInputChange}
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
        </div>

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

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isActive"
            name="isActive"
            checked={formData.isActive}
            onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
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