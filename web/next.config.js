/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build estático para hospedagem em CDN (Vercel/Netlify/GitHub Pages)
  output: 'export',

  // Sem trailing slash para URLs limpas
  trailingSlash: false,

  // Desativa a geração de source maps em produção
  productionBrowserSourceMaps: false,

  // Headers de segurança (complementa o Cloudflare)
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline'",  // Next.js requer inline scripts
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data:",
              "connect-src 'self' https://*.supabase.co",
              "font-src 'self'",
              "frame-src 'none'",
            ].join('; '),
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ]
  },

  images: {
    // Build estático não suporta otimização de imagem no servidor
    unoptimized: true,
  },
}

module.exports = nextConfig
