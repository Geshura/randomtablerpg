import sqlite3
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DB_PATH = ROOT / "data" / "rpg.sqlite3"


def load_game(slug):
    if not DB_PATH.exists():
        raise RuntimeError("SQLite database is missing: data/rpg.sqlite3")
    with sqlite3.connect(DB_PATH) as connection:
        connection.row_factory = sqlite3.Row
        game = connection.execute(
            "SELECT slug, name, edition FROM games WHERE slug = ?", (slug,)
        ).fetchone()
        if game is None:
            return None

        result = {"game": game["name"], "edition": game["edition"], "tables": []}
        table_rows = connection.execute(
            "SELECT id, title, description, type, min_roll, max_roll "
            "FROM rpg_tables WHERE game_slug = ? ORDER BY position",
            (slug,),
        ).fetchall()
        for table in table_rows:
            item = {
                "id": table["id"],
                "title": table["title"],
                "description": table["description"],
                "type": table["type"],
                "entries": [],
            }
            if table["min_roll"] is not None:
                item["minRoll"] = table["min_roll"]
            if table["max_roll"] is not None:
                item["maxRoll"] = table["max_roll"]
            item["columns"] = [row["label"] for row in connection.execute(
                "SELECT label FROM table_columns WHERE table_id = ? ORDER BY position",
                (table["id"],),
            )]
            entries = connection.execute(
                "SELECT entry_id, roll, rank, category, name, description "
                "FROM entries WHERE table_id = ? ORDER BY position",
                (table["id"],),
            ).fetchall()
            for entry in entries:
                item["entries"].append({
                    "roll": entry["roll"],
                    "rank": entry["rank"],
                    "class": entry["category"],
                    "name": entry["name"],
                    "description": entry["description"],
                    "cells": [row["value"] for row in connection.execute(
                        "SELECT value FROM entry_cells WHERE entry_id = ? ORDER BY position",
                        (entry["entry_id"],),
                    )],
                })
            item["notes"] = [row["note"] for row in connection.execute(
                "SELECT note FROM table_notes WHERE table_id = ? ORDER BY position",
                (table["id"],),
            )]
            result["tables"].append(item)
        return result
