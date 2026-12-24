import type { PointerEvent } from "react";

export function FlipHeading({ english, japanese }: { english: string; japanese: string }) {
  const revealToPointer = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType === "touch") return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const position = Math.max(0, Math.min(100, ((event.clientX - left) / width) * 100));
    event.currentTarget.style.setProperty("--heading-position", `${position}%`);
  };

  const enter = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType === "touch") return;
    event.currentTarget.dataset.revealing = "";
    revealToPointer(event);
  };

  return <span className="flip-heading" tabIndex={0} onPointerEnter={enter} onPointerMove={revealToPointer} onPointerLeave={(event) => event.currentTarget.removeAttribute("data-revealing")}><span className="flip-english">{english}</span><span className="flip-japanese" lang="ja" aria-hidden="true">{japanese}</span></span>;
}
