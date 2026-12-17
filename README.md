# Svatba Terezy a Lukáše

Statický web bez buildu, nasazení přes Vercel (Framework „Other“).

**Teď veřejně:** jen Save the Date (`index.html`, `tereza-lukas.ics`).
Kompletní web je v `web/` a na Vercel se vůbec nenasazuje (`.vercelignore`); `/web/*` navíc přesměrovává na `/`.

**E-maily:** Brevo HTML formulář (seznam „Svatba 2027“, double opt-in nastavené v Brevo). Adresu z `action` vygenerovaného formuláře vložte do `BREVO_ACTION` v `index.html`; do té doby je formulář skrytý (náhled: `/?preview`). Žádné API klíče ve frontendu.

**Zveřejnění kompletního webu:** přesuňte `web/*` do kořene (původní web = `index.html`), Save the Date přejmenujte nebo smažte, z `.vercelignore` a `vercel.json` odeberte řádky s `web`.
Checkpoint před změnou: commit `5defcd8` (větev main).
