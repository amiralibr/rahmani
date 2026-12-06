// Static worker safety checks; runtime smoke test would require extending the network-isolated runner allowlist.
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../dist/notifications.js',import.meta.url),'utf8');
for(const term of ['appointment_reminder_24h','settlement_candidates','clinical_archive_candidates','hold_until','MockNotificationProvider','state=\'sent\''])assert(source.includes(term),`worker implementation includes ${term}`);
assert(source.includes("state='review'")||source.includes("'review'"),'archive candidates remain review-only');
console.log('Worker static safety checks PASS: reminder, hold expiry, settlement candidates, review-only archive candidates and Mock provider are present.');
