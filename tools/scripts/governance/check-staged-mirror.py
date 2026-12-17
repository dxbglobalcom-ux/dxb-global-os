"""Check the proposed commit, repairing only untouched worktree copies."""

import io
import os
import secrets
import shlex
import stat
import subprocess
import sys
import tempfile
from contextlib import contextmanager
from pathlib import Path
from typing import NamedTuple

GENERATOR = Path("tools/scripts/governance/sync-codex-mirror.sh")
SOURCES = (".claude/CLAUDE.md", ".claude/skills", ":(glob).claude/hooks/*.sh", GENERATOR)
MIRRORS = ("AGENTS.md", ".agents/skills", ":(glob).codex/hooks/*.sh")


class File(NamedTuple):
    data: bytes
    executable: bool


def git(*args, **kwargs):
    # Keep Git's GIT_INDEX_FILE, including the temporary one for commit --only.
    return subprocess.check_output(["git", *args], **kwargs)


def paths(output):
    return {Path(os.fsdecode(name)) for name in output.split(b"\0") if name}


def ignored(path):
    return "__pycache__" in path.parts or path.name.endswith(".pyc")


def staged_files():
    # Raw blobs only. No checkout filters, symlinks or submodules in the sandbox.
    entries = {}
    for record in git("ls-files", "-sz", "--", *SOURCES, *MIRRORS).split(b"\0"):
        if not record:
            continue
        meta, name = record.split(b"\t", 1)
        mode, oid, stage = meta.split()
        path = Path(os.fsdecode(name))
        if mode not in (b"100644", b"100755") or stage != b"0":
            sys.exit(f"SYNC_FAIL: expected a staged regular file at {path}")
        # The generator interpolates hook names into sed and uses shell
        # command substitution (which strips trailing newlines) for names.
        if "\n" in str(path) or (path.parent == Path(".claude/hooks") and "\\" in path.name):
            sys.exit(f"SYNC_FAIL: unsafe generator path {str(path)!r}")
        if not ignored(path):
            entries[path] = (oid, mode == b"100755")
    request = b"".join(oid + b"\n" for oid, _ in entries.values())
    stream = io.BytesIO(git("cat-file", "--batch", input=request))
    files = {}
    for path, (_, executable) in entries.items():
        _, _, size = stream.readline().split()
        files[path] = File(stream.read(int(size)), executable)
        stream.read(1)
    return files


