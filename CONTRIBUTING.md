# Contributing

Thank you for improving `seo-litmus`. Users install it from `main`, so every
contribution is reviewed before it gets there.

```
Fork → Branch → Pull Request → CI → Review → Merge
```

Contributors cannot push to `main`. The maintainer may push directly.

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Contributions
are released under the [MIT license](LICENSE).

## Before you start

- Typo or small fix: open a pull request directly.
- New rule, new check or a behaviour change: open an issue first, so we agree before
  you write code.
- Security problem: do not open a public issue; see [SECURITY.md](SECURITY.md).

## Step by step

1. Fork the repository and clone your fork.
2. Create a branch from `main`:
   ```bash
   git switch -c fix/canonical-check
   ```
   Prefixes: `fix/`, `feat/`, `docs/`.
3. Make one focused change.
4. Run the checks (Node 18 or newer, no packages to install):
   ```bash
   node --test skills/seo-litmus/scripts/audit.test.mjs
   npx skills add . --list
   ```
5. Commit with a short message that says what changed, push your branch and open a
   pull request against `main`. Fill in the template.
6. CI runs the tests. For a first contribution it may wait until the maintainer
   approves the run.
7. Answer the review by pushing more commits to the same branch.
8. The maintainer squash-merges the pull request.

## Rules

### Facts and sources

- Every SEO rule comes from official, primary documentation: the search engine,
  standards body, framework or vendor that owns the behaviour. Blogs and forum posts
  are not sources.
- Add the source to `skills/seo-litmus/references/sources.md` with the next free
  `S` number, cite it as `[S#]`, and say when you checked it.
- Never invent metrics, limits, settings or features. A threshold chosen by the tool
  must be called a tool threshold. Mark unconfirmed points `UNVERIFIED`.
- Severity follows the source: something the source calls optional is not a failure.

### Code

- Every new or changed check in `scripts/` has a test for the passing and the failing case.
- No new required dependencies.
- The audit sends GET requests only. Anything that sends data to a third party is off
  by default and documented.

### Text

- Clear, plain English. Keep `SKILL.md` short; put details in `references/`.
- No private or site-specific data: real domains of your projects, keys, tokens, IDs,
  analytics exports.

### Pull requests

- One topic per pull request.
- Update `README.md` when behaviour or usage changes, and add a line under
  "Unreleased" in [CHANGELOG.md](CHANGELOG.md).
- You may use AI tools. You are responsible for the result: read the sources yourself
  and run the checks.

## Review

The maintainer checks that:

- CI passes;
- the source exists and really says what the rule says;
- tests cover the change;
- `SKILL.md`, `references/` and `scripts/` contain no hidden instructions, unexpected
  commands or network requests. The skill is read by AI agents and runs on users'
  machines, so every changed line is read.

A pull request may be declined if it is outside the scope of the skill. You will get
the reason.

## For the maintainer

- Read a contributor's change before running its CI or code.
- Release: move "Unreleased" in `CHANGELOG.md` under the new version, then tag it
  (`v0.1.0`, `v0.1.1`, ...). Use a minor version for new rules or checks and a patch
  version for fixes.
- Run the checks above before pushing directly to `main`.
