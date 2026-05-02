import type {Metadata} from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import Script from 'next/script';
import { AudioProvider } from '@/context/AudioContext';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Ludwin Reyes | Software Engineer & Arquitecto SaaS',
  description: 'Desarrollador Full Stack en Perú especializado en ecosistemas Next.js, Python, automatización de procesos TI y arquitecturas de datos de alto rendimiento.',
  openGraph: {
    title: 'Ludwin Reyes | Software Engineer & Arquitecto SaaS',
    description: 'Desarrollador Full Stack en Perú especializado en ecosistemas Next.js, Python, automatización de procesos TI y arquitecturas de datos de alto rendimiento.',
    url: 'https://ludwinreyes.com', // Replace with real URL
    siteName: 'Ludwin Reyes Portfolio',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ludwin Reyes | Software Engineer & Arquitecto SaaS',
    description: 'Desarrollador Full Stack en Perú especializado en ecosistemas Next.js, Python, automatización de procesos TI y arquitecturas de datos de alto rendimiento.',
  },
  icons: {
    icon: '/images/favicon.ico',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Ludwin Roy Reyes Suarez",
    "jobTitle": "Software Engineer",
    "alumniOf": {
      "@type": "CollegeOrUniversity",
      "name": "Universidad Peruana de Ciencias Aplicadas"
    },
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "Perú"
    },
    "sameAs": [
      "https://linkedin.com/in/ludwinreyes",
      "https://github.com/ludwinreyes"
    ]
  };

  return (
    <html lang="es" className={`${inter.variable} ${spaceGrotesk.variable} dark antialiased scroll-smooth`}>
      <body className="bg-zinc-950 text-zinc-50 font-sans selection:bg-blue-600/30 selection:text-white" suppressHydrationWarning>
        <AudioProvider>
          {children}
        </AudioProvider>
        <Script id="json-ld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
