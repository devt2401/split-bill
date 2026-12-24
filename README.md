# Split bill

Works out who pays whom after a trip. Write down who paid for what, and it gives you a short list of payments that settles everything.

```
$ node cli.js example.txt
4 people, ₹6,910.50 spent

Kabir pays Asha ₹1,590
Meera pays Asha ₹873
Ravi pays Asha ₹163.50
```

## Use it

You need Node.js, and nothing else to install. Put one payment on each line of a text file:

```
# Weekend trip
Asha paid 4500 for hotel
Ravi paid 1260 for dinner
Meera paid 850.50 for petrol, split Asha Ravi Meera
Ravi paid 300 for tickets, split Asha Kabir
```

- Without `split`, the cost is shared by everyone in the file
- With `split`, only the people you name share it
- Add a line like `with Kabir` for someone who paid nothing and isn't named anywhere else
- Names are one word, and capitals don't matter
- Anything after `#` is ignored

Then run `node cli.js trip.txt`.

## How it works

Money is counted in whole paise, because decimals like 0.1 aren't exact in JavaScript. When a cost doesn't divide evenly, the spare paise go to different people each time.

Whoever owes the most pays whoever is owed the most, until everyone is even. That always takes fewer payments than there are people, though it isn't always the fewest possible.

## Run the tests

Run `node --test`. One test settles 1,000 random trips and checks that no paisa goes missing.

[Changelog](CHANGELOG.md)
