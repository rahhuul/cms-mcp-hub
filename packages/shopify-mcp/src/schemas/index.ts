/**
 * Zod schemas for all Shopify MCP tool inputs.
 */

import { z } from "zod";

const PaginationMixin = {
  limit: z.number().min(1).max(250).default(50).describe("Items per page (max 250)"),
  since_id: z.number().optional().describe("Restrict results to after the specified ID"),
  page_info: z.string().optional().describe("Cursor for pagination"),
};

const DateRangeMixin = {
  created_at_min: z.string().optional().describe("Filter by creation date (ISO 8601)"),
  created_at_max: z.string().optional().describe("Filter by creation date (ISO 8601)"),
  updated_at_min: z.string().optional().describe("Filter by update date (ISO 8601)"),
  updated_at_max: z.string().optional().describe("Filter by update date (ISO 8601)"),
};

const StatusMixin = {
  status: z.enum(["active", "archived", "draft", "any"]).optional().describe("Filter by status"),
};

const FieldsMixin = {
  fields: z.string().optional().describe("Comma-separated list of fields to include"),
};

const IdsMixin = {
  ids: z.string().optional().describe("Comma-separated list of IDs"),
};

const HandleMixin = {
  handle: z.string().optional().describe("Filter by handle"),
};

// ─── Products ────────────────────────────────────────────────────

export const ListProductsSchema = z.object({
  ...PaginationMixin,
  ...DateRangeMixin,
  ...StatusMixin,
  ...FieldsMixin,
  ...IdsMixin,
  ...HandleMixin,
  vendor: z.string().optional().describe("Filter by vendor"),
  product_type: z.string().optional().describe("Filter by product type"),
  collection_id: z.number().optional().describe("Filter by collection ID"),
});

export const GetProductSchema = z.object({
  product_id: z.number().describe("Product ID"),
  ...FieldsMixin,
});

export const CreateProductSchema = z.object({
  title: z.string().min(1).describe("Product title"),
  body_html: z.string().optional().describe("Product description (HTML)"),
  vendor: z.string().optional().describe("Product vendor"),
  product_type: z.string().optional().describe("Product type"),
  status: z.enum(["active", "archived", "draft"]).default("draft").describe("Product status"),
  tags: z.string().optional().describe("Comma-separated tags"),
  published_scope: z.enum(["web", "global"]).default("web").describe("Published scope"),
  published_at: z.string().optional().describe("Publication date (ISO 8601)"),
  template_suffix: z.string().optional().describe("Theme template suffix"),
  variants: z
    .array(
      z.object({
        title: z.string().optional(),
        price: z.string().optional(),
        sku: z.string().optional(),
        position: z.number().optional(),
        inventory_policy: z.enum(["deny", "continue"]).optional(),
        compare_at_price: z.string().optional(),
        fulfillment_service: z.string().optional(),
        inventory_management: z.string().optional(),
        option1: z.string().optional(),
        option2: z.string().optional(),
        option3: z.string().optional(),
        grams: z.number().optional(),
        weight: z.number().optional(),
        weight_unit: z.enum(["kg", "g", "lb", "oz"]).optional(),
        requires_shipping: z.boolean().optional(),
        taxable: z.boolean().optional(),
        barcode: z.string().optional(),
        inventory_quantity: z.number().optional(),
        inventory_item_id: z.number().optional(),
      }),
    )
    .optional()
    .describe("Product variants"),
  options: z
    .array(
      z.object({
        name: z.string().min(1).describe("Option name (e.g., Color, Size)"),
        values: z.array(z.string()).min(1).describe("Option values"),
      }),
    )
    .optional()
    .describe("Product options"),
  images: z
    .array(
      z.object({
        src: z.string().url().describe("Image URL"),
        alt: z.string().optional(),
        position: z.number().optional(),
      }),
    )
    .optional()
    .describe("Product images"),
});

