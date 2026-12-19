/**
 * Taxonomy tools (6): categories CRUD, tags CRUD
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { YoastClient } from "../api/client.js";
import {
  ListCategoriesSchema,
  GetCategorySchema,
  CreateCategorySchema,
  UpdateCategorySchema,
  DeleteCategorySchema,
  ListTagsSchema,
  GetTagSchema,
  CreateTagSchema,
  UpdateTagSchema,
  DeleteTagSchema,
} from "../schemas/index.js";

export function registerTaxonomyTools(server: McpServer, client: YoastClient): void {
  // ─── Categories ──────────────────────────────────────────────────

  // ─── 1. yoast_list_categories ───────────────────────────────────
  server.tool(
    "yoast_list_categories",
    "List WordPress categories with pagination, search, and filtering.",
    ListCategoriesSchema.shape,
    async (params) => {
      try {
        const validated = ListCategoriesSchema.parse(params);
        const categories = await client.listCategories(validated);
        return mcpSuccess(categories);
      } catch (error) {
        return mcpError(error, "yoast_list_categories");
      }
    },
  );

  // ─── 2. yoast_get_category ──────────────────────────────────────
  server.tool("yoast_get_category", "Get a specific category by ID.", GetCategorySchema.shape, async (params) => {
    try {
      const { category_id } = GetCategorySchema.parse(params);
      const category = await client.getCategory(category_id);
      return mcpSuccess(category);
    } catch (error) {
      return mcpError(error, "yoast_get_category");
    }
  });

  // ─── 3. yoast_create_category ────────────────────────────────────
  server.tool(
    "yoast_create_category",
    "Create a new WordPress category.",
    CreateCategorySchema.shape,
    async (params) => {
      try {
        const validated = CreateCategorySchema.parse(params);
        const category = await client.createCategory(validated);
        return mcpSuccess({
          ...category,
          message: `Category '${validated.name}' created`,
        });
      } catch (error) {
        return mcpError(error, "yoast_create_category");
      }
    },
  );

  // ─── 4. yoast_update_category ────────────────────────────────────
  server.tool("yoast_update_category", "Update an existing category.", UpdateCategorySchema.shape, async (params) => {
    try {
      const validated = UpdateCategorySchema.parse(params);
      const { category_id, ...data } = validated;
      const category = await client.updateCategory(category_id, data);
      return mcpSuccess({
        ...category,
        message: `Category ${category_id} updated`,
      });
    } catch (error) {
      return mcpError(error, "yoast_update_category");
    }
  });

  // ─── 4. yoast_delete_category ────────────────────────────────────
  server.tool("yoast_delete_category", "Delete a category by ID.", DeleteCategorySchema.shape, async (params) => {
    try {
      const { category_id, force } = DeleteCategorySchema.parse(params);
      await client.deleteCategory(category_id, force);
      return mcpSuccess({ message: `Category ${category_id} deleted` });
    } catch (error) {
      return mcpError(error, "yoast_delete_category");
    }
  });

  // ─── Tags ────────────────────────────────────────────────────────

  // ─── 5. yoast_list_tags ──────────────────────────────────────────
  server.tool(
    "yoast_list_tags",
    "List WordPress tags with pagination, search, and filtering.",
    ListTagsSchema.shape,
    async (params) => {
      try {
        const validated = ListTagsSchema.parse(params);
        const tags = await client.listTags(validated);
        return mcpSuccess(tags);
      } catch (error) {
        return mcpError(error, "yoast_list_tags");
      }
    },
  );

  // ─── 6. yoast_get_tag ────────────────────────────────────────────
  server.tool("yoast_get_tag", "Get a specific tag by ID.", GetTagSchema.shape, async (params) => {
    try {
      const validated = GetTagSchema.parse(params);
      const tag = await client.getTag(validated.tag_id);
      return mcpSuccess(tag);
    } catch (error) {
      return mcpError(error, "yoast_get_tag");
    }
  });

  // ─── 7. yoast_create_tag ─────────────────────────────────────────
  server.tool("yoast_create_tag", "Create a new WordPress tag.", CreateTagSchema.shape, async (params) => {
    try {
      const validated = CreateTagSchema.parse(params);
      const tag = await client.createTag(validated);
      return mcpSuccess({
        ...tag,
        message: `Tag '${validated.name}' created`,
      });
    } catch (error) {
      return mcpError(error, "yoast_create_tag");
    }
  });

  // ─── 8. yoast_update_tag ─────────────────────────────────────────
  server.tool("yoast_update_tag", "Update an existing tag.", UpdateTagSchema.shape, async (params) => {
    try {
      const validated = UpdateTagSchema.parse(params);
      const { tag_id, ...data } = validated;
      const tag = await client.updateTag(tag_id, data);
      return mcpSuccess({
        ...tag,
        message: `Tag ${tag_id} updated`,
      });
    } catch (error) {
      return mcpError(error, "yoast_update_tag");
    }
  });

  // ─── 9. yoast_delete_tag ─────────────────────────────────────────
  server.tool("yoast_delete_tag", "Delete a tag by ID.", DeleteTagSchema.shape, async (params) => {
    try {
      const { tag_id, force } = DeleteTagSchema.parse(params);
      await client.deleteTag(tag_id, force);
      return mcpSuccess({ message: `Tag ${tag_id} deleted` });
    } catch (error) {
      return mcpError(error, "yoast_delete_tag");
    }
  });
}
