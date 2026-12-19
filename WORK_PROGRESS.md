# Catalogue release handoff

The active release branch is `codex/catalogue-staging`. See the [progress and verification checklist](https://github.com/divyanhu9122/micropipette_manufacturer/blob/codex/catalogue-staging/docs/WORK_PROGRESS.md) for the next steps. Run `git worktree list` to locate an existing checkout.

The catalogue and admin UI changes have merged into `main`. The staging branch also includes background enquiry notifications and admin queue monitoring. The monitoring migration has been applied to Supabase.

Email provider setup and inbox delivery checks remain pending. Use isolated staff accounts and keep outgoing email disabled during testing.
