"""subprocess.run for Claude Code that waits when the 5-hour limit is reached, then goes on in the same session (owner, 2026-12-25: "if no tokens, wait till there are")."""
import datetime as dt, re, subprocess, time

START = time.time()
JOB = 335 * 60  # a GitHub job lives 6 h at most: never wait past this
GO_ON = "The usage limit has reset. Continue exactly where you stopped, finish every step that is left, and end with the final line you were asked for."

FINISH = "Your working time is over. Do not start anything new or polish more: fix only what is broken, make sure every file is saved and complete, run the last required checks, and end with the final line you were asked for within 25 minutes."
EXTRA = 35 * 60  # once, so 100 minutes of work are never thrown away


def reset_in(text, now=None):
    """Seconds until the reset named in "You've hit your 5-hour limit · resets 7:50pm (UTC)", else None (weekly limit, other text)."""
    m = re.search(r"hit your (?:5-hour |session |usage )?limit\W+resets (\d{1,2})(?::(\d\d))?\s*(am|pm) \(UTC\)", (text or "")[-1500:], re.I)
    if not m: return None
    now = now or dt.datetime.now(dt.timezone.utc)
    at = now.replace(hour=int(m[1]) % 12 + (12 if m[3].lower() == "pm" else 0), minute=int(m[2] or 0), second=0, microsecond=0)
    if at < now - dt.timedelta(minutes=10): at += dt.timedelta(days=1)
    s = max(0, (at - now).total_seconds()) + 120
    return s if s < 5.2 * 3600 else None


def run(args, input, **kw):
    """Same result as subprocess.run; .waited = seconds spent waiting for tokens."""
    waited, out, late = 0, "", False
    for _ in range(5):
        try: r = subprocess.run(args, input=input, **kw)
        except subprocess.TimeoutExpired as e:
            got = e.stdout or ""; out += got if isinstance(got, str) else got.decode("utf-8", "replace")
            if late or time.time() - START + EXTRA > JOB: raise
            print("time is up: finishing with what is there", flush=True)
            late, input, kw = True, FINISH, {**kw, "timeout": EXTRA}
            if "--continue" not in args: args = [*args[:2], "--continue", *args[2:]]
            continue
        out += r.stdout or ""
        s = reset_in((r.stdout or "") + (r.stderr or ""))
        if s is None: break
        if time.time() - START + s > JOB: print("limit reached and the reset is too late for this job", flush=True); break
        print(f"no tokens left: waiting {s / 60:.0f} minutes for the reset", flush=True); time.sleep(s); waited += s
        if "--continue" not in args: args = [*args[:2], "--continue", *args[2:]]
        input = GO_ON
    r.stdout, r.waited = out, waited
    return r
