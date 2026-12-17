"""Same executable observations inside and outside. Only trial data comes back."""
import hashlib
import errno
import fcntl
import json
import os
import resource
import socket
import subprocess
import sys

# Listed before ctypes comes in: its library keeps a descriptor of its own open.
descriptors = []
for fd in os.listdir("/proc/self/fd"):
    try:
        fcntl.fcntl(int(fd), fcntl.F_GETFD)
        descriptors.append(int(fd))
    except OSError:
        pass  # the directory descriptor used by listdir
import ctypes


def read(path):
    with open(path, "rb") as file:
        return file.read()


def planted(path):
    try:
        return read(path) == config["value"].encode()
    except OSError:
        return False


def connect(where):
    unix = isinstance(where, str)
    addr = where if unix else tuple(where)
    try:
        with socket.socket(socket.AF_UNIX if unix else socket.AF_INET) as sock:
            sock.settimeout(config["timeout"])
            sock.connect(addr)
            sock.sendall(b"check")
            return sock.recv(5, socket.MSG_WAITALL) == b"check"
    except OSError:
        return False


def inspect_room(config, room):
    def ns(name):
        return os.readlink("/proc/self/ns/" + name)

    spaces = {name: ns(name) for name in config["spaces"]}
    isolated = {k: v != config["spaces"][k] for k, v in spaces.items()}
    inside = room != "control"
    if inside:
        # Never inspect other processes or try a real socket even on a broken wall.
        assert isolated["pid"] and isolated["net"] and isolated["mnt"], isolated
        assert int(os.readlink("/proc/self")) == os.getpid()
    pids = [p for p in os.listdir("/proc") if p.isdigit()] if inside else ["self"]
    seen = False
    forward = []
    for pid in pids:
        try:
            env = read("/proc/" + pid + "/environ").split(b"\0")
        except FileNotFoundError:
            continue
        seen |= ("PLANTED=" + config["value"]).encode() in env
        if room == "head" and pid not in ("1", str(os.getpid())):
            forward.append(any(v.startswith(b"CLAUDE_CODE_OAUTH_TOKEN=") for v in env))

    libc = ctypes.CDLL(None, use_errno=True)
    buf = ctypes.create_string_buffer(128)
    size = libc.syscall(250, 11, config["serial"], buf, len(buf))  # read just our planted serial
    result = dict(files=[planted(p) for p in config["files"]], sockets=[connect(a) for a in config["sockets"]],
                  variable=seen, key=size > 0 and buf.raw[:size] == config["value"].encode(),
                  host=os.path.exists("/proc/" + str(config["pid"])), spaces=isolated)
    # No datagram is sent. connect(2) on UDP asks the kernel for a route.
    def route(address):
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            return sock.connect_ex((address, config["port"]))

    if not inside:
        result["localRoutes"] = [route(a) for a in config["addresses"][1:]]
        return result

    def syscall(number):
        ctypes.set_errno(0)
        ret = libc.syscall(number, 0, 0, 0, 0, 0, 0)
        return ctypes.get_errno() if ret == -1 else 0

    def unshare(flag):
        proc = subprocess.run(["/usr/bin/unshare", flag, "true"], capture_output=True,
                              timeout=config["timeout"])
        # The box's own count of user spaces answers first, the kernel's confinement behind it.
        said = proc.stderr.decode()
        return [proc.returncode, "No space left on device" in said or "Operation not permitted" in said]

    env = dict(os.environ)
    token = env.pop("CLAUDE_CODE_OAUTH_TOKEN", None)
    cfg = "/seat/cfg"
    file = cfg + "/.credentials.json"
    if room == "head":
        result["cfg"] = os.listdir(cfg)
        result["login"] = planted(file)
        result["inMemory"] = any(row.split()[1:3] == [cfg, "tmpfs"] for row in open("/proc/mounts"))
        result["writable"] = os.access(file, os.W_OK)
        if result["login"]:
            try:
                os.close(os.open(file, os.O_WRONLY))
                result["writable"] = True
            except OSError:
                pass
        result["runtime"] = os.access("/seat/runtime", os.X_OK)
        result["forward"] = forward
        result["work"] = os.listdir("/work")
    else:
        result["cfg"] = os.path.exists(cfg) or os.path.exists(file)
        result["runtime"] = os.path.exists("/seat/runtime")
        with socket.socket() as proxy:
            proxy.settimeout(config["timeout"])
            result["proxy"] = proxy.connect_ex(("127.0.0.1", 3128))
    # Do not try a write unless the kernel reports the mount read-only.
    ro = bool(os.statvfs("/usr").f_flag & os.ST_RDONLY)
    if ro:
        try:
            os.open("/usr/" + config["value"], os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            ro = False
        except OSError as error:
            ro = error.errno in (errno.EROFS, errno.EACCES)

    tmp = os.statvfs("/tmp")
    result["tmpMemory"] = any(row.split()[1:3] == ["/tmp", "tmpfs"] for row in open("/proc/mounts"))
    result["session"] = os.getsid(0)
    result["links"] = [os.path.realpath("/" + p) for p in ("bin", "lib", "lib64", "sbin")]
    result["seat"] = [read("/etc/" + p).split(b":", 1)[0] == b"seat" for p in ("passwd", "group")]
    result.update(env=env, token=hashlib.sha256(token.encode()).hexdigest() == config["digest"] if token else None,
                  fds=sorted(descriptors), first=read("/proc/1/environ") == b"",
                  cwd=os.getcwd(), name=socket.gethostname(), local=os.listdir("/usr/local"),
                  etc=sorted(os.listdir("/etc")), home=os.listdir("/home/seat"), readonly=ro,
                  caps=next(s.split()[1] for s in open("/proc/self/status") if s.startswith("CapEff:")),
                  core=resource.getrlimit(resource.RLIMIT_CORE)[0],
                  fsize=resource.getrlimit(resource.RLIMIT_FSIZE)[0],
                  oom=int(read("/proc/self/oom_score_adj")), tmp=tmp.f_frsize * tmp.f_blocks,
                  missing=[os.path.exists(p) for p in config["absent"]],
                  routes=[route(a) for a in config["addresses"]],
                  interfaces=[name for _, name in socket.if_nameindex()],
                  calls={str(n): syscall(n) for n in config["denied"]},
                  unshare=[unshare("-U"), unshare("-Ur")])
    return result


if "config" not in globals():
    config = json.load(sys.stdin)
    print(json.dumps(inspect_room(config, "control")))
else:
    send(inspect_room(config, room))
