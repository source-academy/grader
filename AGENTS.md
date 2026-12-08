# Instructions for AI agents

## Commands

Use the scripts in `package.json`, not the tools directly. The repository uses Yarn (`corepack enable`). The Node version is in `.node-version`.

- Format: `yarn format` (Prettier; `yarn format:check` lists unformatted files).
- Typecheck: `yarn typecheck`
- Test: `yarn test` (Jest), e.g. `yarn test src/__tests__/test_formatValue.ts` for one file.
- Build: `yarn build` (tsc).
- `vendor/evaluators` holds the evaluators that the grader runs, copied in by `scripts/vendor-evaluator.sh` (see the README); never edit them by hand.
- In a git worktree, run `yarn install` there first.

## Comments

- Write no comment by default. Add one only to say why: a constraint, a non-obvious decision, a workaround, an invariant, or a trap.
- Never say what the code already says. Never tell history: no issue or pull request numbers (a TODO is the exception, below), review findings, "used to" or "previously". That belongs in the commit message and the pull request.
- No commented-out code. Delete it; git remembers.
- A TODO links an issue: `TODO(#123): ...`. This is the one place for an issue number in a comment, because the link is what keeps the TODO from rotting.
- When you change or delete code, fix or delete the comments about it.
- Documentation comments only on exported API, one to three lines unless they state a contract.
- Generated, never hand-edited: `vendor/evaluators` and `build/` (not committed).
- Leave alone when cleaning up comments: everything under `vendor`.
- To clean up existing comments, follow the guide <https://docs.sourceacademy.org/developer/comment-cleanup> (source: `app/developer/comment-cleanup.md` in the `docs` repository).
