# Discount Calculation Examples

This document provides examples of how the discount calculation logic works in the Shophub system.

## Helper Function

```javascript
// Helper function to calculate order totals (mirroring the backend logic)
function calculateOrderTotals(items) {
  let totalActual = 0;
  let totalDiscount = 0;
  
  for (const item of items) {
    // Use snapshot prices if available, otherwise fallback to product lookup
    if (item.actualPriceAtPurchase !== undefined && item.sellingPriceAtPurchase !== undefined) {
      const actualPrice = item.actualPriceAtPurchase;
      const sellingPrice = item.sellingPriceAtPurchase;
      const quantity = item.quantity;
      
      totalActual += actualPrice * quantity;
      totalDiscount += (actualPrice - sellingPrice) * quantity;
    } else {
      // Fallback: This shouldn't happen with the new implementation but just in case
      const price = item.price || 0;
      totalActual += price * item.quantity;
    }
  }
  
  const finalPayable = totalActual - totalDiscount;
  
  return {
    totalActual: Number(totalActual.toFixed(2)),
    totalDiscount: Number(totalDiscount.toFixed(2)),
    finalPayable: Number(finalPayable.toFixed(2))
  };
}
```

## Test Cases

### Test Case 1: Items with snapshot prices

**Input:**
```json
[
  {
    "productId": "product1",
    "productName": "Test Product 1",
    "quantity": 2,
    "actualPriceAtPurchase": 100,
    "sellingPriceAtPurchase": 80,
    "discountPerItem": 20
  },
  {
    "productId": "product2", 
    "productName": "Test Product 2",
    "quantity": 1,
    "actualPriceAtPurchase": 150,
    "sellingPriceAtPurchase": 120,
    "discountPerItem": 30
  }
]
```

**Expected Output:**
- Total Actual: 350 (100×2 + 150×1)
- Total Discount: 70 (20×2 + 30×1)
- Final Payable: 280 (350 - 70)

### Test Case 2: Items without snapshot prices (fallback)

**Input:**
```json
[
  {
    "productId": "product1",
    "productName": "Test Product 1", 
    "quantity": 3,
    "price": 50,
    "originalPrice": 60
  }
]
```

**Expected Output:**
- Total Actual: 180 (60×3)
- Total Discount: 30 ((60-50)×3)
- Final Payable: 150 (180 - 30)

### Test Case 3: Items without discount

**Input:**
```json
[
  {
    "productId": "product1",
    "productName": "Test Product 1",
    "quantity": 2, 
    "actualPriceAtPurchase": 100,
    "sellingPriceAtPurchase": 100,
    "discountPerItem": 0
  }
]
```

**Expected Output:**
- Total Actual: 200 (100×2)
- Total Discount: 0 (0×2)
- Final Payable: 200 (200 - 0)

### Test Case 4: Mixed items with and without discounts

**Input:**
```json
[
  {
    "productId": "product1",
    "productName": "Discounted Product",
    "quantity": 1,
    "actualPriceAtPurchase": 200,
    "sellingPriceAtPurchase": 150, 
    "discountPerItem": 50
  },
  {
    "productId": "product2",
    "productName": "Regular Product",
    "quantity": 2,
    "actualPriceAtPurchase": 75,
    "sellingPriceAtPurchase": 75,
    "discountPerItem": 0
  }
]
```

**Expected Output:**
- Total Actual: 350 (200×1 + 75×2)
- Total Discount: 50 (50×1 + 0×2)
- Final Payable: 300 (350 - 50)