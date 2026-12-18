/**
 * Save the Date – ukládání e-mailů do Google Sheetu (zdarma).
 * 1) Vytvořte Google Sheet, Rozšíření → Apps Script, vložte tento kód.
 * 2) Nasadit → Nové nasazení → Webová aplikace; Spustit jako: já; Přístup: Kdokoli.
 * 3) Při prvním nasazení povolte přístup (Zkontrolovat oprávnění → Pokročilé → Přejít na projekt).
 * 4) Adresu webové aplikace (…/exec) vložte do index.html do SHEET_ENDPOINT.
 */
const SHEET = 'Notifikace';
// Kód pozvánky → jméno. V repozitáři prázdné; vyplněná verze je jen ve vašem Apps Scriptu.
const POZVANKY = {};
// Kód pozvánky → oslovení na webu („Pro …“). V repozitáři prázdné.
const OSLOVENI = {};

function doGet(e) {
  const kod = String((e && e.parameter && e.parameter.p) || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16);
  return out({ ok: true, pro: OSLOVENI[kod] || '' });
}
const RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function doPost(e) {
  try {
    const d = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (d.web) return out({ ok: true });                 // honeypot
    if (!(d.t >= 2000)) return out({ ok: true });         // příliš rychlé = bot
    const email = String(d.email || '').trim().toLowerCase();
    if (email.length > 254 || !RE.test(email)) return out({ ok: false, error: 'invalid' });

    const cache = CacheService.getScriptCache();          // globální limit 40/min
    const n = Number(cache.get('rate') || 0);
    if (n > 40) return out({ ok: false, error: 'busy' });
    cache.put('rate', String(n + 1), 60);

    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      const ss = SpreadsheetApp.getActive();
      const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
      if (sh.getLastRow() === 0) sh.appendRow(['E-mail', 'Přihlášeno', 'Pozvánka', 'Kód']);
      const last = sh.getLastRow();
      const have = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().flat() : [];
      if (have.indexOf(email) !== -1) return out({ ok: true, dup: true });
      const kod = String(d.p || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16);
      sh.appendRow([email, new Date(), POZVANKY[kod] || (kod ? '?' : ''), kod]);
    } finally { lock.releaseLock(); }
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: 'server' });
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
