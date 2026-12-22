#!/usr/bin/python3
"""Forced SSH command for the site-deploy account."""
import fcntl
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile

base = Path('/srv/jeremyhi.us')
releases = base / 'releases'
current = base / 'current'
lock = (base / 'publish.lock').open('a')
fcntl.flock(lock, fcntl.LOCK_EX)
previous = current.resolve() if current.is_symlink() else None
command = os.environ.get('SSH_ORIGINAL_COMMAND', '')
if not re.fullmatch(r'(publish|rollback) [0-9a-f]{40}', command):
    sys.exit('Expected publish or rollback and a full commit SHA')
action, sha = command.split()
target = releases / sha

def switch(path):
    link = base / 'next'
    link.unlink(missing_ok=True)
    link.symlink_to(path)
    link.replace(current)

if action == 'publish':
    with tempfile.TemporaryDirectory(dir=base / 'staging') as tmp:
        stage = Path(tmp)
        with tarfile.open(fileobj=sys.stdin.buffer, mode='r|gz') as archive:
            for entry in archive:
                if not (entry.isfile() or entry.isdir()):
                    sys.exit('Only directories and regular files allowed')
                archive.extract(entry, stage, filter='data')
        for name in ('index.html', 'work/index.html', 'contact/index.html',
                     'socials/index.html', 'crypto/index.html', 'sitemap.xml'):
            if not (stage / name).stat().st_size:
                sys.exit('Empty file: ' + name)
        if not list((stage / 'assets/js/dist').glob('*.js')):
            sys.exit('Missing browser bundle')
        (stage / 'CNAME').unlink(missing_ok=True)
        (stage / 'release.txt').write_text(sha + '\n')
        stage.chmod(0o755)
        if not target.exists():
            stage.rename(target)
if not target.is_dir():
    sys.exit('Unknown release')
switch(target)
try:
    for route in ('release.txt', '', 'work/', 'contact/', 'socials/', 'crypto/', 'sitemap.xml'):
        body = subprocess.check_output(['curl', '-fsS', '--max-time', '5',
                                        'http://127.0.0.1:8087/' + route])
        if not body or (route == 'release.txt' and body.strip() != sha.encode()):
            raise ValueError('Unexpected response: ' + route)
except BaseException:
    if previous:
        switch(previous)
    else:
        current.unlink()
    raise
target.touch()
keep = {target, previous}
for release in sorted(releases.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
    if len(keep) < 5 or release in keep:
        keep.add(release)
    elif re.fullmatch('[0-9a-f]{40}', release.name):
        shutil.rmtree(release)
print('Active release:', sha)
