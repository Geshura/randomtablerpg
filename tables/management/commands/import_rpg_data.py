from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from tables.models import Game, RPGTable
from tables.sqlite_data import load_game as load_legacy_game


class Command(BaseCommand):
    help = "Importuje zawartość starej bazy SQLite do dwóch tabel Django."

    def handle(self, *args, **options):
        imported = 0
        try:
            with transaction.atomic():
                RPGTable.objects.all().delete()
                Game.objects.all().delete()
                for slug in ("warhammer", "cthulhu"):
                    data = load_legacy_game(slug)
                    if data is None:
                        raise CommandError(f"Nie znaleziono gry '{slug}' w data/rpg.sqlite3.")
                    game = Game.objects.create(
                        slug=slug,
                        name=data["game"],
                        edition=data["edition"],
                    )
                    for position, table in enumerate(data["tables"]):
                        RPGTable.objects.create(
                            id=table["id"],
                            game=game,
                            position=position,
                            title=table["title"],
                            description=table["description"],
                            type=table["type"],
                            min_roll=table.get("minRoll"),
                            max_roll=table.get("maxRoll"),
                            columns=table.get("columns", []),
                            entries=table.get("entries", []),
                            notes=table.get("notes", []),
                        )
                        imported += 1
        except (OSError, KeyError) as error:
            raise CommandError(f"Import danych nie powiódł się: {error}") from error

        self.stdout.write(self.style.SUCCESS(f"Zaimportowano {imported} tabel RPG."))
