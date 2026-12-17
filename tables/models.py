from django.db import models


class Game(models.Model):
    slug = models.SlugField(max_length=32, primary_key=True)
    name = models.CharField(max_length=120)
    edition = models.CharField(max_length=120, blank=True)

    class Meta:
        ordering = ("name",)

    def __str__(self):
        return self.name


class RPGTable(models.Model):
    id = models.CharField(max_length=120, primary_key=True)
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name="tables")
    position = models.PositiveIntegerField()
    title = models.CharField(max_length=240)
    description = models.TextField(blank=True)
    type = models.CharField(max_length=24, default="roll")
    min_roll = models.PositiveSmallIntegerField(null=True, blank=True)
    max_roll = models.PositiveSmallIntegerField(null=True, blank=True)
    columns = models.JSONField(default=list, blank=True)
    entries = models.JSONField(default=list, blank=True)
    notes = models.JSONField(default=list, blank=True)

    class Meta:
        ordering = ("game", "position")
        constraints = [
            models.UniqueConstraint(fields=("game", "position"), name="unique_game_table_position"),
        ]

    def __str__(self):
        return self.title
