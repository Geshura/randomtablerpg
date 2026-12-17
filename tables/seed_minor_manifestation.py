"""Add the WFRP4ED minor manifestation table to the legacy SQLite database."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parents[1] / "data" / "rpg.sqlite3"
TABLE_ID = "manifestacja-mniejsza"
DESCRIPTION = "Tabela mniejszych manifestacji magii."
ENTRIES = [
    ("01–05", "Wiedźmi znak", "Pierwsza istota, która urodzi się w promieniu dwóch kilometrów, będzie zmutowana."),
    ("06–10", "Skwaśniałe mleko", "Wszelkie mleko w promieniu 1k100 metrów natychmiast kwaśnieje."),
    ("11–15", "Nieurodzaj", "Liczbę pól uprawnych równą Bonusowi z Siły Woli w promieniu Bonus z Siły Woli kilometrów dotyka klęska żywiołowa i w ciągu jednej nocy wszystkie plony gniją."),
    ("16–20", "Woskowina", "Uszy czarodzieja natychmiast zatykają się przez nadmiar gęstej woskowiny. Postać otrzymuje 1 poziom Ogłuszenia, który nie może zostać usunięty, dopóki ktoś nie wyczyści uszu postaci (udany Test Leczenia)."),
    ("21–25", "Wiedźmi blask", "Na 1k10 Rund postać żarzy się dziwnym blaskiem, który emituje tyle światła, co ognisko. Kolor zależny jest od Tradycji zaklęcia."),
    ("26–30", "Straszliwe szepty", "Wykonaj Przeciętny (+20) Test Siły Woli. Jeśli się on nie powiedzie, postać otrzymuje 1 Punkt Zepsucia."),
    ("31–35", "Krwotok", "Nos, oczy i uszy zaczynają obficie krwawić. Postać otrzymuje 1k10 poziomów Krwawienia."),
    ("36–40", "Trzęsienie duszy", "Postać zostaje Powalona."),
    ("41–45", "Otwarcie", "Wszystkie klamry i troki przy ciele rzucającego rozpinają się i rozwiązują, co powoduje, że spadają pasy, otwierają się sakwy i torby, odpadają kawałki pancerza itd."),
    ("46–50", "Krnąbrne odzienie", "Ubrania postaci zaczynają się skręcać, jakby nagle otrzymały wolną wolę. Postać otrzymuje 1 poziom Pochwycenia, którego Siła równa jest 1k10 × 5."),
    ("51–55", "Klątwa abstynencji", "Wszelki alkohol w promieniu 1k100 metrów psuje się i staje się gorzki i paskudny w smaku."),
    ("56–60", "Wyssanie duszy", "Postać otrzymuje 1 poziom Wyczerpania, który utrzymuje się przez 1k10 godzin."),
    ("61–65", "Rozproszenie uwagi", "Jeśli postać zaangażowana jest w walkę, staje się Zaskoczona. Jeśli nie jest to scena walki, postać ogarnia strach, serce wali jej jak młotem, nie jest w stanie skupić się na niczym przez kilka chwil."),
    ("66–70", "Bezbożne wizje", "Przez krótką chwilę postać nawiedzają bluźniercze i bezbożne wizje. Postać otrzymuje 1 poziom Oślepienia i musi zdać Wymagający (+0) Test Opanowania albo otrzymuje kolejny poziom Oślepienia."),
    ("71–75", "Język w supeł", "Wszystkie Testy językowe (w tym Testy Rzucenia Zaklęć) otrzymują karę -10 na 1k10 Rund."),
    ("76–80", "Zgroza!", "Postać musi zdać Trudny (-20) Test Opanowania albo otrzymuje 1 poziom Paniki."),
    ("81–85", "Klątwa zepsucia", "Postać otrzymuje 1 Punkt Zepsucia."),
    ("86–90", "Przesunięcie", "Efekt rzuconego zaklęcia pojawia się 2k10 kilometrów od rzucającego. W zależności od MG, jeśli to możliwe, taka sytuacja powinna mieć odpowiednie konsekwencje."),
    ("91–95", "Wielopech", "Wykonaj dwa rzuty i zastosuj odpowiednie efekty obydwu. Przerzuć, jeśli kolejny wynik będzie się mieścił w przedziale 91–100."),
    ("96–100", "Fala Chaosu", "Rzuć ponownie, ale tym razem porównaj efekt z Tabelą Większych Manifestacji."),
]

with sqlite3.connect(DB_PATH) as connection:
    connection.execute(
        "INSERT OR REPLACE INTO rpg_tables "
        "(id, game_slug, position, title, description, type, min_roll, max_roll) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (TABLE_ID, "warhammer", 21, "Manifestacja Mniejsza", DESCRIPTION, "roll-matrix", 1, 100),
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
        [(TABLE_ID, index, label) for index, label in enumerate(("Rzut procentowy", "Wynik"))],
    )
    connection.executemany(
        "INSERT INTO entries (table_id, position, roll, rank, category, name, description) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        [(TABLE_ID, index, roll, None, roll, name, effect) for index, (roll, name, effect) in enumerate(ENTRIES)],
    )
    connection.executemany(
        "INSERT INTO entry_cells (entry_id, position, value) VALUES "
        "((SELECT entry_id FROM entries WHERE table_id = ? AND position = ?), ?, ?)",
        [(TABLE_ID, index, 0, f"{name}\n{effect}") for index, (_, name, effect) in enumerate(ENTRIES)],
    )
