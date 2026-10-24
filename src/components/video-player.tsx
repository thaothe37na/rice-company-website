"use client";

import { useState } from "react";
import { Play } from "lucide-react";

/** Hiện ảnh bìa; chỉ tải YouTube khi người xem bấm phát, để trang chủ không nặng. */
export default function VideoPlayer({
  youtube,
  poster,
  title,
}: {
  youtube: string | null;
  poster: string;
  title: string;
}) {
  const [playing, setPlaying] = useState(false);

  if (playing && youtube) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 h-full w-full"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      disabled={!youtube}
      aria-label={`Phát ${title}`}
      className="group absolute inset-0 grid place-items-center disabled:cursor-default"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <span className="absolute inset-0 bg-ink/25 transition-colors group-hover:bg-ink/15" />
      {youtube && (
        <span className="relative grid h-20 w-20 place-items-center rounded-full bg-brand text-white shadow-xl transition-transform group-hover:scale-105">
          <Play className="h-8 w-8 translate-x-0.5" fill="currentColor" />
        </span>
      )}
    </button>
  );
}
