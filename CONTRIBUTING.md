# Contributing

Before you open a pull request:

```bash
npm run lint && npm test && npm run build && npm run verify
```

## Rules that matter here

- **Both languages, every time.** Text you add in English needs Arabic too, and the other way round. If you cannot write one of them, say so in the pull request.
- **No real garages.** Names, phone numbers and places in the repository stay fictional.
- **No car makers' logos.** They are trademarks. Write the names as text.
- **Use logical CSS properties** (`margin-inline-start`, not `margin-left`) so the Arabic layout mirrors.

## Changing the checker

The rules are in `src/content/symptoms.js`. When a sign could be either of two levels, use the more serious one. A pull request that makes a sign *less* serious needs a source or a mechanic's explanation.

## Good places to start

- Support opening hours that run past midnight.
- Add a third language.
