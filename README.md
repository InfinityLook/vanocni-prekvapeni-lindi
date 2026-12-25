# Vánoční překvapení pro Lindi 🎄

Statická PWA aplikace v čistém HTML/CSS/JavaScriptu. Nevyžaduje Node.js, npm ani build. Funguje po otevření běžného HTTPS odkazu; instalace na plochu není nutná. Manifest a service worker jsou přiložené pro podporu PWA a offline cache.

## 1. Nejdřív doplň skutečné údaje

Otevři `app.js` a na začátku najdi `const CONFIG = { ... }`.

- `tasks[0].code`, `tasks[1].code`, `tasks[2].code`: nahraď `DOPLN_KOD_1` až `DOPLN_KOD_3` skutečnými kódy, které Lindi dostane od paní Luky.
- `meetingTime`: napiš přesný den a čas setkání, například `26. prosince 2026 v 15:30`.
- `coordinates`: nastav skutečné GPS souřadnice cíle ve tvaru `{ lat: 50.0755, lng: 14.4378 }`.
- `mapProvider`: `google` nebo `mapy`.
- `meetingNote` a `finaleNote`: uprav texty podle sebe.
- `settingsPin`: nepovinný PIN pro otevření skrytého nastavení. Prázdný řetězec znamená, že se PIN nevyžaduje.

**Pozor:** kódy jsou součástí JavaScriptu staženého do prohlížeče. Nejde o bezpečné tajné ověřování. Jsou vhodné pro hravou rodinnou hru, ne pro ochranu citlivých informací.

## 2. Nahrání na GitHub Pages

1. Vytvoř nový veřejný GitHub repository, například `vanocni-prekvapeni`.
2. Nahraj do kořene repozitáře všechny soubory z tohoto ZIPu.
3. V repozitáři otevři **Settings → Pages**.
4. V části **Build and deployment** vyber **Deploy from a branch**, větev `main` a složku `/ (root)`, pak ulož.
5. Po dokončení publikace otevři vygenerovaný HTTPS odkaz. Odkaz může mít tvar `https://TVUJ-UCET.github.io/vanocni-prekvapeni/`.

Aplikace používá relativní cesty, takže funguje i v podadresáři GitHub Pages. Po změně souborů může být potřeba obnovit stránku; service worker má cache verzi `lindi-xmas-cache-v1`. Při větší aktualizaci změň tuto verzi v `sw.js`.

## 3. Skryté nastavení v aplikaci

Pětkrát rychle klepni na horní nápis „malé vánoční překvapení“. Otevře se panel, kde lze upravit kódy, čas, mapy, souřadnice, poznámku, exportovat/importovat JSON, resetovat postup a testově odemknout poslední úkol.

Souřadnice lze vložit například jako `50.0755, 14.4378`. Aplikace automaticky rozpozná desetinnou tečku i čárku.

## 4. Důležité: zařízení a synchronizace

Změny provedené ve skrytém panelu se ukládají do `localStorage` **jen v daném prohlížeči a zařízení**. Automaticky se nepřenesou do telefonu sestry.

Nejlepší postup před předáním:
- uprav reálné hodnoty přímo v `CONFIG` v `app.js`,
- nahraj změněný `app.js` do GitHubu,
- otevři veřejný odkaz na telefonu sestry.

Alternativně můžeš předat nastavení jako JSON, ale import v jejím telefonu je ruční. Parametry v URL lze doplnit jako vlastní rozšíření; v této základní verzi nejsou URL parametry pro kódy implementované, aby se citlivější herní údaje zbytečně nešířily v historii a sdílených odkazech.

## 5. Obsah balíčku

- `index.html` – struktura scén a nastavení
- `style.css` – vizuál, responzivita a animace
- `app.js` – průběh hry, CONFIG, ukládání a logika
- `manifest.json` – metadata PWA
- `sw.js` – cache pro offline opakované otevření
- `icon-192.png`, `icon-512.png` – ikony PWA

## 6. Poznámky k používání

- První načtení vyžaduje internet; po úspěšném načtení může service worker uložit základní soubory pro offline použití.
- Offline cache funguje přes HTTPS (GitHub Pages HTTPS poskytuje). Otevření přes `file://` nepodporuje service worker.
- Mapy vyžadují internet a dostupnost GPS zařízení; souřadnice lze vždy zkopírovat a zadat ručně.
- Prohlížeč může omezit automatické kopírování; aplikace pak zobrazí textové pole s označenými souřadnicemi pro ruční kopírování.
- Google Fonts jsou načítány online; při offline provozu se použije systémové náhradní písmo.
