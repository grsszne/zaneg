import BookSplat from "./book-splat";
import { bookMetadata } from "./share";
import BookExplorer from "./book-explorer";
import Footer from "../components/footer";
import Nav from "../components/nav";
import { getPostBySlug } from "../lib/posts";
import pages from "./book/pages.json";
import "./book/pages.css";
import styles from "./page.module.css";

export function generateMetadata() {
  const { title, description } = getPostBySlug("birouipsiad");
  return bookMetadata({ title, description });
}

export default function Birouipsiad() {
  const post = getPostBySlug("birouipsiad");
  const html = post.html.replace(/<!-- book-page:(\w+) -->/g, (_, folio) => {
    const page = pages.find(item => item.p === folio);
    return `<div class="${styles.leaf}" style="width:100%">${page.html}</div>`;
  });

  return (
    <>
      <Nav />
      <BookExplorer>
        <article>
          <h1 className="text-4xl font-medium leading-tight sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted">{post.description}</p>
          <BookSplat />
          <div className={`markdown-post mt-10 ${styles.prose}`} dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </BookExplorer>
      <Footer />
    </>
  );
}
