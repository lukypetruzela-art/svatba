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
  if (e && e.parameter && e.parameter.foto) return seznamFotek();
  const kod = String((e && e.parameter && e.parameter.p) || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16);
  return out({ ok: true, pro: OSLOVENI[kod] || '' });
}
const RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function doPost(e) {
  try {
    const d = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (d.foto) return ulozFotku(d);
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

/* ───────── Fotogalerie (/foto) ─────────
 * Fotky se ukládají do složky na Google Disku, seznam je v listu „Fotky“.
 * Před nasazením jednou spusťte funkci nastavFotky a povolte přístup k Disku.
 * Skrýt fotku z webu: do sloupce „Skrýt“ napište x (nebo fotku na Disku smažte). */
const FOTKY = 'Fotky';

function nastavFotky() {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActive();
    const sh = ss.getSheetByName(FOTKY) || ss.insertSheet(FOTKY);
    if (sh.getLastRow() === 0) sh.appendRow(['ID', 'Nahráno', 'Kdo', 'Skrýt', 'Odkaz']);
    const props = PropertiesService.getScriptProperties();
    let id = props.getProperty('FOTO_SLOZKA');
    if (!id) {
      const f = DriveApp.createFolder('Svatba – fotky od hostů');
      f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      id = f.getId(); props.setProperty('FOTO_SLOZKA', id);
    }
    Logger.log('Hotovo. Složka: https://drive.google.com/drive/folders/' + id);
    return id;
  } finally { lock.releaseLock(); }
}

function seznamFotek() {
  const cache = CacheService.getScriptCache(), c = cache.get('fotky');
  if (c) return out(JSON.parse(c));
  const sh = SpreadsheetApp.getActive().getSheetByName(FOTKY);
  const n = sh ? sh.getLastRow() - 1 : 0;
  const rows = n > 0 ? sh.getRange(2, 1, n, 4).getValues() : [];
  const o = { ok: true, fotky: rows.filter(r => r[0] && !r[3]).reverse().map(r => [r[0], String(r[2])]) };
  try { cache.put('fotky', JSON.stringify(o), 20); } catch (e) {}   // seznam nad 100 kB se necachuje
  return out(o);
}

function typFotky(b) {                                              // podle obsahu, ne podle přípony
  const h = b.slice(0, 12).map(x => (x + 256) % 256), t = String.fromCharCode.apply(null, h);
  if (h[0] === 0xFF && h[1] === 0xD8) return ['image/jpeg', 'jpg'];
  if (t.slice(1, 4) === 'PNG') return ['image/png', 'png'];
  if (t.slice(0, 4) === 'RIFF' && t.slice(8, 12) === 'WEBP') return ['image/webp', 'webp'];
  if (t.slice(4, 8) === 'ftyp' && /heic|heix|mif1|msf1|avif/.test(t.slice(8, 12))) return ['image/heic', 'heic'];
  return null;
}

function ulozFotku(d) {
  const cache = CacheService.getScriptCache();
  const uid = 'f' + String(d.uid || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
  const mam = uid.length > 8 && cache.get(uid);                     // opakované odeslání téže fotky
  if (mam) return out({ ok: true, id: mam });
  const n = Number(cache.get('rateF') || 0);                        // globální limit 200/min
  if (n > 200) return out({ ok: false, error: 'busy' });
  cache.put('rateF', String(n + 1), 60);
  if (String(d.foto).length > 30e6) return out({ ok: false, error: 'big' });
  const bytes = Utilities.base64Decode(d.foto), typ = typFotky(bytes);
  if (!typ) return out({ ok: false, error: 'type' });

  const kdo = String(d.jmeno || '').replace(/[\u0000-\u001f<>]/g, '').replace(/^[\s=+\-@]+/, '').trim().slice(0, 40);
  const slozka = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOTO_SLOZKA') || nastavFotky());
  const kdy = new Date();
  const jm = Utilities.formatDate(kdy, 'Europe/Prague', 'yyyy-MM-dd HH-mm-ss') + (kdo ? ' ' + kdo : '') + '.' + typ[1];
  const f = slozka.createFile(Utilities.newBlob(bytes, typ[0], jm));
  SpreadsheetApp.getActive().getSheetByName(FOTKY).appendRow([f.getId(), kdy, kdo, '', f.getUrl()]);
  if (uid.length > 8) cache.put(uid, f.getId(), 21600);
  cache.remove('fotky');
  return out({ ok: true, id: f.getId() });
}
