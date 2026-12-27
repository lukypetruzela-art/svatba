# Svatba Terezy a Lukáše

Statický web bez buildu, nasazení přes Vercel (Framework „Other“).

**Teď veřejně:** Save the Date s místem a počasím (`index.html`) a galerie `/foto` (`foto/index.html`).
Kompletní web je v `web/` a na Vercel se vůbec nenasazuje (`.vercelignore`); `/web/*` navíc přesměrovává na `/`.

**E-maily:** Google Sheet přes `apps-script/notify.gs` (validace, duplicity, honeypot, limit). Adresu webové aplikace (…/exec) vložte do `SHEET_ENDPOINT` v `index.html` (vyplněno).

**Fotky:** hosté nahrávají přes `/foto` do složky na Google Disku, seznam je v listu „Fotky“. Kód je v `apps-script/notify.gs`: před nasazením nové verze jednou spusťte `nastavFotky`.

**Hravé prvky** (`index.html`, každý je samostatný blok CSS + JS + kousek HTML a samostatný commit): papírová louka, disko koule, pusa u „&“, naše písnička (YouTube, ID videa v `ID`).

**Zveřejnění kompletního webu:** přesuňte `web/*` do kořene (původní web = `index.html`), Save the Date přejmenujte nebo smažte, z `.vercelignore` a `vercel.json` odeberte řádky s `web`.
Checkpoint před změnou: commit `5defcd8` (větev main).
