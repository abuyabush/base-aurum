# Deploying baseaurum.com

Production is a **static export** (`output: "export"` in `next.config.mjs`)
served directly by nginx on our own server — no Node process. Files live in
`/var/www/baseaurum.com/current`.

## 1. DNS

In Namecheap → Domain List → `baseaurum.com` → Manage → Advanced DNS, point
both `@` and `www` A records at the server's IP. Check with:

```bash
dig +short baseaurum.com
dig +short www.baseaurum.com
```

## 2. Server folder and nginx

```bash
sudo mkdir -p /var/www/baseaurum.com/current
sudo chown -R "$USER":"$USER" /var/www/baseaurum.com
sudo cp nginx.conf.example /etc/nginx/sites-available/baseaurum.com
sudo ln -s /etc/nginx/sites-available/baseaurum.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## 3. Build and upload

From your machine (needs SSH access to the server):

```bash
DEPLOY_HOST=<server-ip> DEPLOY_USER=<ssh-user> web/deploy/deploy.sh
```

This runs `npm run build` and rsyncs `web/out/` to the server. Override the
target folder with `DEPLOY_DIR` if needed. Confirm `http://www.baseaurum.com`
loads before moving on.

## 4. HTTPS

```bash
sudo certbot --nginx -d baseaurum.com -d www.baseaurum.com
```

Certbot edits the nginx config to add TLS and redirect http to https, and
sets up auto-renewal.
