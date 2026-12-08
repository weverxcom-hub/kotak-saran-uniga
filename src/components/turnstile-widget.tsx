"use client";

import * as React from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id?: string) => void;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export const turnstileDipakai = SITE_KEY.length > 0;

export type TurnstileHandle = { reset: () => void };

/**
 * Kotak "Saya bukan robot" Cloudflare Turnstile. Tidak merender apa pun bila
 * site key belum dipasang. `onToken("")` dipanggil saat token kedaluwarsa.
 */
export const TurnstileWidget = React.forwardRef<TurnstileHandle, { onToken: (t: string) => void }>(
  function TurnstileWidget({ onToken }, ref) {
    const box = React.useRef<HTMLDivElement>(null);
    const id = React.useRef<string | null>(null);
    const cb = React.useRef(onToken);
    cb.current = onToken;

    React.useImperativeHandle(ref, () => ({
      reset: () => {
        cb.current("");
        if (id.current && window.turnstile) window.turnstile.reset(id.current);
      },
    }));

    React.useEffect(() => {
      if (!SITE_KEY || !box.current) return;
      let alive = true;
      const render = () => {
        if (!alive || !box.current || !window.turnstile || id.current) return;
        id.current = window.turnstile.render(box.current, {
          sitekey: SITE_KEY,
          theme: "auto",
          language: "id",
          callback: (t: string) => cb.current(t),
          "expired-callback": () => cb.current(""),
          "error-callback": () => cb.current(""),
        });
      };
      if (window.turnstile) render();
      else {
        let s = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`);
        if (!s) {
          s = document.createElement("script");
          s.src = SCRIPT;
          s.async = true;
          document.head.appendChild(s);
        }
        s.addEventListener("load", render);
      }
      return () => {
        alive = false;
        if (id.current && window.turnstile) window.turnstile.remove(id.current);
        id.current = null;
      };
    }, []);

    if (!SITE_KEY) return null;
    return <div ref={box} className="mb-4 min-h-[65px]" />;
  },
);
