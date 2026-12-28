# Open Talk Book

A free picture communication (AAC) book that works three ways from the same words and pictures:

- **On a tablet:** tap pictures to speak them and build sentences. Works offline.
- **On a phone:** the picture finder searches the book plus about 2,850 more symbols. Tap one to show it full screen and hear it. **Make a sentence** lines up words you search or tap, then says them together.
- **On paper:** print a tabbed flip book on ordinary letter paper.

Core words (60) stay in view. Ten topic tabs hold up to 44 words each. Every word keeps its place, on screen and on paper.

This is a parent-made tool, not a medical device. Choose vocabulary with a speech-language pathologist.

Phones held upright open the picture finder (`cards.html`). Larger screens open the talk board (`index.html`). Both use the same book. To make search understand your family's words, edit the `ALSO` list in `cards.js`.

## Run it

There is nothing to install or build.

```
python3 -m http.server 8000
```

Open http://localhost:8000.

## Put it online for free (GitHub Pages)

1. Push this folder to a GitHub repository.
2. In the repository, open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. Open the link on the phone or tablet and use **Add to Home Screen**. After the first visit it works offline.

On an iPhone or iPad, the Home Screen app keeps its own storage, separate from Safari. Add it to the Home Screen first, open it there once while online, and then open your book file inside it.

## Languages

Words can be shown and spoken in English, Urdu and French. On the phone, tap the language button beside the search box to change. In settings you can:

- switch any language off (one always stays on),
- set times of day, such as English from 7:00 AM and Urdu from 5:00 PM. A language you pick by hand lasts until the next set time,
- show Urdu in Nastaliq, Roman Urdu, or both. On the talk board, one of them alone leaves more room for the pictures.

Search finds a word in any language that is on, including Roman Urdu. Pictures never move when the language changes, and the board prints in the language it is showing. Buttons and menus stay in English.

Allah, Muhammad SAW, Kalima (the first Kalima) and 13 everyday duas (search "dua") are among the extra symbols. They are said in Arabic in every language when the device has an Arabic voice. The list is `ARABIC` in `words.js`.

`words.js` holds the words: everything in the starter book except song titles, and about 350 everyday extra symbols. Anything else stays in English. To correct one square, edit it and open **In other languages**. To correct it for everyone, change its line in `words.js`. The lists were drafted by an AI and need checking by fluent speakers.

Sentences are said word by word in the order you tap them, not rearranged into French or Urdu grammar. A device without an Urdu voice uses a Hindi voice, given the same words in Devanagari. A device with neither says the English word.

## Make it yours

Hold the ⚙ button for about a second (this keeps small hands out), then:

- **Edit words and pictures:** change a word, search about 2,850 more symbols as well as the book's own, use a photo, set how a name is spoken, or hide a square until it is needed. Hidden squares keep their place. [See the symbol search](docs/symbol-search.png).
- **Print the book:** letter, landscape, 100% scale. The last page explains assembly.
- **Save a backup file / Open a book file:** move a book between devices.

On a phone, turn off pictures you rarely use so search stays short: open one and tap **Turn off**, or use **⋯ > Turn pictures off or on** to do many at once. They wait under **Turned off**. On the talk board and in print, a turned-off square goes blank and keeps its place. To search only your own book, untick **Search “More symbols” too**.

## Privacy

There is no server, account, tracking or upload. Words and photos stay in the browser on the device, so save a backup file. **Never commit a family's book file:** it contains names and photos. `.gitignore` blocks everything in `private/` and any book except the starter.

Speech uses the device's own voices. Some browsers offer online voices that send text to their maker. Choose an on-device voice in settings if that matters to you.

## Book file

JSON: `core` is 12 × 5 and each tab is 11 × 4. `cells` run left to right, top to bottom, and `null` is an empty square.

```json
{"t": "OT", "say": "O T", "img": "symbols/mb-occupational_therapist_1a.svg", "c": "person", "hide": false}
```

`c` is `person`, `action`, `describe`, `thing`, `social` or `place`, and sets the colour.

`img` is a file in `symbols/`, or a PNG, JPEG or WebP `data:` picture. Symbols picked from `more.json` are saved as PNG, so the book needs no other file. `photo` marks a family photo.

`tr` holds your own words for a square: `{"ur": {"t": "پانی", "ro": "pani"}, "fr": {"t": "eau"}}`. `langs`, beside `core`, holds the language settings.

`hide` turns a picture off. `off`, beside `core`, lists the symbols from `more.json` that are turned off.

After changing any file, raise `VERSION` in `sw.js` so installed copies update.

## Tests

GitHub runs the tests for every branch. `tests/phone.spec.js` runs in WebKit with an iPhone profile and Chromium with an Android profile. `tests/symbol-search.test.js` covers the tablet's symbol search. To run them yourself:

```
cd tests
npm ci
npx playwright install webkit chromium
npm test
```

They emulate a phone's screen and touch, with a stand-in for the voice. Before sharing a release, also try it on a real phone and listen to a name. Tests use only `books/starter.json`.

## Licences

- Code: MIT, see `LICENSE`. This does not cover the pictures or the font.
- Pictures in `symbols/` and `more.json`: CC BY-SA 4.0, see `symbols/ATTRIBUTION.md`.
- Brand names in symbol labels, such as Lego, belong to their owners, who have no link to this project.
- Urdu font: Noto Nastaliq Urdu, SIL Open Font License 1.1, see `fonts/OFL.txt`.

Please don't contribute Boardmaker/PCS, SymbolStix or other commercial symbols.

## Similar projects

[Cboard](https://github.com/cboard-org/cboard) is a larger open-source AAC app.
