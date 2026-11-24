import { useRouterState } from "@tanstack/react-router";

import chekhov from "@/assets/portraits/chekhov.webp.asset.json";
import dostoevsky from "@/assets/portraits/dostoevsky.webp.asset.json";
import gogol from "@/assets/portraits/gogol.webp.asset.json";
import lermontov from "@/assets/portraits/lermontov.webp.asset.json";
import pushkin from "@/assets/portraits/pushkin.webp.asset.json";
import tolstoy from "@/assets/portraits/tolstoy.webp.asset.json";
import turgenev from "@/assets/portraits/turgenev.webp.asset.json";

/** Decorative public-domain portraits (Wikimedia Commons), one per section. */
type Portrait = { url: string; side: "left" | "right" };

function portraitFor(pathname: string): Portrait | null {
  if (pathname.startsWith("/rules/")) return { url: chekhov.url, side: "right" };
  if (pathname.startsWith("/rules")) return { url: lermontov.url, side: "right" };
  if (pathname.startsWith("/trainer")) return { url: gogol.url, side: "left" };
  if (pathname.startsWith("/tests")) return { url: turgenev.url, side: "right" };
  if (pathname.startsWith("/progress")) return { url: dostoevsky.url, side: "left" };
  if (pathname.startsWith("/assistant")) return { url: tolstoy.url, side: "right" };
  return null;
}

export function PortraitBackdrop() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (pathname === "/") {
    return (
      <div aria-hidden className="portrait-hero pointer-events-none absolute inset-x-0 top-0 z-0 overflow-hidden lg:left-60">
        <img
          src={pushkin.url}
          alt=""
          width={720}
          height={838}
          decoding="async"
          fetchPriority="low"
          className="portrait-img absolute right-0 top-0 h-auto w-[68vw] max-w-[560px] opacity-[0.16] sm:w-[52vw] sm:opacity-[0.25] lg:opacity-[0.3]"
        />
        <div className="portrait-paper absolute inset-0" />
      </div>
    );
  }

  const portrait = portraitFor(pathname);
  if (!portrait) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden lg:left-60">
      <img
        key={portrait.url}
        src={portrait.url}
        alt=""
        width={720}
        height={900}
        loading="lazy"
        decoding="async"
        fetchPriority="low"
        className={`portrait-img portrait-edge absolute bottom-16 h-auto w-[46vw] max-w-[380px] opacity-[0.08] sm:w-[34vw] sm:opacity-[0.12] lg:bottom-0 lg:opacity-[0.14] ${portrait.side === "left" ? "-left-6 -scale-x-100" : "-right-6"}`}
      />
      <div className="absolute inset-0 bg-background/25" />
    </div>
  );
}
