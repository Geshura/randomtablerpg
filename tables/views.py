from django.http import Http404, HttpResponse, JsonResponse
from django.shortcuts import render

from .services import load_game


def home(request):
    return workbench(request, "warhammer")


def retire_legacy_service_worker(request):
    script = """self.addEventListener('install', event => { self.skipWaiting(); });
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(key => caches.delete(key)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await Promise.all(clients.map(client => client.navigate(client.url)));
  })());
});
"""
    response = HttpResponse(script, content_type="application/javascript; charset=utf-8")
    response["Cache-Control"] = "no-store, no-cache, must-revalidate"
    return response


def workbench(request, game_slug):
    game = load_game(game_slug)
    if game is None:
        raise Http404("Nie znaleziono zestawu gry.")
    return render(
        request,
        "workbench.html",
        {"game_slug": game_slug, "game_name": game["game"]},
    )


def table_data(request, game_slug):
    game = load_game(game_slug)
    if game is None:
        return JsonResponse({"error": "Unknown game"}, status=404)
    return JsonResponse(game, json_dumps_params={"ensure_ascii": False})


def table_preview(request):
    game_slug = request.GET.get("game", "warhammer")
    if game_slug not in ("warhammer", "cthulhu"):
        raise Http404("Nie znaleziono gry.")
    table_index = request.GET.get("table", "0")
    if not table_index.isdecimal():
        raise Http404("Nie znaleziono tabeli.")
    return render(
        request,
        "table_preview.html",
        {"game_slug": game_slug, "table_index": table_index},
    )
