export default function handler(req, res) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const baseUrl = host ? `${proto}://${host}` : '';

  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    ...(baseUrl ? ['', `Sitemap: ${baseUrl}/sitemap.xml`] : []),
    '',
  ];

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.status(200).send(lines.join('\n'));
}
