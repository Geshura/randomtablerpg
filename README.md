# Kość i Los — warsztat tabel RPG

Aplikacja do losowania i przeglądania tabel dla Warhammera Fantasy 4. edycji oraz Zewu Cthulhu 7. edycji. Interfejs obsługuje lokalną bazę SQLite i produkcyjną bazę MySQL/MariaDB.

## MySQL/MariaDB na hostingu

1. Zmień hasło bazy w panelu hostingu, ponieważ poprzednie zostało ujawnione w czacie.
2. Zaimportuj plik `database/mysql-install.sql` do utworzonej, pustej bazy przez phpMyAdmin. Skrypt tworzy schemat i wypełnia go aktualnymi tabelami RPG.
3. Skopiuj `api/config.example.php` do `api/config.local.php` na hostingu i wpisz nowe dane połączenia. Plik `config.local.php` jest wyłączony z Gita.
4. Wgraj pliki aplikacji na ten sam hosting co baza. Serwer musi obsługiwać PHP z rozszerzeniem PDO MySQL.
5. Otwórz stronę i sprawdź endpoint `/api/tables.php?game=warhammer`.

Połączenie używa `localhost`, więc PHP musi działać na tym samym hostingu co baza. Nie wpisuj danych logowania w plikach JavaScript ani nie udostępniaj ich w repozytorium.

GitHub Pages nie uruchamia PHP. Wersję produkcyjną należy hostować na Twoim koncie obsługującym PHP i MySQL/MariaDB.

## Uruchomienie lokalne

Lokalnie aplikacja może korzystać z `data/rpg.sqlite3`. Wymaga Pythona 3.10 lub nowszego:

```sh
python server.py
```

Następnie otwórz <http://127.0.0.1:8000>. Serwer deweloperski odczytuje SQLite; na hostingu `api/tables.php` odczytuje MySQL/MariaDB. Oba endpointy zwracają ten sam format odpowiedzi API.

## Struktura danych

W MySQL tabele są przechowywane w relacyjnym schemacie: `games`, `rpg_tables`, `table_columns`, `entries`, `entry_cells` i `table_notes`. Dane importowe są zapisane w `database/mysql-install.sql`; pliki JSON/XML nie są używane jako magazyn tabel.
