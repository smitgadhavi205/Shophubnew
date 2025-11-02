import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Check if user is admin
async function requireAdmin(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Must be logged in");

  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .unique();

  if (!profile || profile.role !== "admin") {
    throw new Error("Admin access required");
  }

  return userId;
}

// Get analytics data
export const getAnalytics = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    // Get total sales from all orders
    const orders = await ctx.db.query("orders").collect();
    const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrders = orders.length;

    // Get total customers
    const customers = await ctx.db.query("users").collect();
    const totalCustomers = customers.length;

    // Calculate average order value
    const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

    // Get top products by sales
    const productSales: Record<string, { sales: number; name: string }> = {};
    
    for (const order of orders) {
      for (const item of order.items) {
        if (!productSales[item.productId]) {
          productSales[item.productId] = { sales: 0, name: item.productName };
        }
        productSales[item.productId].sales += item.quantity * item.price;
      }
    }

    const topProducts = Object.entries(productSales)
      .sort(([, a], [, b]) => b.sales - a.sales)
      .slice(0, 5)
      .map(([productId, data]) => ({
        productId,
        name: data.name,
        sales: data.sales,
      }));

    // Get category breakdown
    const categoryBreakdown: Record<string, number> = {};
    
    for (const order of orders) {
      for (const item of order.items) {
        const product = await ctx.db.get(item.productId);
        if (product) {
          if (!categoryBreakdown[product.category]) {
            categoryBreakdown[product.category] = 0;
          }
          categoryBreakdown[product.category] += item.quantity * item.price;
        }
      }
    }

    const categoryData = Object.entries(categoryBreakdown)
      .sort(([, a], [, b]) => b - a)
      .map(([category, sales]) => ({ category, sales }));

    return {
      totalSales,
      totalOrders,
      totalCustomers,
      averageOrderValue,
      topProducts,
      categoryBreakdown: categoryData,
    };
  },
});

// Reset analytics data
export const resetAnalytics = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    
    // Create a reset event record
    const resetEvent = {
      timestamp: Date.now(),
      performedBy: "admin",
      note: "Analytics reset requested by admin"
    };
    
    // Insert the reset event record
    await ctx.db.insert("analyticsResets", resetEvent);
    
    return { 
      success: true, 
      message: "Analytics reset recorded successfully",
      resetTime: resetEvent.timestamp
    };
  },
});

// Get all products for admin
export const getAllProducts = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const products = await ctx.db.query("products").order("desc").collect();
    
    // Get image URLs for each product
    const productsWithImages = await Promise.all(
      products.map(async (product) => {
        const imageUrls = await Promise.all(
          product.images.map(async (imageId) => {
            return await ctx.storage.getUrl(imageId);
          })
        );
        return { ...product, imageUrls: imageUrls.filter(Boolean) };
      })
    );

    return productsWithImages;
  },
});

// Get all orders for admin
export const getAllOrders = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const orders = await ctx.db.query("orders").order("desc").collect();
    
    // Get user details for each order
    const ordersWithUsers = await Promise.all(
      orders.map(async (order) => {
        const user = await ctx.db.get(order.userId);
        return {
          ...order,
          user: user ? { name: user.name, email: user.email } : null,
        };
      })
    );

    return ordersWithUsers;
  },
});

// Get recent orders
export const getRecentOrders = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const orders = await ctx.db
      .query("orders")
      .order("desc")
      .take(args.limit || 10);
    
    // Get user details for each order
    const ordersWithUsers = await Promise.all(
      orders.map(async (order) => {
        const user = await ctx.db.get(order.userId);
        return {
          ...order,
          user: user ? { name: user.name, email: user.email } : null,
        };
      })
    );

    return ordersWithUsers;
  },
});

