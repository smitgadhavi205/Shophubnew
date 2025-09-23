# 🔧 **ADMIN ACCESS SETUP GUIDE**

## **How to Grant Admin Access**

This system now checks for admin status at login time. Here's how to set up admin access:

### **📧 Step 1: Create Your Account**
1. Open the application: `http://localhost:5175`
2. **Sign up** with any email and password you prefer
3. **Sign in** to your new account

### **⚡ Step 2: Grant Admin Access**
After creating your account, run this command in your terminal to grant admin access:

```bash
npx convex run seed:setAdminByEmail '{"email": "your-email@example.com"}'
```

**Replace `your-email@example.com` with the email you used to sign up.**

### **🔄 Step 3: Refresh and Access Admin Panel**
1. **Refresh your browser** or **sign out and sign in again**
2. The **"Admin"** tab will now appear in the navigation menu
3. **Click "Admin"** to access the admin dashboard

---

## **🚀 QUICK SETUP EXAMPLE:**

```bash
# 1. Sign up with email: john@example.com
# 2. Run this command:
npx convex run seed:setAdminByEmail '{"email": "john@example.com"}'
# 3. Refresh browser - Admin tab appears!
```

---

## **📁 BULK UPLOAD TESTING:**

Once you have admin access:

1. **Navigate to:** Admin → Products → Bulk Upload  
2. **Choose upload method:** CSV or JSON
3. **Use sample files:**
   - `sample-products.csv` - Ready to test CSV upload
   - `sample-products.json` - Ready to test JSON upload

---

## **✅ WHAT'S ALREADY SET UP:**

- ✅ **6 Categories:** Electronics, Clothing, Footwear, Home & Garden, Sports & Outdoors, Books
- ✅ **10 Sample Products:** Various categories with complete data
- ✅ **Admin Check System:** Real-time admin status verification
- ✅ **Bulk Upload Functions:** Fully implemented CSV/JSON parsing and validation
- ✅ **Error Handling:** Comprehensive validation and error reporting

---

## **🎯 ADMIN FEATURES:**

### **Products Management:**
- ✅ View all products with images, pricing, and inventory
- ✅ Add new products individually
- ✅ **Bulk upload products via CSV/JSON**
- ✅ Edit existing products
- ✅ Toggle product active/inactive status

### **Categories Management:**
- ✅ Create and manage product categories
- ✅ Set category descriptions and images
- ✅ Enable/disable categories

### **Orders Management:**
- ✅ View all customer orders
- ✅ Update order status (pending → confirmed → shipped → delivered)
- ✅ View detailed order information
- ✅ Track payment status

### **Analytics Dashboard:**
- ✅ Total sales and revenue tracking
- ✅ Customer statistics
- ✅ Top-selling products
- ✅ Category performance breakdown

### **Customer Management:**
- ✅ View all registered customers
- ✅ Customer order history
- ✅ Customer spending analytics

---

## **🔐 MANAGING ADMIN ACCESS:**

### **Grant Admin to Another User:**
```bash
npx convex run seed:setAdminByEmail '{"email": "another-user@example.com"}'
```

### **Check Current Admin Status:**
The system automatically checks admin status on each login. The Admin tab will only appear for users with admin role.

---

## **💡 DEVELOPMENT TIPS:**

- **Multi-Admin Support:** You can grant admin access to multiple users
- **Instant Access:** Admin status is checked in real-time - no app restart needed
- **Secure:** Admin access is stored in the database and verified on each request
- **Flexible:** Easy to grant/revoke admin access via database operations

---

**🚀 Your admin panel with bulk upload is ready! Follow the steps above to grant yourself admin access and start testing.**