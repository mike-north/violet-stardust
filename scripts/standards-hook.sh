#!/usr/bin/env sh
# Standards hook script (generated). Husky files call this; .husky/local/<hook> is the repo's own layer.
set -eu
hook="$1"
reset_git_env() {
  vars=$(git rev-parse --local-env-vars)
  [ -n "$vars" ] || { echo "standards-hook: git returned no local env vars" >&2; exit 1; }
  # shellcheck disable=SC2086
  unset $vars
}
case "$hook" in
  pre-commit)
    ESLINT_AST_ONLY=1 pnpm exec lint-staged
    reset_git_env
    ;;
  pre-push)
    if [ -n "$(git status --porcelain)" ]; then
      echo "pre-push: the working tree is dirty. Stash or commit first, then push again." >&2
      exit 1
    fi
    reset_git_env
    if ! node scripts/check.mjs --affected; then
      echo "pre-push: push blocked by the failures above. Fix them and run \`pnpm check\` again." >&2
      exit 1
    fi
    if [ -n "$(git status --porcelain -- '*/api-report/*')" ]; then
      echo "pre-push: the public API changed and api-report/ was updated. Commit it and push again." >&2
      exit 1
    fi
    ;;
esac
[ -x ".husky/local/$hook" ] && ".husky/local/$hook" || true
