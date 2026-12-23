# J’s Bookshelf

A home library on one web page: the books J has read, on a shelf you can look through, rearrange and share.

## Looking after the books

You don’t need to know how to code. Everything is in one file, `data/library.json`, and you can change it on github.com. The website updates by itself a few minutes later.

### Open the list

1. Open the `data` folder at the top of this page, and then `library.json`.
2. Click the pencil in the top right corner.
3. Make your change (see below).
4. Click **Commit changes**, and once more to confirm.

### Add a book

Go to the end of the list. Put a comma after the last `}` and add your book before the final `]`:

```json
{
  "title": "Yellowface",
  "author": "R.F. Kuang",
  "rating": 4,
  "comment": ""
}
```

Only the title and the author are needed. The cover and the description are looked up for you. When no cover can be found, the book gets a plain cloth binding until there is one.

### Write a comment

Find the book and write between the quotation marks after `"comment":`. It appears as a handwritten note in the book.

```json
"comment": "I read this in one sitting."
```

To use quotation marks inside your comment, use curly ones: “like this”.

### Change a rating

`"rating"` is a whole number from 1 to 5. Remove the whole line to show no stars.

### Remove a book

Delete everything from its `{` to its `}`, and the comma after it. The last book in the list has no comma after it.

### When something goes wrong

If the website does not change, open the **Actions** tab at the top of this page. A red cross means that something needs a correction. Click it to see which book it is about. The website stays as it was until then.

Everything in this repository is public, including older versions. Leave out names, places and anything else that is private.

### Other things you can add to a book

| Line       | What it does                                                                |
| ---------- | --------------------------------------------------------------------------- |
| `"series"` | For example `"Harry Potter #4"`. The number is shown on the spine           |
| `"isbn"`   | Picks one edition, and so one cover. Ten or thirteen digits, without dashes |
| `"cover"`  | Your own picture from this repository, such as `"data/covers/emma.jpg"`     |
| `"blurb"`  | Your own description, instead of the one that was looked up                 |

## Changing the arrangement for everybody

Rearranging on the website only changes what you see yourself. To make an arrangement the one that everybody sees, click **Share** on the website and run this on a computer with the project:

```sh
npm run shelf:publish -- "the link you copied"
npm test
npm run ship -- "Rearrange the shelf"
```

`npm test` also checks that no two neighbours have the same lettering and design. If it names a pair, move one of the two and share again, because the website does not update while a test fails.

## For developers

You need Node.js 22.12 or newer.

```sh
npm ci
npx playwright install chromium
npm run dev
```

| Command                                 | Effect                                                                      |
| --------------------------------------- | --------------------------------------------------------------------------- |
| `npm run dev`                           | Local site                                                                  |
| `npm run verify`                        | Privacy check, formatting, lint, types, unit tests, build, end-to-end tests |
| `npm run books:add -- "Title" "Author"` | Adds a book, with its cover and description                                 |
| `npm run books:remove -- "Title"`       | Removes a book and its files                                                |
| `npm run books:sync`                    | Fetches what is missing and deletes what is left over                       |
| `npm run books:check`                   | Draws all covers with their titles in `.screenshots/`, to look them over    |
| `npm run shelf:publish -- "<link>"`     | Makes a shared arrangement the published one                                |
| `npm run preview:image`                 | Takes a new picture for link previews                                       |
| `npm run ship -- "message"`             | Checks for personal details, commits and publishes                          |

`npm run privacy` needs a file called `.private-words`, with one name or detail to guard per line. Git ignores it. `scripts/setup.sh` creates it.

### How it works

GitHub Pages serves plain files, so all the work happens before publishing. `scripts/books/` looks books up at Open Library, Apple Books and Google Books and saves the results in `data/generated/` and `public/covers/`. The deploy workflow does the same for books that were added on github.com.

`src/domain/` holds the logic without any React: how thick a spine is, how books fill the planks, what a share link contains. An arrangement is a list of shelves. On a narrow screen a shelf continues on the next plank, so one arrangement suits every screen. `src/features/` holds the interface.

`SPEC.md` describes what the site should be, and `CLAUDE.md` how to work on it.

## Credits

Covers and descriptions come from publishers, by way of [Open Library](https://openlibrary.org) and Apple Books. The fonts are open source; see `src/assets/fonts/LICENSE.txt`.
