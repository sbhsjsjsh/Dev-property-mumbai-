interface JsonLdProps {
  data: Record<string, unknown>;
}

export default function JsonLd({ data }: JsonLdProps) {
  const safeJson = JSON.stringify(data).replace(/</g, '\\u003c');
  return (
    <script
      type="application/ld+json"
      // Safe serialized JSON-LD structured data with `<` escaped to prevent script breakout
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
