import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import SiteMenu from "./SiteMenu";

/** Plain page frame, used by the blog: name, menu and one readable column. */
export default function PageFrame({ children }: { children: ReactNode }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="min-h-screen bg-page text-ink">
      <header className="flex items-center justify-between px-4 pt-5 lg:pl-[74px] lg:pr-16 lg:pt-10">
        <Link to="/" className="text-[17px] font-semibold leading-7 tracking-tight lg:text-[20px]">
          Suman Sahu
        </Link>
        <SiteMenu />
      </header>
      <main className="mx-auto w-full max-w-[1080px] px-4 pb-24 pt-14 sm:px-8 lg:pt-20">{children}</main>
    </div>
  );
}
