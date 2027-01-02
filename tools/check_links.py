#!/usr/bin/env python3
"""Check every link in our public repos and on our live pages. Exit 1 on a dead one.

Usage: python3 tools/check_links.py
Needs Python 3, git and a network. Installs nothing.

Dead means 404, 410, no such host, a missing file or a missing anchor.
Some sites turn robots away. Those links are listed for a person to open, and do not fail the run.
"""
import collections, concurrent.futures, html, os, re, socket, subprocess, sys, tempfile, time
import urllib.error, urllib.parse, urllib.request

REPOS = ['arbx10/' + n for n in ('favstar-christmas', 'favstar', 'ffs', 'knotmemo', 'mukt', 'raicut-skills',
                                 'raicutlabs', 'raj-skills', 'tapedeck')] + ['AESTROGREEN/aestrogreen.github.io']
SITES = ['https://aestrogreen.github.io/', 'https://arbx10.github.io/favstar-christmas/']
READ = ('.md', '.html', '.css', '.json', '.yml')
# Licence texts from other projects stay word for word, old links included. Tests hold made-up links.
SKIP_FILE = re.compile(r'(^|/)(tests?|node_modules)/|THIRD-PARTY|/ocr/')
SKIP_LINK = re.compile(r'127\.0\.0\.1|localhost|example\.(com|org|net)|\.(test|example|invalid)\b|//www\.w3\.org/|[{}$]')
AGENT = {'User-Agent': 'Mozilla/5.0 (link check)'}


def anchors(path):
    text = open(path, encoding='utf-8', errors='ignore').read()
    found = set(re.findall(r'\b(?:id|name)=["\']([^"\']+)', text)) | {'', 'top'}
    if path.endswith('.md'):
        seen = collections.Counter()
        for head in re.findall(r'^#{1,6}\s+(.+?)\s*#*$', re.sub(r'```.*?```', '', text, flags=re.S), re.M):
            head = re.sub(r'<[^>]+>', '', re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', head))
            slug = re.sub(r'[^\w\- ]', '', head.lower()).replace(' ', '-')
            found.add(slug if not seen[slug] else '%s-%d' % (slug, seen[slug]))
            seen[slug] += 1
    return found


def links(path, text):
    if path.endswith('.md'):
        text = re.sub(r'```.*?```', '', text, flags=re.S)
        return re.findall(r'\]\(<?([^)\s>]+)', text) + re.findall(r'\b(?:src|href)="([^"]+)"', text)
    if path.endswith('.html'):
        return re.findall(r'\s(?:src|href)=["\']([^"\']+)', re.sub(r'<script\b.*?</script>', '', text, flags=re.S))
    if path.endswith('.css'):
        return re.findall(r'url\(["\']?([^"\')]+)', text)
    return []


def scan(root, name, web, dead):
    files = subprocess.check_output(['git', '-C', root, 'ls-files', '-z'], text=True).split('\0')
    for rel in files:
        path = os.path.join(root, rel)
        if not rel.endswith(READ) or SKIP_FILE.search(rel) or not os.path.isfile(path):
            continue
        text = open(path, encoding='utf-8', errors='ignore').read()
        for url in re.findall(r'https?://[^\s"\'<>`\\)\]|]+', text):
            url = html.unescape(url).rstrip('.,;:*')
            if not SKIP_LINK.search(url):
                web[url].add(name + '/' + rel)
        for link in links(rel, text):
            link = html.unescape(link)
            if re.match(r'[a-z][a-z0-9+.-]*:|//', link, re.I) or '{' in link:
                continue
            target, _, mark = link.partition('#')
            target = urllib.parse.unquote(target.split('?')[0])
            base = root if target.startswith('/') else os.path.dirname(path)
            goal = os.path.normpath(os.path.join(base, target.lstrip('/'))) if target else path
            if os.path.isdir(goal) and os.path.isfile(os.path.join(goal, 'index.html')):
                goal = os.path.join(goal, 'index.html')
            if not os.path.exists(goal):
                dead.append((link, 'no such file', name + '/' + rel))
            elif mark and goal.endswith(('.md', '.html')) and mark not in anchors(goal):
                dead.append((link, 'no such anchor', name + '/' + rel))


def ask(url):
    """Return ok, dead or unsure, with the reason."""
    why = ''
    for turn in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url.split('#')[0], headers=AGENT), timeout=20) as page:
                page.read(1)
                return 'ok', str(page.status)
        except urllib.error.HTTPError as error:
            why = 'HTTP %d' % error.code
            if error.code in (404, 410):
                return 'dead', why
            if error.code not in (429, 500, 502, 503, 504):
                return 'unsure', why
        except urllib.error.URLError as error:
            why = str(error.reason)
            if isinstance(error.reason, socket.gaierror) and turn == 2:
                return 'dead', 'no such host'
        except Exception as error:
            why = type(error).__name__
        time.sleep(2 * (turn + 1))
    return 'unsure', why


def main():
    web, dead, unsure = collections.defaultdict(set), [], []
    for site in SITES:
        web[site].add('the site list')
    with tempfile.TemporaryDirectory() as tmp:
        for name in REPOS:
            root = os.path.join(tmp, name.replace('/', '_'))
            subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/' + name, root], check=True)
            scan(root, name, web, dead)
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        for url, (state, why) in zip(web, pool.map(ask, web)):
            if state != 'ok':
                (dead if state == 'dead' else unsure).append((url, why, ', '.join(sorted(web[url])[:3])))
    for title, rows in (('Open these by hand', unsure), ('DEAD', dead)):
        print('%s: %d' % (title, len(rows)))
        for row in sorted(rows):
            print('  %s | %s | %s' % row)
    print('Checked %d web links in %d repos.' % (len(web), len(REPOS)))
    return 1 if dead else 0


if __name__ == '__main__':
    sys.exit(main())
