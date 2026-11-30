import Link from "next/link";
import Footer from "./components/footer";
import Nav from "./components/nav";
import PostTopics from "./components/post-topics";
import { getAllPosts } from "./lib/posts";

const bringUpUrl = "/laser#power-and-first-firmware";
const photoSizes = "(min-width: 1072px) 504px, (min-width: 640px) calc((100vw - 64px) / 2), calc(100vw - 32px)";
const tapeRoutingImage = "/images/tape/ddr3-routing.webp";
const tapeBoardImage = "/images/tape/tape-pcb.webp";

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
          <TapePhoto />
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

function TapePhoto() {
  return (
    <figure>
      <a
        href={tapeRoutingImage}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4"
        aria-label="View the full-resolution TAPE DDR3 routing close-up"
      >
        <img
          src="/images/tape/ddr3-routing-1080.webp"
          srcSet={`/images/tape/ddr3-routing-560.webp 560w, /images/tape/ddr3-routing-1080.webp 1080w, ${tapeRoutingImage} 1728w`}
          sizes={photoSizes}
          width="1728"
          height="1600"
          decoding="async"
          alt="KiCad PCB Editor close-up of the DDR3 fanout between the memory footprint and the U7 FPGA on the TAPE board."
          className="block aspect-[27/25] w-full"
        />
      </a>
      <figcaption className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-muted">
        <span>Learning to route DDR3 while waiting on laser revision.</span>
        <a href={tapeBoardImage} className="underline">Full TAPE board ↗</a>
      </figcaption>
    </figure>
  );
}
