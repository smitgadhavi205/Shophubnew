// Test script to verify discount calculation logic
// This is not meant to be run as part of the application but as a reference

// Sample order items for testing
const testOrderItems = [
  {
    // Item with discount
    productId: "test-product-1",
    productName: "Test Product with Discount",
    quantity: 2,
    actualPriceAtPurchase: 100,    // Original price
    sellingPriceAtPurchase: 80,    // Sale price
    discountPerItem: 20            // 100 - 80 = 20
  },
  {
    // Item without discount
    productId: "test-product-2", 
    productName: "Test Product without Discount",
    quantity: 1,
    actualPriceAtPurchase: 50,     // Same as selling price
    sellingPriceAtPurchase: 50,    // No discount
    discountPerItem: 0             // 50 - 50 = 0
  }
];

// Function to calculate totals (same as in orders.ts)
function calculateOrderTotals(items: any[]) {
  let totalActual = 0;
  let totalDiscount = 0;
  
  for (const item of items) {
    if (item.actualPriceAtPurchase !== undefined && item.sellingPriceAtPurchase !== undefined) {
      const actualPrice = item.actualPriceAtPurchase;
      const sellingPrice = item.sellingPriceAtPurchase;
      const quantity = item.quantity;
      
      totalActual += actualPrice * quantity;
      totalDiscount += (actualPrice - sellingPrice) * quantity;
    }
  }
  
  const finalPayable = totalActual - totalDiscount;
  
  return {
    totalActual: Number(totalActual.toFixed(2)),
    totalDiscount: Number(totalDiscount.toFixed(2)),
    finalPayable: Number(finalPayable.toFixed(2))
  };
}

// Test the calculation
const totals = calculateOrderTotals(testOrderItems);

console.log("=== Discount Calculation Test ===");
console.log("Input Items:");
testOrderItems.forEach((item, index) => {
  console.log(`  Item ${index + 1}: ${item.productName}`);
  console.log(`    Quantity: ${item.quantity}`);
  console.log(`    Actual Price: ₹${item.actualPriceAtPurchase}`);
  console.log(`    Selling Price: ₹${item.sellingPriceAtPurchase}`);
  console.log(`    Discount Per Item: ₹${item.discountPerItem}`);
  console.log(`    Total Discount for Item: ₹${item.discountPerItem * item.quantity}`);
});

console.log("\nCalculated Totals:");
console.log(`  Total Actual Price: ₹${totals.totalActual}`);
console.log(`  Total Discount: ₹${totals.totalDiscount}`);
console.log(`  Final Payable Amount: ₹${totals.finalPayable}`);

console.log("\n=== Expected Results ===");
console.log("  Total Actual Price: ₹250 (100×2 + 50×1)");
console.log("  Total Discount: ₹40 (20×2 + 0×1)");
console.log("  Final Payable Amount: ₹210 (250 - 40)");

console.log("\n=== Verification ===");
console.log(`  Actual Price Calculation: ${totals.totalActual === 250 ? "✓ PASS" : "✗ FAIL"}`);
console.log(`  Discount Calculation: ${totals.totalDiscount === 40 ? "✓ PASS" : "✗ FAIL"}`);
console.log(`  Final Amount Calculation: ${totals.finalPayable === 210 ? "✓ PASS" : "✗ FAIL"}`);