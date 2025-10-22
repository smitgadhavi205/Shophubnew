# Migration 001: Add Order Item Discount Fields

## Overview
This migration adds snapshot fields to the OrderItem schema to properly track product prices at the time of purchase and enable accurate discount calculations.

## Changes

### Schema Changes
Added the following optional fields to the `items` array in the `orders` table:

- `actualPriceAtPurchase` (number, optional) - The original price of the product at time of purchase
- `sellingPriceAtPurchase` (number, optional) - The selling price of the product at time of purchase  
- `discountPerItem` (number, optional) - The discount per item at time of purchase

### Code Changes

1. **Schema Update** (`convex/schema.ts`):
   - Modified the `items` object in the `orders` table to include the new fields

2. **Order Creation Logic** (`convex/orders.ts`):
   - Updated `createOrder` mutation to populate snapshot fields when creating order items
   - Added `calculateOrderTotals` helper function to compute order totals with proper discount handling
   - Updated order queries to expose calculated totals

3. **Invoice Generation** (`src/components/AdminDashboard_fixed.tsx`):
   - Updated invoice generation to use snapshot prices when available
   - Added fallback logic for existing orders without snapshot fields
   - Improved discount display in both item table and order summary

## Migration Process

This is a backward-compatible change since all new fields are optional. Existing orders will continue to work with the fallback calculation logic.

### For Existing Orders
Orders created before this migration will not have the snapshot fields. The system includes fallback logic to calculate discounts using the existing `price` and `originalPrice` fields from the product records.

### For New Orders
All new orders will have the snapshot fields populated automatically during order creation.

## Rollback Plan
If needed, this migration can be rolled back by:
1. Reverting the schema changes in `convex/schema.ts`
2. Removing the snapshot field population logic from `convex/orders.ts`
3. Reverting the invoice generation changes in `src/components/AdminDashboard_fixed.tsx`

The fallback logic ensures that even if the snapshot fields are removed, the system will continue to function using the existing calculation method.

## Testing
The implementation has been designed to handle:
- Orders with snapshot fields (new orders)
- Orders without snapshot fields (existing orders with fallback)
- Mixed scenarios with items that have and don't have discounts
- Edge cases like zero discount items

## Deployment
This migration can be deployed without downtime since it's backward compatible.