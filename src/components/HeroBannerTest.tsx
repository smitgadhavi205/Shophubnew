import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function HeroBannerTest() {
  const banners = useQuery(api.heroBanners.getAllHeroBanners) || [];
  const setBannerAsPriority = useMutation(api.heroBanners.setBannerAsPriority);

  const handleSetPriority = async (bannerId: string) => {
    try {
      await setBannerAsPriority({ bannerId: bannerId as any });
      toast.success("Banner set as priority successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to set banner as priority");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Hero Banner Priority Test</h1>
      
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Banner List</h2>
        
        {banners.length === 0 ? (
          <p className="text-gray-500">No banners found. Create some banners first.</p>
        ) : (
          <div className="space-y-4">
            {banners.map((banner) => (
              <div key={banner._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h3 className="font-medium">{banner.title}</h3>
                  <p className="text-sm text-gray-500">Order: {banner.displayOrder}</p>
                  {banner.displayOrder === 1 && (
                    <span className="inline-block mt-1 px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                      Priority
                    </span>
                  )}
                </div>
                
                <button
                  onClick={() => handleSetPriority(banner._id)}
                  disabled={banner.displayOrder === 1}
                  className={`px-4 py-2 rounded-lg ${
                    banner.displayOrder === 1
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-yellow-500 text-white hover:bg-yellow-600'
                  }`}
                >
                  {banner.displayOrder === 1 ? 'Already Priority' : 'Set as Priority'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}