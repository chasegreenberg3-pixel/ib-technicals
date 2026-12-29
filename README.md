# IB technicals

Interview math practice: https://chasegreenberg3-pixel.github.io/ib-technicals/

Every question has a number for an answer. Type it, find out if it is right, and see which mistake a wrong number usually comes from. Numbers are drawn fresh every time. Misses come back later with new numbers.

## Files

- `index.html` is the whole app. It is built from `src/`, so change `src/` and rebuild.
- `src/core.js` has the section list, the number rule and the code that draws a question.
- `src/b1-acc.js` to `src/b11-adg.js` hold the question types, one file per section.
- `src/app.js` is the screen, the answer checking and the schedule for misses. `src/page.html` is the look.
- `ids.json` lists every question type ever published. Progress is saved on the phone under these ids, so never rename or remove one.
- `sw.js` keeps a copy so the app opens with no signal. It always takes the newest version when there is one.

## Changing something

```
node build.cjs
node test.mjs
```

The test draws every type 2,000 times and fails on any number that is not whole and round, any wrong answer with two explanations, any broken text, or any missing id. `node test.mjs 5000 fig` tests one section harder.
