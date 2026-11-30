"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** `controls=false` for a small glance card: it just autoplays muted, no
 * on-video buttons — the sound/pause overlay only earns its space on a
 * dedicated, larger hero (a trip's or event's own page). */
export function HeroVideo({ src, poster, label, controls = true, preload = "none" }: { src: string; poster?: string; label: string; controls?: boolean; preload?: "auto" | "metadata" | "none" }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(true);
  const [inView, setInView] = useState(false);

  const playVideo = useCallback(() => {
    const video = ref.current;
    if (!video) return;
    const attempt = video.play();
    if (attempt) {
      void attempt.then(() => setPaused(false)).catch(() => setPaused(true));
    }
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    setPaused(true);
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (entry.isIntersecting && !document.hidden) {
        video.preload = "auto";
        void video.play().catch(() => setPaused(true));
      } else {
        video.pause();
      }
    }, { rootMargin: "120px", threshold: 0.05 });
    observer.observe(video);
    setMuted(true);
    // Set both properties before the first attempt. This matters on iOS Safari,
    // which only permits unattended playback when the element is already muted.
    video.defaultMuted = true;
    video.muted = true;
    const onVisibility = () => { if (document.hidden) video.pause(); else if (inView) playVideo(); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [playVideo, src, inView]);

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (ref.current) {
      ref.current.muted = nextMuted;
      const attempt = ref.current.play();
      if (attempt) void attempt.then(() => setPaused(false)).catch(() => setPaused(true));
    }
  };
  const togglePlayback = () => {
    if (!ref.current) return;
    if (ref.current.paused) playVideo();
    else { ref.current.pause(); setPaused(true); }
  };
  return (
    <>
      <video
        ref={ref}
        className="pi-media__video"
        src={src}
        poster={poster}
        autoPlay={inView}
        loop
        muted={muted}
        playsInline
        preload={inView ? preload : "none"}
        controls={false}
        aria-label={label}
        onPlaying={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onError={() => setPaused(true)}
      />
      {controls ? (
        <div className="pi-media__video-controls">
          <button type="button" onClick={toggleSound} aria-label={muted ? "Turn sound on" : "Mute video"}>{muted ? "Sound on" : "Mute"}</button>
          <button type="button" onClick={togglePlayback} aria-label={paused ? "Resume video" : "Pause video"}>{paused ? "Resume" : "Pause"}</button>
        </div>
      ) : null}
    </>
  );
}