// Get all customers
export const getAllCustomers = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const users = await ctx.db.query("users").collect();
    
    // Get order statistics for each customer
    const customersWithStats = await Promise.all(
      users.map(async (user) => {
        const orders = await ctx.db
          .query("orders")
          .withIndex("by_user", (q) => q.eq("userId", user._id))
          .collect();
        
        const totalSpent = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        
        return {
          ...user,
          orderCount: orders.length,
          totalSpent,
        };
      })
    );

    return customersWithStats;
  },
});

// Create new product
export const createProduct = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    price: v.number(),
    originalPrice: v.optional(v.number()),
    category: v.string(),
    subcategory: v.optional(v.string()),
    brand: v.string(),
    images: v.array(v.id("_storage")),
    specifications: v.object({
      weight: v.optional(v.string()),
      dimensions: v.optional(v.string()),
      color: v.optional(v.string()),
      material: v.optional(v.string()),
      size: v.optional(v.string()),
      brand_model: v.optional(v.string()),
      care_instructions: v.optional(v.string()),
      fabric_type: v.optional(v.string()),
      fit_type: v.optional(v.string()),
      fit: v.optional(v.string()),
      care: v.optional(v.string()),
      fabric_weight: v.optional(v.string()),
      collar_type: v.optional(v.string()),
      display_size: v.optional(v.string()),
      battery_life: v.optional(v.string()),
      connectivity: v.optional(v.array(v.string())),
      warranty: v.optional(v.string()),
      power_consumption: v.optional(v.string()),
      origin_country: v.optional(v.string()),
      warranty_period: v.optional(v.string()),
    }),
    // Add size options
    sizeOptions: v.optional(v.array(v.object({
      size: v.string(),
      quantity: v.number(),
    }))),
    inventory: v.number(),
    isActive: v.boolean(),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    // Create searchable text
    const searchableText = [
      args.name,
      args.brand,
      args.brand, // Add brand twice for higher search weight
      args.category,
      args.description,
      args.specifications.color || '',
      args.specifications.size || '',
      args.specifications.material || '',
      ...args.tags
    ].join(' ').toLowerCase();

    const productId = await ctx.db.insert("products", {
      ...args,
      rating: 0,
      reviewCount: 0,
      purchaseCount: 0,
      searchableText,
    });

    return productId;
  },
});

// Update product
export const updateProduct = mutation({
  args: {
    productId: v.id("products"),
    name: v.string(),
    description: v.string(),
    price: v.number(),
    originalPrice: v.optional(v.number()),
    category: v.string(),
    subcategory: v.optional(v.string()),
    brand: v.string(),
    images: v.array(v.id("_storage")),
    specifications: v.object({
      weight: v.optional(v.string()),
      dimensions: v.optional(v.string()),
      color: v.optional(v.string()),
      material: v.optional(v.string()),
      size: v.optional(v.string()),
      brand_model: v.optional(v.string()),
      care_instructions: v.optional(v.string()),
      fabric_type: v.optional(v.string()),
      fit_type: v.optional(v.string()),
      fit: v.optional(v.string()),
      care: v.optional(v.string()),
      fabric_weight: v.optional(v.string()),
      collar_type: v.optional(v.string()),
      display_size: v.optional(v.string()),
      battery_life: v.optional(v.string()),
      connectivity: v.optional(v.array(v.string())),
      warranty: v.optional(v.string()),
      power_consumption: v.optional(v.string()),
      origin_country: v.optional(v.string()),
      warranty_period: v.optional(v.string()),
    }),
    // Add size options
    sizeOptions: v.optional(v.array(v.object({
      size: v.string(),
      quantity: v.number(),
    }))),
    inventory: v.number(),
    isActive: v.boolean(),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const { productId, ...updateData } = args;
    
    // Create searchable text
    const searchableText = [
      updateData.name,
      updateData.brand,
      updateData.brand, // Add brand twice for higher search weight
      updateData.category,
      updateData.description,
      updateData.specifications.color || '',
      updateData.specifications.size || '',
      updateData.specifications.material || '',
      ...updateData.tags
    ].join(' ').toLowerCase();
    
    await ctx.db.patch(productId, {
      ...updateData,
      searchableText,
    });
  },
});

