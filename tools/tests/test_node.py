# v6.02: the checks that run in Node rather than the browser, so tools/run_all_tests.py includes them:
# CHANGELOG.md is up to date with patchnotes.js, and the multiplayer protocol tests (multiplayer/*.test.cjs).
# Usage: python3 tests/test_node.py <game folder> [port, unused]
import sys, os, subprocess, glob
d = os.path.abspath(sys.argv[1]); ok = True
def check(cond, msg):
    global ok
    print(('  ok   ' if cond else '  FAIL ') + msg); ok = ok and cond
r = subprocess.run(['node', os.path.join(d, 'tools', 'gen_changelog.js'), d, '--check'], capture_output=True, text=True)
check(r.returncode == 0, 'CHANGELOG.md matches patchnotes.js: ' + (r.stdout or r.stderr).strip())
tests = sorted(glob.glob(os.path.join(d, 'multiplayer', '*.test.cjs')))
r = subprocess.run(['node', '--test'] + tests, capture_output=True, text=True)
summary = ' '.join(l[2:] for l in r.stdout.splitlines() if l.startswith(('# tests', '# pass', '# fail')))
check(tests and r.returncode == 0, 'multiplayer protocol tests (%d files): %s' % (len(tests), summary))
print('PASS' if ok else 'FAIL')
