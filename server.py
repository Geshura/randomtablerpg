from __future__ import annotations

import argparse
import json
import mimetypes
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "data" / "rpg.sqlite3"


def load_game(slug: str) -> dict | None:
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
        tables = connection.execute(
            "SELECT id, title, description, type, min_roll, max_roll "
            "FROM rpg_tables WHERE game_slug = ? ORDER BY position", (slug,)
        ).fetchall()
        for table in tables:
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
            entry_rows = connection.execute(
                "SELECT entry_id, roll, rank, category, name, description "
                "FROM entries WHERE table_id = ? ORDER BY position", (table["id"],)
            ).fetchall()
            for entry in entry_rows:
                values = {
                    "roll": entry["roll"],
                    "rank": entry["rank"],
                    "class": entry["category"],
                    "name": entry["name"],
                    "description": entry["description"],
                    "cells": [row["value"] for row in connection.execute(
                        "SELECT value FROM entry_cells WHERE entry_id = ? ORDER BY position",
                        (entry["entry_id"],),
                    )],
                }
                item["entries"].append(values)
            item["notes"] = [row["note"] for row in connection.execute(
                "SELECT note FROM table_notes WHERE table_id = ? ORDER BY position",
                (table["id"],),
            )]
            result["tables"].append(item)
        return result


class AppHandler(BaseHTTPRequestHandler):
    server_version = "KoscILos/1.0"

    def send_bytes(self, status: int, content_type: str, payload: bytes) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(payload)

    def send_json(self, status: int, value: dict) -> None:
        payload = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_bytes(status, "application/json; charset=utf-8", payload)

    def do_GET(self) -> None:
        request = urlsplit(self.path)
        if request.path in ("/api/tables", "/api/tables.php"):
            slug = parse_qs(request.query).get("game", [""])[0]
            try:
                data = load_game(slug)
            except (OSError, sqlite3.Error, RuntimeError) as error:
                self.send_json(500, {"error": str(error)})
                return
            if data is None:
                self.send_json(404, {"error": "Unknown game"})
                return
            self.send_json(200, data)
            return

        relative = unquote(request.path).lstrip("/") or "index.html"
        target = (ROOT / relative).resolve()
        try:
            target.relative_to(ROOT)
        except ValueError:
            self.send_error(404)
            return
        if target == DB_PATH.resolve() or not target.is_file():
            self.send_error(404)
            return
        content_type, _ = mimetypes.guess_type(target.name)
        if target.suffix == ".webmanifest":
            content_type = "application/manifest+json"
        content_type = content_type or "application/octet-stream"
        try:
            self.send_bytes(200, content_type + ("; charset=utf-8" if content_type.startswith(("text/", "application/javascript")) else ""), target.read_bytes())
        except OSError:
            self.send_error(404)

    def log_message(self, format: str, *args: object) -> None:
        print("%s - %s" % (self.address_string(), format % args))


def main() -> None:
    parser = argparse.ArgumentParser(description="Serve Kość i Los with its SQLite database")
    parser.add_argument("--host", default="127.0.0.1", help="interface to bind (default: localhost only)")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    if not DB_PATH.is_file():
        parser.error("data/rpg.sqlite3 is missing")
    server = ThreadingHTTPServer((args.host, args.port), AppHandler)
    print(f"Kość i Los running at http://{args.host}:{args.port}/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
