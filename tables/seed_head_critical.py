"""Add the WFRP4ED head critical table to the legacy SQLite source database."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parents[1] / "data" / "rpg.sqlite3"
TABLE_ID = "rany-krytyczne-glowy"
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
    ("01–10", "Zawadiacka rana", "1", "Mocny cios przez czoło i policzek. Postać otrzymuje 1 poziom Krwawienia. Po wyleczeniu pozostaje budząca szacunek blizna, która zapewnia premię +1 PS do odpornych Testów Charyzmy."),
    ("11–20", "Płytkie cięcie", "1", "Cios przecina policzek, rozbryzgując dookoła krew. Postać otrzymuje 1 poziom Krwawienia."),
    ("21–25", "Spuchnięte oko", "1", "Mocny cios trafia w oczodół. Postać otrzymuje 1 poziom Oślepienia."),
    ("26–30", "Prosto w ucho", "1", "Cios uderza w bok głowy z olbrzymią mocą, aż dzwoni w uchu. Postać otrzymuje 1 poziom Ogłuszenia."),
    ("31–35", "Bolesne uderzenie", "2", "Cios jest na tyle mocny, że w polu widzenia pojawiają się plamki i gwiazdki. Postać otrzymuje 1 poziom Oślepienia."),
    ("36–40", "Podbite oko", "2", "Cios w oko jest na tyle mocny, że postać zaczyna zawadzać o bliskie obiekty. Postać otrzymuje 2 poziomy Oślepienia."),
    ("41–45", "Rozcięte ucho", "2", "Cios w bok głowy jest na tyle mocny, że wyrzyna się głęboko w uchu. Postać otrzymuje 2 poziomy Ogłuszenia i 1 poziom Krwawienia."),
    ("46–50", "Uderzenie w czoło", "2", "Potężny cios trafia w sam środek czoła. Postać otrzymuje 2 poziomy Krwawienia oraz 1 poziom Oślepienia, który nie może zostać usunięty, dopóki Krwawienie nie zostanie wyleczone."),
    ("51–55", "Złamana szczęka", "3", "Cios z obezwładniającym impetem łamie zuchwałe zęby i zalewa twarz falą gorącej krwi. Postać otrzymuje 2 poziomy Oszołomienia. Ponadto otrzymuje Uraz Złamanie (pomniejsze)."),
    ("56–60", "Poważna rana oka", "3", "Cios łamie oczodół. Postać otrzymuje 1 poziom Krwawienia. Ponadto otrzymuje 1 poziom Oślepienia, który nie może zostać usunięty, dopóki postać nie otrzyma Pomocy Medycznej."),
    ("61–65", "Poważna rana ucha", "3", "Cios niszczy małżowinę uszną, co skutkuje trwałym uszkodzeniem słuchu. Wszystkie Testy związane ze słuchem otrzymują karę –20. Jeśli postać otrzyma taką ranę ponownie, cios zadawany jest w drugie ucho, co skutkuje głuchotą. Wtedy postać traci tylko ranę."),
    ("66–70", "Złamany nos", "3", "Silny cios trafia w sam środek twarzy, a postać zalewa się krwią. Postać otrzymuje 2 poziomy Krwawienia. Musi także zdać Wymagający (+0) Test Odporności, w przeciwnym wypadku otrzyma również 1 poziom Oszołomienia. Po wyleczeniu tej rany postać uzyskuje premię +1 lub karę –1 do Testów w kontaktach społecznych (w zależności od kontekstu), chyba że podjęto Test Charyzmy, by nastawić i wyprostować nos."),
    ("71–75", "Zmiażdżona żuchwa", "4", "Następuje obrzydliwy trzask, a cios trafia w żuchwę od spodu, miażdżąc ją. Postać otrzymuje 3 poziomy Oszołomienia. Musi także zdać Wymagający (+0) Test Odporności, w przeciwnym wypadku otrzymuje również 1 poziom Ogłuszenia. Ponadto otrzymuje Uraz Złamanie (poważne)."),
    ("76–80", "Wstrząśnienie mózgu", "4", "Mózg obija się wewnątrz czaszki, a krew wypływa z nosa i uszu. Postać otrzymuje 1 poziom Ogłuszenia, 2 poziomy Krwawienia oraz 1k10 poziomów Oślepienia. Jeśli postać otrzyma kolejną Ranę Krytyczną głowy, musi wykonać Przeciętny (+0) Test Odporności. Niepowodzenie oznacza Utratę Przytomności."),
    ("81–85", "Rozkwaszone usta", "4", "Cios jest na tyle mocny, że wybija zęby i zalewa twarz krwią. Postać otrzymuje 2 poziomy Krwawienia oraz 2 poziomy Oślepienia. Ponadto traci 1k10 zębów – Amputacja (łatwa)."),
    ("86–90", "Zgruchotane ucho", "4", "Po uchu zostaje niewiele, a cios odrywa je od ciała. Postać otrzymuje 3 poziomy Ogłuszenia i 2 poziomy Krwawienia. Ponadto traci ucho – Amputacja (poważna)."),
    ("91–93", "Wybite oko", "5", "Cios zupełnie niszczy gałkę oczną, wywołując niezwykle silny ból. Postać otrzymuje 3 poziomy Oślepienia, 2 poziomy Krwawienia i 1 poziom Oszołomienia. Ponadto traci oko – Amputacja (wymagająca)."),
    ("94–96", "Oślepiający cios", "5", "Uderzenie roztrzaskuje całą twarz, niszcząc oko i nos w fontannie krwi. Postać otrzymuje 3 poziomy Krwawienia, 3 poziomy Oślepienia i 2 poziomy Oszołomienia. Następuje utrata oka i nosa – Amputacja (trudna)."),
    ("97–99", "Zgruchotana szczęka", "5", "Cios prawie odrywa żuchwę od ciała, niszcząc zęby i rozrzuca dookoła połamane szczątki w chmurze krwi. Postać otrzymuje 4 poziomy Krwawienia oraz 3 poziomy Oszołomienia. Musi także zdać Bardzo Trudny (–30) Test Odporności, w przeciwnym wypadku otrzyma również 1 poziom Ogłuszenia. Ponadto otrzymuje Uraz Złamanie (poważne) i traci język oraz 1k10 zębów – Amputacja (trudna)."),
    ("00", "Dekapitacja", "Śmierć", "Cios gładko odcina głowę, która leci w powietrzu w dowolnym kierunku (patrz Rozrzut). Martwe, bezgłowe ciało pada na ziemię."),
]


with sqlite3.connect(DB_PATH) as connection:
    connection.execute(
        "INSERT OR REPLACE INTO rpg_tables "
        "(id, game_slug, position, title, description, type, min_roll, max_roll) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (TABLE_ID, "warhammer", 14, "Rany Krytyczne Głowy", DESCRIPTION, "roll-matrix", 1, 100),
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
