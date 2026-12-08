"""Free images from Wikimedia Commons (no key). Returns local file + credit line.
Only freely licensed files (Commons only hosts free licences); credit goes into the video description.
"""
import json, os, re, urllib.parse, urllib.request

HDR = {"User-Agent": "YTStudio-render/1.0 (documentary image fetch; https://github.com/plantoparadise/ytstudio-render)"}
API = "https://commons.wikimedia.org/w/api.php"


def _get(params):
    url = API + "?" + urllib.parse.urlencode({**params, "format": "json"})
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=60))


def strip(html):
    return re.sub(r"<[^>]+>", "", html or "").strip()


def find(query, out_path, min_w=1200):
    """Search Commons for a landscape photo matching query; download a 1920px version. -> credit str or None"""
    try:
        r = _get({"action": "query", "generator": "search", "gsrsearch": f"{query} filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 12,
                  "prop": "imageinfo", "iiprop": "url|size|extmetadata|mime", "iiurlwidth": 1920})
    except Exception as e:
        print("commons fail", query, e)
        return None
    pages = sorted((r.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
    words = [w.lower() for w in re.findall(r"[A-Za-z0-9]+", query) if len(w) > 2]
    need = max(1, (len(words) + 1) // 2)
    for p in pages:
        name = p["title"].lower()
        if sum(w in name for w in words) < need:  # file name must match the query, else wrong photo
            continue
        ii = (p.get("imageinfo") or [{}])[0]
        if ii.get("mime") not in ("image/jpeg", "image/png"):
            continue
        w, h = ii.get("width", 0), ii.get("height", 1)
        if w < min_w or w / h < 1.1:  # want landscape, decent size
            continue
        meta = ii.get("extmetadata", {})
        lic = strip(meta.get("LicenseShortName", {}).get("value"))
        if not lic or "non-free" in lic.lower() or "fair use" in lic.lower():
            continue
        try:
            data = urllib.request.urlopen(urllib.request.Request(ii.get("thumburl") or ii["url"], headers=HDR), timeout=120).read()
        except Exception:
            continue
        open(out_path, "wb").write(data)
        artist = strip(meta.get("Artist", {}).get("value"))[:80] or "unknown"
        title = p["title"].replace("File:", "")
        return f"{title} by {artist} ({lic}), Wikimedia Commons"
    return None


if __name__ == "__main__":
    import sys
    print(find(sys.argv[1], sys.argv[2]))
