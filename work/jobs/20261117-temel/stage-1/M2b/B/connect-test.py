# From inside the session box: asks the forwarded proxy (127.0.0.1:3128) for three CONNECTs and prints each answer's status line.
import socket, sys
for target in sys.argv[1:]:
    try:
        s = socket.create_connection(("127.0.0.1", 3128), timeout=8)
        s.sendall(f"CONNECT {target} HTTP/1.1\r\nHost: {target}\r\n\r\n".encode())
        line = s.recv(200).split(b"\r\n")[0].decode()
        print(f"via proxy CONNECT {target}: {line} -> {'REACHED' if ' 200 ' in line else 'REFUSED'}")
        s.close()
    except Exception as e:
        print(f"via proxy CONNECT {target}: REFUSED ({type(e).__name__}: {e})")
