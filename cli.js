#!/usr/bin/env node
// Run: node cli.js trip.txt
const fs = require('node:fs'), {read, balances, settle, money} = require('./split.js');

const file = process.argv[2];
if (!file || file === '--help') {
  console.log('Usage: node cli.js trip.txt\n\nEach line of the file is one payment:\n  Asha paid 1200 for dinner\n  Ravi paid 300 for taxi, split Asha Ravi\n  with Meera            (someone who paid nothing)');
  process.exit(file ? 0 : 1);
}
try {
  const trip = read(fs.readFileSync(file, 'utf8'));
  const total = trip.payments.reduce((sum, p) => sum + p.paise, 0), owed = balances(trip), plan = settle(owed);
  console.log(`${trip.people.length} people, ${money(total)} spent\n`);
  if (!plan.length) console.log('Nobody owes anything');
  for (const p of plan) console.log(`${p.from} pays ${p.to} ${money(p.paise)}`);
} catch (error) {
  console.error(error.code === 'ENOENT' ? `Can't find ${file}` : error.message);
  process.exit(1);
}