export const UpdateProductSchema = z
  .object({
    product_id: z.number().describe("Product ID"),
    title: z.string().optional(),
    body_html: z.string().optional(),
    vendor: z.string().optional(),
    product_type: z.string().optional(),
    status: z.enum(["active", "archived", "draft"]).optional(),
    tags: z.string().optional(),
    published_scope: z.enum(["web", "global"]).optional(),
    published_at: z.string().optional(),
    template_suffix: z.string().optional(),
    variants: z
      .array(
        z.object({
          id: z.number().optional(),
          title: z.string().optional(),
          price: z.string().optional(),
          sku: z.string().optional(),
          position: z.number().optional(),
          inventory_policy: z.enum(["deny", "continue"]).optional(),
          compare_at_price: z.string().optional(),
          fulfillment_service: z.string().optional(),
          inventory_management: z.string().optional(),
          option1: z.string().optional(),
          option2: z.string().optional(),
          option3: z.string().optional(),
          grams: z.number().optional(),
          weight: z.number().optional(),
          weight_unit: z.enum(["kg", "g", "lb", "oz"]).optional(),
          requires_shipping: z.boolean().optional(),
          taxable: z.boolean().optional(),
          barcode: z.string().optional(),
          inventory_quantity: z.number().optional(),
        }),
      )
      .optional(),
    options: z
      .array(
        z.object({
          id: z.number().optional(),
          name: z.string().optional(),
          position: z.number().optional(),
          values: z.array(z.string()).optional(),
        }),
      )
      .optional(),
    images: z
      .array(
        z.object({
          id: z.number().optional(),
          src: z.string().url().optional(),
          alt: z.string().optional(),
          position: z.number().optional(),
        }),
      )
      .optional(),
  })
  .refine((data) => data.product_id !== undefined, { message: "product_id is required" });

export const DeleteProductSchema = z.object({
  product_id: z.number().describe("Product ID"),
});

// ─── Product Variants ────────────────────────────────────────────

export const ListVariantsSchema = z.object({
  product_id: z.number().describe("Product ID"),
});

export const GetVariantSchema = z.object({
  product_id: z.number().describe("Product ID"),
  variant_id: z.number().describe("Variant ID"),
});

export const CreateVariantSchema = z.object({
  product_id: z.number().describe("Product ID"),
  title: z.string().optional().describe("Variant title"),
  price: z.string().optional().describe("Variant price"),
  sku: z.string().optional().describe("SKU"),
  position: z.number().optional().describe("Position"),
  inventory_policy: z.enum(["deny", "continue"]).optional().describe("Inventory policy"),
  compare_at_price: z.string().optional().describe("Compare at price"),
  fulfillment_service: z.string().optional().describe("Fulfillment service"),
  inventory_management: z.string().optional().describe("Inventory management"),
  option1: z.string().optional(),
  option2: z.string().optional(),
  option3: z.string().optional(),
  grams: z.number().optional(),
  weight: z.number().optional(),
  weight_unit: z.enum(["kg", "g", "lb", "oz"]).optional(),
  requires_shipping: z.boolean().optional(),
  taxable: z.boolean().optional(),
  barcode: z.string().optional(),
  inventory_quantity: z.number().optional(),
});

export const UpdateVariantSchema = z
  .object({
    product_id: z.number().describe("Product ID"),
    variant_id: z.number().describe("Variant ID"),
    title: z.string().optional(),
    price: z.string().optional(),
    sku: z.string().optional(),
    position: z.number().optional(),
    inventory_policy: z.enum(["deny", "continue"]).optional(),
    compare_at_price: z.string().optional(),
    fulfillment_service: z.string().optional(),
    inventory_management: z.string().optional(),
    option1: z.string().optional(),
    option2: z.string().optional(),
    option3: z.string().optional(),
    grams: z.number().optional(),
    weight: z.number().optional(),
    weight_unit: z.enum(["kg", "g", "lb", "oz"]).optional(),
    requires_shipping: z.boolean().optional(),
    taxable: z.boolean().optional(),
    barcode: z.string().optional(),
    inventory_quantity: z.number().optional(),
  })
  .refine((data) => data.variant_id !== undefined, { message: "variant_id is required" });

