import { useEffect, useState } from "react";
import { WORKSHOP_URL } from "../data/seo";

/*
 * Blog articles, written in the workshop (Website > Blogs, status Published).
 * On the live site blog.php puts them in the page; otherwise they are fetched once.
 */
export type Post = {
  id: number;
  title: string;
  summary: string;
  body: string; // Markdown
  url: string;
  created_at?: string;
  updated_at: string;
};

export const postDate = (post: Post) => post.created_at ?? post.updated_at;

/** Address of an article. The same rule is in public/posts.php. */
export function postSlug(post: Post) {
  const words = post.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return `${words.slice(0, 60).replace(/-+$/, "")}-${post.id}`.replace(/^-+/, "");
}

/** Articles without a text of their own only link to another site, e.g. Medium. */
export const linksOut = (post: Post) => post.body.trim() === "" && post.url !== "";

export const readingMinutes = (post: Post) => Math.max(1, Math.round(post.body.split(/\s+/).length / 220));

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** First picture of an article, used on the blog page. */
export const postImage = (post: Post) => post.body.match(/!\[[^\]]*\]\((https?:\/\/[^)\s]+|\/[^)\s]+)/)?.[1];

let loading: Promise<Post[]> | undefined;

async function load(): Promise<Post[]> {
  const inPage = document.getElementById("blog-posts")?.textContent;
  let posts: Post[] = inPage ? JSON.parse(inPage) : [];
  if (!inPage) {
    const answer = await fetch(`${WORKSHOP_URL}/api/v1/content?type=blog`);
    if (!answer.ok) throw new Error(`Blog articles: ${answer.status}`);
    posts = (await answer.json()).items;
  }
  // Only in the preview build, to show the layout before the first article exists
  if (import.meta.env.VITE_SAMPLE_POSTS && posts.length === 0) posts = (await import("../data/samplePosts")).default;
  return posts.sort((a, b) => postDate(b).localeCompare(postDate(a)) || b.id - a.id);
}

/** `posts` is undefined while loading. */
export function usePosts() {
  const [state, setState] = useState<{ posts?: Post[]; failed: boolean }>({ failed: false });
  useEffect(() => {
    let gone = false;
    loading ??= load();
    loading.then(
      (posts) => !gone && setState({ posts, failed: false }),
      () => {
        loading = undefined; // the next visit tries again
        if (!gone) setState({ failed: true });
      },
    );
    return () => {
      gone = true;
    };
  }, []);
  return state;
}
