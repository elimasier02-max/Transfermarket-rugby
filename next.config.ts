import type { NextConfig } from "next";

// Export statico: tutte le pagine sono generate dai dati in /data al momento della build.
// Quando i dati passeranno su Supabase si potrà togliere "output: export" e usare il rendering dinamico.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