@contextmanager
def directory(path, create=False, root="."):
    """Pin each parent without following links from the shared checkout."""
    fd = os.open(root, os.O_DIRECTORY)
    try:
        for part in path.parts:
            if create:
                try:
                    os.mkdir(part, dir_fd=fd)
                except FileExistsError:
                    pass
            child = os.open(part, os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
            os.close(fd)
            fd = child
        yield fd
    finally:
        os.close(fd)


def read_file(fd, name):
    flags = os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK
    with os.fdopen(os.open(name, flags, dir_fd=fd), "rb") as stream:
        mode = os.fstat(stream.fileno()).st_mode
        if not stat.S_ISREG(mode):
            raise OSError(f"not a regular file: {name}")
        return File(stream.read(), bool(mode & stat.S_IXUSR))


def check_generator(staged):
    """Run only the visible script or the committed one. Repair requires the former."""
    if staged is None:
        sys.exit(f"SYNC_FAIL: missing staged generator {GENERATOR}")
    try:
        with directory(GENERATOR.parent) as fd:
            if staged == read_file(fd, GENERATOR.name):
                return True
    except OSError:
        pass  # A missing or linked working copy cannot authorize a new script.

    entry = git("ls-tree", "HEAD", "--", GENERATOR).split()
    mode = b"100755" if staged.executable else b"100644"
    if entry and entry[0] == mode and git("cat-file", "blob", entry[2]) == staged.data:
        return False
    sys.exit(f"SYNC_FAIL: match the staged and working copies of {GENERATOR} first")


def generate(root, sources):
    for path, file in sources.items():
        dest = root / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(file.data)
        dest.chmod(0o755 if file.executable else 0o644)

    # nullglob permits deleting the final skill. Keep the generator's diagnostics
    # private because they can include staged lines before the secret scan.
    subprocess.run(["bash", "-O", "nullglob", GENERATOR], cwd=root, check=True,
                   env={"PATH": os.defpath, "TMPDIR": str(root)}, capture_output=True)
    expected = {}
    for pattern in ("AGENTS.md", ".agents/skills/**/*", ".codex/hooks/*.sh"):
        for path in root.glob(pattern):
            rel = path.relative_to(root)
            if not stat.S_ISDIR(path.lstat().st_mode) and not ignored(rel):
                with directory(rel.parent, root=root) as fd:
                    expected[rel] = read_file(fd, path.name)
    return expected


def source_for(path):
    if path == Path("AGENTS.md"):
        return Path(".claude/CLAUDE.md")
    return Path(".claude", *path.parts[1:])


def prune_empty_parents(path):
    """Stop at the skills root or the first directory still in use."""
    for parent in path.parents:
        if Path(".agents/skills") not in parent.parents:
            break
        try:
            with directory(parent.parent) as fd:
                os.rmdir(parent.name, dir_fd=fd)
        except OSError:
            break


def repair(path, before, after):
    """Publish a complete file, exclusively for additions. Never stage it."""
    with directory(path.parent, create=before is None) as fd:
        name = path.name
        if after is None:
            if read_file(fd, name) == before:
                os.unlink(name, dir_fd=fd)
                prune_empty_parents(path)
                return True
            return False

        tmp = ".mirror-" + secrets.token_hex(12)
        mode = 0o755 if after.executable else 0o644
        handle = os.open(tmp, os.O_CREAT | os.O_EXCL | os.O_WRONLY, mode, dir_fd=fd)
        try:
            with os.fdopen(handle, "wb") as stream:
                stream.write(after.data)
            if before is None:
                os.link(tmp, name, src_dir_fd=fd, dst_dir_fd=fd)
            elif read_file(fd, name) == before:
                os.replace(tmp, name, src_dir_fd=fd, dst_dir_fd=fd)
                tmp = None
            else:
                return False
            return True
        finally:
            if tmp:
                os.unlink(tmp, dir_fd=fd)


def main():
    files = staged_files()
    sources = {p: f for p, f in files.items() if p == GENERATOR or p.parts[0] == ".claude"}
    mirrors = {p: f for p, f in files.items() if p not in sources}
    generator_matches = check_generator(sources.get(GENERATOR))
    with tempfile.TemporaryDirectory() as scratch:
        expected = generate(Path(scratch), sources)
    stale = sorted(p for p in mirrors.keys() | expected.keys() if mirrors.get(p) != expected.get(p))
    if not stale:
        return

    dirty = paths(git("diff", "--no-renames", "--name-only", "-z", "--", *SOURCES))
    dirty.update(paths(git("ls-files", "--others", "--exclude-standard", "-z", "--", *SOURCES)))
    if not generator_matches:
        dirty.add(GENERATOR)
    dirty = {p for p in dirty if not ignored(p)}
    diff = ("diff", "--cached", "--no-renames", "--name-only", "-z", "--", *MIRRORS)
    protected = paths(git(*diff))
    if "GIT_INDEX_FILE" in os.environ:
        # --only can hide another writer's staged changes in the normal index.
        env = os.environ.copy()
        del env["GIT_INDEX_FILE"]
        protected.update(paths(git(*diff, env=env)))

    print("SYNC_STALE: commit blocked. Review these paths and retry with source and mirror together.", file=sys.stderr)
    for path in sorted(dirty):
        print(f"  unstaged source: {shlex.quote(str(path))}", file=sys.stderr)
    for path in stale:
        updated = False
        if GENERATOR not in dirty and source_for(path) not in dirty and path not in protected:
            try:
                updated = repair(path, mirrors.get(path), expected.get(path))
            except OSError:
                pass  # Missing, linked or otherwise unsafe destination. Leave it to the owner.
        status = "updated worktree" if updated else "check manually"
        print(f"  {status}: {shlex.quote(str(path))}", file=sys.stderr)
    sys.exit(1)


if __name__ == "__main__":
    try:
        main()
    except (OSError, subprocess.CalledProcessError) as error:
        sys.exit(f"SYNC_FAIL: cannot verify staged Codex mirror: {error}")
