#!/usr/bin/env python3
"""
Ambil preview (judul, deskripsi, gambar thumbnail) untuk semua tautan sumber
dan simpan LOKAL, supaya situs tetap menampilkan preview walau tanpa internet.

Cara pakai (jalankan SEKALI saat komputer online):
    python3 fetch_previews.py

Hasil:
    previews.js        -> dibaca otomatis oleh index.html
    previews/img/*.jpg -> thumbnail yang diunduh
    snapshots.js       -> teks artikel tersimpan (dibaca di panel, bisa offline)

Hanya memakai pustaka bawaan Python 3 (tanpa pip install).
Tautan yang gagal diambil (diblokir situs, PDF, dll.) tetap tampil sebagai
kartu bergaya bawaan; jalankan ulang kapan saja untuk mencoba lagi.
"""
import hashlib, json, os, re, sys, urllib.request, urllib.error
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse, unquote

HERE = os.path.dirname(os.path.abspath(__file__))
IMG_DIR = os.path.join(HERE, "previews", "img")
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/124.0 Safari/537.36")


class Meta(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.m, self.title, self._in_title = {}, "", False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta":
            k = (a.get("property") or a.get("name") or "").lower()
            if k and a.get("content") and k not in self.m:
                self.m[k] = a["content"].strip()
        elif tag == "title":
            self._in_title = True

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False

    def handle_data(self, d):
        if self._in_title:
            self.title += d


class Article(HTMLParser):
    """Ambil paragraf teks artikel (heuristik sederhana, mode baca)."""
    SKIP = {"script", "style", "nav", "footer", "aside", "header", "form", "noscript", "figure", "button"}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0; self.in_p = False; self.buf = []; self.paras = []
    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP: self.skip += 1
        elif tag == "p" and not self.skip: self.in_p = True; self.buf = []
    def handle_endtag(self, tag):
        if tag in self.SKIP and self.skip: self.skip -= 1
        elif tag == "p" and self.in_p:
            self.in_p = False
            t = re.sub(r"\s+", " ", "".join(self.buf)).strip()
            if len(t) >= 60 and not re.match(r"(baca juga|simak juga|advertisement|iklan)", t, re.I):
                self.paras.append(t)
    def handle_data(self, d):
        if self.in_p and not self.skip: self.buf.append(d)


def load_urls():
    if len(sys.argv) > 2 and sys.argv[1] == "--urls":      # untuk pengujian
        return [u.strip() for u in open(sys.argv[2]) if u.strip()]
    txt = open(os.path.join(HERE, "data.js"), encoding="utf-8").read()
    return re.findall(r'"url":\s*"([^"]+)"', txt)


def get(url, referer=None, limit=2_000_000):
    req = urllib.request.Request(url, headers={
        "User-Agent": UA, "Accept-Language": "id,en;q=0.8",
        "Accept": "text/html,application/xhtml+xml,image/*;q=0.8,*/*;q=0.5",
        **({"Referer": referer} if referer else {})})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read(limit), r.headers


def decode(body, headers):
    cs = headers.get_content_charset()
    if not cs:
        m = re.search(rb'charset=["\']?([\w-]+)', body[:4000])
        cs = m.group(1).decode() if m else "utf-8"
    return body.decode(cs, errors="replace")


def fetch_one(url):
    body, h = get(url)
    ctype = (h.get_content_type() or "").lower()
    if ctype == "application/pdf" or url.lower().endswith(".pdf"):
        name = unquote(os.path.basename(urlparse(url).path)).rsplit(".", 1)[0]
        return {"title": name.replace("_", " ").replace("-", " ")}
    txt = decode(body, h)
    p = Meta()
    p.feed(txt)
    m = p.m
    out = {
        "title": m.get("og:title") or m.get("twitter:title") or p.title.strip(),
        "description": m.get("og:description") or m.get("twitter:description") or m.get("description") or "",
    }
    ar = Article(); ar.feed(txt)
    if ar.paras:
        out["_snap"] = {"title": out["title"], "paragraphs": ar.paras[:60]}
    img = m.get("og:image") or m.get("twitter:image") or m.get("twitter:image:src")
    if img:
        img = urljoin(url, img)
        try:
            ib, ih = get(img, referer=url, limit=6_000_000)
            ct = ih.get_content_type() or ""
            if ct.startswith("image/"):
                ext = {"image/png": "png", "image/webp": "webp", "image/gif": "gif"}.get(ct, "jpg")
                os.makedirs(IMG_DIR, exist_ok=True)
                fn = hashlib.sha1(url.encode()).hexdigest()[:12] + "." + ext
                with open(os.path.join(IMG_DIR, fn), "wb") as f:
                    f.write(ib)
                out["image"] = "previews/img/" + fn
        except Exception as e:
            print("   (gambar gagal:", e, ")")
    return out


def main():
    path = os.path.join(HERE, "previews.js")
    old, snaps = {}, {}
    sp = os.path.join(HERE, "snapshots.js")
    if os.path.exists(sp):
        m = re.search(r"window\.SNAPSHOTS\s*=\s*(\{.*\});", open(sp, encoding="utf-8").read(), re.S)
        if m:
            try: snaps = json.loads(m.group(1))
            except ValueError: pass
    if os.path.exists(path):
        m = re.search(r"window\.LINK_PREVIEWS\s*=\s*(\{.*\});", open(path, encoding="utf-8").read(), re.S)
        if m:
            try: old = json.loads(m.group(1))
            except ValueError: pass
    urls = load_urls()
    ok = 0
    for i, u in enumerate(urls, 1):
        print(f"[{i}/{len(urls)}] {u}")
        try:
            d = fetch_one(u)
            if "_snap" in d: snaps[u] = d.pop("_snap")
            old[u] = {k: v for k, v in d.items() if v}
            ok += 1
            print("   ok:", (d.get("title") or "")[:70], "| gambar" if d.get("image") else "| tanpa gambar")
        except Exception as e:
            print("   gagal:", e)
    with open(path, "w", encoding="utf-8") as f:
        f.write("/* Dibuat oleh fetch_previews.py */\nwindow.LINK_PREVIEWS = "
                + json.dumps(old, ensure_ascii=False, indent=1) + ";\n")
    with open(sp, "w", encoding="utf-8") as fh:
        fh.write("/* Teks artikel tersimpan untuk dibaca offline. Dibuat oleh fetch_previews.py */\nwindow.SNAPSHOTS = "
                 + json.dumps(snaps, ensure_ascii=False, indent=1) + ";\n")
    print(f"\nSelesai: {ok}/{len(urls)} tautan berhasil. Buka kembali index.html.")


if __name__ == "__main__":
    main()
