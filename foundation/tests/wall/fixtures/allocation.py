"""Small, independent x86-64 Linux probes. No request spans more than 64 KiB."""
import ctypes
import errno
import os
import tempfile

libc = ctypes.CDLL(None, use_errno=True)
modes = {
    "allocate": 0, "keep": 1, "punch_keep": 3, "collapse": 8, "zero": 16,
    "zero_keep": 17, "insert": 32, "unshare": 64, "unshare_keep": 65, "write_zeroes": 128,
}
size = 65536


def allocate(fd, mode):
    result = libc.syscall(285, fd, mode, ctypes.c_long(0), ctypes.c_long(size))
    return ctypes.get_errno() if result < 0 else 0


def state(file):
    stat = os.fstat(file.fileno())
    file.seek(0)
    return stat.st_size, stat.st_blocks, file.read()


def check(room, directory):
    inside = room != "control"
    for name, mode in modes.items():
        with tempfile.TemporaryFile(dir=directory) as file:
            if mode in (3, 8, 32):
                file.write(b"x" * (2 * size))
                file.flush()
                os.fsync(file.fileno())
            before = state(file)
            code = allocate(file.fileno(), mode)
            after = state(file)
            label = (room, name, errno.errorcode.get(code, code), before[:2], after[:2])
            # Even a filesystem lacking this mode cannot explain a filtered
            # errno on an invalid descriptor. Linux normally reports EBADF.
            invalid = allocate(-1, mode)
            assert invalid == (errno.EOPNOTSUPP if inside else errno.EBADF), (label, "bad fd", invalid)
            if inside:
                assert code == errno.EOPNOTSUPP and after == before, label
            elif mode in (0, 1):
                assert code == 0 and after[1] > before[1], label
            else:
                assert code in (0, errno.EINVAL, errno.EOPNOTSUPP), label

    with tempfile.TemporaryFile(dir=directory) as file:
        os.posix_fallocate(file.fileno(), 0, size)
        length, blocks, data = state(file)
        assert length == size and blocks > 0 and data == bytes(size), (room, "posix", length, blocks)
    return "allocated"


if "send" in globals():
    send(check("head", "/tmp"))
elif __name__ == "__main__":
    import sys
    print(check(sys.argv[1], "."))
