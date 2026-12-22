# J’s Bookshelf

## What this is

A warm home library on one web page: the books J has read, on a shelf that can be rearranged and shared. The test for every decision is whether it feels like **a real bookshelf that belongs to someone**, rather than an app about books.

## What it looks like

- One wooden bookcase in a softly lit room. The books are the subject and everything else supports them.
- Real shelf physics: books stand on planks, cast small shadows, differ in height and thickness, and a few lean. Shelves have gaps. The arrangement looks like a person did it, not a grid.
- Most books show their **spine**. About one per shelf stands **face-out** showing its cover, as in a nice bookshop.
- **Spines.** Photos of real spines are not available from any book API, so draw them: background and text colours sampled from the real cover, title and author set along the spine, and typography that varies between books. Thickness follows the page count. No two neighbours should look stamped from one template.
- **Covers** are always the real cover image, at its true aspect ratio, never cropped or redrawn.
- A few props at most (a lamp, a plant, a mug), drawn as SVG and sitting on the shelves like objects. The lamp is a switch: clicking it moves the room between day and evening.
- “J’s Bookshelf” appears once, as part of the room (an engraved brass plate, for example).
- Avoid the generic web-app look: no cards, pill buttons, purple gradients, glass panels, emoji or dashboard layout. Controls are few and quiet.

## What it does

### Look at a book

Selecting a book pulls it off the shelf, turns it from spine to cover, and opens a reading view with:

- the real cover, title and author
- J’s star rating, only if there is one
- the blurb
- J’s comment, styled as a handwritten note tucked into the book, only if there is one

Show nothing else: no page counts, ISBNs, genres, statistics or dates. Escape, the back button and a click outside all put the book back.

### Rearrange

- A quiet “Rearrange” control turns arranging on. Outside that mode, dragging does nothing, so scrolling on a phone never moves a book.
- Drag within a shelf and between shelves. Neighbours slide aside. The dropped book settles into place.
- While arranging, a book can be turned face-out or spine-out.
- The whole thing works by keyboard, with moves announced to screen readers.
- The arrangement is saved in the browser (`localStorage`, wrapped in try/catch). “Put everything back” restores the published arrangement.

### Share

- “Share” copies a link that carries the current arrangement in the URL hash. Opening it shows that arrangement without overwriting the visitor’s own saved one. On phones, use the native share sheet when it is available.
- A link must survive library changes: ignore books that no longer exist, and shelve books it doesn’t mention.
- Links stay under 2,000 characters with 100 books.
- A link holds book ids and positions only, never comments, names or searches.
- `npm run shelf:publish -- "<share link>"` writes a shared arrangement to `data/shelves.json`, making it the one everybody sees.
- Add a description, favicon and Open Graph image, so a link sent in a chat previews nicely. The image is a screenshot of the finished shelf. The build reads the site address from the `SITE_URL` environment variable, which the deploy sets. Never write the address in a file.

### Find

One small search field that makes matching books step forward and the rest dim. No filters or sorting menus.

## Managing books

`data/library.json` is the only file a person edits. A book needs only a title and an author:

```json
{ "title": "Yellowface", "author": "R.F. Kuang", "rating": 4, "comment": "" }
```

Optional fields: `series`, `rating` (1–5), `comment`, `isbn` (pins an edition), `cover` (a path to a local image that overrides the downloaded one) and `blurb` (overrides the fetched one).

