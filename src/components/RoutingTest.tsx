import React from 'react';
import { Link } from 'react-router-dom';

const RoutingTest: React.FC = () => {
  return (
    <div className="p-6 bg-white rounded-lg shadow-md m-4">
      <h2 className="text-2xl font-bold mb-4">Routing Test</h2>
      <p className="mb-4">Test all the routes to ensure they work correctly:</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border p-4 rounded">
          <h3 className="font-bold mb-2">Internal Navigation (Same Tab)</h3>
          <ul className="space-y-2">
            <li><Link to="/" className="text-blue-600 hover:underline">Home (/)</Link></li>
            <li><Link to="/products" className="text-blue-600 hover:underline">Products (/products)</Link></li>
            <li><Link to="/product/123" className="text-blue-600 hover:underline">Product Detail (/product/123)</Link></li>
            <li><Link to="/admindashboard" className="text-blue-600 hover:underline">Admin Dashboard (/admindashboard)</Link></li>
            <li><Link to="/profile" className="text-blue-600 hover:underline">Profile (/profile)</Link></li>
            <li><Link to="/cart" className="text-blue-600 hover:underline">Cart (/cart)</Link></li>
            <li><Link to="/orders" className="text-blue-600 hover:underline">Orders (/orders)</Link></li>
            <li><Link to="/category/electronics" className="text-blue-600 hover:underline">Category (/category/electronics)</Link></li>
          </ul>
        </div>
        
        <div className="border p-4 rounded">
          <h3 className="font-bold mb-2">External Navigation (New Tab)</h3>
          <ul className="space-y-2">
            <li>
              <button 
                onClick={() => window.open('/', '_blank')}
                className="text-blue-600 hover:underline"
              >
                Home (/)
              </button>
            </li>
            <li>
              <button 
                onClick={() => window.open('/products', '_blank')}
                className="text-blue-600 hover:underline"
              >
                Products (/products)
              </button>
            </li>
            <li>
              <button 
                onClick={() => window.open('/product/123', '_blank')}
                className="text-blue-600 hover:underline"
              >
                Product Detail (/product/123)
              </button>
            </li>
            <li>
              <button 
                onClick={() => window.open('/admindashboard', '_blank')}
                className="text-blue-600 hover:underline"
              >
                Admin Dashboard (/admindashboard)
              </button>
            </li>
            <li>
              <button 
                onClick={() => window.open('/profile', '_blank')}
                className="text-blue-600 hover:underline"
              >
                Profile (/profile)
              </button>
            </li>
            <li>
              <button 
                onClick={() => window.open('/cart', '_blank')}
                className="text-blue-600 hover:underline"
              >
                Cart (/cart)
              </button>
            </li>
            <li>
              <button 
                onClick={() => window.open('/orders', '_blank')}
                className="text-blue-600 hover:underline"
              >
                Orders (/orders)
              </button>
            </li>
            <li>
              <button 
                onClick={() => window.open('/category/electronics', '_blank')}
                className="text-blue-600 hover:underline"
              >
                Category (/category/electronics)
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default RoutingTest;