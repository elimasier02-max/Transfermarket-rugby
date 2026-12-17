import Link from "next/link";
export default function NotFound() {
  return <div className="py-16 text-center"><h1 className="text-2xl font-semibold">Pagina non trovata</h1><p className="mt-2 text-slate-600"><Link href="/">Torna alla home</Link></p></div>;
}
