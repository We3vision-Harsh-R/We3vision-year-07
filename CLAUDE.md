@AGENTS.md

# Claude Code notes

- Start every session by reading `brain/00-START-HERE.md` and `brain/02-rules-and-preferences.md` (the full index is `brain/README.md`).
- Use the main repo folder, not a `.claude/worktrees/*` copy; if a worktree is unavoidable, merge instead of copying files.
- After a task: update `brain/08-task-history.md` and `brain/09-open-items.md`.
- For any speed/optimization/"advanced level" task read `brain/11-optimization.md` and `brain/12-skills-and-speed-plan.md` first: they list which skills to use (audit-suite perf/frontend, vercel-react-best-practices, parallax ship-check/memcheck, searchfit-seo, code-review/simplify) and the plan "load only what the screen needs, the rest on scroll/click". Verify every CSS/JS change with `node tools/style-diff.mjs diff <old-url> <new-url>`.
- Optimization = branch `optimize` + the method, ledger and approval rules in `brain/15-optimization-handbook.md` (ask the owner before each phase).

## Project skills (saved in .claude/skills, no downloads)
- `we3-lean-start` (read less), `we3-verify-ui` (headless Chrome: tools/shot.mjs), `we3-release` (version, checks, build, tag, push). Use them instead of searching or re-writing test scripts.

## Git (two people on main)
- Read `brain/21-git-workflow.md`. Use `npm run git:status` / `git:pull` / `git:push -- "message"` (tools/git-sync.mjs): it merges the team code safely, never forces. Pull before work.

## Every new piece of code (owner, 2026-11-21)
- New code must be fast AND safe before it is pushed: `npm run guard` (tools/security-guard.mjs: secrets, eval, unsafe HTML, child_process, bad packages; `git:push` runs it) and `node tools/perf-budget.mjs` after a build. Server actions/API routes check the admin session and validate input (zod); never trust form data; no secret in `NEXT_PUBLIC_*`; heavy client code goes through `lazy.tsx`. Fix what the guard says; never switch it off.
- Task observer (installed skill `.claude/skills/task-observer`): at the start of every multi-step task invoke it; it logs corrections and proposes skill updates, never applies them without the owner approval.
