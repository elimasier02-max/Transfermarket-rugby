"use client";
import { useEffect, useRef, useState } from "react";

// Mostra solo il logo autentico (file sul sito ufficiale della società).
// Se manca o non si carica, segnaposto neutro "Logo ufficiale non reperito", come chiede il prompt.
export default function Logo({ src, nome, size = 48 }: { src: string | null; nome: string; size?: number }) {
  const [errore, setErrore] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // l'errore può arrivare prima dell'idratazione: controlla lo stato dell'immagine al montaggio
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setErrore(true);
  }, []);
  if (!src || errore) {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-center text-[9px] leading-tight text-slate-400"
        style={{ width: size, height: size }}
        title="Logo ufficiale non reperito"
        aria-label={`${nome}: logo ufficiale non reperito`}
      >
        {size >= 64 ? "Logo ufficiale non reperito" : "—"}
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={src} alt={`Logo ${nome}`} width={size} height={size} onError={() => setErrore(true)}
      className="shrink-0 rounded-md bg-white object-contain" style={{ width: size, height: size }} loading="lazy" referrerPolicy="no-referrer" />
  );
}
