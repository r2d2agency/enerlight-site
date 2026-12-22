export default {
  output: "standalone",
  devIndicators: false,
  experimental: {
    // Upload de imagens e PDFs pelo painel (o padrão é 1 MB).
    serverActions: { bodySizeLimit: "16mb" }
  },
  // Arquivos enviados pelo painel ficam em /uploads e são servidos pela API,
  // já que só /public é servido estaticamente pelo Next.
  async rewrites() {
    return [
      { source: "/uploads/:path*", destination: "/api/uploads/:path*" },
      // URLs antigas salvas com o caminho do disco (/app/uploads/...).
      { source: "/app/uploads/:path*", destination: "/api/uploads/:path*" }
    ];
  }
};
