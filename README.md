# SmartFlowPartners V5 — Premium Technology

## Podgląd bez instalowania narzędzi
Rozpakuj ZIP. Otwórz `dist/index.html` (lub `dist/pl/index.html`) w przeglądarce. Nie wymaga Node.js ani serwera do lokalnego przeglądania. Osobny plik `SmartFlowPartners_V4_podglad.html` to samodzielny podgląd strony głównej z wbudowanymi grafikami, CSS i JS; sekcja prywatności jest w nim na tej samej stronie. Nie publikuj go zamiast wersji dist.

## Publikacja na hostingu
1. Zrób kopię obecnej zawartości hostingu i sprawdź konfigurację adresu e-mail.
2. Przed publicznym uruchomieniem pozyskiwania zapytań uzupełnij informacje o administratorze i przetwarzaniu danych oraz dane firmy. Obecna strona prywatności jest wersją informacyjną, nie gotową polityką prywatności.
3. Prześlij **zawartość folderu `dist`**, zachowując podfoldery `assets` i `pl`. Nie wgrywaj plików źródłowych, konfiguracji lub ZIP-a do katalogu publicznego.
4. Główny `index.html` kieruje do `/pl/` przez przekierowanie HTML. Gdy hosting na to pozwala, skonfiguruj przekierowanie HTTP do `/pl/`, a następnie sprawdź działanie adresów i SEO. Nie przekierowuj wersji językowych w zależności od IP użytkownika.
5. Przetestuj formularz, menu, asystenta oraz linki na rzeczywistym hostingu.

## Struktura
- `src/index.template.html` — jeden wspólny szablon strony.
- `locales/pl.json` — polskie teksty, metadane i komunikaty asystenta.
- `data/site.json` — domena, adres kontaktowy, język i waluta domyślna, dozwolone waluty i konfiguracja katalogu produktów.
- `assets/` — wspólny CSS, JavaScript, moduł cenowy, logo i grafiki.
- `build.mjs` — generator statycznego HTML, bez dodatkowych zależności.
- `dist/` — gotowa wersja do publikacji, zawiera polską stronę, podstawowe informacje o prywatności, sitemap i robots.txt.

## Zmiana treści i przebudowa
Do edycji źródeł i generowania HTML potrzebny jest Node.js (testowano wersję 22). Po zmianach uruchom `node build.mjs` w katalogu projektu. Generator odtwarza cały folder `dist`; nie edytuj go ręcznie. Do samego podglądu i publikacji Node.js nie jest potrzebny.

## Dodanie języka EN
Skopiuj `locales/pl.json` do `locales/en.json`. Ustaw `locale` na `en`, `label` na `EN` i `published` na `false` na czas tłumaczenia. Przetłumacz wartości wszystkich kluczy `messages` (zachowaj klucze i parametry, np. `{step}`). Sprawdź również nazwy marki i komunikaty formularza. Po redakcji ustaw `published: true` i uruchom `node build.mjs`. Generator utworzy `/en/`, zaktualizuje nawigację, sitemap i wzajemne hreflang oraz canonical. Nie duplikuj JS ani CSS. Tylko języki oznaczone jako published są generowane. Ścieżki sekcji w obrębie strony pozostają stabilne. W tej wersji nie publikujemy jeszcze angielskiego tłumaczenia.

## Waluty i sprzedaż
Moduł `SFPCommerce` obsługuje niezależny wybór PLN, EUR, USD i formatowanie kwoty poprzez `Intl.NumberFormat`. Dla przyszłego produktu przewidujemy `prices: {"PLN": 499, "EUR": 119, "USD": 139}` — to przykład modelu danych, nie cennik. Kwoty należy zatwierdzać niezależnie dla każdego rynku; nie ma automatycznego przelicznika. Moduł nie wyświetla fikcyjnych cen, koszyka ani nie pobiera opłat. W przyszłości trzeba podłączyć katalog, przełącznik waluty i wiarygodny backend płatności.

## Kontakt i prywatność
Zachowano adres z V3 `kontakt@smartflowpartners.pl` — właścicielka musi potwierdzić jego poprawność. Formularz kontaktowy i formularz asystenta otwierają wiadomość w lokalnym kliencie poczty (`mailto:`); nic nie jest wysyłane automatycznie. Formspree/CRM nie są skonfigurowane. Brak kont, płatności, analityki reklamowej i zewnętrznych fontów. Moduł walut może zapisać lokalnie preferencję użytkownika dopiero po zmianie waluty. Przed publikacją należy uzupełnić dane firmy, zweryfikować obowiązki prywatności i docelową obsługę formularza. Nie używaj poufnych danych klientów w portfolio. Portfolio zawiera prezentację produktu demonstracyjnego, nie referencję z wdrożenia.

## Testy wykonane
- Budowanie statycznego HTML, kontrola składni JS.
- Podgląd HTML z osadzonymi zasobami w Chromium (1440×1000 i 390×844).
- Menu mobilne, pełne przejście ścieżki rekomendacji Power BI, zamykanie asystenta, formatowanie EUR.
- Brak błędów JS i przewijania poziomego w przetestowanych widokach.
- Nie testowano dostarczenia e-maila, hostingu produkcyjnego, płatności ani pełnego audytu SEO/WCAG.

## V5 — Finance Control (SFP-P001)
- W sekcji Produkty dodano oryginalny film MP4 użytkowniczki, odtwarzacz bez autoplay i pobieralne, samodzielne demo HTML. Portfolio odsyła do tej samej karty produktu.
- Demo jest rekonstrukcją na podstawie klatek filmu, a nie odzyskanym plikiem `finance-control-v02.html`. Odwzorowano widoczne sumy tygodniowe, projekty, należności i scenariusz +2 tygodnie / +50 000 zł w T5. Nie rekonstruowano niewidocznych kategorii kosztów ani oryginalnych wewnętrznych reguł budżetowych. Wartość 60 000 zł przekroczenia budżetów jest informacją widoczną w filmie, nie przeliczanym KPI.
- Bazowe saldo 291 955 zł, scenariusz -3 375 zł, różnica -295 330 zł, najniższe saldo -49 820 zł.
- Aby zastąpić rekonstrukcję oryginałem po weryfikacji, podmień `assets/finance-control-demo.html` i uruchom `node build.mjs`. Zaktualizuj opis `finance.note` w tłumaczeniach.
- W V4 poprawiono również błędną ścieżkę do wspólnego `assets/script.js`.
- Demo jest po polsku; tłumaczenia strony są nadal w plikach językowych. Bez płatności, bez gromadzenia danych klientów.

Testy V5: Chromium na podglądzie osadzonym: wczytanie filmu 36,5 s, pobieranie HTML, scenariusz bazowy i własny, filtr Alfa, należności, pobranie CSV, reset, brak błędów JS i przewijania poziomego przy 390 px. Test hostingu produkcyjnego i lokalnych adresów HTTP/file był niedostępny w środowisku testowym.

## V6.1
Usunięto przycisk pobierania HTML (historyczny opis V5 powyżej nie dotyczy V6.1). Demo online nadal publiczne. Przycisk zapytania uzupełnia formularz; wysyłka nadal mailto.
Cloudflare deployment - Release V6.1
