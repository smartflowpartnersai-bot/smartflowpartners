# SmartFlowPartners V7.2 — SmartFlow Focus

Baza: zaakceptowana V7.0 (V7.1 z filmem HeyGen nie została przyjęta). Aktualizacja obejmuje wyłącznie warstwę prezentacyjną.

## Co się zmieniło
- Nowa podstrona `/pl/focus/` i `/en/focus/` z prezentacją kanału YouTube SmartFlow Focus.
- Focus w menu, stopce i jako wyróżniona sekcja strony głównej.
- Złoto-grafitowa oprawa z lokalnymi grafikami WebP. Karty Golden Stillness, Neural Flow 40 Hz oraz Shorts.
- Linki kierujące do YouTube, bez osadzonego odtwarzacza, automatycznego odtwarzania i dodatkowych zewnętrznych skryptów.
- Kanoniczne URL, przełączanie języka, sitemap (20 stron PL/EN), pliki lokalizacji i testy.
- Linki YouTube skonfigurowano w `data/site.json` na podstawie adresów kanału i ekranów przesyłania filmów. Przed wdrożeniem sprawdź w przeglądarce bez logowania, czy filmy są publiczne i czy adresy prowadzą do właściwych nagrań. Shorts prowadzi do zakładki kanału, ponieważ adres pojedynczego Shortsa nie został podany.

## Podgląd i wdrożenie
1. Rozpakuj pełny ZIP i otwórz `OTWORZ_PODGLAD.html`. Przejdź do Focus w menu lub na stronie głównej.
2. Jeśli aktualny kod GitHub odpowiada V7.0, wgraj zawartość ZIP `zmiany_V7_0` do właściwych ścieżek repozytorium (dotychczas gałąź `v6-1`).
3. Jeśli wdrożona wersja jest starsza niż V7.0, najpierw ustal różnice: paczka zmian jest poprawna tylko względem V7.0.
4. Uruchom `node build.mjs`, testy i zwykły proces CI/CD Cloudflare. Nie zmieniono worker.js, wrangler.jsonc, danych kontaktowych, GA4 ani konfiguracji formularza/Payhip.
5. Sprawdź podstrony PL/EN, menu na komputerze i telefonie, odsyłacze YouTube oraz formularz po rzeczywistym wdrożeniu. Nie publikowano nowej wersji publicznie.

## Weryfikacja
- `node build.mjs` — OK.
- `node tests/analytics.test.cjs` — OK.
- `node tests/multipage.test.cjs` — OK (20 stron).
- `node tests/multipage.runtime.test.cjs` — OK.
- `node tests/focus.test.cjs` — OK.
- Test rzeczywisty przeglądarkowy: nie uruchomiono wskutek braku binarki Chromium. Konieczna weryfikacja wizualna po rozpakowaniu. Nie sprawdzono publicznej dostępności nowych nagrań YouTube.
