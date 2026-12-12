"""Owned AST scanner fixture. Do not execute these intentionally unsafe functions.

These are review prompts for testing rule recognition, not a report about a real
package, an assigned vulnerability severity, or an exploit against a live system.
The scanner reads this file as text and never calls or imports these functions.
"""

import subprocess


def unsafe_expression(untrusted_expression: str):
    """Intentionally unsafe; verifies LT-PY-001."""
    return eval(untrusted_expression)


def unsafe_shell(untrusted_command: str):
    """Intentionally unsafe; verifies LT-PY-002. Never call this fixture."""
    return subprocess.run(untrusted_command, shell=True, check=True)
