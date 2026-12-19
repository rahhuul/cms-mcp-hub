/**
 * Type definitions for Shopify Admin REST API
 */

export interface ShopifyConfig {
  shopDomain: string;
  accessToken: string;
  apiVersion?: string;
}

export interface ShopifyProduct {
  id: number;
  title: string;
  body_html: string;
  vendor: string;
  product_type: string;
  created_at: string;
  handle: string;
  updated_at: string;
  published_at: string | null;
  template_suffix: string | null;
  status: "active" | "archived" | "draft";
  published_scope: "web" | "global";
  tags: string;
  admin_graphql_api_id: string;
  variants: ShopifyProductVariant[];
  options: ShopifyProductOption[];
  images: ShopifyProductImage[];
  image: ShopifyProductImage | null;
}

export interface ShopifyProductVariant {
  id: number;
  product_id: number;
  title: string;
  price: string;
  sku: string;
  position: number;
  inventory_policy: "deny" | "continue";
  compare_at_price: string | null;
  fulfillment_service: string;
  inventory_management: string | null;
  option1: string | null;
  option2: string | null;
  option3: string | null;
  created_at: string;
  updated_at: string;
  taxable: boolean;
  barcode: string | null;
  grams: number;
  image_id: number | null;
  weight: number;
  weight_unit: "kg" | "g" | "lb" | "oz";
  inventory_item_id: number;
  inventory_quantity: number;
  old_inventory_quantity: number;
  requires_shipping: boolean;
  admin_graphql_api_id: string;
}

export interface ShopifyProductOption {
  id: number;
  product_id: number;
  name: string;
  position: number;
  values: string[];
}

export interface ShopifyProductImage {
  id: number;
  product_id: number;
  position: number;
  created_at: string;
  updated_at: string;
  alt: string | null;
  width: number;
  height: number;
  src: string;
  variant_ids: number[];
  admin_graphql_api_id: string;
}

export interface ShopifyCollection {
  id: number;
  title: string;
  body_html: string;
  handle: string;
  sort_order: string;
  template_suffix: string | null;
  published_at: string | null;
  updated_at: string;
  published_scope: "web" | "global";
  admin_graphql_api_id: string;
  products_count: number;
}

export interface ShopifyCustomCollection {
  id: number;
  title: string;
  body_html: string;
  handle: string;
  sort_order: string;
  template_suffix: string | null;
  published_at: string | null;
  updated_at: string;
  published_scope: "web" | "global";
  admin_graphql_api_id: string;
}

export interface ShopifySmartCollection {
  id: number;
  title: string;
  body_html: string;
  handle: string;
  sort_order: string;
  template_suffix: string | null;
  published_at: string | null;
  updated_at: string;
  published_scope: "web" | "global";
  admin_graphql_api_id: string;
  rules: ShopifyCollectionRule[];
  disjunctive: boolean;
}

export interface ShopifyCollectionRule {
  column: string;
  relation: string;
  condition: string;
}

export interface ShopifyCustomer {
  id: number;
  email: string;
  accepts_marketing: boolean;
  created_at: string;
  updated_at: string;
  first_name: string;
  last_name: string;
  orders_count: number;
  state: "disabled" | "enabled" | "declined" | "invited";
  total_spent: string;
  last_order_id: number | null;
  note: string | null;
  verified_email: boolean;
  multipass_identifier: string | null;
  tax_exempt: boolean;
  phone: string | null;
  tags: string;
  last_order_name: string | null;
  currency: string;
  addresses: ShopifyCustomerAddress[];
  default_address: ShopifyCustomerAddress | null;
  admin_graphql_api_id: string;
}

export interface ShopifyCustomerAddress {
  id: number;
  customer_id: number;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  address1: string;
  address2: string | null;
  city: string;
  province: string;
  country: string;
  zip: string;
  phone: string | null;
  name: string | null;
  province_code: string;
  country_code: string;
  country_name: string;
  default: boolean;
}

