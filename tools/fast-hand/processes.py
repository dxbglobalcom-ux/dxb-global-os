"""Which process a pid means: a pid is given to another one when its owner has gone."""
from pathlib import Path


def born(pid):
    """When the process started (kernel ticks), so that a reused pid is not taken for it.
    `None` when it is gone."""
    try:
        fields = Path(f"/proc/{pid}/stat").read_text().rpartition(")")[2].split()
    except (FileNotFoundError, ProcessLookupError):
        return None
    return None if fields[0] == "Z" else int(fields[19])
