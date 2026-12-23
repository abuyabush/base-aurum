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

Before the first run, confirm the server address and that nginx's `root` is
`/var/www/baseaurum.com/current` (set `DEPLOY_ROOT` if the parent folder
differs). The SSH user must be able to write to that parent folder.

Once the private network (`portal/`) is online, add
`NEXT_PUBLIC_PORTAL_URL=https://portal.baseaurum.com` in front of that command.
Without it the site shows no member sign-in, and applications use the contact
form.

The script:

1. builds the site and stops if a main page is missing;
2. uploads it to a new folder, `releases/<date-time>`, leaving the live site alone;
3. checks that every file arrived;
4. keeps the version that was live (the first time, the whole old folder
   becomes `releases/before-<date-time>`);
5. switches `current` to the new release.

For the first run, also download a separate copy of the old site and open it
to confirm it is complete. The script never deletes anything on the server. Remove old releases by hand once the
new site has been approved.

### Undo

The script prints the exact command. It looks like this, run on the server:

```bash
cd /var/www/baseaurum.com && ln -sfn releases/<previous> current
```

### Check after every deploy

- Home, About, all five service pages, Process, Opportunity, Insights, Contact
- Menu on a phone and a computer; images, videos, logo and home-screen icon
- Email, telephone and WhatsApp links
- HTTPS, the redirect from `baseaurum.com` to `www`, a wrong address (404 page),
  `/sitemap.xml` and `/robots.txt`
- Live chat and contact form: one test message each, only with the owner's
  permission, and confirm that it arrives

## 4. HTTPS

```bash
sudo certbot --nginx -d baseaurum.com -d www.baseaurum.com
```

Certbot edits the nginx config to add TLS and redirect http to https, and
sets up auto-renewal.
