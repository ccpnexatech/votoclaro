import type { Metadata, Viewport } from 'next'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'Voto Claro — Facilitador de Fontes Eleitorais',
  description:
    'Receba links confiáveis sobre candidatos no seu município, filtrados por cargo. Fontes oficiais e independentes, sem cadastro.',
  keywords: ['eleições', 'candidatos', 'TSE', 'fontes eleitorais', 'voto consciente'],
  authors: [{ name: 'Voto Claro' }],
  robots: 'index, follow',
  openGraph: {
    title: 'Voto Claro',
    description: 'Encontre fontes confiáveis sobre candidatos no seu município.',
    type: 'website',
    locale: 'pt_BR',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>
        {/* Skip link para acessibilidade — pula para o conteúdo principal */}
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 btn-primary"
        >
          Pular para o conteúdo
        </a>

        <main id="conteudo-principal">
          {children}
        </main>

        <footer className="mt-12 py-6 text-center text-sm"
                style={{ color: 'var(--color-fg)', opacity: 0.6 }}>
          <p>
            Voto Claro — mostra onde ir. O eleitor dirige.
          </p>
          <p className="mt-1">
            Dados públicos. Sem cadastro. Sem rastreio.
          </p>
        </footer>
      </body>
    </html>
  )
}
