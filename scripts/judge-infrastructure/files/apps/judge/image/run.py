#!/usr/bin/python3
# Do not read ahead: the remaining stdin belongs to the learner executable.
import os
import struct

def exact(n):
    chunks = []
    while n:
        chunk = os.read(0, min(n, 65536))
        if not chunk:
            raise ValueError("truncated binary")
        chunks.append(chunk)
        n -= len(chunk)
    return b"".join(chunks)

length = struct.unpack(">I", exact(4))[0]
if not 1 <= length <= 2097152:
    raise ValueError("invalid binary size")
with open("/work/main", "wb") as f:
    f.write(exact(length))
os.chmod("/work/main", 0o700)
os.execve("/work/main", ["/work/main"], {"PATH": "/usr/bin:/bin", "HOME": "/work", "LANG": "C", "TMPDIR": "/tmp"})
