"""Add the WFRP4ED mental corruption table to the legacy SQLite database."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parents[1] / "data" / "rpg.sqlite3"
TABLE_ID = "zepsucie-psychiczne"
DESCRIPTION = (
    "Spaczony umysł nie jest tak wyraźnie widoczny jak wystająca macka, ale może mieć równie "
    "niszczycielski wpływ na życie. Użyj poniższych opisów wyników rzutów, jeśli chcesz stworzyć "
    "niepowtarzalną mutację psychiczną, która pasuje do danej postaci. Niech rozwija się z czasem, "
    "by stworzyć wiarygodnie brzmiący, nowy sposób myślenia. To może być zupełnie nowe otwarcie "
    "dla postaci i chwila, w której można ją zacząć odgrywać w inny, prawdopodobnie znacznie bardziej "
    "potworny sposób. Taka sytuacja to dobra okazja do zmiany Motywacji."
)
ENTRIES = [
    ("01–05", "Odrażające zachcianki", "Ogłada –5, Siła Woli –5"),
    ("06–10", "Wewnętrzna bestia", "Siła Woli +10, Ogłada –5, Inteligencja –5"),
    ("11–15", "Chaotyczne sny", "Postać przez pierwsze 2 godziny po śniadaniu nie jest uznawana za Zmęczoną."),
    ("16–20", "Nieustanne dreszcze", "Inicjatywa –5, Zręczność –5"),
    ("21–25", "Mitomania", "Inicjatywa –5, Siła Woli –5"),
    ("26–30", "Straszny niepokój", "Siła Woli –10"),
    ("31–35", "Nienawistne podejście", "Wrogość (patrz Psychologia) wobec wszystkich istot poza rasą postaci."),
    ("36–40", "Bezduszność", "Siła Woli +10, Ogłada –10"),
    ("41–45", "Zazdrosne myśli", "Ogłada –10"),
    ("46–50", "Strach przed samotnością", "–10 do wszystkich Testów wykonywanych w samotności."),
    ("51–55", "Blokada psychiczna", "Inteligencja –10"),
    ("56–60", "Bluźniercze poglądy", "Siła Woli –10, Zwinność +10"),
    ("61–65", "Chwiejne morale", "Za każdym razem, gdy postaci nie powiedzie się Test Siły Woli, otrzymuje 1 poziom Paniki."),
    ("66–70", "Paranoja", "Inicjatywa –5, Inteligencja –5"),
    ("71–75", "Uzależnienie od adrenaliny", "Siła Woli +10, Inicjatywa –10"),
    ("76–80", "Dręczące wizje", "Inicjatywa –10"),
    ("81–85", "Kompletny świr", "Ogłada –20, Siła Woli +10"),
    ("86–90", "Złe zamiary", "–10 do Testów, które nie mają na celu krzywdzenia innych; +10, jeśli zamiarem jest wyrządzenie krzywdy."),
    ("91–95", "Bezbożny szał", "Siła Bojowa (patrz Psychologia), Walka Wręcz +10"),
    ("96–00", "Drżączka", "Zwinność +5, Ogłada –5"),
]

with sqlite3.connect(DB_PATH) as connection:
    connection.execute(
        "INSERT OR REPLACE INTO rpg_tables "
        "(id, game_slug, position, title, description, type, min_roll, max_roll) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (TABLE_ID, "warhammer", 18, "Zepsucie Psychiczne", DESCRIPTION, "roll-matrix", 1, 100),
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
        [(TABLE_ID, index, label) for index, label in enumerate(("k100", "Opis mutacji", "Efekt"))],
    )
    connection.executemany(
        "INSERT INTO entries (table_id, position, roll, rank, category, name, description) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        [(TABLE_ID, index, roll, None, name, name, "") for index, (roll, name, _) in enumerate(ENTRIES)],
    )
    connection.executemany(
        "INSERT INTO entry_cells (entry_id, position, value) VALUES "
        "((SELECT entry_id FROM entries WHERE table_id = ? AND position = ?), ?, ?)",
        [(TABLE_ID, index, 0, effect) for index, (_, _, effect) in enumerate(ENTRIES)],
    )
