"use client";

import { useState } from "react";
import { Gallery, type Photo } from "@/components/gallery";

export type Tab = { id: string; label: string; photos: Photo[] };

/** Reiter über der Galerie: geladen werden nur die Bilder des offenen Reiters. */
export function GalleryTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const tab = tabs.find((t) => t.id === active) ?? tabs[0];
  return (
    <>
      <div role="tablist" aria-label="Kapitel" className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {tabs.map((t) => {
          const on = t.id === tab.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`panel-${t.id}`}
              onClick={() => setActive(t.id)}
              className={`shrink-0 border px-4 py-2.5 font-display text-[13px] uppercase tracking-[0.14em] transition ${
                on ? "border-gold bg-gold text-black" : "border-line text-[#ddd] hover:border-gold hover:text-gold"
              }`}
            >
              {t.label} <span className={on ? "text-black/60" : "text-dim"}>{t.photos.length}</span>
            </button>
          );
        })}
      </div>
      <div id={`panel-${tab.id}`} role="tabpanel" className="mt-6">
        <Gallery key={tab.id} color photos={tab.photos} />
      </div>
    </>
  );
}
