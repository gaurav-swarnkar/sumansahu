import type { Post } from "../lib/posts";
import cover from "../assets/images/projects/study-planner/sections/solution/recovery-3.webp";

/* Placeholder articles for the preview site only (VITE_SAMPLE_POSTS). Never in the live build. */
const filler = `This is placeholder text to show how an article looks. The real one is written in the workshop.

## A heading inside the article

A paragraph can hold **bold words**, *italic words* and [links](https://sumansahu.in). Leave an empty line between paragraphs.

- A short list item
- Another one

> A quote stands apart like this.

![Sample picture](${cover})

### A smaller heading

1. Numbered steps work too
2. As many as needed
`;

const samplePosts: Post[] = [
  { id: 9003, title: "Sample: your newest article goes here", summary: "A short line about the article, shown under its title and in Google.", body: filler, url: "", updated_at: "2026-12-31T06:00:00Z" },
  { id: 9002, title: "Sample: an older article", summary: "Older articles are listed below the newest one.", body: filler.replace(/!\[.*\n/, ""), url: "", updated_at: "2026-12-20T06:00:00Z" },
  { id: 9001, title: "Sample: an article that lives on Medium", summary: "With a link and no text, it opens the other site.", body: "", url: "https://medium.com/@2013sumansahu", updated_at: "2026-12-10T06:00:00Z" },
];

export default samplePosts;
