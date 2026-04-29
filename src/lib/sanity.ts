import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";

// Mondez Catálogo Sanity project
export const SANITY_PROJECT_ID = "1gsugl54";
export const SANITY_DATASET = "production";

export const sanityClient = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: "2024-01-01",
  useCdn: true,
});

const builder = imageUrlBuilder(sanityClient);

type SanityImageSource = Parameters<ReturnType<typeof imageUrlBuilder>["image"]>[0];

export function urlFor(source: SanityImageSource) {
  return builder.image(source).auto("format");
}

// ---------- Types ----------
export interface SanityImage {
  _key?: string;
  asset: { _ref: string; _type: "reference" };
  alt?: string;
  hotspot?: { x: number; y: number };
}

export interface PortableTextBlock {
  _type: string;
  _key: string;
  [k: string]: unknown;
}

export interface Specification {
  _key?: string;
  key: string;
  value: string;
}

export interface RelatedProductRef {
  _id: string;
  name: string;
  slug: { current: string };
  price?: number;
  promotionalPrice?: number;
  mainImage?: SanityImage;
}

export interface Product {
  _id: string;
  name: string;
  slug: { current: string };
  price?: number;
  promotionalPrice?: number;
  description?: PortableTextBlock[];
  gallery?: SanityImage[];
  videoUrl?: string;
  specifications?: Specification[];
  shippingInfo?: string;
  relatedProducts?: RelatedProductRef[];
  seoTitle?: string;
  seoDescription?: string;
}

// ---------- Queries ----------
export const PRODUCT_BY_SLUG_QUERY = /* groq */ `
*[_type == "product" && slug.current == $slug][0]{
  _id,
  name,
  slug,
  price,
  promotionalPrice,
  description,
  gallery[]{ _key, asset, alt, hotspot },
  videoUrl,
  specifications[]{ _key, key, value },
  shippingInfo,
  seoTitle,
  seoDescription,
  "relatedProducts": relatedProducts[]->{
    _id,
    name,
    slug,
    price,
    promotionalPrice,
    "mainImage": gallery[0]{ asset, alt }
  }
}
`;
