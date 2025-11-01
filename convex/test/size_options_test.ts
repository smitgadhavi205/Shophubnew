// Test script to verify size options functionality
// This is not meant to be run as part of the application but as a reference

// Sample product data for testing
const testProducts = [
  {
    // Clothing product with size options
    name: "Men's T-Shirt",
    category: "Clothing",
    sizeOptions: [
      { size: "S", quantity: 10 },
      { size: "M", quantity: 15 },
      { size: "L", quantity: 8 },
      { size: "XL", quantity: 5 }
    ],
    inventory: 38 // Total inventory
  },
  {
    // Non-clothing product without size options
    name: "Wireless Headphones",
    category: "Electronics",
    sizeOptions: [],
    inventory: 25
  }
];

// Sample cart items for testing
const testCartItems = [
  {
    // Clothing item with size
    productId: "clothing-product-1",
    productName: "Men's T-Shirt",
    quantity: 2,
    size: "M"
  },
  {
    // Clothing item with different size
    productId: "clothing-product-1",
    productName: "Men's T-Shirt", 
    quantity: 1,
    size: "L"
  },
  {
    // Non-clothing item without size
    productId: "electronics-product-1",
    productName: "Wireless Headphones",
    quantity: 1,
    size: null
  }
];

// Function to validate size selection for clothing products
function validateSizeSelection(product: any, selectedSize: string | null) {
  // For clothing products, size selection is required
  if (product.category === "Clothing" && product.sizeOptions && product.sizeOptions.length > 0) {
    if (!selectedSize) {
      return { valid: false, error: "Size selection is required for clothing products" };
    }
    
    const sizeOption = product.sizeOptions.find((option: any) => option.size === selectedSize);
    if (!sizeOption) {
      return { valid: false, error: "Selected size is not available for this product" };
    }
    
    if (sizeOption.quantity <= 0) {
      return { valid: false, error: "Selected size is out of stock" };
    }
    
    return { valid: true, availableQuantity: sizeOption.quantity };
  }
  
  // For non-clothing products, size selection is not required
  return { valid: true, availableQuantity: product.inventory };
}

// Function to update inventory based on product type
function updateInventory(product: any, size: string | null, quantity: number) {
  if (product.category === "Clothing" && size && product.sizeOptions) {
    // For clothing products, update size-specific inventory
    const updatedSizeOptions = product.sizeOptions.map((option: any) => 
      option.size === size 
        ? { ...option, quantity: option.quantity - quantity } 
        : option
    );
    
    return {
      ...product,
      sizeOptions: updatedSizeOptions,
      inventory: product.inventory - quantity
    };
  } else {
    // For non-clothing products, update overall inventory
    return {
      ...product,
      inventory: product.inventory - quantity
    };
  }
}

// Test the size validation
console.log("=== Size Options Validation Test ===");

testProducts.forEach((product, index) => {
  console.log(`\nProduct ${index + 1}: ${product.name} (${product.category})`);
  
  if (product.category === "Clothing") {
    // Test clothing product with different size selections
    product.sizeOptions.forEach((option: any) => {
      const result = validateSizeSelection(product, option.size);
      console.log(`  Size ${option.size} (qty: ${option.quantity}): ${result.valid ? "Valid" : result.error}`);
    });
    
    // Test clothing product without size selection
    const result = validateSizeSelection(product, null);
    console.log(`  No size selected: ${result.valid ? "Valid" : result.error}`);
  } else {
    // Test non-clothing product
    const result = validateSizeSelection(product, null);
    console.log(`  Non-clothing product: ${result.valid ? "Valid" : result.error}`);
  }
});

// Test inventory updates
console.log("\n=== Inventory Update Test ===");

const originalClothingProduct = { ...testProducts[0] };
console.log(`Original clothing product inventory: ${originalClothingProduct.inventory}`);
originalClothingProduct.sizeOptions.forEach((option: any) => {
  console.log(`  Size ${option.size}: ${option.quantity}`);
});

// Update inventory for size M
const updatedProduct = updateInventory(originalClothingProduct, "M", 2);
console.log(`\nAfter selling 2 items in size M:`);
console.log(`Total inventory: ${updatedProduct.inventory}`);
updatedProduct.sizeOptions.forEach((option: any) => {
  console.log(`  Size ${option.size}: ${option.quantity}`);
});

console.log("\n=== Cart Item Validation Test ===");

// Test cart item validation
testCartItems.forEach((item, index) => {
  const product = testProducts.find(p => p.name === item.productName);
  if (product) {
    const result = validateSizeSelection(product, item.size);
    console.log(`Cart Item ${index + 1}: ${item.productName} - ${item.size || 'No size'} (qty: ${item.quantity})`);
    console.log(`  Validation: ${result.valid ? "Valid" : result.error}`);
    if (result.valid) {
      console.log(`  Available quantity: ${result.availableQuantity}`);
    }
  }
});