/**
 * Type definitions for Yoast SEO REST API
 */

export interface YoastConfig {
  siteUrl: string;
  username?: string;
  password?: string;
  accessToken?: string;
}

export interface YoastSeoHead {
  html: string;
  json: YoastSeoHeadJson;
  status: number;
}

export interface YoastSeoHeadJson {
  title?: string;
  description?: string;
  robots?: {
    index?: string;
    follow?: string;
    "max-snippet"?: string;
    "max-image-preview"?: string;
    "max-video-preview"?: string;
  };
  canonical?: string;
  og_locale?: string;
  og_type?: string;
  og_title?: string;
  og_description?: string;
  og_url?: string;
  og_site_name?: string;
  article_publisher?: string;
  article_author?: string;
  article_published_time?: string;
  article_modified_time?: string;
  og_image?: Array<{
    width?: number;
    height?: number;
    url?: string;
    type?: string;
  }>;
  author?: string;
  twitter_card?: string;
  twitter_creator?: string;
  twitter_site?: string;
  twitter_misc?: Record<string, string>;
  schema?: {
    "@context": string;
    "@graph": Array<Record<string, unknown>>;
  };
}

export interface YoastPostMeta {
  // Analysis scores
  _yoast_wpseo_linkdex?: string;
  _yoast_wpseo_content_score?: string;
  _yoast_wpseo_inclusive_language_score?: string;
  _yoast_wpseo_seo_title_score?: string;
  _yoast_wpseo_meta_description_score?: string;

  // Advanced
  _yoast_wpseo_meta_robots_noindex?: string;
  _yoast_wpseo_meta_robots_nofollow?: string;
  _yoast_wpseo_meta_robots_adv?: string;
  _yoast_wpseo_bctitle?: string;
  _yoast_wpseo_canonical?: string;
  _yoast_wpseo_redirect?: string;

  // Social
  _yoast_wpseo_opengraph_title?: string;
  _yoast_wpseo_opengraph_description?: string;
  _yoast_wpseo_opengraph_image?: string;
  _yoast_wpseo_opengraph_image_id?: string;
  _yoast_wpseo_twitter_title?: string;
  _yoast_wpseo_twitter_description?: string;
  _yoast_wpseo_twitter_image?: string;
  _yoast_wpseo_twitter_image_id?: string;

  // Schema
  _yoast_wpseo_schema_page_type?: string;
  _yoast_wpseo_schema_article_type?: string;

  // Primary term
  _yoast_wpseo_primary_category?: string;
  _yoast_wpseo_primary_tag?: string;
}

export interface YoastPost {
  id: number;
  date: string;
  date_gmt: string;
  guid: { rendered: string };
  modified: string;
  modified_gmt: string;
  slug: string;
  status: "publish" | "draft" | "pending" | "private";
  type: string;
  link: string;
  title: { rendered: string };
  content: { rendered: string; protected: boolean };
  excerpt: { rendered: string; protected: boolean };
  author: number;
  featured_media: number;
  comment_status: string;
  ping_status: string;
  sticky: boolean;
  template: string;
  format: string;
  meta: YoastPostMeta;
  categories: number[];
  tags: number[];
  yoast_head?: string;
  yoast_head_json?: YoastSeoHeadJson;
  _links: Record<string, Array<{ href: string }>>;
}

export interface YoastTerm {
  id: number;
  count: number;
  description: string;
  link: string;
  name: string;
  slug: string;
  taxonomy: string;
  parent: number;
  meta: Record<string, string>;
  _links: Record<string, Array<{ href: string }>>;
}

export interface YoastUser {
  id: number;
  name: string;
  url: string;
  description: string;
  link: string;
  slug: string;
  avatar_urls: Record<string, string>;
  meta: Record<string, string>;
  _links: Record<string, Array<{ href: string }>>;
}

export interface YoastCollectionResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface YoastQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  orderby?: "date" | "modified" | "title" | "id" | "slug" | "include" | "comment_count";
  order?: "asc" | "desc";
  include?: string;
  exclude?: string;
  status?: "publish" | "draft" | "pending" | "private" | "any";
  categories?: string;
  tags?: string;
  author?: string;
  categories_exclude?: string;
  tags_exclude?: string;
  author_exclude?: string;
  before?: string;
  after?: string;
  offset?: number;
  slug?: string;
  _fields?: string;
}
