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

        <section aria-label="Latest writing" className="grid items-start gap-x-8 gap-y-4 sm:grid-cols-2">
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

        <div className="mt-8 grid items-start gap-x-8 gap-y-10 border-t border-line pt-8 sm:grid-cols-2">
          <LaserPhoto />
          <TapeGallery />
        </div>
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
          loading="lazy"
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

const tapeDetails = [
  {
    file: "fpga-memory-layout",
    caption: "FPGA fanout",
    alt: "Eight KiCad copper layers overlaid across the DDR3L memory on the left and the Artix-7 ball grid on the right.",
  },
  {
    file: "m2-pcie-routing",
    caption: "PCIe pairs",
    alt: "Paired traces cross several copper layers on their way to the keyed M.2 edge connector.",
  },
  {
    file: "m2-assembly",
    caption: "3D assembly",
    alt: "An oblique KiCad render of the full card, with the Artix-7 between the gold M.2 fingers and the DDR3L memory.",
  },
];

function TapeImage({ file, alt, detail = false }) {
  const base = `/images/tape/${file}`;
  const previewWidth = detail ? 600 : 1080;
  const sizes = detail
    ? "(min-width: 1072px) 160px, (min-width: 640px) calc((100vw - 112px) / 6), calc((100vw - 56px) / 3)"
    : photoSizes;

  return (
    <a href={`${base}-2400.webp`} className="block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-4">
      <img
        src={`${base}-${previewWidth}.webp`}
        srcSet={`${base}-${previewWidth}.webp ${previewWidth}w, ${base}-2400.webp 2400w`}
        sizes={sizes}
        width="2400"
        height="1600"
        loading="lazy"
        decoding="async"
        alt={alt}
        className="block h-auto w-full"
      />
    </a>
  );
}

function TapeGallery() {
  return (
    <section id="tape-gallery" aria-labelledby="tape-heading" className="scroll-mt-20">
      <TapeImage
        file="ddr3-copper"
        alt="Gold pads enter from opposite corners against dark green. Teal and amber traces bend into tight meanders between the two ball grids."
      />
      <h2 id="tape-heading" className="mt-3 text-lg font-medium">TAPE accelerator</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        I’m routing an eight-layer M.2 card for ternary inference. This KiCad detail shows four signal layers between the DDR3L memory and the Artix-7 FPGA.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {tapeDetails.map(({ file, caption, alt }) => (
          <figure key={file}>
            <TapeImage file={file} alt={alt} detail />
            <figcaption className="mt-2 text-sm text-muted">{caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
