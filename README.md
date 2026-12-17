# Kość i Los — warsztat tabel RPG

Aplikacja do losowania i przeglądania tabel dla Warhammera Fantasy 4. edycji oraz Zewu Cthulhu 7. edycji.

## Dane

`data/rpg.sqlite3` jest źródłem danych. Skrypt `build_pages.py` eksportuje z niego dane do plików JSON używanych przez statyczną stronę. JSON jest generowany przy budowaniu i nie jest ręcznie utrzymywanym magazynem danych.

## GitHub Pages

Workflow GitHub Actions przy każdym wdrożeniu uruchamia `python build_pages.py`, a następnie publikuje zawartość katalogu `dist/`. Paczka zawiera strony, zasoby przeglądarkowe oraz wygenerowane `data/warhammer.json` i `data/cthulhu.json`; nie zawiera bazy SQLite ani plików konfiguracyjnych.

W repozytorium GitHub włącz Pages przez **Settings → Pages → Build and deployment → GitHub Actions**. Po wypchnięciu zmian na `main` lub `master` workflow zbuduje i opublikuje stronę.

## Uruchomienie lokalne (Django)

Lokalna aplikacja używa Django, szablonów HTML i plików statycznych CSS/JavaScript. Django korzysta z istniejącej bazy `data/rpg.sqlite3`.

```sh
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py runserver
```

Otwórz <http://localhost:8000>. Możesz też uruchomić serwer skrótem `python server.py`.

Panel administracyjny jest dostępny pod <http://localhost:8000/admin/>. Utwórz konto poleceniem:

```sh
.venv\Scripts\python manage.py createsuperuser
```

Modele RPG mapują istniejące tabele SQLite bez ich przebudowy; migracje Django dodają tylko własne tabele frameworka.

## Wersja statyczna

GitHub Pages nadal publikuje statyczny pakiet generowany z tej samej bazy poleceniem `python build_pages.py`. Wdrażanie Pages nie uruchamia Django.

## Hosting PHP i MariaDB (opcjonalnie)

Jeśli strona jest publikowana na hostingu z PHP, endpoint `api/tables.php` może pobierać dane z MySQL/MariaDB. Skopiuj `api/config.example.php` do ignorowanego przez Git `api/config.local.php` i uzupełnij dane dostępowe. Nie umieszczaj haseł w JavaScript ani w repozytorium. Interfejs najpierw próbuje endpoint PHP, a następnie korzysta z eksportu JSON.
