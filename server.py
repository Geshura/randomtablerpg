"""Compatibility launcher: ``python server.py`` starts the Django app."""
import os
import sys

from django.core.management import execute_from_command_line

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "rpgsite.settings")


def main():
    arguments = ["manage.py", *sys.argv[1:]]
    if len(arguments) == 1:
        arguments.extend(("runserver", "127.0.0.1:8000"))
    execute_from_command_line(arguments)


if __name__ == "__main__":
    main()