export const DeleteVariantSchema = z.object({
  product_id: z.number().describe("Product ID"),
  variant_id: z.number().describe("Variant ID"),
});

// ─── Product Images ──────────────────────────────────────────────

export const ListImagesSchema = z.object({
  product_id: z.number().describe("Product ID"),
});

export const CreateImageSchema = z.object({
  product_id: z.number().describe("Product ID"),
  src: z.string().url().describe("Image URL"),
  alt: z.string().optional(),
  position: z.number().optional(),
});

export const DeleteImageSchema = z.object({
  product_id: z.number().describe("Product ID"),
  image_id: z.number().describe("Image ID"),
});

// ─── Collections ─────────────────────────────────────────────────

export const ListCollectionsSchema = z.object({
  ...PaginationMixin,
  ...FieldsMixin,
  ...HandleMixin,
});

export const GetCollectionSchema = z.object({
  collection_id: z.number().describe("Collection ID"),
  ...FieldsMixin,
});

export const CreateCollectionSchema = z.object({
  title: z.string().min(1).describe("Collection title"),
  body_html: z.string().optional().describe("Collection description (HTML)"),
  handle: z.string().optional().describe("Collection handle"),
  sort_order: z
    .enum(["alpha-asc", "alpha-desc", "best-selling", "created", "created-desc", "manual", "price-asc", "price-desc"])
    .default("manual")
    .describe("Sort order"),
  template_suffix: z.string().optional(),
  published: z.boolean().default(true),
  published_scope: z.enum(["web", "global"]).default("web"),
});

export const UpdateCollectionSchema = z
  .object({
    collection_id: z.number().describe("Collection ID"),
    title: z.string().optional(),
    body_html: z.string().optional(),
    handle: z.string().optional(),
    sort_order: z
      .enum(["alpha-asc", "alpha-desc", "best-selling", "created", "created-desc", "manual", "price-asc", "price-desc"])
      .optional(),
    template_suffix: z.string().optional(),
    published: z.boolean().optional(),
    published_scope: z.enum(["web", "global"]).optional(),
  })
  .refine((data) => data.collection_id !== undefined, { message: "collection_id is required" });

export const DeleteCollectionSchema = z.object({
  collection_id: z.number().describe("Collection ID"),
});

export const ListSmartCollectionsSchema = z.object({
  ...PaginationMixin,
  ...FieldsMixin,
  ...HandleMixin,
});

// ─── Smart Collections ───────────────────────────────────────────

export const CreateSmartCollectionSchema = z.object({
  title: z.string().min(1).describe("Smart collection title"),
  body_html: z.string().optional(),
  handle: z.string().optional(),
  sort_order: z
    .enum(["alpha-asc", "alpha-desc", "best-selling", "created", "created-desc", "manual", "price-asc", "price-desc"])
    .default("manual"),
  template_suffix: z.string().optional(),
  published: z.boolean().default(true),
  published_scope: z.enum(["web", "global"]).default("web"),
  rules: z
    .array(
      z.object({
        column: z.string().describe("Column to filter on"),
        relation: z
          .string()
          .describe(
            "Relation (equals, not_equals, greater_than, less_than, contains, not_contains, starts_with, ends_with)",
          ),
        condition: z.string().describe("Condition value"),
      }),
    )
    .min(1)
    .describe("Smart collection rules"),
  disjunctive: z.boolean().default(false).describe("Match all or any rules"),
});

export const UpdateSmartCollectionSchema = z
  .object({
    smart_collection_id: z.number().describe("Smart collection ID"),
    title: z.string().optional(),
    body_html: z.string().optional(),
    handle: z.string().optional(),
    sort_order: z.string().optional(),
    template_suffix: z.string().optional(),
    published: z.boolean().optional(),
    rules: z
      .array(
        z.object({
          column: z.string(),
          relation: z.string(),
          condition: z.string(),
        }),
      )
      .optional(),
    disjunctive: z.boolean().optional(),
  })
  .refine((data) => data.smart_collection_id !== undefined, { message: "smart_collection_id is required" });

