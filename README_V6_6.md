# SmartFlowPartners V6.6

- Rozwiązania dla branż: Beauty i wellness, finanse i księgowość, handel i e-commerce, firmy usługowe, produkcja i logistyka. Szczegółowe pakiety tylko dla Beauty; pozostałe są kierunkami do indywidualnej konsultacji z klientem.
- PL i EN: 370 kluczy tłumaczeń w każdym języku, przyciski PL/EN widoczne też na telefonie, lokalne metadane i sitemap. Finance Control (film i osobna aplikacja demo) pozostaje po polsku, oznaczono to w EN. Pierwszy e-book planowany po polsku.
- Ceny bez zmian: Essential 1 990 zł, Growth 3 490 zł, Elite 5 990 zł netto od; opieka odpowiednio od 99/199/399 zł netto miesięcznie. E-book planowane 19/29 PLN.
- Zaktualizowano komunikaty formularza, zachowując ścieżkę API, akcję Turnstile, schemat i źródła zgłoszeń. Nie zmieniono worker.js ani wrangler.jsonc, sekretów, DNS, Finance Control. Faktyczny test Make po wdrożeniu pozostaje wymagany; zweryfikuj zgłoszenie PL oraz EN.
- Dotychczasowy tekst o otwieraniu mailto zastąpiono zgodnym z bieżącym mechanizmem formularza. Informacja o prywatności nadal wymaga uzupełnienia przed publicznym pozyskiwaniem leadów.
- Testy: build PL/EN, składnia kodu, weryfikacja linków i zasobów, komplet kluczy tłumaczeń, 9 CTA w obu językach (mock DOM), zgodność cen i niezmienione pliki Workera. Brak pełnego testu wizualnego w tym środowisku.
- Podgląd: po rozpakowaniu pełnego ZIP otwórz OTWORZ_PODGLAD.html. Pliki źródłowe i wygenerowany dist są w katalogu smartflowpartners-6-1. Historyczny główny index.html nie jest podglądem aktualnej wersji.
- Aktualizacja: paczka _zmiany obejmuje zmiany względem oryginalnego v6-1 (w tym V6.5/V6.5.1). Zastosuj na kopii aktualnej gałęzi, uruchom node build.mjs, wykonaj podgląd/testy, a dopiero później scal z gałęzią produkcyjną. Nie wgrywaj pliku ZIP jako jednego pliku strony.
