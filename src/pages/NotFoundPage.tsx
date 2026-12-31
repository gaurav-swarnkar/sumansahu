import { Link } from "react-router-dom";
import PageFrame from "../components/PageFrame";
import { notFound } from "../data/seo";
import { usePageMeta } from "../lib/usePageMeta";

export default function NotFoundPage() {
  usePageMeta(notFound, "/404");
  return (
    <PageFrame>
      <h1 className="text-balance text-[clamp(34px,5.6vw,56px)] font-bold leading-[1.06] tracking-[-0.03em]">This page doesn't exist.</h1>
      <p className="mt-5 text-xl text-ink-soft">The address may have changed or been typed wrong.</p>
      <Link to="/" className="mt-8 inline-block rounded-full bg-brand px-6 py-3.5 font-semibold leading-none text-white transition-colors hover:bg-brand-600">
        Go to home
      </Link>
    </PageFrame>
  );
}
