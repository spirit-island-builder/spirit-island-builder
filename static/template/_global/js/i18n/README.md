# Translations

Each file in this folder holds the text Spirit Island Builder prints on a spirit board, power card, aspect or adversary in one language: `en.js` is English,
`de.js` German, `pl.js` Polish, `fr.js` French, `zh.js` Chinese, `hu.js` Hungarian, `ar.js` Arabic, `ko.js` Korean,
`ja.js` Japanese.

English is the reference. Anything missing from another language is shown in English.

## What is in a file

**`messages`** are whole sentences, one per line:

```js
"incarna.addAAtYourIncarna": "Add a {iconTxt} at your Incarna",
```

- The part before the colon is the message's id. Do not change it.
- The part after the colon is the text to translate.
- `{iconTxt}` is a slot: the builder puts a word or number there, such as a token name. Keep every slot the English
  message has, spelled exactly the same, and move it to wherever it reads naturally in your language.
- Spaces at the start or end of a message are deliberate. Keep them.
- An empty message (`""`) means that text has no translation yet.

**`terms`** are single words and names, grouped by kind (`token`, `element`, `land`, and so on):

```js
"beasts": "Bestien",
```

Translate the right-hand side only.

**`forms`** is optional, for languages where a word changes with its place in the sentence. It lists other forms of
terms, grouped under a name you choose:

```js
forms: {
  ins: { dahan: "Dahanami", blight: "Zarazą" },
},
```

A message asks for a form by adding its name to the slot: `"w krainie z {iconReq:ins}"`. A term with no entry under
that form prints as it would without it, so a form can be filled in a few terms at a time. The keys are the names
the builder uses for icons (`dahan`, `blight`, `jungle`, `your-presence`). Only some slots carry a term this way;
`pl.js` shows the ones that do.

## Checking your work

From the repository root:

```bash
npm run checkI18n
```

This lists, for each language, what is still missing, empty, or leaves out a slot the English message has. Those
are gaps, not failures: an unfinished language is fine. It fails only on mistakes that would print wrong text, such
as a slot the builder does not fill in or a message id that English does not have.

```bash
npm run testI18n
```

This compares the text every language produces against a saved copy. After an intentional change it will report the
lines that differ; `npm run testI18nUpdate` saves the new text as the reference.

## Known limits

- A term is stored in one form. Languages that change a noun by case or gender cannot yet ask for a different form
  inside a message. See `translation-system-rollout-plan.md`, step 5.
- Slot names come from the code (`{iconTxt}`, `{opt3}`) and are not yet descriptive.
