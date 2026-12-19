// Osobní náhled odkazu (?p=KÓD) pro WhatsApp, iMessage, Messenger…
// Roboti, kteří stahují náhled, nespouštějí JavaScript, proto jim oslovení
// „Pro …“ vložíme rovnou do <meta> značek. Jména zůstávají jen v soukromém
// Apps Scriptu (stejný endpoint jako formulář), nikoli ve veřejném repu.
// Běžní návštěvníci jdou beze změny dál.

export const config = { matcher: '/' };

const ENDPOINT = 'https://script.google.com/macros/s/AKfycbx1TQ0yNitqDlduWB5ZWNHSdw6XUiWPeHH4kzL1oIoarnkelxhOaHFJmQmLgwWqQrET/exec';
const BOTS = /facebookexternalhit|facebot|whatsapp|twitterbot|telegrambot|slackbot|discordbot|linkedinbot|skypeuripreview|viber|applebot|googlebot|bingbot|embedly|pinterest|redditbot|iframely|bot|crawler|preview/i;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default async function middleware(request) {
  const url = new URL(request.url);
  const p = (url.searchParams.get('p') || '').toLowerCase();
  if (!/^[a-z0-9]{4,16}$/.test(p) || !BOTS.test(request.headers.get('user-agent') || '')) return;

  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
    const [page, who] = await Promise.all([
      fetch(new URL('/index.html', url)).then(r => r.text()),
      fetch(ENDPOINT + '?p=' + p, { signal: ctl.signal }).then(r => r.json()).catch(() => ({})),
    ]);
    clearTimeout(t);
    if (!who || !who.pro) return new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } });

    const title = esc('Pro ' + who.pro + ' · Tereza & Lukáš');
    const html = page
      .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${title}">`)
      .replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="Uložte si datum 28. 9. 2027 · Trojhouse, Trojanovice, Beskydy">')
      .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://www.terezalukas.cz/?p=${p}">`)
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  } catch (_) { return; }
}
