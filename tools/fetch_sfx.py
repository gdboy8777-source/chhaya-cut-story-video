#!/usr/bin/env python3
"""Download natural (public-domain / CC) recordings from Wikimedia Commons and convert to
assets/sfx/<name>.wav (44.1 kHz mono, trimmed).  Needs ffmpeg in PATH.  Safe to re-run."""
import json, os, subprocess, sys, time, urllib.parse, urllib.request

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sfx")
TMP = os.path.join(os.path.dirname(__file__), "..", "build", "dl")
os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)

# name -> (Commons file title, max seconds, start offset)
FILES = {
    "hen_food":    ("Chickens demanding food.ogg", 12, 0),
    "hen_egg":     ("Hen announcing shes lain an egg.ogg", 10, 0),
    "hen_coop":    ("Hens leaving coop.ogg", 8, 0),
    "rooster":     ("Medium rooster crowing.ogg", 8, 0),
    "thunder":     ("Thunder 01.ogg", 9, 0),
    "rain_veranda": ("Rain on a veranda and t.ogg", 20, 0),
    "bike_bell":   ("Bicycle-bell-3.wav", 3, 0),
    "door_creak":  ("Door handle creaking.ogg", 4, 0),
    "door_clasp":  ("Rusty metal door clasp.ogg", 4, 0),
    "dog_bark":    ("Barking of a dog.ogg", 6, 0),
    "woman_cry":   ("Woman crying.ogg", 14, 0),
    "man_cry":     ("Man Crying .ogg", 12, 0),
    "birds_day":   ("Birdsong volga st.ogg", 30, 0),
    "crickets_real": ("Field cricket unedited.ogg", 12, 0),
}

UA = {"User-Agent": "chhaya-cut-sfx/1.0 (video project; contact via github)"}


def api(title):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "format": "json", "titles": "File:" + title, "prop": "imageinfo", "iiprop": "url|extmetadata",
         "iiextmetadatafilter": "LicenseShortName|Artist"})
    for attempt in range(6):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40))
            p = list(d["query"]["pages"].values())[0]
            ii = p["imageinfo"][0]
            return ii["url"], ii["extmetadata"].get("LicenseShortName", {}).get("value", "?"), ii["extmetadata"].get("Artist", {}).get("value", "?")
        except Exception as e:
            time.sleep(4 + attempt * 5)
    return None


def main():
    credits = []
    for name, (title, dur, ss) in FILES.items():
        dst = os.path.join(OUT, name + ".wav")
        if os.path.exists(dst):
            continue
        info = api(title)
        if not info:
            print("SKIP (no info)", name); continue
        url, lic, artist = info
        raw = os.path.join(TMP, name + os.path.splitext(title)[1])
        try:
            for attempt in range(5):
                try:
                    data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
                    break
                except Exception:
                    time.sleep(5 + attempt * 6)
            else:
                raise RuntimeError("download failed")
            open(raw, "wb").write(data)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(ss), "-t", str(dur), "-i", raw, "-ac", "1", "-ar", "44100",
                            "-af", "loudnorm=I=-20:TP=-3", dst], check=True)
            credits.append(f"- {title} — {lic} — https://commons.wikimedia.org/wiki/File:{urllib.parse.quote(title.replace(' ', '_'))}")
            print("ok", name, lic)
        except Exception as e:
            print("FAILED", name, e)
        time.sleep(1.5)
    if credits:
        with open(os.path.join(OUT, "CREDITS_commons.md"), "a", encoding="utf-8") as f:
            f.write("\n".join(credits) + "\n")


if __name__ == "__main__":
    main()