// ─── Customers ───────────────────────────────────────────────────

export const ListCustomersSchema = z.object({
  ...PaginationMixin,
  ...DateRangeMixin,
  ...FieldsMixin,
  ...IdsMixin,
  ...HandleMixin,
  email: z.string().email().optional(),
  status: z.enum(["enabled", "disabled", "invited", "declined"]).optional(),
});

export const GetCustomerSchema = z.object({
  customer_id: z.number().describe("Customer ID"),
  ...FieldsMixin,
});

export const CreateCustomerSchema = z.object({
  email: z.string().email().describe("Customer email"),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  phone: z.string().optional(),
  verified_email: z.boolean().optional(),
  accepts_marketing: z.boolean().optional(),
  tags: z.string().optional(),
  note: z.string().optional(),
  tax_exempt: z.boolean().optional(),
  addresses: z
    .array(
      z.object({
        first_name: z.string().optional(),
        last_name: z.string().optional(),
        company: z.string().optional(),
        address1: z.string().optional(),
        address2: z.string().optional(),
        city: z.string().optional(),
        province: z.string().optional(),
        country: z.string().optional(),
        zip: z.string().optional(),
        phone: z.string().optional(),
        name: z.string().optional(),
        province_code: z.string().optional(),
        country_code: z.string().optional(),
        default: z.boolean().optional(),
      }),
    )
    .optional(),
  send_email_invite: z.boolean().optional(),
});