export interface ShopifyOrder {
  id: number;
  email: string;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
  number: number;
  note: string | null;
  token: string;
  gateway: string;
  test: boolean;
  total_price: string;
  subtotal_price: string;
  total_weight: number;
  total_tax: string;
  taxes_included: boolean;
  currency: string;
  financial_status: string;
  confirmed: boolean;
  total_discounts: string;
  total_line_items_price: string;
  cart_token: string | null;
  buyer_accepts_marketing: boolean;
  name: string;
  referring_site: string | null;
  landing_site: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  total_price_usd: string;
  checkout_token: string | null;
  reference: string | null;
  user_id: number | null;
  location_id: number | null;
  source_identifier: string | null;
  source_url: string | null;
  processed_at: string | null;
  device_id: number | null;
  phone: string | null;
  customer_locale: string | null;
  app_id: number | null;
  browser_ip: string | null;
  landing_site_ref: string | null;
  order_number: number;
  discount_applications: ShopifyDiscountApplication[];
  discount_codes: ShopifyDiscountCode[];
  note_attributes: ShopifyNoteAttribute[];
  payment_gateway_names: string[];
  processing_method: string;
  checkout_id: number | null;
  source_name: string;
  fulfillment_status: string | null;
  tax_lines: ShopifyTaxLine[];
  tags: string;
  contact_email: string | null;
  order_status_url: string;
  presentment_currency: string;
  total_line_items_price_set: ShopifyPriceSet;
  total_discounts_set: ShopifyPriceSet;
  total_shipping_price_set: ShopifyPriceSet;
  subtotal_price_set: ShopifyPriceSet;
  total_price_set: ShopifyPriceSet;
  total_tax_set: ShopifyPriceSet;
  line_items: ShopifyLineItem[];
  fulfillments: ShopifyFulfillment[];
  refunds: ShopifyRefund[];
  shipping_address: ShopifyOrderAddress | null;
  billing_address: ShopifyOrderAddress | null;
  customer: ShopifyCustomer | null;
  admin_graphql_api_id: string;
}

export interface ShopifyLineItem {
  id: number;
  variant_id: number;
  title: string;
  quantity: number;
  sku: string | null;
  variant_title: string | null;
  vendor: string | null;
  fulfillment_service: string;
  product_id: number | null;
  requires_shipping: boolean;
  taxable: boolean;
  gift_card: boolean;
  name: string;
  variant_inventory_management: string | null;
  properties: ShopifyLineItemProperty[];
  product_exists: boolean;
  fulfillment_status: string | null;
  grams: number;
  price: string;
  total_discount: string;
  fulfillment_service: string;
  price_set: ShopifyPriceSet;
  total_discount_set: ShopifyPriceSet;
  discount_allocations: ShopifyDiscountAllocation[];
  duties: ShopifyDuty[];
  admin_graphql_api_id: string;
}

export interface ShopifyLineItemProperty {
  name: string;
  value: string;
}

export interface ShopifyPriceSet {
  shop_money: ShopifyMoney;
  presentment_money: ShopifyMoney;
}

export interface ShopifyMoney {
  amount: string;
  currency_code: string;
}

export interface ShopifyDiscountApplication {
  type: string;
  value: string;
  value_type: string;
  allocation_method: string;
  target_selection: string;
  target_type: string;
  description: string | null;
  title: string;
  amount: string;
  description: string | null;
  created_at: string | null;
}

export interface ShopifyDiscountCode {
  code: string;
  amount: string;
  type: string;
}

export interface ShopifyNoteAttribute {
  name: string;
  value: string;
}

export interface ShopifyTaxLine {
  title: string;
  price: string;
  rate: number;
  price_set: ShopifyPriceSet;
  channel_liable: boolean;
}

export interface ShopifyDiscountAllocation {
  amount: string;
  discount_application_index: number;
  amount_set: ShopifyPriceSet;
}

export interface ShopifyDuty {
  id: number;
  order_id: number;
  shop_money: ShopifyMoney;
  presentment_money: ShopifyMoney;
  country_code_of_origin: string | null;
  harmonized_system_code: string | null;
}

