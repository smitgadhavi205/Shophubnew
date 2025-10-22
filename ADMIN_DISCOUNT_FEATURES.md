# Admin Discount Features Guide

This document explains how the enhanced discount system works in the Admin Dashboard.
It's time to get back to the world it's time 
## Invoice Generation

The Admin Dashboard includes an enhanced invoice generation feature that properly displays discount information.

### Per-Item Discount Information

Each item in the invoice now shows:
1. **Disc.%** - The discount percentage for the item
2. **Total Disc** - The total discount amount for the item (quantity × per-item discount)

### Order Summary

The order summary at the bottom of the invoice displays:
1. **Subtotal** - The total actual price of all items
2. **Total Discount** - The sum of all item discounts
3. **Shipping** - Shipping charges (₹80 if order < ₹1500, free if ≥ ₹1500)
4. **Final Payable Amount** - The amount the customer needs to pay

## How It Works

### Price Snapshotting

When an order is created, the system captures:
- `actualPriceAtPurchase` - The original price of the product
- `sellingPriceAtPurchase` - The selling price of the product
- `discountPerItem` - The discount per item

This ensures that even if product prices change in the future, the invoice will always show the correct prices from the time of purchase.

### Fallback Logic

For orders created before this feature was implemented:
- The system falls back to calculating discounts using the current product information
- If a product has been deleted, the fallback uses the price information stored in the order item

### Discount Calculation Formula

The system uses these formulas:
- `discount_per_item = actual_price - selling_price`
- `total_discount_per_item = discount_per_item × quantity`
- `total_order_discount = sum of all total_discount_per_item`
- `final_payable = total_actual_price - total_discount`

## Example

For a product with:
- Original Price: ₹100
- Selling Price: ₹80
- Quantity: 2

The invoice will show:
- Price: ₹80
- Qty: 2
- Disc.%: 20%
- Total Disc: ₹40
- Total: ₹160

Order Summary:
- Subtotal: ₹200
- Total Discount: ₹40
- Final Payable Amount: ₹160

## Technical Implementation

### Backend Changes

1. **Schema Update**: Added snapshot fields to order items
2. **Order Creation**: Populates snapshot fields automatically
3. **Order Queries**: Calculate and expose discount totals
4. **Fallback Logic**: Handles orders without snapshot fields

### Frontend Changes

1. **Invoice Template**: Updated to show per-item and order-level discounts
2. **Price Calculation**: Uses snapshot fields when available
3. **Display Logic**: Only shows discount information when applicable

## Benefits

1. **Accuracy**: Discounts are calculated correctly even if product prices change
2. **Transparency**: Customers can see exactly how much they saved on each item
3. **Compliance**: Proper documentation for accounting and tax purposes
4. **Backward Compatibility**: Works with existing orders
5. **Future-Proof**: Preserves price history for reporting and analytics