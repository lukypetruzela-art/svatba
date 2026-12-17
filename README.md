# Svatba Terezy a Lukáše

Statický web bez buildu, nasazení přes Vercel (Framework „Other“).

**Teď veřejně:** jen Save the Date (`index.html`, `tereza-lukas.ics`).
Kompletní web je v `web/` a na Vercel se vůbec nenasazuje (`.vercelignore`); `/web/*` navíc přesměrovává na `/`.

**E-maily:** `apps-script/notify.gs` → Google Sheet. Po nasazení vložte URL do `NOTIFY_ENDPOINT` v `index.html`; do té doby je formulář skrytý (náhled: `/?preview`).

**Zveřejnění kompletního webu:** přesuňte `web/*` do kořene (původní web = `index.html`), Save the Date přejmenujte nebo smažte, z `.vercelignore` a `vercel.json` odeberte řádky s `web`.
Checkpoint před změnou: commit `5defcd8` (větev main).
