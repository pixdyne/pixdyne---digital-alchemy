import type { NextConfig } from 'next'
import { withBotId } from 'botid/next/config'

const nextConfig: NextConfig = {
  // @react-pdf/renderer (and its fontkit dependency) must run unbundled in
  // the Node server runtime — used by the Free SEO Audit PDF export route
  // (app/api/seo-audit/report-pdf). Without this, the build fails to bundle it.
  serverExternalPackages: ['@react-pdf/renderer'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return [
      {
        // The worker script must never be held in the HTTP cache, or a
        // deploy that changes sw.js cannot reach clients still holding the
        // old copy. `Service-Worker-Allowed` keeps the scope at the site
        // root, which is where it is registered from.
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      // Client redesign previews served as static files from /public. They
      // are shown to clients by link only and must stay out of search.
      {
        source: '/:preview(zhmedicine|newayworks|autoboys)/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
  async redirects() {
    return [
      // Static previews in /public: Next.js does not serve index.html for a
      // folder URL, so send the folder to its entry page. Temporary (307),
      // because the previews are not permanent addresses.
      {
        source: '/zhmedicine',
        destination: '/zhmedicine/g/index.html',
        permanent: false,
      },
      {
        source: '/newayworks',
        destination: '/newayworks/index.html',
        permanent: false,
      },
      {
        source: '/newayworks/v2',
        destination: '/newayworks/v2/index.html',
        permanent: false,
      },
      {
        source: '/autoboys',
        destination: '/autoboys/index.html',
        permanent: false,
      },
      {
        source: '/autoboys/:v(c|d|e)',
        destination: '/autoboys/:v/index.html',
        permanent: false,
      },
      {
        source:
          '/autoboys/:v(c|d|e)/:page(logbook-services|car-diagnostic|car-repair|rwc)',
        destination: '/autoboys/:v/:page/index.html',
        permanent: false,
      },
      // Blog post renamed to drop the engineer-only stack name from the slug
      // (CLAUDE.md §6 rule 10 / §14.7). 301 preserves any existing links.
      {
        source: '/blog/nextjs-performance-optimization',
        destination: '/blog/why-your-website-is-slow',
        permanent: true,
      },
    ]
  },
}

// withBotId sets up the BotID proxy rewrites that power the client SDK +
// checkBotId() classification on the Free SEO Audit endpoints.
export default withBotId(nextConfig)
