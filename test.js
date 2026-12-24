// Run: node --test
const {test} = require('node:test'), assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process'), {read, balances, settle, money} = require('./split.js');
const solve = text => settle(balances(read(text))).map(p => `${p.from} ${p.to} ${p.paise}`);

test('splits one bill between two people', () => assert.deepEqual(solve('Asha paid 100 for tea\nwith Ravi'), ['Ravi Asha 5000']));
test('splits with only the people named', () => assert.deepEqual(solve('Asha paid 90 for taxi, split Ravi Meera\nwith Kabir'), ['Ravi Asha 4500', 'Meera Asha 4500']));
test('nobody pays when it is even', () => assert.deepEqual(solve('Asha paid 50\nRavi paid 50'), []));
test('treats asha and Asha as one person', () => assert.deepEqual(read('Asha paid 10\nasha paid 20').people, ['Asha']));
test('counts a name written twice in a split once', () => assert.deepEqual(solve('Asha paid 100 for tea, split Ravi ravi'), ['Ravi Asha 10000']));
test('reads rupee signs, commas and paise', () => assert.equal(read('Asha paid ₹1,20,000.5 for rent').payments[0].paise, 12000050));
test('skips comments and blank lines', () => assert.equal(read('# trip\n\nAsha paid 10 # tea').payments.length, 1));
test('says which line is wrong', () => {
  assert.throws(() => read('Asha paid 10\nRavi gave 20'), /Line 2/);
  for (const bad of ['0', '-5', 'ten', '1.234']) assert.throws(() => read(`Asha paid ${bad}`), /not an amount/, bad);
});
test('formats money the Indian way', () => assert.deepEqual([money(12345600), money(5), money(1050)], ['₹1,23,456', '₹0.05', '₹10.50']));
test('1000 random trips: every paisa is settled, in fewer payments than people', () => {
  let seed = 11; const random = n => (seed = seed * 16807 % 2147483647) % n;
  for (let n = 0; n < 1000; n++) {
    const people = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].slice(0, 2 + random(6));
    const lines = Array.from({length: 1 + random(8)}, () => `${people[random(people.length)]} paid ${1 + random(9999)}.${10 + random(90)} for x${random(2) ? ', split ' + people.slice(random(people.length)).join(' ') : ''}`);
    const owed = balances(read(lines.join('\n') + '\nwith ' + people.join(' ')));
    assert.equal([...owed.values()].reduce((a, b) => a + b), 0);
    const plan = settle(owed);
    assert.ok(plan.length < people.length);
    for (const p of plan) { assert.ok(p.paise > 0); owed.set(p.from, owed.get(p.from) + p.paise); owed.set(p.to, owed.get(p.to) - p.paise); }
    assert.ok([...owed.values()].every(v => v === 0));
  }
});
test('the command works on the example', () => {
  const out = execFileSync(process.execPath, ['cli.js', 'example.txt'], {cwd: __dirname, encoding: 'utf8'});
  assert.match(out, /4 people, ₹6,910\.50 spent/);
});
