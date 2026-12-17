"""Add the supplied WFRP4ED leg critical fragment to the legacy SQLite database."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parents[1] / "data" / "rpg.sqlite3"
TABLE_ID = "rany-krytyczne-nog"
DESCRIPTION = "Pełna tabela ran krytycznych nóg."
ENTRIES = [
    ("01–10", "Stłuczony palec", "1", "W wyniku starcia postać otrzymuje bolesne uderzenie w paluch. Należy przeprowadzić Przeciętny (+20) Test Odporności, a jeśli ten się nie powiedzie, do końca następnej Rundy wszystkie Testy Zwinności obarczone będą karą –10."),
    ("11–20", "Skręcona kostka", "1", "Niepewny krok kończy się skręceniem kostki. Wszystkie Testy Zwinności obarczone są karą –10 na 1k10 dni."),
    ("21–25", "Płytkie cięcie", "1", "Postać otrzymuje 1 poziom Krwawienia."),
    ("26–30", "Utrata równowagi", "1", "W wyniku szamotaniny postać traci równowagę. Musi także zdać Wymagający (+0) Test Odporności, w przeciwnym wypadku otrzyma Stan Powalony."),
    ("31–35", "Cios w udo", "2", "Bolesny cios uderza prosto w górną część uda, tuż przy biodrze. Postać otrzymuje 1 poziom Krwawienia, musi również wykonać Przeciętny (+20) Test Odporności, a jeśli się nie uda, otrzyma Stan Powalony."),
    ("36–40", "Zwichnięta kostka", "2", "W wyniku zwichnięcia postać otrzymuje Uraz Zerwanie mięśni (pomniejsze)."),
    ("41–45", "Nadwyrężone kolano", "2", "Z powodu niezdarnego kroku kolano nie wytrzymuje. Wszystkie Testy Zwinności otrzymują karę –20 na 1k10 dni."),
    ("46–50", "Paskudnie przecięty paluch", "2", "Postać otrzymuje 1 poziom Krwawienia. Musi także zdać Wymagający (+0) Test Odporności. Jeśli ten się nie uda, postać traci 1 palec u nogi – Amputacja (przeciętna)."),
    ("51–55", "Paskudne cięcie", "3", "Postać otrzymuje 2 poziomy Krwawienia, a na jej łydce pojawia się głębokie otwarte rozcięcie. Musi także zdać Wymagający (+0) Test Odporności, w przeciwnym wypadku otrzyma Stan Powalenie."),
    ("56–60", "Skręcone kolano", "3", "Postać, próbując uniknąć ciosu przeciwnika, odskakuje, ale manewr kończy się poważnym skręceniem kolana. Otrzymuje Uraz Zerwanie mięśni (poważne)."),
    ("61–65", "Porażona noga", "3", "Cios wgniata się głęboko w biodro. Postać otrzymuje Stany: Powalenie oraz 2 poziomy Krwawienia. Zyskuje też Uraz Złamanie (pomniejsze). Musi także zdać Wymagający (+20) Test Odporności, w przeciwnym wypadku otrzyma również 1 poziom Oszołomienia."),
    ("66–70", "Poszarpane udo", "3", "Postać otrzymuje 3 poziomy Krwawienia, a cios odrywa kawał mięśni z jej uda. Musi także zdać Wymagający (+0) Test Odporności, w przeciwnym wypadku otrzyma Stan Powalenie. Dopóki postać nie otrzyma pomocy Chirurgicznej i udo nie zostanie zszyte, każda Rana otrzymana w tę nogę będzie skutkować zwiększeniem Krwawienia o 1 poziom."),
    ("71–75", "Zerwane ścięgno", "4", "W wyniku zerwania ścięgna w nodze postać otrzymuje Stany: Powalenie i Oszołomienie. Musi także zdać Trudny (–20) Test Odporności, w przeciwnym wypadku nastąpi Utrata Przytomności. Noga jest bezwładna (patrz: Amputacje), a cios skutkuje Urazem Zerwanie mięśni (poważne)."),
    ("76–80", "Rozerwana łydka", "4", "Cios trafia czysto pod kolano, rozcinając mięśnie i ścięgna aż do kości. Postać otrzymuje Stany: Powalenie i 1 poziom Oszołomienia. Ponadto zyskuje Urazy Zerwanie mięśni (pomniejsze) oraz Złamanie (pomniejsze)."),
    ("81–85", "Strzaskane kolano", "4", "Cios roztrzaskuje rzepkę, której fragmenty wbijają się w mięśnie i staw. Postać otrzymuje Stany: Powalenie, 1 poziom Krwawienia i 1 poziom Oszołomienia oraz Uraz Złamanie (poważne), padając na ziemię i trzymając się za strzaskane kolano."),
    ("86–90", "Zwichnięte kolano", "4", "Kolano zostaje wyrwane ze stawu. Postać otrzymuje Stan Powalenie i pada na ziemię. Musi zdać Trudny (–20) Test Odporności, w przeciwnym wypadku otrzyma 1 poziom Oszołomienia, którego nie można usunąć, dopóki nie zostanie jej udzielona Pomoc Medyczna. Jednakże nastawienie kolana, nawet po udzieleniu Pomocy Medycznej, wymaga Wydłużonego Przeciętnego (+20) Testu Leczenia, w którym należy osiągnąć co najmniej 6 PS. Dopiero wtedy postać będzie mogła znów ruszać nogą. Szybkość spada o połowę, a wszystkie Testy, w których wykorzystywana jest noga, otrzymują karę –10 przez 1k10 dni."),
    ("91–93", "Zmiażdżona stopa", "5", "Cios miażdży stopę postaci. Ta musi również wykonać Przeciętny (+20) Test Odporności, a jeśli się jej nie uda, otrzyma Stan Powalenie, straci 1 palec u nogi, a także 1 dodatkowy palec za każdy PS poniżej 0 – Amputacja (przeciętna). Postać otrzymuje 2 poziomy Krwawienia. Jeśli w ciągu 1k10 dni nie zostanie przeprowadzona operacja Chirurgiczna, będzie trzeba amputować całą stopę."),
    ("94–96", "Odcięta stopa", "5", "Cios odcina stopę, która odlatuje na 1k4 metry w losowym kierunku (patrz Rozrzut) – Amputacja (trudna). Postać otrzymuje Stany: Powalenie, 3 poziomy Krwawienia i 2 poziomy Oszołomienia."),
    ("97–99", "Przecięte ścięgno", "5", "Ważne ścięgno w nodze zostaje przecięte. Kończyna nie wytrzymuje ciężaru ciała, a postać pada na ziemię, wrzeszcząc z bólu. Otrzymuje Stany: Powalenie, 2 poziomy Krwawienia i 2 poziomy Oszołomienia – Amputacja (bardzo trudna)."),
    ("00", "Strzaskana miednica", "Śmierć", "Cios miażdży miednicę, odcinając jedną nogę i wrzynając się w drugą. Ból, szok i utrata krwi są tak duże, że postać pada martwa na ziemię."),
]

with sqlite3.connect(DB_PATH) as connection:
    connection.execute(
        "INSERT OR REPLACE INTO rpg_tables "
        "(id, game_slug, position, title, description, type, min_roll, max_roll) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (TABLE_ID, "warhammer", 17, "Rany Krytyczne Nóg", DESCRIPTION, "roll-matrix", 1, 100),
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
