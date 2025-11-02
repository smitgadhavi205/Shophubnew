# Deployment Guide for ShopHub

This guide will help you deploy the ShopHub e-commerce application to Vercel with proper configuration.

## Prerequisites

1. A Vercel account
2. A Convex account and deployed project
3. Properly configured environment variables

## Deployment Steps

### 1. Set up Convex

1. Deploy your Convex project:
   ```bash
   npx convex dev
   ```

2. Note the deployment URL which will look like:
   ```
   https://your-project-name-123.convex.cloud
   ```

### 2. Configure Environment Variables in Vercel

In your Vercel project dashboard, go to Settings → Environment Variables and add:

| Variable Name | Value |
|---------------|-------|
| `VITE_CONVEX_URL` | `https://your-project-name-123.convex.cloud` |

### 3. Configure Build Settings in Vercel

In your Vercel project dashboard, go to Settings → General → Build & Development Settings:

- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### 4. Fix Common Deployment Issues

#### CSS/Tailwind Issues

If styles are not loading:

1. Ensure `index.html` properly imports CSS:
   ```html
   <link rel="stylesheet" href="/src/index.css" />
   ```

2. Check that Tailwind is properly configured in `tailwind.config.js`

3. Verify PostCSS configuration in `postcss.config.cjs`

#### Blank Page Issues

If you see a blank page:

1. Check browser console for JavaScript errors
2. Verify Convex client initialization in `main.tsx`
3. Ensure environment variables are correctly set in Vercel
4. Check that all required environment variables are present

#### Routing Issues

For SPA routing to work properly, the `vercel.json` file includes rewrites to ensure all routes serve `index.html`:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### 5. Deploy to Vercel

1. Connect your GitHub repository to Vercel
2. Configure the project settings as described above
3. Deploy!

## Troubleshooting

### Console Errors

Check browser DevTools → Console for errors like:
- `Failed to load resource` - Usually indicates missing files or incorrect paths
- `Convex client not initialized` - Environment variables issue
- `Cannot find module` - Build or import issues

### Network Issues

Check browser DevTools → Network tab for:
- 404 errors on CSS/JS files
- Failed API requests to Convex

### Environment Variables

Ensure all required environment variables are set in Vercel:
- `VITE_CONVEX_URL` - Required for Convex client connection

## Post-Deployment

After deployment:

1. Visit your site and verify:
   - Styles are loading correctly
   - Data is being fetched from Convex
   - All routes work properly
   - No console errors

2. Test all functionality:
   - Product browsing
   - Cart operations
   - User authentication
   - Admin features (if applicable)

## Need Help?

If you're still experiencing issues:

1. Check Vercel logs in the Deployments section
2. Verify your Convex deployment is working independently
3. Ensure all environment variables match between local and production
4. Clear Vercel build cache if needed (Deployments → Redeploy → Clear Build Cache)