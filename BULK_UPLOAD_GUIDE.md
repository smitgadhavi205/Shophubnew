# Bulk Product Upload Feature

## Overview
The bulk product upload feature allows administrators to upload multiple products at once using CSV or JSON files, making it efficient to manage large product catalogs.

## How to Access
1. Navigate to the Admin Dashboard
2. Go to the "Products" section
3. Click the "Bulk Upload" button (green button with folder icon)

## Supported File Formats

### CSV Format
The CSV file must include the following required headers:
- **name** (required): Product name
- **price** (required): Product price (numeric)
- **category** (required): Product category (must exist in the system)
- **stock** or **inventory** (required): Available quantity (numeric)

Optional headers:
- **description**: Product description
- **brand**: Product brand
- **originalPrice**: Original price before discount (numeric)
- **isActive**: Whether the product is active (true/false)
- **tags**: Product tags (semicolon-separated)
- **weight, dimensions, color, material**: Product specifications

### JSON Format
The JSON file must contain an array of product objects with the following required fields:
- **name**: Product name
- **price**: Product price (numeric)
- **category**: Product category (must exist in the system)
- **stock** or **inventory**: Available quantity (numeric)

Optional fields:
- **description**: Product description
- **brand**: Product brand
- **originalPrice**: Original price before discount
- **isActive**: Whether the product is active (boolean)
- **tags**: Array of product tags
- **specifications**: Object containing weight, dimensions, color, material
- **weight, dimensions, color, material**: Can be at root level or in specifications object

## Sample Files
- `sample-products.csv`: Example CSV file with various product types
- `sample-products.json`: Example JSON file with product data

## Usage Steps
1. Prepare your CSV or JSON file with product data
2. Click "Bulk Upload" in the Products section
3. Select your preferred upload method (CSV or JSON)
4. Choose your file using the file selector
5. Review the parsed products in the preview table
6. Check for any validation errors
7. Click "Upload X Products" to complete the process

## Validation
The system will validate:
- Required fields are present
- Price and inventory values are numeric
- Categories exist in the system
- File format is correct

## Error Handling
- Products that fail validation will be listed with specific error messages
- Successfully processed products will be uploaded
- Failed products will be reported with detailed error information

## Tips
- Ensure all categories exist in the system before uploading
- Use semicolon (;) as the separator for multiple tags in CSV
- Keep product names unique to avoid conflicts
- Test with a small batch first before uploading large files

## File Size Limits
- CSV files should be under 5MB for optimal performance
- JSON files should contain no more than 1000 products per file
- For larger datasets, split into multiple smaller files