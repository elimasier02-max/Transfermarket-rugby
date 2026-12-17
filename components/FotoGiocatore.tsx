"use client";
import { useEffect, useRef, useState } from "react";

// Solo fotografie autentiche e associate con certezza all'atleta; altrimenti segnaposto.
export default function FotoGiocatore({ src, nome, size = 120 }: { src?: string | null; nome: string; size?: number }) {
  const [errore, setErrore] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => { const i = ref.current; if (i && i.complete && i.naturalWidth === 0) setErrore(true); }, []);
  if (!src || errore) {
    return <div className="flex shrink-0 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-center text-[10px] text-slate-400" style={{ width: size, height: size * 1.2 }}>Foto non disponibile</div>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt={`Foto di ${nome}`} onError={() => setErrore(true)} className="shrink-0 rounded-md bg-slate-50 object-cover" style={{ width: size, height: size * 1.2 }} referrerPolicy="no-referrer" />;
}
