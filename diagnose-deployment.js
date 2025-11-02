#!/usr/bin/env node

// Diagnostic script to check for common deployment issues
const fs = require('fs');
const path = require('path');

console.log('🔍 ShopHub Deployment Diagnostic Tool');
console.log('=====================================\n');

// Check 1: Environment variables
console.log('1. Checking environment variables...');
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('✅ .env file exists');
  const envContent = fs.readFileSync(envPath, 'utf8');
  if (envContent.includes('VITE_CONVEX_URL')) {
    console.log('✅ VITE_CONVEX_URL is set');
  } else {
    console.log('❌ VITE_CONVEX_URL is missing in .env file');
  }
} else {
  console.log('⚠️  .env file does not exist (this is OK for production if using Vercel env vars)');
}

// Check 2: Required files
console.log('\n2. Checking required files...');
const requiredFiles = [
  'package.json',
  'vite.config.ts',
  'tailwind.config.js',
  'postcss.config.cjs',
  'src/index.css',
  'src/main.tsx',
  'index.html'
];

let allFilesExist = true;
for (const file of requiredFiles) {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} exists`);
  } else {
    console.log(`❌ ${file} is missing`);
    allFilesExist = false;
  }
}

// Check 3: Dependencies
console.log('\n3. Checking dependencies...');
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  const dependencies = packageJson.dependencies || {};
  const devDependencies = packageJson.devDependencies || {};
  
  const requiredDeps = [
    'react',
    'react-dom',
    'react-router-dom',
    'convex',
    '@convex-dev/auth'
  ];
  
  const requiredDevDeps = [
    'vite',
    'tailwindcss',
    'postcss',
    'autoprefixer'
  ];
  
  for (const dep of requiredDeps) {
    if (dependencies[dep]) {
      console.log(`✅ ${dep} is installed`);
    } else {
      console.log(`❌ ${dep} is missing from dependencies`);
    }
  }
  
  for (const dep of requiredDevDeps) {
    if (devDependencies[dep]) {
      console.log(`✅ ${dep} is installed`);
    } else {
      console.log(`❌ ${dep} is missing from devDependencies`);
    }
  }
} catch (error) {
  console.log('❌ Error reading package.json:', error.message);
}

// Check 4: Configuration files
console.log('\n4. Checking configuration files...');

// Check Tailwind config
const tailwindConfigPath = path.join(__dirname, 'tailwind.config.js');
if (fs.existsSync(tailwindConfigPath)) {
  const tailwindConfig = fs.readFileSync(tailwindConfigPath, 'utf8');
  if (tailwindConfig.includes('content:')) {
    console.log('✅ Tailwind config has content property');
  } else {
    console.log('❌ Tailwind config is missing content property');
  }
  
  if (tailwindConfig.includes('@tailwindcss/line-clamp')) {
    console.log('⚠️  Tailwind config includes @tailwindcss/line-clamp (deprecated, now included by default)');
  } else {
    console.log('✅ Tailwind config does not include deprecated @tailwindcss/line-clamp');
  }
} else {
  console.log('❌ tailwind.config.js is missing');
}

// Check PostCSS config
const postcssConfigPath = path.join(__dirname, 'postcss.config.cjs');
if (fs.existsSync(postcssConfigPath)) {
  const postcssConfig = fs.readFileSync(postcssConfigPath, 'utf8');
  if (postcssConfig.includes('tailwindcss') && postcssConfig.includes('autoprefixer')) {
    console.log('✅ PostCSS config includes tailwindcss and autoprefixer');
  } else {
    console.log('❌ PostCSS config is missing required plugins');
  }
} else {
  console.log('❌ postcss.config.cjs is missing');
}

// Check 5: Build directory
console.log('\n5. Checking build setup...');
const viteConfigPath = path.join(__dirname, 'vite.config.ts');
if (fs.existsSync(viteConfigPath)) {
  console.log('✅ vite.config.ts exists');
} else {
  console.log('❌ vite.config.ts is missing');
}

console.log('\n✅ Diagnostic complete!');
console.log('\nNext steps:');
console.log('1. If deploying to Vercel, ensure environment variables are set in the dashboard');
console.log('2. Run `npm run build` to test the build process locally');
console.log('3. Check the browser console for any runtime errors after deployment');
console.log('4. Refer to DEPLOYMENT_GUIDE.md for detailed deployment instructions');