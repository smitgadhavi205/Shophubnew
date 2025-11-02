/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as MobileOTP from "../MobileOTP.js";
import type * as ResendOTPPasswordReset from "../ResendOTPPasswordReset.js";
import type * as admin from "../admin.js";
import type * as auth from "../auth.js";
import type * as cacheMonitoring from "../cacheMonitoring.js";
import type * as cacheUtils from "../cacheUtils.js";
import type * as cart from "../cart.js";
import type * as categories from "../categories.js";
import type * as emailSubscriptions from "../emailSubscriptions.js";
import type * as enhancedSupport from "../enhancedSupport.js";
import type * as files from "../files.js";
import type * as fixTicket from "../fixTicket.js";
import type * as heroBanners from "../heroBanners.js";
import type * as homepage from "../homepage.js";
import type * as http from "../http.js";
import type * as migrations_002_fix_support_tickets_schema from "../migrations/002_fix_support_tickets_schema.js";
import type * as migrations_003_populate_searchable_text from "../migrations/003_populate_searchable_text.js";
import type * as migrations_004_add_size_options_to_products from "../migrations/004_add_size_options_to_products.js";
import type * as orders from "../orders.js";
import type * as products from "../products.js";
import type * as reviews from "../reviews.js";
import type * as router from "../router.js";
import type * as seed from "../seed.js";
import type * as support from "../support.js";
import type * as userProfile from "../userProfile.js";
import type * as wishlist from "../wishlist.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  MobileOTP: typeof MobileOTP;
  ResendOTPPasswordReset: typeof ResendOTPPasswordReset;
  admin: typeof admin;
  auth: typeof auth;
  cacheMonitoring: typeof cacheMonitoring;
  cacheUtils: typeof cacheUtils;
  cart: typeof cart;
  categories: typeof categories;
  emailSubscriptions: typeof emailSubscriptions;
  enhancedSupport: typeof enhancedSupport;
  files: typeof files;
  fixTicket: typeof fixTicket;
  heroBanners: typeof heroBanners;
  homepage: typeof homepage;
  http: typeof http;
  "migrations/002_fix_support_tickets_schema": typeof migrations_002_fix_support_tickets_schema;
  "migrations/003_populate_searchable_text": typeof migrations_003_populate_searchable_text;
  "migrations/004_add_size_options_to_products": typeof migrations_004_add_size_options_to_products;
  orders: typeof orders;
  products: typeof products;
  reviews: typeof reviews;
  router: typeof router;
  seed: typeof seed;
  support: typeof support;
  userProfile: typeof userProfile;
  wishlist: typeof wishlist;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
