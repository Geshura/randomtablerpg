from django.contrib import admin

from .models import Entry, EntryCell, Game, RPGTable, TableColumn, TableNote


class EntryInline(admin.TabularInline):
    model = Entry
    extra = 0
    fields = ("position", "roll", "rank", "category", "name", "description")
    show_change_link = True


class TableColumnInline(admin.TabularInline):
    model = TableColumn
    extra = 0
    fields = ("position", "label")


class TableNoteInline(admin.TabularInline):
    model = TableNote
    extra = 0
    fields = ("position", "note")


@admin.register(Game)
class GameAdmin(admin.ModelAdmin):
    list_display = ("name", "edition", "slug")
    search_fields = ("name", "edition", "slug")


@admin.register(RPGTable)
class RPGTableAdmin(admin.ModelAdmin):
    list_display = ("title", "game", "type", "position")
    list_filter = ("game", "type")
    search_fields = ("title", "description")
    inlines = (EntryInline, TableColumnInline, TableNoteInline)


@admin.register(Entry)
class EntryAdmin(admin.ModelAdmin):
    list_display = ("name", "table", "position", "roll", "category")
    list_filter = ("table__game", "table")
    search_fields = ("name", "description", "category", "roll")


@admin.register(EntryCell)
class EntryCellAdmin(admin.ModelAdmin):
    list_display = ("entry", "position", "value")
    list_filter = ("entry__table__game", "entry__table")
    search_fields = ("value", "entry__name")


admin.site.site_header = "Kość i Los — panel danych"
admin.site.site_title = "Kość i Los"
admin.site.index_title = "Zarządzanie zestawami RPG"
