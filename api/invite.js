// Serves cohort-specific link previews for invite URLs (/?join=...).
// Link-preview crawlers don't run JS, so the cohort OG tags must be served at
// request time. Humans are redirected straight to the real app; crawlers get a
// lightweight page with the "Study together. Pass together." cohort card —
// personalized with the inviter / firm name when present.

// Link-preview bots only. Search engines (Googlebot, Bingbot, Applebot…) get the
// same redirect people do: serving them a different page counts as cloaking.
const CRAWLER = /facebookexternalhit|Facebot|Twitterbot|LinkedInBot|Slackbot|Slack-ImgProxy|Discordbot|WhatsApp|TelegramBot|Pinterest|redditbot|SkypeUriPreview|vkShare|Embedly|Iframely|nuzzel|flipboard|Bitrix/i;

function first(v){ return Array.isArray(v) ? v[0] : v; }
// Names come from the link itself, so keep them short and plain.
function name(v){ return String(v || '').replace(/[^\p{L}\p{N} .,'&-]/gu, '').trim().slice(0, 40); }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

export default function handler(req, res){
  const q = req.query || {};
  const code = first(q.c) || first(q.join) || '';
  // Rebuild the human destination on the app root (/?join=...), which the SPA
  // reads on load. /join is a separate path so there's no rewrite loop.
  const params = new URLSearchParams();
  if (code) params.set('join', code);
  ['from','uid','fn'].forEach(k => { const v = first(q[k]); if (v != null && v !== '') params.set(k, v); });
  const humanUrl = '/?' + params.toString();

  const ua = req.headers['user-agent'] || '';
  if (!CRAWLER.test(ua)) {
    res.statusCode = 302;
    res.setHeader('Location', humanUrl);
    res.setHeader('Cache-Control', 'no-store');
    res.end();
    return;
  }

  const from = name(first(q.from));
  const fn = name(first(q.fn));
  const title = fn ? ('Join ' + fn + ' on Ledger') : 'Study together. Pass together.';
  const desc = (from ? from + ' invited you to study together on Ledger. ' : '')
    + 'Log CPA study hours side by side, keep a group streak alive, and see who is studying right now. Works alongside any review course.';
  const img = 'https://ledgercpa.app/og-cohort.png?v=2';

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.end(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ledger">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://ledgercpa.app/">
<meta property="og:image" content="${img}">
<meta property="og:image:secure_url" content="${img}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="2400">
<meta property="og:image:height" content="1260">
<meta property="og:image:alt" content="Ledger: Study together. Pass together. A study group card with a live group streak.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
</head><body style="font-family:system-ui;background:#f2ede6;color:#18103a">
Redirecting to Ledger…
<script>location.replace(${JSON.stringify(humanUrl)});</script>
</body></html>`);
}
