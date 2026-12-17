"""Add the WFRP4ED arms critical table to the legacy SQLite source database."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parents[1] / "data" / "rpg.sqlite3"
TABLE_ID = "rany-krytyczne-rak"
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
    ("01–10", "Zdrętwiałe ramię", "1", "W wyniku ataku ramię przechodzi falę odrętwienia. Postać upuszcza wszystko, co trzymała w dłoni."),
    ("11–20", "Płytkie cięcie", "1", "Postać otrzymuje 1 poziom Krwawienia w wyniku cięcia w ramię."),
    ("21–25", "Skręcenie", "1", "Skręcone ramię skutkuje Zerwaniem mięśni (pomniejszym)."),
    ("26–30", "Bardzo zdrętwiałe ramię", "1", "W wyniku ataku ramię zupełnie drętwieje. Postać upuszcza wszystko, co trzymała w dłoni, która przez 1k10 Rund – Bonus z Wytrzymałości (co najmniej 1) jest bezużyteczna. Przez ten czas należy traktować dłoń jak straconą (patrz Amputacja)."),
    ("31–35", "Zerwanie mięśnia", "2", "Cios wbija się z impetem w przedramię. Postać otrzymuje 1 poziom Krwawienia oraz Uraz Zerwanie mięśni (pomniejsze)."),
    ("36–40", "Krwawiąca dłoń", "2", "Głębokie cięcie sprawia, że dłoń obficie krwawi, przez co chwyt staje się śliski. Postać otrzymuje 1 poziom Krwawienia. Dopóki dłoń będzie krwawić, we wszystkich Testach czynności, podczas których postać trzyma coś w dłoni, należy wykonać Przeciętny (+0) Test Zręczności. Jeśli test się nie powiedzie, trzymany przedmiot wypada z dłoni."),
    ("41–45", "Wybicie stawu", "2", "Ramię prawie zostało wyrwane ze stawu. Wszystko, co było trzymane w dłoni, wypada, a ramię jest bezużyteczne przez 1k10 Rund (patrz Amputacja)."),
    ("46–50", "Ziejąca rana", "3", "Cios skutkuje głęboką, otwartą raną. Postać otrzymuje 2 poziomy Krwawienia. Dopóki rozcięcie nie zostanie zaszyte dzięki pomocy Chirurgicznej, każda Rana otrzymana w to ramię zwiększa Krwawienie o 1 poziom, ponieważ rana ponownie się otwiera i pogłębia."),
    ("51–55", "Czyste złamanie", "3", "Z donośnym trzaskiem ramię pęka w miejscu uderzenia. Postać natychmiast upuszcza wszystko, co trzymała w dłoni, i otrzymuje Złamanie (pomniejsze). Musi także zdać Przeciętny (+0) Test Odporności, w przeciwnym wypadku otrzyma również 1 poziom Oszołomienia."),
    ("56–60", "Zerwane więzadło", "3", "Postać natychmiast upuszcza wszystko, co trzyma w dłoni. Otrzymuje Zerwanie mięśni (pomniejsze)."),
    ("61–65", "Głębokie cięcie", "3", "Postać otrzymuje 2 poziomy Krwawienia w wyniku głębokiego cięcia. Ponadto otrzymuje również 1 poziom Oszołomienia oraz Zerwanie mięśni (pomniejsze). Musi także zdać Trudny (–20) Test Odporności, w przeciwnym wypadku nastąpi Utrata Przytomności."),
    ("66–70", "Uszkodzona tętnica", "4", "Postać otrzymuje 4 poziomy Krwawienia. Dopóki nie otrzyma Pomocy Chirurgicznej, za każdym razem, gdy otrzyma Ranę w to ramię, dostanie dodatkowe 2 poziomy Krwawienia."),
    ("71–75", "Zmiażdżony łokieć", "4", "Uderzenie głucho rozłupuje kości i chrząstkę. Postać natychmiast upuszcza wszystko, co trzymała w dłoni, i otrzymuje Złamanie (poważne)."),
    ("76–80", "Wywinięty bark", "4", "Ramię zostało wyrwane ze stawu. Postać musi zdać Trudny (–20) Test Odporności, w przeciwnym wypadku otrzyma Stan Powalony i Utratę Przytomności. Wszystko, co było trzymane w dłoni, wypada, a ramię jest bezużyteczne i uznawane za stracone (patrz Amputacja). Ponadto postać otrzymuje 1 poziom Oszołomienia, dopóki nie zostanie jej udzielona Pomoc Medyczna. Nastawienie ramienia wymaga Pomocy Medycznej oraz Testu, w którym należy osiągnąć co najmniej 6 PS. Dopiero wtedy postać może znów poruszać ramieniem. Testy wykonywane przy jego pomocy obarczone są karą –10 przez 1k10 dni."),
    ("81–85", "Odcięty palec", "4", "Postać z otwartymi ustami patrzy na leżący w powietrzu własny palec – Amputacja (przeciętna). Postać otrzymuje 1 poziom Krwawienia."),
    ("86–90", "Zmasakrowana dłoń", "4", "Cios przecina dłoń, a rana zaczyna się rozszarpywać. Postać traci 1 palec – Amputacja (prosta). Ponadto otrzymuje 2 poziomy Krwawienia oraz 1 poziom Oszołomienia. W każdej następnej Rundzie, jeśli nie otrzyma Pomocy Medycznej, traci kolejny palec, ponieważ rana się rozszerza, a dłoń po prostu rwie się na strzępy. Jeśli skończą się palce, postać traci dłoń – Amputacja (trudna)."),
    ("91–93", "Rozszarpany biceps", "5", "Cios niemal oddziela biceps i ścięgna od kości, co skutkuje paskudną raną i krwią bryzgającą na wszystkich dookoła. Postać automatycznie upuszcza wszystko, co trzymała w dłoni, otrzymuje Uraz Zerwanie mięśni (poważne), 2 poziomy Krwawienia oraz 1 poziom Oszołomienia."),
    ("94–96", "Zgruchotana dłoń", "5", "Dłoń postaci jest zgruchotana, krwawiącą papką. Postać traci dłoń – Amputacja (trudna) – i otrzymuje 2 poziomy Krwawienia. Musi zdać Trudny (–20) Test Odporności, w przeciwnym wypadku otrzyma Stan Powalony i Utratę Przytomności."),
    ("97–99", "Przecięcie ścięgna", "5", "Cios przecina ścięgna, a ramię staje się bezwładne – Amputacja (bardzo trudna). Postać otrzymuje Stan Powalony, 3 poziomy Krwawienia i 1 poziom Oszołomienia. Ponadto musi zdać Trudny (–20) Test Odporności, w przeciwnym wypadku nastąpi Utrata Przytomności."),
    ("00", "Odcięte ramię", "Śmierć", "Ramię odlatuje od ciała na 1k5 metrów w losowym kierunku (patrz Rozrzut), rozbryzgując tętniczą krew, a cios przebija się przez klatkę piersiową."),
]

with sqlite3.connect(DB_PATH) as connection:
    connection.execute(
        "INSERT OR REPLACE INTO rpg_tables "
        "(id, game_slug, position, title, description, type, min_roll, max_roll) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (TABLE_ID, "warhammer", 15, "Rany Krytyczne Rąk", DESCRIPTION, "roll-matrix", 1, 100),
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