| Command                                 | Effect                                                                                    |
| --------------------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run books:add -- "Title" "Author"` | Adds the entry, then syncs                                                                |
| `npm run books:remove -- "Title"`       | Removes the entry and its generated files                                                 |
| `npm run books:sync`                    | Fetches whatever is missing and deletes what is orphaned. Changes nothing when up to date |

`npm run ship -- "message"` publishes local edits. Editing `library.json` on github.com must also be enough by itself: the deploy workflow already runs `books:sync` and commits the result. A failed lookup must never fail the build. That book gets a tasteful plain cloth-bound cover with its title until a real one is found.

Ids are slugs derived from titles. A duplicate or invalid entry fails validation with a message naming the book and the problem.

### Generated files

- `data/generated/books.json`: id, ISBN, page count, blurb, blurb source, cover source, sampled colours
- `public/covers/<id>.webp`: about 600 px on the long edge
- `data/shelves.json`: the published arrangement. Books missing from it go where there is room

### Sources

1. Open Library search, then the cover by **cover id**. Lookups by ISBN are limited to 100 per 5 minutes.
2. Apple’s iTunes Search API (`entity=ebook`), which has large artwork.
3. Google Books. Requests without a key often return 429, so treat it as a bonus.

Send one request at a time with a short pause, retry with backoff, and cache raw responses in `.cache/`. Use English editions. Use the Bloomsbury editions of the three Harry Potter books, to match the title _Philosopher’s Stone_. Match on title **and** author, and reject study guides, summaries, box sets, film tie-ins and translations.

Blurbs: use the fetched description, cleaned of markup, review quotes and marketing lines, and cut at a sentence end below about 120 words. If a source has none, write two or three plain, spoiler-free sentences from facts found in a source, and record `"blurbSource": "written"`. If the facts cannot be found, leave the blurb out.

Download covers once and serve them from this site. Never load them from the source in the visitor’s browser.

Credit the cover and blurb sources in one small line, with a link to Open Library.

## Privacy

The website is public, and the repository and its history normally are too. History cannot be taken back.

- The owner is only ever “J” or “J’s Bookshelf”: in code, documents, file names, commit messages, images and test data. Don’t guess at, look up or write down who anyone is.
- Add no names, locations, email addresses, user names, personal circumstances, reading dates or links to personal profiles. The README does not contain the site’s address.
- No analytics, cookies, embeds or third-party requests. Fonts and covers are served from this site, and the content policy in `vite.config.ts` enforces it.
- Search engines are asked to stay away with `noindex`.
- Every published image has its metadata removed, including any cover a person supplies.
- Arrangements stay in the visitor’s browser or in a link they choose to share.

## Honesty

- **Never write a comment for J.** Leave comments empty.
- Never invent a rating, blurb fact or cover. An honest gap listed in `MORNING.md` beats a guess.

## Technical shape

GitHub Pages serves static files, so Node.js does its work before publishing: the book tools, the build and the tests. There is no server.

Vite, React and strict TypeScript, with dnd-kit for dragging and plain CSS (modules plus custom properties). The dependencies are already in `package.json`. Avoid adding more.

```
data/            library.json (edited by people), shelves.json, generated/
scripts/books/   one module per source, plus matching, colours and the CLI commands
scripts/privacy/ the check that runs before every push
src/domain/      pure logic: books, arrangement, share links. No React in here
src/features/    bookcase/ book/ reading/ arrange/ share/ search/ room/
src/styles/      tokens and global styles
tests/           unit/ and e2e/
```

Arrangement and share-link logic are pure functions with unit tests. Components stay small and hold no business rules.

**Layout rule.** The arrangement is a list of _logical_ shelves. On a narrow screen a logical shelf wraps onto more planks, so the same arrangement works on every screen and nothing scrolls sideways.

**Performance.** 60 fps while dragging, lazy-loaded covers, no layout shift, and still smooth with 150 books. Respect `prefers-reduced-motion`.

## Milestones

Commit and push after each one, so there is always something live.

1. **Books are real.** Data pipeline, all covers and blurbs, and a plain working shelf with the reading view. Deployed.
2. **It is a library.** The room, wood, light, spines and props.
3. **It is hers.** Rearranging, saving, sharing and search.
4. **It is finished.** Phone polish, keyboard and screen reader, performance, link preview, `README.md`.

### Checking the covers

Build a contact sheet of every cover with its title, open it as an image and look at each one. Fix wrong books, wrong languages, blank images and low-quality scans.

### Checking the look

After milestones 2, 3 and 4, take screenshots at 1440×900 and 390×844 of the shelf by day, by evening, with a book open and while arranging. Open the images and critique them as a demanding designer: Would someone believe this is a bookshelf? Can every spine be read? What looks generic or cheap? Fix the worst three things and repeat, for at least three rounds in total.

## Definition of done

- [ ] Every book in `data/library.json` is on the shelf, with a checked real cover or an entry in `MORNING.md` saying why not
- [ ] Every book has a blurb, or an entry in `MORNING.md` saying why not
- [ ] Looking, rearranging, saving, sharing and finding work as described, by mouse, touch and keyboard, each covered by an end-to-end test on both the desktop and phone projects
- [ ] Automated accessibility checks (axe) report no serious or critical issues
- [ ] Adding a book and removing it again with the commands leaves `git status` clean
- [ ] At least three rounds of the visual check are done, with what changed noted in `MORNING.md`
- [ ] `README.md` explains, for someone who doesn’t code, how to add, remove and comment on a book, and for a developer, how to run the project
- [ ] `npm run privacy -- --commits` passes, and the privacy tests are at least as strict as at the start
- [ ] `npm run verify` exits 0
- [ ] Everything is pushed to `main`, the latest deploy succeeded, and the live URL returns the finished site
- [ ] `MORNING.md` has the live link, what works, any gaps, the decisions made and anything that needs a human
