"""Add the WFRP4ED torso critical table to the legacy SQLite source database."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parents[1] / "data" / "rpg.sqlite3"
TABLE_ID = "rany-krytyczne-korpusu"
DESCRIPTION = (
    "Gdy otrzymasz Ranę Krytyczną z powodu utraty wszystkich Punktów Żywotności, "
    "rzuć k100 na właściwej tabeli Ran Krytycznych. Przy Trafieniu Krytycznym "
    "nie ustala się Miejsca Trafienia zwykłym rzutem: wykonaj dodatkowy rzut k100 "
    "i sprawdź tabelę dla odpowiedniej lokacji. Opisane dodatkowe Rany nie są "
    "zmniejszane przez Bonus z Wytrzymałości ani Punkty Pancerza i nie powodują "
    "kolejnej Rany Krytycznej. Efekty trwają zgodnie z opisem; Utrata Przytomności "
    "kończy się wraz ze sceną lub po udzieleniu Pomocy Medycznej, o ile nie podano inaczej."
)

ENTRIES = [
    ("01–10", "Ledwie draśnięcie", "1", "Postać otrzymuje 1 poziom Krwawienia."),
    ("11–20", "Cios w bebechy", "1", "Postać otrzymuje 1 poziom Oszołomienia. Musi również wykonać Łatwy (+40) Test Odporności. Jeśli ten się nie uda, postać zwymiotuje i otrzyma Stan Powalony."),
    ("21–25", "Poniżej pasa!", "1", "Postać musi wykonać Trudny (–20) Test Odporności. Jeśli test się nie powiedzie, otrzymuje 3 poziomy Oszołomienia."),
    ("26–30", "Cios w krzyż", "1", "Postać otrzymuje Uraz Zerwanie mięśni (pomniejsze)."),
    ("31–35", "Bez tchu", "2", "Postać otrzymuje 1 poziom Oszołomienia. Musi również zdać Przeciętny (+20) Test Odporności albo otrzyma Stan Powalony. Szybkość zmniejsza się o połowę na 1k10 Rund, czyli dopóki postać nie zacznie oddychać normalnie."),
    ("36–40", "Stłuczone żebra", "2", "Wszystkie Testy Zwinności otrzymują karę –10 na 1k10 dni."),
    ("41–45", "Stłuczony obojczyk", "2", "Losowo wyznacz ramię. Wszystko, co było trzymane w dłoni po tej stronie ciała, wypada, a ramię jest bezużyteczne przez 1k10 Rund (patrz Amputacja)."),
    ("46–50", "Niewinne cięcie", "2", "Postać otrzymuje 2 poziomy Krwawienia."),
    ("51–55", "Połamane żebra", "3", "Cios łamie jedno lub kilka żeber. Postać otrzymuje 1 poziom Oszołomienia. Ponadto otrzymuje Uraz Złamanie (pomniejsze)."),
    ("56–60", "Ziejąca rana", "3", "Postać otrzymuje 3 poziomy Krwawienia. Dopóki ktoś nie udzieli jej Pomocy Chirurgicznej, za każdym razem gdy postać otrzyma Ranę w korpus, otrzymuje dodatkowy poziom Krwawienia, gdy rozcięcie się otwiera."),
    ("61–65", "Bolesne cięcie", "3", "Postać otrzymuje 2 poziomy Krwawienia oraz 1 poziom Oszołomienia. Musi także zdać Trudny (–20) Test Odporności, w przeciwnym wypadku nastąpi Utrata Przytomności z powodu bólu. Jeśli Test nie zakończy się co najmniej 4 PS, postać wyje z bólu."),
    ("66–70", "Uszkodzenie tętnicy", "3", "Postać otrzymuje 4 poziomy Krwawienia. Dopóki ktoś nie udzieli jej Pomocy Chirurgicznej, za każdym razem gdy postać otrzyma Ranę w korpus, otrzymuje dodatkowe 2 poziomy Krwawienia."),
    ("71–75", "Naderwane mięśnie pleców", "4", "Plecy przemieniają się w jedną wielką stertę obezwładniającego bólu. Postać otrzymuje Uraz Zerwanie mięśni (pomniejsze)."),
    ("76–80", "Złamane biodro", "4", "Postać otrzymuje 1 poziom Oszołomienia. Musi także zdać Wymagający (+0) Test Odporności, w przeciwnym wypadku otrzyma Stan Powalony. Ponadto otrzymuje Uraz Złamanie (pomniejsze)."),
    ("81–85", "Poważna rana klatki piersiowej", "4", "Postać otrzymuje poważny cios w klatkę piersiową, który oddziela skórę od mięśni i ścięgien. Otrzymuje 4 poziomy Krwawienia. Dopóki ktoś nie udzieli jej Pomocy Chirurgicznej i nie zszyje rany, za każdym razem gdy postać otrzyma Ranę w korpus, otrzymuje dodatkowy poziom Krwawienia, a rana się otwiera."),
    ("86–90", "Rana brzucha", "4", "Cios skutkuje zadaniem Ropiejącej Rany (patrz Choroby i infekcje) i otrzymaniem 2 poziomów Krwawienia."),
    ("91–93", "Strzaskana klatka piersiowa", "5", "Postać otrzymuje 1 poziom Oszołomienia, który można jedynie usunąć, udzielając Pomocy Medycznej, a także Uraz Złamanie (poważne)."),
    ("94–96", "Złamany obojczyk", "5", "Postać pada na ziemię w stanie Utrata Przytomności i nie ocknie się, dopóki nie zostanie jej udzielona Pomoc Medyczna, a ponadto otrzymuje Uraz Złamanie (poważne)."),
    ("97–99", "Krwotok wewnętrzny", "5", "Postać otrzymuje 1 poziom Krwawienia, który można usunąć jedynie za pomocą Pomocy Chirurgicznej. Ponadto Rana skutkuje także Urazem Zatrucie Krwi (patrz Choroby i infekcje)."),
    ("00", "Rozpłatanie", "Śmierć", "Postać zostaje przecięta na dwoje. Górna połowa korpusu pada w losowym kierunku, a wszystkie postaci w promieniu 2 metrów zostają skąpane we fontannie krwi."),
]

with sqlite3.connect(DB_PATH) as connection:
    connection.execute(
        "INSERT OR REPLACE INTO rpg_tables "
        "(id, game_slug, position, title, description, type, min_roll, max_roll) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (TABLE_ID, "warhammer", 16, "Rany Krytyczne Korpusu", DESCRIPTION, "roll-matrix", 1, 100),
    )
    connection.execute(
        "DELETE FROM entry_cells WHERE entry_id IN "
        "(SELECT entry_id FROM entries WHERE table_id = ?)",
        (TABLE_ID,),
    )
    connection.execute("DELETE FROM entries WHERE table_id = ?", (TABLE_ID,))
    connection.execute("DELETE FROM table_columns WHERE table_id = ?", (TABLE_ID,))
    connection.execute("DELETE FROM table_notes WHERE table_id = ?", (TABLE_ID,))
    connection.executemany(
        "INSERT INTO table_columns (table_id, position, label) VALUES (?, ?, ?)",
        [(TABLE_ID, index, label) for index, label in enumerate(("Rzut", "Opis", "Rany", "Dodatkowe efekty"))],
    )
    connection.executemany(
        "INSERT INTO entries (table_id, position, roll, rank, category, name, description) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        [(TABLE_ID, index, roll, None, roll, name, effect) for index, (roll, name, _, effect) in enumerate(ENTRIES)],
    )
    connection.executemany(
        "INSERT INTO entry_cells (entry_id, position, value) VALUES "
        "((SELECT entry_id FROM entries WHERE table_id = ? AND position = ?), ?, ?)",
        [(TABLE_ID, index, 0, name) for index, (_, name, _, _) in enumerate(ENTRIES)]
        + [(TABLE_ID, index, 1, wounds) for index, (_, _, wounds, _) in enumerate(ENTRIES)]
        + [(TABLE_ID, index, 2, effect) for index, (_, _, _, effect) in enumerate(ENTRIES)],
    )
