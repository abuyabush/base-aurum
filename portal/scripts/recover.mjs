// Creates the first administrator, or gets an existing one back in after a
// lost password or phone. Run it on the machine that holds the database:
//   npm run recover -- you@example.com "Your Name"
// It prints a private link for choosing a password.
import { adminLink, isEmail } from "./admin.mjs";
import { open } from "./open.mjs";

const [email, name] = process.argv.slice(2);
if (!isEmail(email)) {
  console.error('Usage: npm run recover -- you@example.com "Your Name"');
  process.exit(1);
}
try {
  const link = adminLink(open(), email, name, process.env.PORTAL_URL || "http://localhost:3101");
  console.log(`\nOpen this link within one hour to choose a password:\n\n${link}\n`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
