import errno
import subprocess

children = []
try:
    for _ in range(270):
        try:
            children.append(subprocess.Popen(["sleep", "60"]))
        except OSError as error:
            assert error.errno == errno.EAGAIN, error
            break
    print(len(children))
finally:
    for child in children:
        child.kill()
    for child in children:
        child.wait()
