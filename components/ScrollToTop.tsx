"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 320);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 flex size-10 items-center justify-center rounded-full border border-white/15 bg-[#222225]/90 text-white/85 shadow-xl backdrop-blur-md transition-all hover:border-[#d6b27e]/60 hover:text-[#d6b27e] active:scale-95"
    >
      <ArrowUp className="size-4" />
    </button>
  );
}
