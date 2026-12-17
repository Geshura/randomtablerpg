"""Add the WFRP4ED physical corruption table to the legacy SQLite database."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parents[1] / "data" / "rpg.sqlite3"
TABLE_ID = "zepsucie-fizyczne"
DESCRIPTION = (
    "Skorzystaj z opisów poniżej, by stworzyć własne, niepowtarzalne wersje mutacji. Nie spiesz się – "
    "opisuj, w jaki sposób się pojawiają, dodając tyle makabrycznych i przerażających szczegółów, ile tylko "
    "potrafisz. Jeśli mutacja jest wyraźnie widoczna, postać nie tylko otrzymuje znaczne kary do Testów Ogłady, "
    "w zależności od mutacji i okoliczności. Ludzie będą też przed nią uciekać, a życie błyskawicznie stanie się "
    "naprawdę skomplikowane, gdy zaczną deptać jej po piętach Łowcy Czarownic."
)
ENTRIES = [
    ("01–05", "Zwierzęce nogi", "Szybkość +1"),
    ("06–10", "Otyłość", "Szybkość –1, Siła +5, Wytrzymałość +5"),
    ("11–15", "Wydłużone palce", "Zręczność +10"),
    ("16–20", "Wychudzone ciało", "Siła –10, Zwinność +5"),
    ("21–25", "Ogromne oczy", "+10 do wszystkich związanych ze wzrokiem Testów Percepcji"),
    ("26–30", "Dodatkowe stawy w nogach", "Zwinność +5"),
    ("31–35", "Dodatkowe usta", "Rzuć k100, by ustalić Miejsce Trafienia, w którym się pojawią"),
    ("36–40", "Mięsista macka", "Postać zyskuje Cechę Stworzenia Macki (patrz strona 339)"),
    ("41–45", "Świecąca skóra", "Blask porównywalny z płomieniem świecy"),
    ("46–50", "Nieludzka uroda", "Ogłada +10, rany zawsze goją się bez blizn"),
    ("51–55", "Odrażona twarz", "–20 do Testów Ogłady"),
    ("56–60", "Stalowa skóra", "+2 Punkty Pancerza na wszystkich Miejscach Trafienia, Zwinność –10"),
    ("61–65", "Zwisający jęzor", "–10 do wszystkich Testów Języka Migowego"),
    ("66–70", "Niejednolite opierzenie", "Rzuć dwukrotnie, by ustalić Miejsce Trafienia porośnięte pierzem"),
    ("71–75", "Krótkie nogi", "Szybkość –1"),
    ("76–80", "Kolczaste łuski", "+1 Punkt Pancerza na wszystkich Miejscach Trafienia"),
    ("81–85", "Nierówne rogi", "+1 Punkt Pancerza na głowie. Postać leży jakby posiadała Cechę Stworzenia Broń o współczynniku obrażeń +BS (patrz strona 343)"),
    ("86–90", "Sącząca się ropa", "Rzuć k100, by ustalić Miejsce Trafienia, z którego się sączy"),
    ("91–95", "Wibrysy", "+10 do Tropienia"),
    ("96–00", "Decyzja MG", "MG wybiera mutację albo Cechę Stworzenia potwora (patrz strona 338)"),
]

with sqlite3.connect(DB_PATH) as connection:
    connection.execute(
        "INSERT OR REPLACE INTO rpg_tables "
        "(id, game_slug, position, title, description, type, min_roll, max_roll) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (TABLE_ID, "warhammer", 19, "Zepsucie Fizyczne", DESCRIPTION, "roll-matrix", 1, 100),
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
