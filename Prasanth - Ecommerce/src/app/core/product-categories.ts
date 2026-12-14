/**
 * The only categories the API accepts.
 *
 * This mirrors the `enum` on the product schema in
 * `BackEnd Mongodb/models/products.js`; saving anything outside this list
 * fails Mongoose validation. The backend also keys its specification
 * assignment off these exact values, and the storefront's filters match
 * against them, so admin forms must offer these rather than display-friendly
 * invented ones.
 */
export interface ProductCategoryOption {
  /** Stored on the product and sent to the API. Must match the schema enum. */
  value: string;
  /** What the admin sees in a dropdown. */
  label: string;
}

export const PRODUCT_CATEGORIES: ProductCategoryOption[] = [
  { value: 'mobile', label: 'Mobile' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'clothes', label: 'Clothes' },
  { value: 'shoes', label: 'Shoes' }
];
