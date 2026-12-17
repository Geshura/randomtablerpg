from .models import Game, RPGTable


def load_game(slug):
    game = Game.objects.filter(pk=slug).first()
    if game is None:
        return None

    tables = [
        {
            "id": table.id,
            "title": table.title,
            "description": table.description,
            "type": table.type,
            "columns": table.columns,
            "entries": table.entries,
            "notes": table.notes,
            **({"minRoll": table.min_roll} if table.min_roll is not None else {}),
            **({"maxRoll": table.max_roll} if table.max_roll is not None else {}),
        }
        for table in RPGTable.objects.filter(game=game).order_by("position")
    ]
    return {"game": game.name, "edition": game.edition, "tables": tables}
