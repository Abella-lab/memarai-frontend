"""Checks duplicate class names between core/models.py and models/*.py.

Usage:
    python scripts/check_duplicate_model_classes.py
"""

from __future__ import annotations

import ast
import sys
from pathlib import Path


def read_class_names(path: Path) -> set[str]:
    if not path.exists():
        return set()
    tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
    return {node.name for node in tree.body if isinstance(node, ast.ClassDef)}


def main() -> int:
    repo_root = Path(__file__).resolve().parents[1]
    core_models_path = repo_root / "apps" / "api" / "app" / "core" / "models.py"
    models_dir = repo_root / "apps" / "api" / "app" / "models"

    if not core_models_path.exists():
        print(f"[ERROR] Missing canonical file: {core_models_path}")
        return 2

    core_class_names = read_class_names(core_models_path)
    if not models_dir.exists():
        print("[OK] No models/ directory found; no duplicates.")
        return 0

    duplicates: list[tuple[str, str]] = []
    for file_path in sorted(models_dir.glob("*.py")):
        if file_path.name == "__init__.py":
            continue
        file_classes = read_class_names(file_path)
        overlap = core_class_names.intersection(file_classes)
        for class_name in sorted(overlap):
            duplicates.append((class_name, str(file_path)))

    if duplicates:
        print("[FAIL] Duplicate class names found between core/models.py and models/*.py:")
        for class_name, source in duplicates:
            print(f"  - {class_name} in {source}")
        print("Action: remove duplicate entity definition from models/*.py and import from app.core.models.")
        return 1

    print("[OK] No duplicate class names found.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

