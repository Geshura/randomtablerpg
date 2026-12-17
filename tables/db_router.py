class RPGDatabaseRouter:
    """Keep Django's own accounts separate from the existing RPG data file."""

    app_label = "tables"

    def db_for_read(self, model, **hints):
        if model._meta.app_label == self.app_label:
            return "rpg"
        return None

    def db_for_write(self, model, **hints):
        if model._meta.app_label == self.app_label:
            return "rpg"
        return None

    def allow_relation(self, obj1, obj2, **hints):
        if self.app_label in (obj1._meta.app_label, obj2._meta.app_label):
            return obj1._state.db == obj2._state.db
        return None

    def allow_migrate(self, db, app_label, model_name=None, **hints):
        if app_label == self.app_label:
            return False
        return db == "default"
