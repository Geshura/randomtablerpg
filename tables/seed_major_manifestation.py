"""Add the WFRP4ED major manifestation table to the legacy SQLite database."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parents[1] / "data" / "rpg.sqlite3"
TABLE_ID = "manifestacja-wieksza"
DESCRIPTION = "Tabela większych manifestacji magii."
ENTRIES = [
    ("01–05", "Upiorne głosy", "Każdy w promieniu tylu metrów, ile wynosi Siła Woli postaci, słyszy mroczne, nęcące szepty, które są emanacją Dziedziny Chaosu. Wszystkie myślące stworzenia muszą zdać Przeciętny (+20) Test Opanowania albo otrzymują 1 Punkt Zepsucia."),
    ("06–10", "Przeklęty wzrok", "Oczy postaci nabierają nienaturalnego koloru, odpowiedniego dla Tradycji zaklęcia, na 1k10 godzin. W tym czasie postać cierpi z powodu 1 poziomu Oślepienia, którego nie można wyleczyć ani rozproszyć żadnym sposobem."),
    ("11–15", "Wstrząs Eteru", "Postać otrzymuje 1k10 Obrażeń, które ignorują Bonus z Wytrzymałości oraz Punkty Pancerza. Musi także zdać Przeciętny (+20) Test Odporności, w przeciwnym wypadku otrzyma również 1 poziom Oszołomienia."),
    ("16–20", "Spacer śmierci", "Wszędzie, gdzie stąpa postać, pojawia się śmierć. Przez najbliższe 1k10 godzin wszelkie rośliny obok postaci usychają i giną."),
    ("21–25", "Żołądkowa rewolucja", "Wnętrzności zaczynają poruszać się w niekontrolowany sposób, a postać wypróżnia się wbrew swojej woli. Otrzymuje 1 poziom Wyczerpania, którego nie da się usunąć inaczej niż kąpielą i zmianą ubrania."),
    ("26–30", "Ogień duszy", "Postać otrzymuje 1 poziom Podpalenia, trawiona przez potworne płomienie w kolorze Tradycji zaklęcia."),
    ("31–35", "Dar języków", "Postać przez 1k10 Rund trajkocze niezrozumiale. Podczas trwania tego efektu nie może porozumiewać się werbalnie ani podejmować Testów Rzucania Zaklęć, choć oprócz tego zachowuje się zupełnie normalnie."),
    ("36–40", "Rój", "Postać zostaje zaatakowana przez chmarę eterycznych szczurów, gigantycznych pająków, węży lub innych podobnych stworzeń (decyduje MG). Użyj standardowych charakterystyk odpowiednich dla danego gatunku stworzenia, dodając Cechę Stworzenia Rój. Po 1k10 Rundach, jeśli nie zostały zniszczone wcześniej, stworzenia znikają."),
    ("41–45", "Szmaciana lalka", "Postać zostaje wyrzucona w powietrze i leci 1k10 metrów w losowym kierunku. Otrzymuje 1k10 Obrażeń ignorujących Punkty Pancerza, zostaje również Powalona."),
    ("46–50", "Zmrożone kończyny", "Jedna kończyna (losowa) zostaje zamrożona na 1k10 godzin. Przez ten czas jest zupełnie bezużyteczna, jakby została Amputowana (patrz strona 180)."),
    ("51–55", "Mroczna ślepota", "Na 1k10 godzin postać traci swój Talent Percepcja Magiczna. Wszelkie Testy Splatania Magii otrzymują karę -20."),
    ("56–60", "Chaotyczna dalekowzroczność", "Otrzymujesz premiową pulę 1k10 Punktów Szczęścia (które mogą przekroczyć normalny limit). Za każdym razem, gdy postać korzysta z tych punktów, otrzymuje 1 Punkt Zepsucia. Wszelkie pozostałe Punkty Szczęścia zdobyte w ten sposób przepadają po zakończeniu sesji gry."),
    ("61–65", "Lewitacja", "Wiatry Magii porywają postać w powietrze. Na 1k10 minut unosi się 1k10 metrów nad ziemią. Inne postaci mogą ją przemieszczać siłą, a postać może poruszać się sama dzięki zaklęciom, skrzydłom i innym zabiegom. Jeśli zostanie pozostawiona sama sobie, uniesie się z powrotem jak balonik. Lewitacja kończy się upadkiem (patrz strona 166)."),
    ("66–70", "Wymioty", "Postać wymiotuje, wyrzucając z siebie o wiele więcej odrażająco śmierdzących wymiocin, niż mogłoby pomieścić ciało. Postać otrzymuje 1 poziom Oszołomienia, który utrzymuje się przez 1k10 Rund."),
    ("71–75", "Trzęsienie Chaosu", "Wszystkie stworzenia w promieniu 1k100 metrów muszą zdać Przeciętny (+20) Test Atletyki albo zostaną Powalone."),
    ("76–80", "Zdrada w sercu", "Mroczni Bogowie nakłaniają postać do wybitnie perfidnego czynu. Jeśli postać zaatakuje lub w inny sposób zdradzi sojusznika (z całą mocą i bez ograniczeń), odzyskuje wszystkie Punkty Szczęścia. Jeśli zmusi inną postać do wydania Punktu Przeznaczenia, sama otrzymuje 1 Punkt Przeznaczenia."),
    ("81–85", "Plugawa niemoc", "Postać otrzymuje 1 Punkt Zepsucia, 1 poziom Wyczerpania i zostaje Powalona."),
    ("86–90", "Odór z piekła rodem", "To jest dopiero smród! Postać otrzymuje Cechę Stworzenia Dekoncentrujący (patrz strona 338), a najpewniej też wrogość czegokolwiek, co ma zmysł powonienia. Efekt utrzymuje się przez 1k10 godzin."),
    ("91–95", "Wyssanie mocy", "Przez 1k10 minut postać nie jest w stanie używać Talentów związanych z rzucaniem czarów (zazwyczaj Magii Tajemnej, choć może to być również Magia Chaosu lub podobny Talent)."),
    ("96–00", "Reakcja Eteru", "Każdy – wróg czy przyjaciel – w promieniu tylu metrów, ile wynosi Bonus z Siły Woli postaci, otrzymuje 1k10 Obrażeń, które ignorują Bonus z Wytrzymałości i Punkty Pancerza. Wszyscy w tym promieniu zostają też Powaleni. Jeśli na tym obszarze nie ma żadnych celów, magia nie ma się gdzie ulotnić, więc wzbiera wewnątrz czaszki, rozsadzając ją od środka. Postać ginie natychmiast."),
]

with sqlite3.connect(DB_PATH) as connection:
    connection.execute(
        "INSERT OR REPLACE INTO rpg_tables "
        "(id, game_slug, position, title, description, type, min_roll, max_roll) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (TABLE_ID, "warhammer", 22, "Manifestacja Większa", DESCRIPTION, "roll-matrix", 1, 100),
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