export interface ShopifyFulfillment {
  id: number;
  order_id: number;
  status: string;
  created_at: string;
  service: string;
  updated_at: string;
  tracking_company: string | null;
  tracking_number: string | null;
  tracking_numbers: string[];
  tracking_url: string | null;
  tracking_urls: string[];
  receipt: ShopifyFulfillmentReceipt;
  line_items: ShopifyLineItem[];
}

export interface ShopifyFulfillmentReceipt {
  testcase: boolean;
  authorization: string | null;
}

export interface ShopifyRefund {
  id: number;
  order_id: number;
  created_at: string;
  note: string | null;
  restock: boolean;
  user_id: number | null;
  processed_at: string | null;
  refund_line_items: ShopifyRefundLineItem[];
  transactions: ShopifyTransaction[];
  total_duties_set: ShopifyPriceSet;
}

export interface ShopifyRefundLineItem {
  id: number;
  quantity: number;
  line_item_id: number;
  location_id: number | null;
  restock_type: string;
  subtotal: number;
  subtotal_set: ShopifyPriceSet;
  total_tax: number;
  total_tax_set: ShopifyPriceSet;
  line_item: ShopifyLineItem;
}

export interface ShopifyTransaction {
  id: number;
  order_id: number;
  kind: string;
  gateway: string;
  status: string;
  message: string | null;
  amount: string;
  test: boolean;
  authorization: string | null;
  source_name: string;
  payment_details: ShopifyPaymentDetails;
  error_code: string | null;
  receipt: ShopifyTransactionReceipt;
}

export interface ShopifyPaymentDetails {
  credit_card_bin: string | null;
  avs_result_code: string | null;
  cvv_result_code: string | null;
  credit_card_number: string | null;
  credit_card_company: string | null;
}

export interface ShopifyTransactionReceipt {
  testcase: boolean;
  authorization: string | null;
}

export interface ShopifyOrderAddress {
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  address1: string;
  address2: string | null;
  city: string;
  province: string | null;
  country: string;
  zip: string;
  phone: string | null;
  name: string | null;
  province_code: string | null;
  country_code: string;
  country_name: string | null;
  coordinate: ShopifyCoordinate | null;
  latitude: number | null;
  longitude: number | null;
}

export interface ShopifyCoordinate {
  latitude: number;
  longitude: number;
}

export interface ShopifyInventoryLevel {
  inventory_item_id: number;
  location_id: number;
  available: number;
  updated_at: string;
  admin_graphql_api_id: string;
}

export interface ShopifyLocation {
  id: number;
  name: string;
  address1: string | null;
  address2: string | null;
  city: string | null;
  zip: string | null;
  province: string | null;
  country: string;
  phone: string | null;
  name: string;
  active: boolean;
  legacy: boolean;
  country_code: string;
  province_code: string | null;
  country_name: string;
  localized_country_name: string;
  localized_province_name: string;
  address1: string | null;
  address2: string | null;
  zip: string | null;
  city: string | null;
  phone: string | null;
  admin_graphql_api_id: string;
}

export interface ShopifyPaginatedResponse<T> {
  data: T[];
  next_page_info?: string;
  previous_page_info?: string;
}

export interface ShopifyMetafield {
  id: number;
  namespace: string;
  key: string;
  value: string;
  type: string;
  description: string | null;
  owner_id: number;
  owner_resource: string;
  created_at: string;
  updated_at: string;
  admin_graphql_api_id: string;
}

export interface ShopifyWebhook {
  id: number;
  address: string;
  topic: string;
  created_at: string;
  updated_at: string;
  format: "json" | "xml";
  fields: string[];
  meta_fields_namespaces: string[];
}

export interface ShopifyQueryParams {
  limit?: number;
  since_id?: number;
  created_at_min?: string;
  created_at_max?: string;
  updated_at_min?: string;
  updated_at_max?: string;
  published_at_min?: string;
  published_at_max?: string;
  status?: string;
  fields?: string;
  ids?: string;
  handle?: string;
}
