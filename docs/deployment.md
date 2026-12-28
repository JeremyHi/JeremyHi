# Publishing jeremyhi.us

The Validate site workflow type-checks with TypeScript 7.1, bundles with Vite, generates static files with the locked Rust build, and runs browser tests and bundle checks in parallel jobs. Homepage motion and the river-rise shards run as separate jobs so software-WebGL camera flights are not a single serial tail. PRs only validate. A push to master or manual run on current master sends the tested site archive to IONOS after every validation job succeeds. After publish, production skyline checks and share-link checks run together against the live site. Check the deploy job and compare https://jeremyhi.us/release.txt with the full commit SHA. Check /work/, project share pages, /socials/, /contact/, /crypto/, sitemap.xml and the www redirect.

CI ships committed social cards and icons. Regenerate them with `npm run og:generate` and commit the updated assets and [share gallery](share-previews.md) before merging. After deployment run `node scripts/check-share-links.mjs` from the tested build.

## Server

Administer with `ssh ionos` and `sudo -n`. Caddy serves /srv/jeremyhi.us/current on ports 80 and 443 and checks the origin on loopback port 8087. Keep both web ports open for automatic TLS renewal. Check `journalctl -u caddy` and disk space after changes. Apply deploy/Caddyfile to /etc/caddy/Caddyfile after validation and reload Caddy. Install deploy/publish.py as root-owned /usr/local/bin/publish-jeremyhi (0755, Python 3.14, curl). Server configuration changes require this separate admin step.

The non-sudo site-deploy account owns /srv/jeremyhi.us and its staging and releases directories. Include it in SSH AllowUsers. Install its dedicated public key with the prefix `restrict,command="/usr/local/bin/publish-jeremyhi"` in authorized_keys. In the master-only GitHub production environment set IONOS_HOST to the VPS address, IONOS_KNOWN_HOSTS to the verified SSH host entry and IONOS_DEPLOY_KEY to the matching private key. Rotate by testing a second restricted key before removing the old one.

## Pier 1 traffic relay

Live vehicle positions require a one-time server setup separate from the static release. The ferry, helicopter and MTA feed URLs are fixed in `deploy/traffic.py`. The bridge viewer uses the existing Caddy route with the query `?trains=1`. When a release changes `deploy/traffic.py`, update and restart the relay first. Newer responses stay compatible with the older site. The static deployment does not install Python files. An older relay leaves the bridge visible with the MTA unavailable status. The relay listens on 127.0.0.1 only. Keep the [adsb.fi attribution and personal-use terms](https://github.com/adsbfi/opendata#terms) with the site. No API keys or visitor coordinates are needed.

From a reviewed checkout on the host with Python 3.10+ and venv available, install the relay outside the document root. Repeat the install and restart after relay changes.

```sh
sudo install -d -m 0755 /opt/jeremyhi-traffic
sudo install -m 0644 deploy/traffic.py /opt/jeremyhi-traffic/
sudo python3 -m venv /opt/jeremyhi-traffic/venv
sudo /opt/jeremyhi-traffic/venv/bin/python -m pip install -r deploy/traffic-requirements.txt
sudo install -m 0644 deploy/jeremyhi-traffic.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable jeremyhi-traffic
sudo systemctl restart jeremyhi-traffic
curl -fsS http://127.0.0.1:8094/api/pier-traffic
curl -fsS 'http://127.0.0.1:8094/api/pier-traffic?trains=1'
sudo caddy validate --config deploy/Caddyfile --adapter caddyfile
sudo install -m 0644 deploy/Caddyfile /etc/caddy/Caddyfile
sudo systemctl reload caddy
curl -fsS https://jeremyhi.us/api/pier-traffic
curl -fsS 'https://jeremyhi.us/api/pier-traffic?trains=1'
```

Check `now` against Unix time and check `ferries.available`, `helicopters.available` and `airplanes.available`. An older relay omits `airplanes`, and the site then shows none. For trains, inspect the two entries in `groups` for BDFM and NQRW. Each healthy feed has a timestamp under 60 seconds old and a reports array. A null entry indicates an unavailable feed. Empty reports or tracks are normal at quiet times. Check `journalctl -u jeremyhi-traffic` on failure. The relay backs off a failed source for 30 seconds. The browser stops showing stale reports and keeps the solar skyline running. To remove the integration, revert the Caddy route and reload before disabling the service.

## Recovery

The publisher switches the current symlink atomically and restores the prior release on local HTTP check failure. It retains five successful releases. List them with `ssh ionos 'ls -lt /srv/jeremyhi.us/releases'`. To restore one, replace SHA below with its full commit ID.

```sh
ssh ionos "sudo -n -u site-deploy env SSH_ORIGINAL_COMMAND='rollback SHA' /usr/local/bin/publish-jeremyhi"
```

Verify release.txt, then revert the regression on master before the next deployment.

## DNS and legacy links

Namecheap serves the apex A record at `74.208.200.90` and the `www` CNAME at `jeremyhi.us`. Keep the mail and verification records intact. Caddy handles HTTPS and redirects www to the apex. Use the VPS releases above for rollback. Pointing DNS back to GitHub would no longer serve a copy of the site.

GitHub controls `jeremyhi.github.io`. Keep Pages enabled with the root of [pages-redirect](https://github.com/JeremyHi/JeremyHi/tree/pages-redirect) as its source, the custom domain `jeremyhi.us`, and HTTPS enforced. That branch contains only CNAME, .nojekyll and two fallback HTML documents. Keep it independent of master. GitHub issues the HTTP 301 before serving files, including for paths absent from that branch.

After changing hosting settings, check the response without following redirects.

```sh
curl -sSI 'https://jeremyhi.github.io/JeremyHi/work/gemini/?src=legacy&test=1'
```

Expect HTTP 301 with Location `https://jeremyhi.us/work/gemini/?src=legacy&test=1`. If it fails, check the Pages source, custom domain and latest Pages build before changing DNS.

## Cutover record

On December 22–23, 2026, the temporary jeremyhi-cutover service logged 289 consecutive passes at roughly five-minute intervals from 17:18:28 to 17:18:54 UTC the following day. It checked the public www release redirect against the active SHA and requested /work/ from the VPS. It exited successfully. The check was time-limited and does not provide ongoing external monitoring.
