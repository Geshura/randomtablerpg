"""Add the WFRP4ED Wrath of the Gods table to the legacy SQLite database."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parents[1] / "data" / "rpg.sqlite3"
TABLE_ID = "gniew-bogow"
DESCRIPTION = "Przy rzucie dodaj +10 za każdy Punkt Grzechu."
ENTRIES = [
    ("01–05", "Święte wizje", "Twoje zmysły dręczą wizje ukazujące twojego boga. Wykonaj Przeciętny (+20) Test Odporności. W razie porażki dostajesz jeden Stan Oszołomienie. MG decyduje, co dokładnie przedstawiają wizje."),
    ("06–10", "Przemyśl swe uczynki", "Do końca tygodnia każdy udany Test Modlitwy będzie traktowany, jakby miał 0 PS."),
    ("11–15", "Bacz na moje nauki", "Dostajesz karę -10 do Umiejętności Modlitwa przez następnych 1k10 + Punkty Grzechu Rund."),
    ("16–20", "Dowiedź swej pobożności", "Dostajesz Stan Powalony. Nie zostanie on usunięty, dopóki nie osiągniesz Sukcesu w Przeciętnym (+20) Teście Modlitwy."),
    ("21–25", "Wystawiasz na próbę mą cierpliwość", "Nie możesz wykonywać żadnych Testów Modlitwy przez 1k10 Rund."),
    ("26–30", "Nie rozumiesz moich zamiarów", "Dostajesz karę -10 do wszelkich Umiejętności powiązanych z twoim bóstwem (określa je MG) na następne 1k10 + Punkty Grzechu godzin."),
    ("31–35", "Niepokoi mnie twój brak wiary", "Nie możesz wykonywać żadnych Testów Modlitwy przez 1k10 + Punkty Grzechu Rund."),
    ("36–40", "Dziel mój ból", "Dostajesz 1 + Punkty Grzechu Ran ignorujących Bonus z Wytrzymałości i PP. Ponadto wykonaj Przeciętny (+20) Test Odporności. W razie porażki dostajesz jeden Stan Oszołomienie."),
    ("41–45", "Twoja sprawa jest niegodna", "Obiekty twojej modlitwy dostają Stan Powalony. Wszelkie Błogosławieństwa i Cuda twojego bóstwa, których celem są te postacie, automatycznie kończą się porażką przez 1k10 + Punkty Grzechu dni."),
    ("46–50", "Skończ tę paplaninę", "Nie możesz wykonywać żadnych Testów Modlitwy przez następnych 2k10 + Punkty Grzechu Rund."),
    ("51–55", "Poczuj mój gniew", "Dostajesz 1k10 + Punkty Grzechu Ran. Ponadto wykonaj Wymagający (+0) Test Odporności. W razie porażki dostajesz Stan Oszołomienie."),
    ("56–60", "Nie pomogę ci", "Dostajesz karę -10 do Umiejętności powiązanej z twoim bóstwem (określa ją MG) na następne 1k10 + Punkty Grzechu dni."),
    ("61–65", "Boskie rany", "Dostajesz 1 + Punkty Grzechu Stanów Krwawienie."),
    ("66–70", "Dotknięcie ślepotą", "Dostajesz Stan Powalony. Otrzymujesz 1 + Punkty Grzechu Stanów Oślepienia, których można się pozbyć wyłącznie poprzez wykonanie udanego Wymagającego (+0) Testu Modlitwy; przy każdym sukcesie usuń 1 + PS Stanów Oślepienia."),
    ("71–75", "Co poświęcić?", "Dostajesz 1k10 + Punkty Grzechu Ran ignorujących Bonus z Wytrzymałości i PP. Ponadto wykonaj Trudny (-10) Test Odporności. W razie porażki dostajesz jeden Stan Oszołomienie."),
    ("76–80", "Zgrzeszyłeś przeciwko mnie", "Twój bóg jest bardzo zirytowany i w ramach pokuty zmusza cię do wykonywania Testów Modlitwy w ramach twojej Akcji przez następnych 1k10 + Punkty Grzechu Rund."),
    ("81–87", "Oczyść ciało", "Dostajesz 2k10 + Punkty Grzechu Ran ignorujących Bonus z Wytrzymałości i PP. Ponadto wykonaj Bardzo Trudny (-20) Test Odporności. W razie porażki dostajesz jeden Stan Oszołomienie. Jeśli porażka wynosi -4 lub mniej PS, dostajesz Stan Utrata Przytomności, który utrzymuje się przez minimum 1k10 Rund."),
    ("88", "Demoniczna ingerencja", "Zamiast twojego patrona na modlitwy odpowiadają Mroczni Bogowie. 1k10 pomniejszych demonów pojawia się w promieniu 2k10 metrów od miejsca, w którym się znajdujesz, i atakuje najbliższe cele."),
    ("89–95", "Lękaj się mego gniewu", "Dostajesz 1 + Punkty Grzechu Stanów Paniki."),
    ("96–100", "Odpraw pokutę", "Musisz wyruszyć na pielgrzymkę w celu wypełnienia pokuty."),
    ("101–105", "Skarcenie", "Twoja Żywotność zostaje zredukowana do 0 (o ile już się tak nie stało), a następnie dostajesz Stan Utrata Przytomności, którego nie da się usunąć, dopóki nie odzyskasz przynajmniej 1 Punktu Żywotności."),
    ("106–110", "Nie wzywaj mego imienia nadaremnie", "Tracisz Talenty Błogosławieństwa i Uświęcenia na następne 1k10 + Punkty Grzechu dni."),
    ("111–115", "Nie polegaj na swej pysze", "Tracisz całe swoje wyposażenie i zostajesz z absolutnie niczym. Za każdą pokutę, którą odprawisz, zostanie ci zwrócony jeden magiczny przedmiot, jeśli jakiś miałeś."),
    ("116–120", "Nadużywasz mego miłosierdzia", "Tracisz Talent Błogosławieństwa i Uświęcenia na następne 2k10 + Punkty Grzechu dni."),
    ("121–125", "Ujrzyj swą nikczemność", "Doświadczasz nieznośnych wizji wszystkich swoich porażek, co wydaje się trwać wieczność, ale mija po chwili. Omów ze swoim MG, jak twoja postać zareaguje na to traumatyczne przeżycie. Wykorzystaj zasady Psychologii (patrz strona 190)."),
    ("126–130", "Grom z jasnego nieba", "Twój bóg razi cię piorunem. Twoja Żywotność zostaje zredukowana do 0 (o ile już się tak nie stało) i dostajesz Stan Oszołomienie."),
    ("131–135", "Cierp, jak ja cierpię", "Dostajesz 1 + Punkty Grzechu Stanów Krwawienie każdego ranka, dopóki nie wypełnisz pokuty."),
    ("136–140", "Ekskomunika", "Tracisz Talenty Błogosławieństwa i Uświęcenia, dopóki nie wypełnisz 2 pokut; pierwsza przywraca Błogosławieństwo, druga – Uświęcenie. Wszyscy kultyści twojego boga automatycznie dowiadują się o twoim losie; wszystkie Testy interakcji z nimi są automatycznie Bardzo Trudne (-30)."),
    ("141–145", "Dowiedź swej wartości", "Boski sługa twojego bóstwa pojawia się w odległości k100 metrów i atakuje, interweniuje, beszta lub robi coś podobnego zgodnie z charakterem obdarzonego boga."),
    ("146–150", "Wypędzam cię", "Twój bóg cię porzuca. Nieodwracalnie tracisz Talenty Błogosławieństwa i Uświęcenia, a także wszystkie Rozwinięcia w Umiejętności Modlitwa. Co więcej, wszyscy kultyści twojego boga automatycznie dowiadują się o twoim losie; wszystkie Testy interakcji z nimi są automatycznie Bardzo Trudne (-30)."),
    ("151+", "Pociągnięcie do odpowiedzialności", "Zostajesz wezwany przez oblicze swojego boga na sąd ostateczny. O ile nie masz Punktu Przeznaczenia, nigdy nie wracasz. Jeśli posiadasz Punkt Przeznaczenia, pojawiasz się w miejscu wybranym przez MG, a ponadto zostajesz obciążony efektami Wypędzam cię."),
]

with sqlite3.connect(DB_PATH) as connection:
    connection.execute(
        "INSERT OR REPLACE INTO rpg_tables "
        "(id, game_slug, position, title, description, type, min_roll, max_roll) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (TABLE_ID, "warhammer", 20, "Gniew Bogów", DESCRIPTION, "roll-matrix", 1, 100),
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