export const UpdateCustomerSchema = z
  .object({
    customer_id: z.number().describe("Customer ID"),
    email: z.string().email().optional(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    phone: z.string().optional(),
    verified_email: z.boolean().optional(),
    accepts_marketing: z.boolean().optional(),
    tags: z.string().optional(),
    note: z.string().optional(),
    tax_exempt: z.boolean().optional(),
    state: z.enum(["enabled", "disabled", "invited", "declined"]).optional(),
  })
  .refine((data) => data.customer_id !== undefined, { message: "customer_id is required" });

export const DeleteCustomerSchema = z.object({
  customer_id: z.number().describe("Customer ID"),
});

// ─── Orders ──────────────────────────────────────────────────────

export const ListOrdersSchema = z.object({
  ...PaginationMixin,
  ...DateRangeMixin,
  ...FieldsMixin,
  ...IdsMixin,
  status: z.enum(["open", "closed", "cancelled", "any"]).optional().describe("Order status"),
  financial_status: z
    .enum(["pending", "authorized", "partially_paid", "paid", "partially_refunded", "refunded", "voided", "any"])
    .optional(),
  fulfillment_status: z.enum(["fulfilled", "partial", "unfulfilled", "any"]).optional(),
});

export const GetOrderSchema = z.object({
  order_id: z.number().describe("Order ID"),
  ...FieldsMixin,
});

export const UpdateOrderSchema = z
  .object({
    order_id: z.number().describe("Order ID"),
    note: z.string().optional(),
    tags: z.string().optional(),
    note_attributes: z
      .array(
        z.object({
          name: z.string(),
          value: z.string(),
        }),
      )
      .optional(),
    email: z.string().email().optional(),
    customer: z
      .object({
        id: z.number(),
        email: z.string().email(),
        first_name: z.string(),
        last_name: z.string(),
      })
      .optional(),
    billing_address: z.record(z.unknown()).optional(),
    shipping_address: z.record(z.unknown()).optional(),
  })
  .refine((data) => data.order_id !== undefined, { message: "order_id is required" });

export const CancelOrderSchema = z
  .object({
    order_id: z.number().describe("Order ID"),
    reason: z.enum(["customer", "fraud", "inventory", "other"]).optional(),
    email: z.boolean().optional(),
    refund: z.boolean().optional(),
    amount: z.string().optional(),
    restock: z.boolean().optional(),
  })
  .refine((data) => data.order_id !== undefined, { message: "order_id is required" });

export const CloseOrderSchema = z
  .object({
    order_id: z.number().describe("Order ID"),
  })
  .refine((data) => data.order_id !== undefined, { message: "order_id is required" });

export const OpenOrderSchema = z
  .object({
    order_id: z.number().describe("Order ID"),
  })
  .refine((data) => data.order_id !== undefined, { message: "order_id is required" });

// ─── Order Fulfillments ──────────────────────────────────────────

export const ListFulfillmentsSchema = z.object({
  order_id: z.number().describe("Order ID"),
});

export const CreateFulfillmentSchema = z
  .object({
    order_id: z.number().describe("Order ID"),
    location_id: z.number().optional(),
    tracking_number: z.string().optional(),
    tracking_urls: z.array(z.string().url()).optional(),
    tracking_company: z.string().optional(),
    notify_customer: z.boolean().optional(),
    line_items: z
      .array(
        z.object({
          id: z.number(),
          quantity: z.number(),
        }),
      )
      .optional(),
    receipt: z
      .object({
        testcase: z.boolean(),
        authorization: z.string(),
      })
      .optional(),
  })
  .refine((data) => data.order_id !== undefined, { message: "order_id is required" });

// ─── Customers - Addresses ───────────────────────────────────────

export const ListCustomerAddressesSchema = z.object({
  customer_id: z.number().describe("Customer ID"),
});

export const CreateCustomerAddressSchema = z
  .object({
    customer_id: z.number().describe("Customer ID"),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    company: z.string().optional(),
    address1: z.string().optional(),
    address2: z.string().optional(),
    city: z.string().optional(),
    province: z.string().optional(),
    country: z.string().optional(),
    zip: z.string().optional(),
    phone: z.string().optional(),
    name: z.string().optional(),
    province_code: z.string().optional(),
    country_code: z.string().optional(),
    default: z.boolean().optional(),
  })
  .refine((data) => data.customer_id !== undefined, { message: "customer_id is required" });

// ─── Inventory ────────────────────────────────────────────────────

export const ListInventoryLevelsSchema = z.object({
  location_id: z.number().optional().describe("Filter by location ID"),
  inventory_item_ids: z.string().optional().describe("Comma-separated inventory item IDs"),
});

export const AdjustInventoryLevelSchema = z.object({
  location_id: z.number().describe("Location ID"),
  inventory_item_id: z.number().describe("Inventory item ID"),
  available_adjustment: z.number().describe("Adjustment amount (positive or negative)"),
});

export const SetInventoryLevelSchema = z.object({
  location_id: z.number().describe("Location ID"),
  inventory_item_id: z.number().describe("Inventory item ID"),
  available: z.number().min(0).describe("Available quantity"),
});

// ─── Locations ────────────────────────────────────────────────────

export const ListLocationsSchema = z.object({});

// ─── Metafields ──────────────────────────────────────────────────

export const ListMetafieldsSchema = z.object({
  metafield: z
    .object({
      namespace: z.string(),
      key: z.string(),
    })
    .optional(),
});

// ─── Webhooks ────────────────────────────────────────────────────

export const ListWebhooksSchema = z.object({});

export const CreateWebhookSchema = z.object({
  address: z.string().url().describe("Webhook URL"),
  topic: z.string().describe("Webhook topic (e.g., orders/create, products/update)"),
  format: z.enum(["json", "xml"]).default("json"),
  fields: z.array(z.string()).optional(),
  meta_fields_namespaces: z.array(z.string()).optional(),
});

export const DeleteWebhookSchema = z.object({
  webhook_id: z.number().describe("Webhook ID"),
});

// ─── Shop ────────────────────────────────────────────────────────

export const GetShopSchema = z.object({});

// ─── Generic ─────────────────────────────────────────────────────

export const GenericRequestSchema = z.object({
  method: z.enum(["GET", "POST", "PUT", "DELETE"]).default("GET"),
  path: z.string().describe("API path (e.g., 'products.json', 'orders/123.json')"),
  data: z.record(z.unknown()).optional().describe("Request body"),
  params: z.record(z.unknown()).optional().describe("Query parameters"),
});
