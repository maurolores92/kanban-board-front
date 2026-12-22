/** Evitan que otro sitio incruste la aplicación y limitan lo que el navegador comparte o habilita. */
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'"
  },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // El servidor usa una sola copia de Emotion; con dos, las clases no coinciden con las del navegador.
  bundlePagesRouterDependencies: true,
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  // Sin los archivos internos de Next: en desarrollo sirve algunos scripts con otro tipo de contenido.
  headers: () => [{ source: '/((?!_next/).*)', headers: securityHeaders }]
}

export default nextConfig
