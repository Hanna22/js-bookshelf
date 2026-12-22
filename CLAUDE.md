# Working on J’s Bookshelf

Read `SPEC.md` before starting. It holds the product decisions and the definition of done.

## Working unattended

- Nobody is available to answer questions. Pick the option closest to the spirit of `SPEC.md`, note it in `MORNING.md` and continue.
- If something stays blocked after three honest attempts, record it in `MORNING.md`, take the fallback and move on. Don’t repeat a command that was denied. Find another way to reach the goal, or note it.
- Work through the milestones in order. Keep a checklist in `PROGRESS.md` and update it as you go, so the work can resume from the files alone if the context is compacted. Git ignores `PROGRESS.md` and `MORNING.md`, so both stay on this computer.
- Stop any dev server you start.

## Permissions

The owner has approved pushing commits to `main` of this repository and the GitHub Pages deploy that each push triggers. Stay inside this folder and this repository. Never force-push, change the repository’s settings or visibility, or commit secrets.

## Privacy

Treat everything pushed as public for good, including history and commit messages. Follow the Privacy section of `SPEC.md`.

- A pre-push hook runs the privacy check. If it blocks a push, remove the cause. If it is already in an unpushed commit, amend or squash that commit. Never bypass, weaken or disable the check, the hook, the content policy or their tests.
- Leave the git identity as it is. Leave `.private-words` closed: it holds the owner’s private list and only the check reads it.
- If you learn a real name, place or account from any source, keep it out of files, commits and commands.

## Commands

- `npm run dev`: local site
- `npm run privacy`: looks for personal information in everything that would be published
- `npm run verify`: privacy, formatting, lint, types, unit tests, build and end-to-end tests. Must pass before every push
- `gh run list --limit 1`: state of the latest deploy

The deploy workflow may commit newly synced book data. If a push is rejected, run `git pull --rebase` and push again.

## Code

- Clear names over comments. Comment only to explain why.
- Small modules with one job. Pure logic goes in `src/domain/`, with tests.
- Strict TypeScript without `any`. Validate JSON with zod where it enters the program.
- No dead code, leftover experiments or TODOs in the final state.
- Commits are small and use conventional prefixes (`feat:`, `fix:`, `chore:`).
