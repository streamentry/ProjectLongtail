"""Owned toy fixture. Not a real-package vulnerability, CVE, or production file server."""

from pathlib import Path


def vulnerable_contains(root: Path, user_path: str) -> bool:
    """Intentionally wrong: sibling '/data-backup' shares '/data' string prefix."""
    candidate = (root / user_path).resolve()
    return str(candidate).startswith(str(root.resolve()))


def fixed_contains(root: Path, user_path: str) -> bool:
    """Check resolved path components for this read-only, non-racing toy model.

    This is not safe against an attacker changing symlinks between check and use.
    Production code needs an OS-appropriate atomic open/descriptor design.
    """
    try:
        candidate = (root / user_path).resolve()
        candidate.relative_to(root.resolve())
        return True
    except (ValueError, OSError, RuntimeError):
        return False
