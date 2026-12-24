// Works out who owes whom. All money is in paise, so nothing is lost to rounding.

// One payment per line: "Asha paid 1200 for dinner" or "Ravi paid 300 for taxi, split Asha Ravi"
function read(text) {
  const payments = [], names = new Map();              // names ignore capitals
  const person = name => { const key = name.toLowerCase(); if (!names.has(key)) names.set(key, name); return names.get(key); };
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.replace(/#.*/, '').trim(), fail = why => { throw new Error(`Line ${i + 1}: ${why}`); };
    if (!line) return;
    const also = line.match(/^with\s+(.+)$/i);         // people who paid nothing
    if (also) return also[1].split(/[\s,]+/).filter(Boolean).forEach(person);
    const m = line.match(/^(\S+)\s+paid\s+(\S+)(?:\s+for\s+(.*?))?(?:,?\s+split\s+(.+))?$/i);
    if (!m) fail('write it like "Asha paid 1200 for dinner"');
    const amount = m[2].replace(/^₹/, '').replace(/,(?=\d)/g, '');
    if (!/^\d+(\.\d{1,2})?$/.test(amount) || +amount === 0) fail(`"${m[2]}" is not an amount`);
    const [rupees, paise = ''] = amount.split('.');
    const sharers = m[4] ? [...new Set(m[4].split(/[\s,]+/).filter(Boolean).map(person))] : null;
    payments.push({by: person(m[1]), paise: +rupees * 100 + +paise.padEnd(2, '0'), what: (m[3] || '').replace(/,$/, ''), sharers});
  });
  return {payments, people: [...names.values()]};
}

// How much each person is owed. A negative number means they owe money.
function balances({payments, people}) {
  const owed = new Map(people.map(p => [p, 0]));
  let turn = 0;
  for (const {by, paise, sharers} of payments) {
    const group = sharers || people, each = Math.floor(paise / group.length), extra = paise % group.length;
    owed.set(by, owed.get(by) + paise);
    // Spare paise go to different people each time, so one person doesn't always pay them
    group.forEach((p, i) => owed.set(p, owed.get(p) - each - ((i + group.length - turn % group.length) % group.length < extra ? 1 : 0)));
    turn += extra;
  }
  return owed;
}

// Turns balances into payments: whoever owes most pays whoever is owed most
function settle(owed) {
  const left = [...owed].map(([name, paise]) => ({name, paise})), out = [];
  for (;;) {
    left.sort((a, b) => a.paise - b.paise);
    const from = left[0], to = left.at(-1);
    if (!from || from.paise === 0) return out;
    const paise = Math.min(-from.paise, to.paise);
    from.paise += paise; to.paise -= paise;
    out.push({from: from.name, to: to.name, paise});
  }
}

const money = paise => '₹' + (paise / 100).toLocaleString('en-IN', {minimumFractionDigits: paise % 100 ? 2 : 0});

module.exports = {read, balances, settle, money};
