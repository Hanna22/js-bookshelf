#!/usr/bin/env bash
# One-time setup, run while you are awake. It does everything that could
# otherwise stop an unattended Claude Code run: logins, installs, creating the
# GitHub repo, turning on Pages and proving that a deploy works.
# Safe to run again if it stops partway. Nothing is published before you type yes.
#
#   bash scripts/setup.sh                   public repo on your own account
#   bash scripts/setup.sh --owner some-org  repo owned by a GitHub organization
#   bash scripts/setup.sh --private         private repo (needs a paid GitHub plan)
set -euo pipefail

REPO="js-bookshelf"
TITLE="J's Bookshelf"
VISIBILITY="public"
owner=""
cd "$(dirname "$0")/.."

# Commit times are stored with a time zone, which hints at where you live.
export TZ=UTC

say() { printf '\n\033[1m%s\033[0m\n' "$1"; }
fail() { printf '\n\033[31mStopped: %s\033[0m\n' "$1" >&2; exit 1; }
need() { command -v "$1" >/dev/null 2>&1 || fail "$1 is not installed. $2"; }

# at_least <have> <want>: true when version <have> is <want> or newer.
at_least() { node -e '
  const [have, want] = process.argv.slice(1).map((v) => v.split(".").map(Number));
  const diff = have.map((n, i) => n - (want[i] ?? 0)).find((d) => d !== 0) ?? 0;
  process.exit(diff >= 0 ? 0 : 1);' "$1" "$2"; }

while [ $# -gt 0 ]; do
  case "$1" in
    --owner) owner="${2:-}"; [ -n "$owner" ] || fail "--owner needs a name"; shift 2 ;;
    --private) VISIBILITY="private"; shift ;;
    *) fail "Unknown option: $1" ;;
  esac
done

say "1/7 Checking tools"
need git "Run: xcode-select --install"
need node "Install Node 24 LTS from https://nodejs.org"
need gh "Run: brew install gh (or get it from https://cli.github.com)"
need claude "See https://code.claude.com/docs"
at_least "$(node -p process.versions.node)" 22.12.0 || fail "Node 22.12 or newer is needed. You have $(node -v)."
claude_version="$(claude --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1)"
at_least "$claude_version" 2.1.234 || fail "Claude Code $claude_version is too old to resume after a usage limit. Run: claude update"

say "2/7 Checking GitHub login"
gh auth status >/dev/null 2>&1 || fail "GitHub CLI is not logged in. Run: gh auth login"
gh auth setup-git
if ! gh api -i user 2>/dev/null | grep -i '^x-oauth-scopes:' | grep -q workflow; then
  echo "GitHub needs one more permission so the deploy workflow can be pushed."
  gh auth refresh -h github.com -s workflow
fi
login="$(gh api user --jq .login)"
owner="${owner:-$login}"

say "3/7 Protecting personal details"
[ -d .git ] || git init -q -b main
if [ ! -s .private-words ]; then
  echo "Type every name or detail that must never be published, separated by commas."
  echo "For example: first names, surnames, nicknames, your city, your employer."
  echo "This list stays on this computer."
  read -r -p "> " answer
  [ -n "${answer// /}" ] || fail "The list is empty. Run this again and enter at least the names."
  {
    printf '%s\n' "$answer" | tr ',' '\n'
    git config --global user.name || true
    git config --global user.email || true
    id -F 2>/dev/null || true
    gh api "users/$login" --jq '.name // empty'
  } | sed 's/^[[:space:]]*//; s/[[:space:]]*$//' | awk 'NF && !seen[tolower($0)]++' >.private-words
fi
echo "Guarded words:"
sed 's/^/  /' .private-words

say "4/7 Installing packages and the test browser"
npm ci
npx playwright install chromium

say "5/7 Checking that the starter project passes"
npm run verify

say "6/7 Creating the GitHub repo"
echo "About to publish:"
echo "  Repository  github.com/$owner/$REPO ($VISIBILITY)"
echo "  Website     https://$owner.github.io/$REPO/ (public either way)"
echo
echo "Your GitHub profile, github.com/$login, shows strangers this:"
gh api "users/$login" --jq '
  {name, bio, company, location, email, website: .blog, twitter: .twitter_username}
  | to_entries[] | select(.value != null and .value != "") | "  \(.key): \(.value)"'
echo
read -r -p "Type yes to publish: " answer
[ "$answer" = "yes" ] || fail "Nothing was published."
# A neutral identity that is not linked to any GitHub account or real name.
git config --local user.name "$TITLE"
git config --local user.email "noreply@bookshelf.invalid"
# Every push is checked for personal details first.
chmod +x .githooks/pre-push
git config --local core.hooksPath .githooks
# Commit signing can ask for a passphrase, which would stall an overnight run.
git config --local commit.gpgsign false
# [skip ci]: Pages is not on yet, so the first deploy comes in step 7.
git add -A
git diff --cached --quiet || git commit -qm "chore: project scaffold and book list [skip ci]"
if ! gh repo view "$owner/$REPO" >/dev/null 2>&1; then
  gh repo create "$owner/$REPO" "--$VISIBILITY" --description "$TITLE"
fi
git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$owner/$REPO.git"
git push -u origin main

say "7/7 Turning on GitHub Pages and testing a deploy"
gh api "repos/$owner/$REPO/pages" >/dev/null 2>&1 ||
  gh api -X POST "repos/$owner/$REPO/pages" -f build_type=workflow >/dev/null ||
  fail "GitHub Pages could not be turned on. Private repos need a paid plan."
git commit -q --allow-empty -m "chore: first deploy"
git push origin main
sha="$(git rev-parse HEAD)"
run_id=""
for _ in $(seq 30); do
  run_id="$(gh run list --commit "$sha" --limit 1 --json databaseId --jq '.[0].databaseId // empty')"
  [ -n "$run_id" ] && break
  sleep 2
done
[ -n "$run_id" ] || fail "The deploy did not start. Check https://github.com/$owner/$REPO/actions"
gh run watch "$run_id" --exit-status >/dev/null || fail "The deploy failed. See: gh run view $run_id --log-failed"

say "Ready. The placeholder is live at $(gh api "repos/$owner/$REPO/pages" --jq .html_url)"
echo "Next: start Claude Code and paste the /goal line."
