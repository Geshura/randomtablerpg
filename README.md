# Kość i Los — warsztat tabel RPG

Aplikacja do losowania i przeglądania tabel dla Warhammera Fantasy 4. edycji oraz Zewu Cthulhu 7. edycji. Dane tabel są przechowywane w bazie SQLite: `data/rpg.sqlite3`.

## Uruchomienie lokalne

Wymagany jest Python 3.10 lub nowszy. Dodatkowe pakiety nie są potrzebne.

```sh
python server.py
```

Otwórz <http://127.0.0.1:8000>. Serwer udostępnia strony i pobiera dane bezpośrednio z SQLite przez endpoint `/api/tables`. Odpowiedź API jest przesyłana jako JSON, ale pliki JSON ani XML nie służą jako magazyn danych.

## Baza danych

Plik `data/rpg.sqlite3` jest jedynym trwałym źródłem tabel. Zawiera tabele `games`, `rpg_tables`, `table_columns`, `entries`, `entry_cells` i `table_notes`. Można go otworzyć dowolnym narzędziem obsługującym SQLite.

Aby dodać lub zmienić tabele, edytuj bazę SQLite. Serwer odczytuje jej zawartość przy każdym ?ądaniu API.

## Hosting

GitHub Pages obsługuje wyłącznie pliki statyczne i nie uruchomi serwera SQLite. Do publikacji aplikacji potrzebny jest hosting, na którym można uruchomić Pythona i przechowywać plik bazy danych.
