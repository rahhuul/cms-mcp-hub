/**
 * Product tools (12): list, get, create, update, delete, variants, images
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ShopifyClient } from "../api/client.js";
import {
  ListProductsSchema,
  GetProductSchema,
  CreateProductSchema,
  UpdateProductSchema,
  DeleteProductSchema,
  ListVariantsSchema,
  GetVariantSchema,
  CreateVariantSchema,
  UpdateVariantSchema,
  DeleteVariantSchema,
  ListImagesSchema,
  CreateImageSchema,
  DeleteImageSchema,
} from "../schemas/index.js";

export function registerProductTools(server: McpServer, client: ShopifyClient): void {
  // ─── 1. shopify_list_products ─────────────────────────────────────
  server.tool(
    "shopify_list_products",
    "List products with filtering, pagination, and field selection. Supports filtering by status, vendor, product type, and collection.",
    ListProductsSchema.shape,
    async (params) => {
      try {
        const validated = ListProductsSchema.parse(params);
        const result = await client.listProducts(validated);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_products");
      }
    },
  );

  // ─── 2. shopify_get_product ───────────────────────────────────────
  server.tool(
    "shopify_get_product",
    "Get a single product by ID with optional field selection.",
    GetProductSchema.shape,
    async (params) => {
      try {
        const { product_id, fields } = GetProductSchema.parse(params);
        const product = await client.getProduct(product_id, fields);
        return mcpSuccess(product);
      } catch (error) {
        return mcpError(error, "shopify_get_product");
      }
    },
  );

  // ─── 3. shopify_create_product ────────────────────────────────────
  server.tool(
    "shopify_create_product",
    "Create a new product with variants, options, and images. Returns the created product.",
    CreateProductSchema.shape,
    async (params) => {
      try {
        const validated = CreateProductSchema.parse(params);
        const product = await client.createProduct(validated);
        return mcpSuccess({
          ...product,
          message: `Product '${product.title}' created`,
        });
      } catch (error) {
        return mcpError(error, "shopify_create_product");
      }
    },
  );

  // ─── 4. shopify_update_product ────────────────────────────────────
  server.tool(
    "shopify_update_product",
    "Update an existing product. Supports partial updates including variants, options, and images.",
    UpdateProductSchema.shape,
    async (params) => {
      try {
        const validated = UpdateProductSchema.parse(params);
        const { product_id, ...data } = validated;
        const product = await client.updateProduct(product_id, data);
        return mcpSuccess({
          ...product,
          message: `Product ${product_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "shopify_update_product");
      }
    },
  );

  // ─── 5. shopify_delete_product ────────────────────────────────────
  server.tool(
    "shopify_delete_product",
    "Delete a product by ID. This action is irreversible.",
    DeleteProductSchema.shape,
    async (params) => {
      try {
        const { product_id } = DeleteProductSchema.parse(params);
        await client.deleteProduct(product_id);
        return mcpSuccess({ message: `Product ${product_id} deleted` });
      } catch (error) {
        return mcpError(error, "shopify_delete_product");
      }
    },
  );

  // ─── 6. shopify_list_variants ─────────────────────────────────────
  server.tool(
    "shopify_list_variants",
    "List all variants for a specific product.",
    ListVariantsSchema.shape,
    async (params) => {
      try {
        const { product_id } = ListVariantsSchema.parse(params);
        const result = await client.listVariants(product_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_variants");
      }
    },
  );

  // ─── 7. shopify_get_variant ───────────────────────────────────────
  server.tool(
    "shopify_get_variant",
    "Get a specific product variant by ID.",
    GetVariantSchema.shape,
    async (params) => {
      try {
        const { product_id, variant_id } = GetVariantSchema.parse(params);
        const variant = await client.getVariant(product_id, variant_id);
        return mcpSuccess(variant);
      } catch (error) {
        return mcpError(error, "shopify_get_variant");
      }
    },
  );

  // ─── 8. shopify_create_variant ────────────────────────────────────
  server.tool(
    "shopify_create_variant",
    "Create a new variant for a product.",
    CreateVariantSchema.shape,
    async (params) => {
      try {
        const validated = CreateVariantSchema.parse(params);
        const { product_id, ...data } = validated;
        const variant = await client.createVariant(product_id, data);
        return mcpSuccess({
          ...variant,
          message: `Variant created for product ${product_id}`,
        });
      } catch (error) {
        return mcpError(error, "shopify_create_variant");
      }
    },
  );

  // ─── 9. shopify_update_variant ────────────────────────────────────
  server.tool(
    "shopify_update_variant",
    "Update an existing product variant.",
    UpdateVariantSchema.shape,
    async (params) => {
      try {
        const validated = UpdateVariantSchema.parse(params);
        const { product_id, variant_id, ...data } = validated;
        const variant = await client.updateVariant(product_id, variant_id, data);
        return mcpSuccess({
          ...variant,
          message: `Variant ${variant_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "shopify_update_variant");
      }
    },
  );

  // ─── 10. shopify_delete_variant ───────────────────────────────────
  server.tool(
    "shopify_delete_variant",
    "Delete a product variant by ID.",
    DeleteVariantSchema.shape,
    async (params) => {
      try {
        const { product_id, variant_id } = DeleteVariantSchema.parse(params);
        await client.deleteVariant(product_id, variant_id);
        return mcpSuccess({ message: `Variant ${variant_id} deleted` });
      } catch (error) {
        return mcpError(error, "shopify_delete_variant");
      }
    },
  );

  // ─── 11. shopify_list_images ──────────────────────────────────────
  server.tool(
    "shopify_list_images",
    "List all images for a specific product.",
    ListImagesSchema.shape,
    async (params) => {
      try {
        const { product_id } = ListImagesSchema.parse(params);
        const result = await client.listImages(product_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_images");
      }
    },
  );

  // ─── 12. shopify_create_image ─────────────────────────────────────
  server.tool("shopify_create_image", "Add an image to a product.", CreateImageSchema.shape, async (params) => {
    try {
      const validated = CreateImageSchema.parse(params);
      const { product_id, ...data } = validated;
      const image = await client.createImage(product_id, data);
      return mcpSuccess({
        ...image,
        message: `Image added to product ${product_id}`,
      });
    } catch (error) {
      return mcpError(error, "shopify_create_image");
    }
  });

  // ─── 13. shopify_delete_image ─────────────────────────────────────
  server.tool("shopify_delete_image", "Delete a product image by ID.", DeleteImageSchema.shape, async (params) => {
    try {
      const { product_id, image_id } = DeleteImageSchema.parse(params);
      await client.deleteImage(product_id, image_id);
      return mcpSuccess({ message: `Image ${image_id} deleted` });
    } catch (error) {
      return mcpError(error, "shopify_delete_image");
    }
  });
}
