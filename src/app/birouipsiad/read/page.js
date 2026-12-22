import StandaloneReader from "./standalone-reader";
import { bookMetadata } from "../share";

export const metadata = bookMetadata({
  title: "Birouïpsiad · Book One",
  description: "Read the first 178 pages of Birouïpsiad by Liston Pope and Nora Astorga, in the original layout or as plain text.",
  reader: true,
});

export default function ReadPage() {
  return <StandaloneReader />;
}