// Delete product
export const deleteProduct = mutation({
  args: {
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    await ctx.db.delete(args.productId);
  },
});

// Update order status
export const updateOrderStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("processing"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    await ctx.db.patch(args.orderId, {
      orderStatus: args.status,
    });
  },
});

// Generate upload URL for product images
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

// Toggle product active status
export const toggleProductStatus = mutation({
  args: {
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const product = await ctx.db.get(args.productId);
    if (!product) throw new Error("Product not found");

    await ctx.db.patch(args.productId, {
      isActive: !product.isActive,
    });
  },
});

// Get low stock products
export const getLowStockProducts = query({
  args: { threshold: v.optional(v.number()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const threshold = args.threshold || 10;
    const products = await ctx.db.query("products").collect();
    
    return products.filter(product => 
      product.inventory <= threshold && product.isActive
    );
  },
});

// Get sales by date range
export const getSalesByDateRange = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const orders = await ctx.db.query("orders").collect();
    
    const filteredOrders = orders.filter(order => 
      order._creationTime >= args.startDate && 
      order._creationTime <= args.endDate
    );

    const totalSales = filteredOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrders = filteredOrders.length;

    return {
      totalSales,
      totalOrders,
      orders: filteredOrders,
    };
  },
});

// Parse CSV products
export const parseCSVProducts = mutation({
  args: {
    csvContent: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    try {
      const lines = args.csvContent.split('\n').filter(line => line.trim());
      if (lines.length < 2) {
        return { success: false, error: "CSV file must have header and at least one data row" };
      }

      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      const products = [];
      const errors = [];

      // Check required headers
      const requiredHeaders = ['name', 'price', 'category'];
      const stockHeader = headers.find(h => h.toLowerCase() === 'stock' || h.toLowerCase() === 'inventory');
      
      if (!stockHeader) {
        requiredHeaders.push('stock');
      }

      const missingHeaders = requiredHeaders.filter(h => 
        !headers.some(header => header.toLowerCase() === h.toLowerCase())
      );

      if (missingHeaders.length > 0) {
        return {
          success: false,
          error: `Missing required headers: ${missingHeaders.join(', ')}`
        };
      }

      // Get all categories for validation
      const categories = await ctx.db.query("categories")
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();
      const categoryNames = categories.map(c => c.name.toLowerCase());

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
        if (values.length !== headers.length) {
          errors.push(`Row ${i + 1}: Column count mismatch`);
          continue;
        }

        const rowData: any = {};
        headers.forEach((header, index) => {
          rowData[header.toLowerCase()] = values[index];
        });

        // Validate required fields
        if (!rowData.name) {
          errors.push(`Row ${i + 1}: Product name is required`);
          continue;
        }

        if (!rowData.price || isNaN(parseFloat(rowData.price))) {
          errors.push(`Row ${i + 1}: Valid price is required`);
          continue;
        }

        if (!rowData.category) {
          errors.push(`Row ${i + 1}: Category is required`);
          continue;
        }

        // Validate category exists
        if (!categoryNames.includes(rowData.category.toLowerCase())) {
          errors.push(`Row ${i + 1}: Category '${rowData.category}' does not exist`);
          continue;
        }

        const inventory = rowData.stock || rowData.inventory;
        if (!inventory || isNaN(parseInt(inventory))) {
          errors.push(`Row ${i + 1}: Valid stock/inventory is required`);
          continue;
        }

        // Parse image URLs if provided
        let imageUrls = [];
        if (rowData.imageurls) {
          try {
            imageUrls = JSON.parse(rowData.imageurls);
            if (!Array.isArray(imageUrls)) {
              imageUrls = [imageUrls];
            }
          } catch (e) {
            // If JSON parsing fails, treat as a single URL
            imageUrls = [rowData.imageurls];
          }
        } else if (rowData.imageurl) {
          imageUrls = [rowData.imageurl];
        }

        // Build product object
        const product = {
          name: rowData.name,
          description: rowData.description || '',
          price: parseFloat(rowData.price),
          originalPrice: rowData.originalprice ? parseFloat(rowData.originalprice) : undefined,
          category: rowData.category,
          brand: rowData.brand || 'Unknown',
          inventory: parseInt(inventory),
          isActive: rowData.isactive ? rowData.isactive.toLowerCase() === 'true' : true,
          tags: rowData.tags ? rowData.tags.split(';').map((t: string) => t.trim()).filter(Boolean) : [],
          specifications: {
            weight: rowData.weight || '',
            dimensions: rowData.dimensions || '',
            color: rowData.color || '',
            material: rowData.material || '',
          },
          imageUrls, // Store image URLs for processing
        };

        products.push(product);
      }

      return {
        success: true,
        products,
        errors,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to parse CSV: ${error}`,
      };
    }
  },
});

// Parse JSON products
export const parseJSONProducts = mutation({
  args: {
    jsonContent: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    try {
      const data = JSON.parse(args.jsonContent);
      if (!Array.isArray(data)) {
        return { success: false, error: "JSON must contain an array of products" };
      }

      const products = [];
      const errors = [];

      // Get all categories for validation
      const categories = await ctx.db.query("categories")
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();
      const categoryNames = categories.map(c => c.name.toLowerCase());

      for (let i = 0; i < data.length; i++) {
        const item = data[i];
        
        // Validate required fields
        if (!item.name) {
          errors.push(`Item ${i + 1}: Product name is required`);
          continue;
        }

        if (!item.price || isNaN(parseFloat(item.price))) {
          errors.push(`Item ${i + 1}: Valid price is required`);
          continue;
        }

        if (!item.category) {
          errors.push(`Item ${i + 1}: Category is required`);
          continue;
        }

        // Validate category exists
        if (!categoryNames.includes(item.category.toLowerCase())) {
          errors.push(`Item ${i + 1}: Category '${item.category}' does not exist`);
          continue;
        }

        const inventory = item.stock || item.inventory;
        if (!inventory || isNaN(parseInt(inventory))) {
          errors.push(`Item ${i + 1}: Valid stock/inventory is required`);
          continue;
        }

        // Build product object
        const product = {
          name: item.name,
          description: item.description || '',
          price: parseFloat(item.price),
          originalPrice: item.originalPrice ? parseFloat(item.originalPrice) : undefined,
          category: item.category,
          brand: item.brand || 'Unknown',
          inventory: parseInt(inventory),
          isActive: item.isActive !== undefined ? Boolean(item.isActive) : true,
          tags: Array.isArray(item.tags) ? item.tags : [],
          specifications: {
            weight: item.specifications?.weight || item.weight || '',
            dimensions: item.specifications?.dimensions || item.dimensions || '',
            color: item.specifications?.color || item.color || '',
            material: item.specifications?.material || item.material || '',
          },
          imageUrls: item.imageUrls || item.imageURLs || item.imageUrl || item.imageurl || [], // Handle various image URL formats
        };

        products.push(product);
      }

      return {
        success: true,
        products,
        errors,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to parse JSON: ${error}`,
      };
    }
  },
});

