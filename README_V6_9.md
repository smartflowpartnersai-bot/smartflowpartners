# SmartFlowPartners V6.9 — SEO, wydajność i przygotowanie analityki

## Zmiany
- Radosław Lewandowski: podpis Manager w PL/EN, spójny opis kompetencji managerskich.
- JSON-LD: Organization, WebSite, WebPage, usługi i e-book z rzeczywistą ceną premierową 19 PLN. Cena jest wpisana w schema i musi być aktualizowana razem z treścią strony i Payhip po premierze.
- Trzy duże grafiki przekonwertowane do WebP z zachowaniem proporcji; zmiana z ok. 5,6 MB do ok. 0,24 MB. Film Finance Control nie został zmieniony, a jego preload ustawiono na none.
- Brak modyfikacji Worker, konfiguracji Cloudflare, Turnstile, Make, Payhip i Stripe. Formularze mają dodatkowo zdarzenie GA po potwierdzonym powodzeniu API.
- Polityka prywatności PL i EN zawiera informacje o opcjonalnym GA4. Regulamin oraz wcześniejsze otwarte kwestie prawne pozostają w README_V6_8_1.md.

## Podgląd i wdrożenie
Rozpakuj pełną paczkę. Otwórz OTWORZ_PODGLAD.html. Nie otwieraj starego index.html w katalogu źródłowym; build korzysta z src/index.template.html.
Pełna paczka zawiera gotowy dist. Konfiguracja wdrożenia bez zmian: node build.mjs i następnie wrangler deploy (zgodnie z dotychczasową procedurą).
Paczka _zmiany obejmuje kumulatywne zmiany od oryginalnego v6-1. Jeżeli nakładasz ją na starszą wersję, możesz usunąć nieużywane assets/academy-ebook-pl.png, assets/kinga-lewandowska.png, assets/radoslaw-lewandowski.png; build i tak wyklucza je z dist.
Nie wdrożono publicznie i nie zmieniono DNS ani żadnych kont.

## GA4 – NIEAKTYWNE, dopóki measurementId jest pusty
1. W Google Analytics utwórz właściwość GA4 i strumień Web dla https://smartflowpartners.ai; skopiuj Measurement ID G-... (nie jest to sekret). W ustawieniach strumienia wyłącz Enhanced Measurement, aby mierzyć tylko świadomie zdefiniowane zdarzenia (bez automatycznych formularzy, outbound URL itp.). Nie uruchamiaj Google Signals, personalizacji reklam ani integracji Ads; ustaw retencję zdarzeń na 14 miesięcy lub odpowiednio popraw politykę.
2. Przed aktywacją zweryfikuj warunki powierzenia, transfery danych, rzeczywiste ustawienia prywatności Google i okres retencji. Aktualizuj politykę w razie różnic.
3. W data/site.json wpisz analytics.measurementId, następnie zbuduj i wdróż. Tag działa wyłącznie na https://smartflowpartners.ai, nigdy w lokalnym podglądzie lub na workers.dev. Przełącznik zgód jest widoczny tylko przy skonfigurowanym ID. W trybie basic consent tag w ogóle nie jest pobierany bez zgody; przy wycofaniu jest wyłączany i strona się przeładowuje.
4. Przetestuj świeżą sesję: przed zgodą i po odmowie brak żądań GA; po zgodzie Realtime/DebugView pokazuje page_view, po cofnięciu brak dalszej wysyłki. Sprawdź również wersję angielską i przeglądarkę mobilną. Późniejsze testy na produkcji są niezbędne: lokalny test symuluje logikę, nie połączenie z Google.
5. Oznacz w GA4 jako kluczowe zdarzenia generate_lead oraz ebook_checkout_click (jeśli chcesz analizować kliknięcie, a nie zakup). finance_demo_open to otwarcie demo, nie pobranie.
- generate_lead: dopiero po potwierdzeniu odpowiedzi API; lead_source ma wyłącznie wartości contact_form / solution_wizard.
- ebook_checkout_click: kliknięcie prowadzące do Payhip, nie dowód zapłaty.
- finance_demo_open: otwarcie interaktywnego demo.
- page_view: wyłącznie po zgodzie.
- Brak rzeczywistego pomiaru opłaconych zamówień; wymaga oddzielnej, sprawdzonej integracji Payhip/Stripe. Nie oznaczamy zdarzenia purchase na kliknięciu.
- Żadne pola formularza nie są przekazywane w zdarzeniach. Usunięcie query i fragmentu z przekazywanego page_location. Przed uruchomieniem zweryfikuj rzeczywiste żądania sieciowe.

## Search Console
Otwórz https://search.google.com/search-console/, dodaj usługę typu Domena: smartflowpartners.ai, skopiuj rekord TXT i umieść go u faktycznego dostawcy DNS (najpierw sprawdź, kto obsługuje nameserwery). Nie zmieniaj innych rekordów. Po weryfikacji zgłoś https://smartflowpartners.ai/sitemap.xml. Alternatywnie dla URL-prefix można użyć google-site-verification: przygotowane pole searchConsoleVerification w data/site.json. Sprawdź indeksowanie PL/EN, test wyników z elementami rozszerzonymi i PageSpeed Insights po opublikowaniu. Sam JSON-LD nie gwarantuje specjalnego wyniku ani pozycji SEO.

## Testy
node build.mjs; node tests/analytics.test.cjs; kontrola linków, źródeł zdjęć, JSON-LD i wersji językowych; Worker/config Cloudflare zachowane bajt w bajt. Nie wykonano testów na publicznej domenie ani rzeczywistego raportowania GA4.
