export function bookMetadata({ title, description, reader = false }) {
  const base = "https://www.zgro.net";
  const url = base + (reader ? "/birouipsiad/read" : "/birouipsiad");
  const image = {
    url: base + "/models/birouipsiad/" + (reader ? "open-card.jpg" : "closed-card.jpg"),
    width: 1200,
    height: 630,
    alt: reader ? "Birouïpsiad open on a table" : "The cover of Birouïpsiad, Book One",
  };

  return {
    title, description,
    alternates: { canonical: url },
    robots: reader ? { index: false, follow: false } : undefined,
    openGraph: { title, description, url, type: reader ? "website" : "article", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
