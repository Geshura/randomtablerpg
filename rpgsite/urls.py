from django.contrib import admin
from django.urls import path

from tables import views


urlpatterns = [
    path("admin/", admin.site.urls),
    path("sw.js", views.retire_legacy_service_worker, name="retire-legacy-service-worker"),
    path("", views.home, name="workbench-home"),
    path("api/tables/<slug:game_slug>/", views.table_data, name="table-data"),
    path("preview/", views.table_preview, name="table-preview"),
    path("<slug:game_slug>/", views.workbench, name="workbench"),
]
