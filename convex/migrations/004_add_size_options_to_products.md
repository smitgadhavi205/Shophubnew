# Migration 004: Add Size Options to Products

## Purpose
This migration adds the `sizeOptions` field to all existing products in the database. This field is used to store size-specific inventory information for clothing and other products that require size variants.

## Changes
- Added `sizeOptions` field to all products
- The field is initialized as an empty array `[]` for all products
- For clothing products, administrators can later populate this field with specific size options and quantities

## Schema Update
The `sizeOptions` field is defined as:
```typescript
sizeOptions: v.optional(v.array(v.object({
  size: v.string(),
  quantity: v.number(),
})))
```

## Migration Process
1. Query all products in the database
2. For each product that doesn't already have a `sizeOptions` field, add it with an empty array value
3. Track and report the number of products updated

## Post-Migration
After this migration:
- All products will have the `sizeOptions` field available
- Clothing products can be updated with specific size variants
- The e-commerce system will support size selection for appropriate products
- Existing functionality remains unchanged for non-clothing products