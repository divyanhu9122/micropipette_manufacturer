export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Staff write the catalogue text. Escaping "<" stops it closing the tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
