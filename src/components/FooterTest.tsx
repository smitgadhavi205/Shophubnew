import { ResponsiveFooter } from "./ResponsiveFooter";

export function FooterTest() {
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Footer Test</h1>
      
      <div className="bg-gray-100 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Mobile View (768px and below)</h2>
        <div className="w-full max-w-md border border-gray-300 rounded-lg overflow-hidden">
          <div className="h-96 overflow-y-auto">
            <ResponsiveFooter />
          </div>
        </div>
      </div>
      
      <div className="bg-gray-100 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Tablet View (769px to 1024px)</h2>
        <div className="w-full max-w-2xl border border-gray-300 rounded-lg overflow-hidden">
          <div className="h-96 overflow-y-auto">
            <ResponsiveFooter />
          </div>
        </div>
      </div>
      
      <div className="bg-gray-100 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Desktop View (1025px and above)</h2>
        <div className="w-full max-w-6xl border border-gray-300 rounded-lg overflow-hidden">
          <div className="h-96 overflow-y-auto">
            <ResponsiveFooter />
          </div>
        </div>
      </div>
    </div>
  );
}