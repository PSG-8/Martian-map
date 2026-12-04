#!/usr/bin/env python3
"""iLab@home image ownership mark (PNG only, lossless).
Hides the owner's signature in the lowest bit of the blue channel of the first pixels. The change is invisible
(at most 1 step out of 255 on a few hundred pixels). JPEG/WebP re-compress and would lose it, so use PNG.

  python3 tools/watermark/img_mark.py mark   img/a.png img/b.png
  python3 tools/watermark/img_mark.py detect img/a.png
"""
import sys
from PIL import Image

SIG = "© 2026 iLab@home · Bilarab Al Musallami"
MAGIC = b"ILAB"


def bits_of(data: bytes):
    for byte in data:
        for i in range(7, -1, -1):
            yield (byte >> i) & 1


def mark(path):
    im = Image.open(path)
    mode = im.mode
    rgba = im.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    payload = MAGIC + bytes([len(SIG.encode())]) + SIG.encode()
    bits = list(bits_of(payload))
    if len(bits) > w * h:
        print("too small", path)
        return
    for n, b in enumerate(bits):
        x, y = n % w, n // w
        r, g, bl, a = px[x, y]
        px[x, y] = (r, g, (bl & ~1) | b, a)
    out = rgba if mode == "RGBA" else rgba.convert(mode) if mode in ("RGB",) else rgba
    out.save(path, optimize=True)
    print("marked", path)


def detect(path):
    im = Image.open(path).convert("RGBA")
    px = im.load()
    w, h = im.size

    def read(nbytes, start):
        out = bytearray()
        for k in range(nbytes):
            v = 0
            for i in range(8):
                n = start + k * 8 + i
                v = (v << 1) | (px[n % w, n // w][2] & 1)
            out.append(v)
        return bytes(out)

    if read(4, 0) != MAGIC:
        print("no mark    ", path)
        return False
    ln = read(1, 32)[0]
    print("OWNER MARK ", path, " -> ", read(ln, 40).decode("utf8", "replace"))
    return True


if __name__ == "__main__":
    cmd, *files = sys.argv[1:]
    if cmd == "mark":
        for f in files:
            mark(f)
    else:
        ok = [detect(f) for f in files]
        sys.exit(0 if any(ok) else 2)
