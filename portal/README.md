# Base Aurum private network

Logins, member dashboards and the administration area. It is separate from the
public website (`../web`) and has its own database. Nothing in it is public:
the website only links to the sign-in and application pages.

It records relationships and work. It does not hold money, take payments or
settle trades.

## Look around on this computer

Double-click `start-portal-demo.cmd`, or run `npm run demo` and open
http://localhost:3101/demo, then choose a person. All names are made
up and kept in `data/demo`, apart from any real records.
`npm run demo -- --fresh` starts the example again.

## Who sees what

| Account | Sees |
| --- | --- |
| Applicant | Own profile, documents, submissions and messages |
| Approved member | The same, plus opportunities shared with them, their deals and (mines, suppliers and sites) their processing work |
| Staff | All accounts (including a read-only view of each member's own pages), messages, submissions, deals, jobs, documents and the activity record |
| Administrator | The same, plus logins, emails and list downloads |

- Approval needs every check recorded, with a note of what was checked.
- Opportunities show only the summary written by staff.
- In a deal, members see "Party A" until that party agrees to share its name.
- Opening a member, their account, a submission, deal or document is recorded. The app cannot
  edit or delete the record.

Wording, profile questions, checks and stages are all in `lib/model.ts`.

## Your own administrator login, on this computer

Double-click `start-portal.cmd`. The first time, it asks for your email address
and name, then opens a page where you choose a password and connect an
authenticator app on your phone. It uses the real database in `data/` and runs
at http://localhost:3103, so only this computer can open it. The demonstration
can run at the same time. Lost password or phone: `start-portal.cmd --reset`.

To take the records to the server later, stop it and copy the `data` folder
there (`PORTAL_DATA`). Your login goes with it. Until then, back up `data`.

## Insights

Admin > Insights shows visits to the website and the private network: pages,
paths, problems, satisfaction, and what to look at first, for any period, with
a spreadsheet download and a printable version. `public/pulse.js` runs on both
and posts to `/pulse`. It uses no cookies and keeps no internet addresses or
typed text. The website only loads it when built with
`NEXT_PUBLIC_PORTAL_URL`, so counting starts once the portal is online.

## Company email

Double-click `connect-email.cmd` and follow the steps: it asks for a Zoho app
password for office@baseaurum.com, checks it and saves it in `.env.local`
(never in git). Then restart the private network. On a server, run
`npm run email` there. Admin > Emails shows whether it is connected and can send
a test. Members are told by email that a message is waiting, never what it says.

## Terms and policies

The full texts are in `../web/content/legal`. When their version changes, change
`TERMS_VERSION` in `lib/model.ts` too: it is recorded with every application.
They must be reviewed, and `LEGAL_READY` set in `../web/lib/site.ts`, before
real people apply.

## Real use on a server

Needs Node 24 or newer.

1. Copy `.env.example` to `.env.local` and fill it in.
2. `npm ci`, then `npm run build`, then `npm start`. It listens on this machine
   only (port 3101); `deploy/` has examples for nginx and systemd.
3. Create the first administrator. This prints a private link for choosing a
   password; setting up an authenticator app follows.
   `npm run recover -- you@example.com "Your Name"`
   The same command helps if that person loses their password or phone.
4. Build the website with `NEXT_PUBLIC_PORTAL_URL=https://portal.baseaurum.com`
   so that its sign-in and application links appear. For the link back to the
   website, set `NEXT_PUBLIC_SITE_URL=https://www.baseaurum.com` before
   building the portal.
5. Schedule `npm run backup` every day and copy the result to another place.
   It holds private documents, so protect the copy. To restore, stop the
   portal and put `portal.db` and `files` back in the data folder.

Before inviting real members: a lawyer should review the privacy notice, data
protection registration and any licensing questions, and someone independent
should test the security. Uploaded files are checked by type, not for viruses:
open them on a computer with up-to-date protection.

## Checks

- `npm run typecheck`
- `npm test` while the demonstration runs: who can open what
- `npm run test:journey`: the whole journey in a real browser, with a throwaway
  database. Build first with `PORTAL_DIST=.next-test npx next build`.
