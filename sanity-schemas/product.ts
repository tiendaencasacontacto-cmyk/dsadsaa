import { defineType, defineField, defineArrayMember } from "sanity";

/**
 * Mondez — Documento "Produto"
 * Cole este ficheiro em /schemas/product.ts no seu Sanity Studio
 * e exporte-o em /schemas/index.ts (schemaTypes array).
 */
export const product = defineType({
  name: "product",
  title: "Produto",
  type: "document",
  groups: [
    { name: "main", title: "Principal", default: true },
    { name: "media", title: "Mídia" },
    { name: "details", title: "Detalhes" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Nome do Produto",
      type: "string",
      group: "main",
      validation: (R) => R.required().min(2).max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      group: "main",
      options: { source: "name", maxLength: 96 },
      validation: (R) => R.required(),
    }),
    defineField({
      name: "price",
      title: "Preço (R$)",
      type: "number",
      group: "main",
      validation: (R) => R.min(0),
    }),
    defineField({
      name: "promotionalPrice",
      title: "Preço promocional (R$)",
      description: "Opcional. Se preenchido, será exibido como preço atual e o original riscado.",
      type: "number",
      group: "main",
      validation: (R) => R.min(0),
    }),
    defineField({
      name: "description",
      title: "Descrição",
      type: "array",
      group: "main",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Subtítulo", value: "h3" },
            { title: "Citação", value: "blockquote" },
          ],
          marks: {
            decorators: [
              { title: "Negrito", value: "strong" },
              { title: "Itálico", value: "em" },
            ],
          },
        }),
      ],
    }),
    defineField({
      name: "gallery",
      title: "Galeria de imagens",
      type: "array",
      group: "media",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Texto alternativo (SEO)",
              type: "string",
              validation: (R) =>
                R.required().error("Descreva a imagem para acessibilidade e SEO."),
            }),
          ],
        }),
      ],
      validation: (R) => R.min(1).error("Adicione ao menos 1 imagem."),
    }),
    defineField({
      name: "videoUrl",
      title: "URL do vídeo",
      description: "YouTube, Vimeo ou MP4 direto. Opcional.",
      type: "url",
      group: "media",
    }),
    defineField({
      name: "specifications",
      title: "Especificações técnicas",
      type: "array",
      group: "details",
      of: [
        defineArrayMember({
          type: "object",
          name: "spec",
          fields: [
            defineField({ name: "key", title: "Atributo", type: "string", validation: (R) => R.required() }),
            defineField({ name: "value", title: "Valor", type: "string", validation: (R) => R.required() }),
          ],
          preview: {
            select: { title: "key", subtitle: "value" },
          },
        }),
      ],
    }),
    defineField({
      name: "shippingInfo",
      title: "Informações de frete",
      type: "text",
      rows: 3,
      group: "details",
    }),
    defineField({
      name: "relatedProducts",
      title: "Produtos relacionados",
      type: "array",
      group: "details",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "product" }],
        }),
      ],
      validation: (R) => R.max(8),
    }),
    defineField({
      name: "seoTitle",
      title: "Título SEO",
      description: "Se vazio, usa o nome do produto.",
      type: "string",
      group: "seo",
      validation: (R) => R.max(70),
    }),
    defineField({
      name: "seoDescription",
      title: "Descrição SEO",
      description: "Se vazio, usa a descrição padrão.",
      type: "text",
      rows: 3,
      group: "seo",
      validation: (R) => R.max(170),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "price", media: "gallery.0" },
    prepare({ title, subtitle, media }) {
      return {
        title,
        subtitle: subtitle ? `R$ ${Number(subtitle).toLocaleString("pt-BR")}` : "Sem preço",
        media,
      };
    },
  },
});
