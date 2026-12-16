# Kość i Los — warsztat tabel RPG

Lekka aplikacja przeglądarkowa do losowania wyników z tabel. Interfejs i mechanika są w `index.html`, `style.css` i `app.js`; zestawy tabel są osobnymi plikami JSON w `data/`.

Interfejs dopasowuje się do telefonu i komputera. Po opublikowaniu przez HTTPS można też zainstalować aplikację z menu przeglądarki; zapisane pliki i tabele działają również offline.

## Uruchomienie

Aplikację należy otworzyć przez lokalny serwer HTTP, ponieważ przeglądarka blokuje pobieranie plików JSON z dysku. W katalogu projektu można uruchomić na przykład:

```sh
python -m http.server 8000
```

Następnie otworzyć `http://localhost:8000`.

## Publikacja na GitHub Pages

Workflow w `.github/workflows/pages.yml` publikuje stronę automatycznie po każdym pushu do gałęzi `main` lub `master`. Utwórz publiczne repozytorium na GitHubie, wypchnij do niego pliki projektu, a w ustawieniach repozytorium otwórz **Settings → Pages** i jako źródło wybierz **GitHub Actions**. Po zakończeniu workflow adres strony pojawi się w sekcji Pages i przy uruchomieniu workflow. Darmowy plan GitHub udostępnia Pages dla publicznych repozytoriów.

Adres tej aplikacji: <https://geshura.github.io/randomtablerpg/>.

## Dodawanie tabel

W pliku zestawu gry dodaj obiekt do tablicy `tables`. Każda tabela ma unikalne `id`, nazwę, krótki opis i listę wyników. Pole `roll` jest opcjonalne: przy jego braku aplikacja wyświetli wylosowany numer na podstawie indeksu tabeli.

```json
{
  "id": "pogoda",
  "title": "Pogoda",
  "description": "Warunki na trakcie",
  "entries": [
    { "name": "Gęsta mgła", "description": "Widoczność jest bardzo ograniczona." },
    { "name": "Ulewa", "description": "Droga szybko zamienia się w błoto." }
  ]
}
```

Nowy zestaw gry podłącz w `TABLE_FILES` w `app.js`, a jego przycisk dodaj do menu gry w `index.html`.

## Zawartość

- Warhammer Fantasy Roleplay, 4. edycja: startowa tabela profesji oraz przykładowa tabela zaczepek ulicznych.
- Zew Cthulhu, 7. edycja: startowa tabela zawodów.

To autorski, skrócony zestaw inspiracji, a nie pełny przedruk tabel z podręczników.
