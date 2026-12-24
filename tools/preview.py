"""Small playable copy of a finished video for the phone app. GitHub release files are sent as downloads (octet-stream), which
phones refuse to play inside a page; the app loads this one through raw.githubusercontent.com (CORS open) and plays it as a blob.
Pushed as a single-commit throw-away branch "preview", addressed by commit sha, so the repo history never grows.
Usage: python tools/preview.py <jid>      writes jobs/<jid>/preview.txt (URL), read by schedule.py add
"""
import os, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO = os.environ.get("GITHUB_REPOSITORY", "plantoparadise/ytstudio-render")


def main(jid):
    src = os.path.join(ROOT, "jobs", jid, "video.mp4"); d = tempfile.mkdtemp(); out = os.path.join(d, jid + ".mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-vf", "scale='if(gt(iw,ih),960,540)':-2", "-c:v", "libx264", "-crf", "29", "-preset", "slow", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", out], check=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", "2", "-i", out, "-frames:v", "1", "-vf", "scale=320:-2", os.path.join(d, jid + ".jpg")], check=True)
    g = lambda *a: subprocess.run(["git", "-C", d, *a], check=True, capture_output=True, text=True).stdout.strip()
    g("init", "-q", "-b", "preview"); g("config", "user.name", "github-actions[bot]"); g("config", "user.email", "github-actions[bot]@users.noreply.github.com")
    g("add", "."); g("commit", "-qm", f"preview {jid}")
    g("push", "-qf", f"https://x-access-token:{os.environ['GH_TOKEN']}@github.com/{REPO}.git", "preview")
    url = f"https://raw.githubusercontent.com/{REPO}/{g('rev-parse', 'HEAD')}/{jid}.mp4"
    for k, v in (("", url), ("_size", os.path.getsize(out)), ("_poster", url[:-4] + ".jpg")): open(os.path.join(ROOT, "jobs", jid, f"preview{k}.txt"), "w").write(str(v))
    print(url, os.path.getsize(out) // 1024, "KB")


if __name__ == "__main__":
    main(sys.argv[1])
