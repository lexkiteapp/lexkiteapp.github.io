#!/usr/bin/env python3
"""Meta Muse intake (scripts/video/muse/intake.py): a good clip reaches the store + index with AI label, bad ones go to inbox/_rejected with a reason,
duplicates (same sha) are refused, a re-run adds nothing. ffprobe/ffmpeg are stubbed: the gate logic is what is tested.
python3 scripts/test/muse-intake.py"""
import json, os, subprocess, sys, tempfile
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
sys.path.insert(0, f'{ROOT}/scripts/video/muse')
import intake as I   # noqa: E402
fails = []


def ok(c, m):
    if not c: fails.append(m)


GOOD = dict(video=True, w=1080, h=1920, dur=8.0)
PROBE = {'vi-coffee-order.mp4': GOOD, 'vi-coffee-again.mp4': GOOD, 'en-too-wide.mp4': dict(GOOD, w=1920, h=1080), 'ja-long-one.mp4': dict(GOOD, dur=140.0)}
I.probe = lambda p: PROBE.get(os.path.basename(p), dict(video=False, w=0, h=0, dur=0))
I.frames = lambda p, dur, out: []
I.subprocess = type('S', (), dict(run=staticmethod(lambda *a, **k: None)))   # no cover extraction in the test
with tempfile.TemporaryDirectory() as t:
    repo = f'{t}/repo'; inbox = f'{repo}/inbox'; os.makedirs(inbox); os.makedirs(f'{repo}/shorts'); subprocess.run(['git', 'init', '-q', repo], check=True)
    def drop(n, body, cap=None):
        open(f'{inbox}/{n}', 'wb').write(body)
        if cap is not None: open(f'{inbox}/{n[:-4]}.txt', 'w', encoding='utf-8').write(cap)
    cap = 'Gọi cà phê bằng tiếng Anh thật tự nhiên\nMột câu gọn để gọi đồ uống ở quán cà phê\nfood\n'
    drop('vi-coffee-order.mp4', b'clip-a', cap)
    drop('vi-coffee-again.mp4', b'clip-a', cap)            # same bytes → dup
    drop('en-too-wide.mp4', b'clip-b', 'How to say this in English\nA short line about what you learn here\n')
    drop('ja-long-one.mp4', b'clip-c', 'この英語フレーズを覚えよう\n短い説明の一行をここに書きます\n')
    drop('Bad Name.mp4', b'clip-d')
    drop('vi-no-caption.mp4', b'clip-e'); PROBE['vi-no-caption.mp4'] = GOOD
    new, rej = I.run_intake(repo, 7)
    ok(len(new) == 1 and rej == 5, f'1 stored, 5 rejected: {len(new)} {rej}')
    e = new[0] if new else {}
    ok(e.get('id', '').startswith('muse-coffee-again-') and e['id'].endswith('-vi') and e.get('lang') == 'vi', f'id/lang: {e.get("id")} {e.get("lang")}')
    ok((e.get('qa') or {}).get('status') == 'pass' and e['qa']['score'] >= 95, 'qa pass ≥95')
    ok(e.get('ai') is True and '#aigenerated' in e.get('hashtags', []) and e.get('publish', {}).get('ai_label') is True, 'AI label')
    ok(e.get('title', '').startswith('Gọi cà phê') and '{link}' in e.get('first_comment', ''), 'title + first comment')
    ix = json.load(open(f'{repo}/shorts/index.json'))['items']; ok([x['id'] for x in ix] == [e.get('id')], 'index has the stored clip')
    ok(os.path.exists(f'{repo}/{e.get("video")}'), 'mp4 moved into the store')
    left = sorted(os.listdir(inbox)); ok(left == ['_rejected'], f'inbox emptied: {left}')
    R = sorted(os.listdir(f'{inbox}/_rejected'))
    why = {n: open(f'{inbox}/_rejected/{n}', encoding='utf-8').read() for n in R if n.endswith('.why.txt')}
    ok('dup:' in why.get('vi-coffee-order.why.txt', ''), 'duplicate refused')
    ok('vertical:' in why.get('en-too-wide.why.txt', ''), 'landscape refused')
    ok('length:' in why.get('ja-long-one.why.txt', ''), 'too long refused')
    ok('name:' in why.get('Bad Name.why.txt', ''), 'bad name refused')
    ok('publish:' in why.get('vi-no-caption.why.txt', ''), 'missing caption refused')
    drop('vi-coffee-new.mp4', b'clip-a', cap); PROBE['vi-coffee-new.mp4'] = GOOD; new2, _ = I.run_intake(repo, 8)
    ok(not new2, 're-drop of a stored clip adds nothing')
    for l, s in I.FC.items(): ok(not I.PM.fc_errors(s, l), f'first comment {l}')
    ok(set(I.FC) == set(I.LANGS) and sum(I.W.values()) == 100, '15 languages, weights = 100')
print('\n'.join('✗ ' + f for f in fails) or 'muse-intake OK'); sys.exit(1 if fails else 0)
