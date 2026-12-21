# SmartFlowPartners V6.5 — Beauty & Academy
Baza: gałąź v6-1, commit 525ec7282a1696e593b0d6c9ed90f4a6fc737049 (archiwum użytkowniczki).

## Zakres
- Sekcja Beauty (Essential / Growth / Elite) oraz zapytanie o akademię beauty.
- Sekcja Academy: zapowiedź e-booka, planowana cena startowa 19 zł i regularna 29 zł. Brak płatności i dostępu do pliku.
- Nawigacja, stopka, metadane, teksty w systemie i18n. Przyciski uzupełniają istniejący formularz i nie wysyłają go samodzielnie.
- Nie zmieniono worker.js (API 6.4.4), wrangler.jsonc, data/site.json, mechanizmu Turnstile, przekazywania do Make ani Finance Control.
- Nie publikowano prywatnej oferty Beauty Space ani zdjęć/znaku klientki.

## Podgląd
Rozpakuj pełny ZIP i otwórz dist/pl/index.html. Formularz wymaga działającego hostingu i nie zadziała lokalnie tak jak na produkcji.

## Publikacja
1. W GitHub na gałęzi v6-1 utwórz osobną gałąź v6-5 z aktualnej v6-1.
2. Przenieś zmiany z katalogów assets, locales i src: assets/styles.css, assets/script.js, locales/pl.json, src/index.template.html. Wygenerowany dist dołączono w pełnym ZIP; jeśli Cloudflare buduje node build.mjs, dist zostanie sam odtworzony. Opcjonalnie dołącz ten README.
3. Uruchom node build.mjs. Zatwierdź wyłącznie powyższe zmiany i wynik builda, jeśli dist jest wersjonowany.
4. Sprawdź podgląd przed opublikowaniem. Przygotuj PR do v6-1 po testach i akceptacji. Nie zmieniaj DNS, sekretów ani Turnstile.
5. Po wdrożeniu sprawdź https://smartflowpartners.ai/api/health (API 6.4.4), stronę, menu, Finance Control, kontakt i asystenta. Wykonaj jedno kontrolowane zgłoszenie Beauty i sprawdź e-mail Make.
6. Jeśli wykryjesz regresję, wróć do poprzedniego wdrożenia.

## Weryfikacja
Build, składnia JS i Workera, statyczna kontrola linków/zasobów/identyfikatorów oraz pięć callbacków CTA (mock DOM) przeszły. Nie wykonano testów wizualnych w przeglądarce ani prawdziwej wysyłki formularza — w środowisku testowym brak działającego Chromium. Produkcja nie została zmieniona.
