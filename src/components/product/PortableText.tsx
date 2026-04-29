import type { PortableTextBlock } from "@/lib/sanity";

/**
 * Renderer minimalista de Portable Text (sem dependência externa).
 * Suporta blocos de texto com decorators básicos (strong, em) e estilos h3/blockquote.
 */
interface Span {
  _type: "span";
  _key: string;
  text: string;
  marks?: string[];
}

interface Block extends PortableTextBlock {
  _type: "block";
  style?: string;
  children?: Span[];
  markDefs?: Array<{ _key: string; _type: string; href?: string }>;
}

function renderSpan(span: Span, markDefs: Block["markDefs"] = []) {
  let node: React.ReactNode = span.text;
  for (const mark of span.marks ?? []) {
    if (mark === "strong") node = <strong className="font-medium text-ink">{node}</strong>;
    else if (mark === "em") node = <em className="italic">{node}</em>;
    else {
      const def = markDefs?.find((m) => m._key === mark);
      if (def?._type === "link" && def.href) {
        node = (
          <a href={def.href} className="underline decoration-brass underline-offset-4 hover:text-brass">
            {node}
          </a>
        );
      }
    }
  }
  return <span key={span._key}>{node}</span>;
}

export const PortableText = ({ value }: { value?: PortableTextBlock[] }) => {
  if (!value?.length) return null;

  return (
    <div className="space-y-4">
      {value.map((b) => {
        if (b._type !== "block") return null;
        const block = b as Block;
        const children = (block.children ?? []).map((c) => renderSpan(c, block.markDefs));
        const style = block.style ?? "normal";

        if (style === "h3") {
          return (
            <h3 key={block._key} className="font-serif text-xl text-ink">
              {children}
            </h3>
          );
        }
        if (style === "blockquote") {
          return (
            <blockquote key={block._key} className="border-l-2 border-brass pl-4 italic text-ink/70">
              {children}
            </blockquote>
          );
        }
        return (
          <p key={block._key} className="text-ink/80">
            {children}
          </p>
        );
      })}
    </div>
  );
};
