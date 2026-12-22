# Publishing jeremyhi.us

The Validate site workflow type-checks with TypeScript 7.1, bundles with Vite, generates static files with the locked Rust build, and runs browser tests and bundle checks. PRs only validate. A push to master or manual run on current master sends the tested site archive to IONOS. Check the deploy job and compare https://jeremyhi.us/release.txt with the full commit SHA. Check /work/, project share pages, /socials/, /contact/, /crypto/, sitemap.xml and the www redirect.

CI skips npm install scripts because the native canvas module is only used for local OG image generation. Regenerate and commit changed PNGs before merging.

## Server

Administer with `ssh ionos` and `sudo -n`. Caddy serves /srv/jeremyhi.us/current on ports 80 and 443 and checks the origin on loopback port 8087. Keep both web ports open for automatic TLS renewal. Check `journalctl -u caddy` and disk space after changes. Apply deploy/Caddyfile to /etc/caddy/Caddyfile after validation and reload Caddy. Install deploy/publish.py as root-owned /usr/local/bin/publish-jeremyhi (0755, Python 3.14, curl). Server configuration changes require this separate admin step.

The non-sudo site-deploy account owns /srv/jeremyhi.us and its staging and releases directories. Include it in SSH AllowUsers. Install its dedicated public key with the prefix `restrict,command="/usr/local/bin/publish-jeremyhi"` in authorized_keys. In the master-only GitHub production environment set IONOS_HOST to the VPS address, IONOS_KNOWN_HOSTS to the verified SSH host entry and IONOS_DEPLOY_KEY to the matching private key. Rotate by testing a second restricted key before removing the old one.

## Recovery

The publisher switches the current symlink atomically and restores the prior release on local HTTP check failure. It retains five successful releases. List them with `ssh ionos 'ls -lt /srv/jeremyhi.us/releases'`. To restore one, replace SHA below with its full commit ID.

```sh
ssh ionos "sudo -n -u site-deploy env SSH_ORIGINAL_COMMAND='rollback SHA' /usr/local/bin/publish-jeremyhi"
```

Verify release.txt, then revert the regression on master before the next deployment.

## DNS transition

Namecheap target records are @ A 74.208.200.90 and www CNAME jeremyhi.us. Preserve email and verification records. During transition GitHub Pages remains enabled on master with CNAME for fallback. While Pages still serves both hosts with valid TLS, DNS rollback restores @ A 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153 plus www CNAME jeremyhi.github.io (previous TTL 1800). Recheck the legacy github.io redirect before retiring Pages.
