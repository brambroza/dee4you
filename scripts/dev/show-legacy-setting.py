"""Print one setting of the old system from the database dump, for the owner to read in their own terminal.

Usage: python3 scripts/dev/show-legacy-setting.py mail_smtp_pass
The value is a secret: run this yourself and do not paste the output anywhere.
"""
import re
import sys

DUMP = 'dbold/dee4you_db (9).sql'


def read_setting(slug: str) -> tuple[str, str] | None:
    """Return (default, value) of a row of 582z_settings, or None when the slug is not there."""
    text = open(DUMP, encoding='utf-8', errors='replace').read()
    start = text.find("('" + slug + "',")
    if start < 0:
        return None
    fields = [m.group(1) for m in re.finditer(r"'((?:[^'\\]|\\.|'')*)'|NULL", text[start:start + 20000])][:6]
    if len(fields) < 6:
        return None
    return (fields[4] or '', fields[5] or '')


if __name__ == '__main__':
    name = sys.argv[1] if len(sys.argv) > 1 else ''
    if not re.fullmatch(r'[a-z0-9_]{1,40}', name):
        sys.exit('Give the slug of a setting, for example mail_smtp_pass')
    found = read_setting(name)
    if found is None:
        sys.exit('Setting not found')
    if '--length' in sys.argv:
        print('value length:', len(found[1]), '| default length:', len(found[0]))
    else:
        print(found[1] or found[0])