// Bulk upload products
export const bulkUploadProducts = mutation({
  args: {
    products: v.array(v.object({
      name: v.string(),
      description: v.string(),
      price: v.number(),
      originalPrice: v.optional(v.number()),
      category: v.string(),
      subcategory: v.optional(v.string()),
      brand: v.string(),
      inventory: v.number(),
      isActive: v.boolean(),
      tags: v.array(v.string()),
      specifications: v.object({
        weight: v.optional(v.string()),
        dimensions: v.optional(v.string()),
        color: v.optional(v.string()),
        material: v.optional(v.string()),
        size: v.optional(v.string()),
        brand_model: v.optional(v.string()),
        care_instructions: v.optional(v.string()),
        fabric_type: v.optional(v.string()),
        fit_type: v.optional(v.string()),
        fit: v.optional(v.string()),
        care: v.optional(v.string()),
        fabric_weight: v.optional(v.string()),
        collar_type: v.optional(v.string()),
        display_size: v.optional(v.string()),
        battery_life: v.optional(v.string()),
        connectivity: v.optional(v.array(v.string())),
        warranty: v.optional(v.string()),
        power_consumption: v.optional(v.string()),
        origin_country: v.optional(v.string()),
        warranty_period: v.optional(v.string()),
      }),
      // Add size options to bulk upload
      sizeOptions: v.optional(v.array(v.object({
        size: v.string(),
        quantity: v.number(),
      }))),
      imageUrls: v.array(v.string()), // Add image URLs to the product schema
    })),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    let successCount = 0;
    let failedCount = 0;
    const errors = [];

    for (let i = 0; i < args.products.length; i++) {
      const product = args.products[i];
      
      try {
        // Upload images if URLs are provided
        const imageIds = [];
        if (product.imageUrls && product.imageUrls.length > 0) {
          console.log(`Processing ${product.imageUrls.length} images for product: ${product.name}`);
          
          for (const imageUrl of product.imageUrls) {
            try {
              console.log(`Downloading image from: ${imageUrl}`);
              
              // Download image from URL
              const response = await fetch(imageUrl);
              if (!response.ok) {
                throw new Error(`Failed to fetch image from ${imageUrl}, status: ${response.status}`);
              }
              
              const arrayBuffer = await response.arrayBuffer();
              const contentType = response.headers.get('content-type') || 'image/jpeg';
              console.log(`Downloaded image with content type: ${contentType}, size: ${arrayBuffer.byteLength} bytes`);
              
              // Generate upload URL
              const uploadUrl = await ctx.storage.generateUploadUrl();
              console.log(`Generated upload URL for Convex storage`);
              
              // Upload to Convex storage
              const uploadResponse = await fetch(uploadUrl, {
                method: 'POST',
                headers: { 'Content-Type': contentType },
                body: arrayBuffer,
              });
              
              if (uploadResponse.ok) {
                const { storageId } = await uploadResponse.json();
                imageIds.push(storageId);
                console.log(`Successfully uploaded image to Convex storage with ID: ${storageId}`);
              } else {
                const errorText = await uploadResponse.text();
                throw new Error(`Failed to upload image to Convex storage, status: ${uploadResponse.status}, error: ${errorText}`);
              }
            } catch (imageError) {
              console.error(`Error processing image ${imageUrl}:`, imageError);
              // Continue with other images even if one fails
              errors.push(`Product '${product.name}': Error processing image ${imageUrl}: ${imageError}`);
            }
          }
        }
        
        // Create searchable text
        const searchableText = [
          product.name,
          product.brand,
          product.brand, // Add brand twice for higher search weight
          product.category,
          product.description,
          product.specifications.color || '',
          product.specifications.size || '',
          product.specifications.material || '',
          ...(product.tags || [])
        ].join(' ').toLowerCase();
        
        // Insert product with uploaded image IDs
        console.log(`Inserting product: ${product.name} with ${imageIds.length} images`);
        await ctx.db.insert("products", {
          name: product.name,
          description: product.description,
          price: product.price,
          originalPrice: product.originalPrice,
          category: product.category,
          subcategory: product.subcategory,
          brand: product.brand,
          images: imageIds, // Use the uploaded image IDs
          specifications: product.specifications,
          sizeOptions: product.sizeOptions,
          inventory: product.inventory,
          isActive: product.isActive,
          tags: product.tags,
          rating: 0,
          reviewCount: 0,
          purchaseCount: 0,
          searchableText,
        });
        successCount++;
        console.log(`Successfully inserted product: ${product.name}`);
      } catch (error) {
        failedCount++;
        errors.push(`Product '${product.name}': ${error}`);
        console.error(`Error inserting product '${product.name}':`, error);
      }
    }

    return {
      success: successCount,
      failed: failedCount,
      errors,
    };
  },
});
