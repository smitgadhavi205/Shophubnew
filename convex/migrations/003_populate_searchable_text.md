# Migration 003: Populate Searchable Text for Products

## Purpose
This migration enhances the product search functionality by adding a `searchableText` field to all existing products. This field combines multiple product attributes to enable comprehensive search across name, brand, category, description, color, size, material, and tags.

## Changes Made
1. Added `searchableText` field to the `products` table schema
2. Updated the `search_products` search index to use `searchableText` instead of just `name`
3. Modified `addProduct` mutation to automatically populate `searchableText` when creating new products
4. Enhanced `updateProduct` mutation to update `searchableText` when relevant fields change
5. Created this migration script to populate `searchableText` for existing products

## Benefits
- Case-insensitive search across all product fields
- Partial match support (e.g., searching "blu" will match "Blue Shirt")
- Improved search relevance with multi-field matching
- Better performance through optimized search indexing
- Consistent search experience across desktop and mobile

## Implementation Details
The `searchableText` field is populated by combining:
- Product name
- Brand
- Category
- Description
- Color (from specifications)
- Size (from specifications)
- Material (from specifications)
- All product tags

All text is converted to lowercase to ensure case-insensitive search.

## Rollback Plan
If needed, this migration can be rolled back by:
1. Removing the `searchableText` field from the schema
2. Reverting the search index to use `name` field
3. Restoring the original `addProduct` and `updateProduct` mutations