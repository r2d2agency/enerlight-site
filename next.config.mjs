export default {
  output: "standalone",
  devIndicators: false,
  // Arquivos enviados pelo painel ficam em /uploads e são servidos pela API,
  // já que só /public é servido estaticamente pelo Next.
  async rewrites() {
    return [{ source: "/uploads/:path*", destination: "/api/uploads/:path*" }];
  }
};
