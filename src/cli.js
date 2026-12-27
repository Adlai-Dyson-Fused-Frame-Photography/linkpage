// Command line helpers. Usage (inside the container):
//   docker compose exec linkpage node src/cli.js list-users
//   docker compose exec linkpage node src/cli.js reset-password [username]
import crypto from 'node:crypto';
import * as db from './db.js';
import { hashPassword } from './auth.js';

if (process.argv[2] === 'list-users') {
  const users = db.listUsers();
  if (!users.length) console.log('No accounts exist yet - open /setup in your browser.');
  else {
    console.log('Linkpage accounts:');
    for (const u of users) console.log(`  ${u.username} (id ${u.id}, created ${new Date(u.created).toISOString()})`);
  }
  process.exit(0);
}

if (process.argv[2] === 'reset-password') {
  const username = process.argv[3];
  const u = username ? db.getUserByName(username) : db.firstUser();
  if (!u) { console.log(username ? `No account found for "${username}".` : 'No account exists yet - open /setup in your browser instead.'); process.exit(1); }
  const pw = crypto.randomBytes(12).toString('base64url');
  db.setPassword(u.id, await hashPassword(pw));
  db.deleteSessionsFor(u.id);
  console.log(`\nPassword reset for "${u.username}".\nNew password:  ${pw}\nSign in, then change it under Account.\n`);
  process.exit(0);
}
console.log('Usage: node src/cli.js list-users | reset-password [username]');
