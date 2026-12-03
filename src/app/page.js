import Link from "next/link";
import Footer from "./components/footer";
import Nav from "./components/nav";
import PostTopics from "./components/post-topics";
import { getAllPosts } from "./lib/posts";

const bringUpUrl = "/laser#power-and-first-firmware";
const photoSizes = "(min-width: 1072px) 504px, (min-width: 640px) calc((100vw - 64px) / 2), calc(100vw - 32px)";

const title = "Zane Grosse | zgro.net";
const description = "Projects and notes by Zane Grosse on electronics, optical communication, FPGAs, and language models.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "https://www.zgro.net/" },
  openGraph: {
    title,
    description,
    url: "https://www.zgro.net/",
    siteName: "zgro.net",
    type: "website",
  },
  twitter: { card: "summary", title, description },
};

export default function Home() {
  const posts = getAllPosts();

  return (
    <>
      <Nav />
      <main className="container-wide min-h-screen py-12 sm:py-16">
        <h1 className="mb-7 text-4xl font-medium leading-tight sm:mb-9 sm:text-5xl">
          Zane Grosse
        </h1>

        <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
          <LaserPhoto />
          <TapeLayoutPhoto />
        </div>

        <section aria-label="Latest writing" className="mt-12 grid items-start gap-x-8 gap-y-4 sm:mt-14 sm:grid-cols-2">
          {posts.map((post) => (
            <article key={post.slug} className="min-w-0 border-t border-line">
              <Link href={post.url} className="group block py-6">
                <div className="mb-3 text-sm text-muted">
                  <time>{post.date}</time>
                </div>
                <h2 className="text-2xl font-medium leading-snug group-hover:underline">
                  {post.title}
                </h2>
                <p className="mt-3 max-w-2xl leading-7 text-muted">
                  {post.description}
                </p>
                <PostTopics topics={post.topics} />
              </Link>
            </article>
          ))}
        </section>

        <TapeGallery />
      </main>
      <Footer />
    </>
  );
}

function LaserPhoto() {
  return (
    <figure>
      <Link
        href={bringUpUrl}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4"
        aria-label="Read the STM32 board bring-up notes"
      >
        <img
          src="/images/laser/bring-up/stm32-first-program-1080.webp"
          srcSet="/images/laser/bring-up/stm32-first-program-1080.webp 1080w, /images/laser/bring-up/stm32-first-program-2160.webp 2160w"
          sizes={photoSizes}
          width="1080"
          height="1440"
          fetchPriority="high"
          decoding="async"
          alt="An STM32F723 board being programmed beside a laptop, with programming leads and a USB-C cable connected, illuminated by warm sunlight."
          className="block aspect-[27/25] w-full object-cover object-[center_55%]"
        />
      </Link>
      <figcaption className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-muted">
        <span>First firmware on my STM32F723 board.</span>
        <Link href={bringUpUrl} className="underline">Bring-up notes ↗</Link>
      </figcaption>
    </figure>
  );
}

function TapeLayoutPhoto() {
  return (
    <figure>
      <a href="/images/tape/board-layout-2160.webp" className="block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-4">
        <img
          src="/images/tape/board-layout-1080.webp"
          srcSet="/images/tape/board-layout-1080.webp 1080w, /images/tape/board-layout-2160.webp 2160w"
          sizes={photoSizes}
          width="1080"
          height="1000"
          decoding="async"
          alt="Upright KiCad views of TAPE in the standard layer colors. The entire M.2 card is at left and the DDR3L and FPGA footprints are enlarged at right."
          className="block h-auto w-full"
        />
      </a>
    </figure>
  );
}

const tapePrints = [
  {
    file: "ddr3-copper",
    alt: "Gold pad grids enter from opposite corners. Amber and teal traces weave between them on a deep green ground.",
  },
  {
    file: "ddr3-data-fanout",
    alt: "Parallel traces double back at the lower left. Cream pads and blue and coral traces sweep across indigo.",
  },
  {
    file: "ddr3-address-fanout",
    alt: "A diagonal band of traces crosses a field of cream pads on plum. Small repeating turns gather near the lower edge.",
  },
];

const tapeDetails = [
  {
    file: "fpga-memory-layout",
    alt: "Eight KiCad copper layers overlaid across the DDR3L memory on the left and the Artix-7 ball grid on the right.",
  },
  {
    file: "m2-pcie-routing",
    alt: "Paired traces cross several copper layers on their way to the keyed M.2 edge connector.",
  },
  {
    file: "m2-assembly",
    alt: "An oblique KiCad render of the full card, with the Artix-7 between the gold M.2 fingers and the DDR3L memory.",
  },
];

const printSizes = "(min-width: 1072px) 339px, (min-width: 640px) calc((100vw - 56px) / 3), calc((100vw - 32px) * 0.78)";

function TapeFigure({ image, print = false }) {
  const { file, alt } = image;
  const base = `/images/tape/${file}`;
  const previewWidth = print ? 1080 : 600;

  return (
    <figure className="min-w-0 snap-start">
      <a href={`${base}-2400.webp`} className="block cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2">
        <img
          src={`${base}-${previewWidth}.webp`}
          srcSet={print ? `${base}-540.webp 540w, ${base}-1080.webp 1080w, ${base}-2400.webp 2400w` : undefined}
          sizes={print ? printSizes : undefined}
          width={previewWidth}
          height={print ? 720 : 400}
          loading="lazy"
          decoding="async"
          alt={alt}
          className="block h-auto w-full"
        />
      </a>
    </figure>
  );
}

function TapeGallery() {
  return (
    <section id="tape-gallery" aria-labelledby="tape-heading" className="mt-8 min-w-0 scroll-mt-20 border-t border-line pt-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="tape-heading" className="text-lg font-medium">TAPE copper layers</h2>
        <a href="/images/tape/ddr3-triptych.webp" className="text-sm text-muted underline">View triptych</a>
      </div>
      <div className="mt-4 grid grid-flow-col auto-cols-[78%] snap-x snap-proximity gap-3 overflow-x-auto pb-2 sm:grid-flow-row sm:auto-cols-auto sm:grid-cols-3 sm:overflow-visible sm:pb-0">
        {tapePrints.map((image) => <TapeFigure key={image.file} image={image} print />)}
      </div>
      <details className="mt-4 text-sm text-muted">
        <summary className="w-fit cursor-pointer">Layout and assembly views</summary>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {tapeDetails.map((image) => <TapeFigure key={image.file} image={image} />)}
        </div>
      </details>
    </section>
  );
}
