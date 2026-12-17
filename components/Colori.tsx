export default function Colori({ colori }: { colori: string[] }) {
  if (!colori.length) return null;
  return (
    <span className="inline-flex overflow-hidden rounded-sm border border-slate-300 align-middle" title="Colori sociali (resa indicativa)">
      {colori.map((c) => <span key={c} className="h-3 w-3" style={{ background: c }} />)}
    </span>
  );
}
