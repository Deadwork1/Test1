#!/usr/bin/env python3
# Runs every tools/tests/test_*.py against a game folder, a few at a time, and writes a summary.
# Usage: python3 tools/run_all_tests.py <game folder> <out.txt> [workers=3] [first port=8900] [pattern]
# Each test gets its own port and a 600 s limit. Status: PASS (printed PASS), FAIL (printed FAIL), ERROR (crashed,
# nonzero exit, or neither), TIMEOUT. The game folder is what is served, so point it at a worktree you aren't editing.
import sys, subprocess, glob, os, time, concurrent.futures as cf
folder, out = os.path.abspath(sys.argv[1]), sys.argv[2]
workers = int(sys.argv[3]) if len(sys.argv) > 3 else 3
port0 = int(sys.argv[4]) if len(sys.argv) > 4 else 8900
pat = sys.argv[5] if len(sys.argv) > 5 else 'test_*.py'
tests = sorted(glob.glob(os.path.join(folder, 'tools', 'tests', pat)))
def run(i_t):
    i, t = i_t
    t0 = time.time()
    try:
        p = subprocess.run([sys.executable, t, folder, str(port0 + i)], capture_output=True, text=True, timeout=600, cwd=folder)
        o = p.stdout + p.stderr
        st = 'PASS' if p.returncode == 0 and o.rstrip().splitlines()[-1:] == ['PASS'] else 'FAIL' if 'FAIL' in o else 'ERROR'
        if st == 'PASS' and 'FAIL' in o: st = 'FAIL'
        if st == 'ERROR' and p.returncode == 0 and 'Traceback' not in o: st = 'PASS?'   # (old scripts that print results but no PASS line)
        tail = [l for l in o.splitlines() if 'FAIL' in l or 'Error' in l][:3]
    except subprocess.TimeoutExpired:
        st, tail = 'TIMEOUT', []
    return os.path.basename(t), st, round(time.time() - t0), tail
res = []
with cf.ThreadPoolExecutor(workers) as ex:
    for r in ex.map(run, enumerate(tests)):
        res.append(r); print(r[1], r[0], f'{r[2]}s', flush=True)
with open(out, 'w') as f:
    from collections import Counter
    f.write(f'{folder}\n' + ' '.join(f'{k} {v}' for k, v in Counter(r[1] for r in res).items()) + '\n\n')
    for name, st, s, tail in res: f.write(f'{st:8} {name:36} {s:4}s  {" | ".join(tail)[:300]}\n')
print('done', out)
