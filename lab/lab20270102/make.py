import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
import kit
for n in range(1, 9):
    if os.path.exists(os.path.join(here, f'part{n}.py')):
        __import__(f'part{n}')
meta = dict(
    title="What If You Lived 100 Years in One Night?",
    description="You go to bed on a normal Monday, nine years old. You live a whole life, grow very old, and wake up late for school with a daughter nobody has ever heard of. A story about dreams, memory and five more minutes, with real science about what your brain does at night.\n\nWhat is the longest life you have ever lived in one dream?\n\nSources (Wikipedia): Dream; Rapid eye movement sleep; Lucid dream; Sleep and learning; The World Inside a Pillow.",
    tags=["what if", "dream story", "lived a whole life in a dream", "100 years in one night", "dreams explained", "animated story", "sleep science", "REM sleep", "lucid dreaming", "bedtime story"],
    hashtags=["whatif", "dreams", "animation"],
    voice="am_michael", speed=1.04,
    cast=dict(kid=["am_puck", 1.12], mum=["af_bella", 1.05], nell=["af_sky", 1.06], nellg=["af_sarah", 0.98], wren=["bf_emma", 1.04], teacher=["bm_george", 1.0], girl=["af_nicole", 1.1], dad=["am_onyx", 1.0]),
    song="piano", thumb=dict(words="MY DAUGHTER."))
meta['beats'] = kit.beats
json.dump(meta, open(os.path.join(here, 'script.json'), 'w'), ensure_ascii=False, indent=0)
print(len(kit.beats), 'shots', sum(len(b['say'].split()) for b in kit.beats), 'words')
