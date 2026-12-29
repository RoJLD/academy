"""Runs every Python and SQL question of the trainer and compares its output with the option marked right.

    python scripts/verifier-banque.py

Standard library only; SQL runs in an in-memory SQLite.
"""
import json
import sqlite3
import subprocess
import sys
from pathlib import Path

BANK = Path(__file__).resolve().parent.parent / "src" / "entrainement" / "banque"


def run_python(code: str) -> str:
    done = subprocess.run([sys.executable, "-I", "-c", code], capture_output=True, text=True, timeout=30)
    return done.stdout.strip() if done.returncode == 0 else "une erreur"


def run_sql(schema: str, query: str) -> str:
    base = sqlite3.connect(":memory:")
    base.executescript(schema)
    try:
        rows = base.execute(query).fetchall()
    except sqlite3.Error:
        return "une erreur"
    return ", ".join("NULL" if v is None else str(v) for row in rows for v in row) or "aucune ligne"


def main() -> int:
    python = json.loads((BANK / "python.json").read_text(encoding="utf-8"))
    sql = json.loads((BANK / "sql.json").read_text(encoding="utf-8"))
    results = [(q, run_python(q["code"])) for q in python]
    results += [(q, run_sql(sql["schema"], q["code"])) for q in sql["questions"]]
    wrong = [(q, got) for q, got in results if q["options"][q["correct"]] != got]
    for q, got in wrong:
        print(f"WRONG {q['type']}: {q['code']!r} gives {got!r}, the bank says {q['options'][q['correct']]!r}")
    print(f"{len(results) - len(wrong)}/{len(results)} questions right")
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.exit(main())
