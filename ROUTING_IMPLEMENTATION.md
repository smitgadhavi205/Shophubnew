# Dynamic URL Routing Implementation

This document explains the dynamic URL routing system implemented for the ShopHub website.

## URL Structure

The routing system implements the following URL structure to match Amazon.com patterns:

- Base URL: https://amazon.com (or your domain)
- Products page: https://amazon.com/products
- Admin Dashboard: https://amazon.com/admindashboard
- Product Details: https://amazon.com/product/123 (with product ID)
- User Profile: https://amazon.com/profile
- Cart: https://amazon.com/cart
- Orders: https://amazon.com/orders
- Categories: https://amazon.com/category/electronics

## Technical Implementation

### 1. React Router Setup

The routing is implemented using React Router v6:

**main.tsx:**
```jsx
import { BrowserRouter } from 'react-router-dom';

createRoot(document.getElementById("root")!).render(
  <ConvexAuthProvider client={convex}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ConvexAuthProvider>,
);
```

**App.tsx:**
```jsx
import { Routes, Route } from 'react-router-dom';

<Routes>
  <Route path="/" element={<ProductCatalog />} />
  <Route path="/products" element={<ProductCatalog />} />
  <Route path="/product/:productId" element={<ProductDetail />} />
  <Route path="/admindashboard" element={<AdminDashboard />} />
  <Route path="/profile" element={<UserProfile />} />
  <Route path="/cart" element={<Cart />} />
  <Route path="/orders" element={<OrderHistory />} />
  <Route path="/category/:categoryName" element={<CategoryPage />} />
  <Route path="*" element={<ProductCatalog />} />
</Routes>
```

### 2. Custom Navigation Hook

A custom navigation hook is implemented to handle both internal navigation (same tab) and external navigation (new tab):

```typescript
export const useNavigate = () => {
  const context = React.useContext(NavigationContext);
  const routerNavigate = useReactRouterNavigate();
  
  return {
    // Internal navigation (same tab)
    to: (view, params) => {
      // Update internal state and URL
      routerNavigate('/products'); // Example
    },
    
    // External navigation (new tab)
    toNewTab: (view, params) => {
      // Open URL in new tab
      window.open('/products', '_blank');
    }
  };
};
```

### 3. Server Configuration

For production deployment, proper server configuration is needed to handle SPA routing:

#### Vercel
Create a `public/_redirects` file:
```
/*    /index.html   200
```

#### Apache
Create a `public/.htaccess` file:
```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^.*$ /index.html [QSA,L]
```

#### Nginx
Configuration in `nginx.conf`:
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

## Key Features

### Clean URLs
- No hash '#' symbols in URLs
- SEO-friendly URL structure
- Proper canonical URLs

### Navigation without Page Reload
- Intercept link clicks
- Load content dynamically
- Update URL without refresh

### Browser Back/Forward Button Support
- Listen to popstate event
- Restore correct page state on navigation

### Active Link Highlighting
- Detect current URL
- Add 'active' class to current navigation item

### Dynamic Content Loading
- Fetch data based on URL parameters
- Show loading states during transitions
- Handle 404 pages for invalid routes

## Testing

To test the routing implementation:

1. Visit `/routing-test` to see all available routes
2. Click on internal navigation links to test same-tab navigation
3. Click on external navigation links to test new-tab opening
4. Use browser back/forward buttons to test history navigation

## Benefits

1. Professional URLs for better SEO
2. Improved user experience (no page refresh)
3. Easier to share specific pages
4. Browser history works naturally
5. Better for analytics tracking