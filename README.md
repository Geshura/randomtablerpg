# Kość i Los — warsztat tabel RPG

Aplikacja do losowania i przeglądania tabel dla Warhammera Fantasy 4. edycji oraz Zewu Cthulhu 7. edycji.

## Dane

`data/rpg.sqlite3` jest źródłem danych. Skrypt `build_pages.py` eksportuje z niego dane do plików JSON używanych przez statyczną stronę. JSON jest generowany przy budowaniu i nie jest ręcznie utrzymywanym magazynem danych.

## GitHub Pages

Workflow GitHub Actions przy każdym wdrożeniu uruchamia `python build_pages.py`, a następnie publikuje zawartość katalogu `dist/`. Paczka zawiera strony, zasoby przeglądarkowe oraz wygenerowane `data/warhammer.json` i `data/cthulhu.json`; nie zawiera bazy SQLite ani plików konfiguracyjnych.

W repozytorium GitHub włącz Pages przez **Settings → Pages → Build and deployment → GitHub Actions**. Po wypchnięciu zmian na `main` lub `master` workflow zbuduje i opublikuje stronę.

## Uruchomienie lokalne

Wymagany jest Python 3.10 lub nowszy:

```sh
python server.py
```

Otwórz <http://127.0.0.1:8000>. Lokalny serwer czyta bazę SQLite. Możesz też zbudować statyczny pakiet lokalnie:

```sh
python build_pages.py
```

Gotowa strona znajdzie się w `dist/`.

## Hosting PHP i MariaDB (opcjonalnie)

Jeśli strona jest publikowana na hostingu z PHP, endpoint `api/tables.php` może pobierać dane z MySQL/MariaDB. Skopiuj `api/config.example.php` do ignorowanego przez Git `api/config.local.php` i uzupełnij dane dostępowe. Nie umieszczaj haseł w JavaScript ani w repozytorium. Interfejs najpierw próbuje endpoint PHP, a następnie korzysta z eksportu JSON.
