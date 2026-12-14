# Supabase MCP setup for Codex

This project uses Supabase for its database, Realtime updates, and Edge Functions. Connect Codex to the official hosted Supabase MCP server when you need project-level database or function tools.

## Connect Codex

1. Get the project reference from **Supabase Dashboard → Project Settings → General**. It is the project ID in the project URL.
2. Add a project-scoped, read-only connection from a terminal:

   ```sh
   codex mcp add supabase --url 'https://mcp.supabase.com/mcp?project_ref=YOUR_PROJECT_REF&read_only=true&features=database%2Cdocs%2Cdebugging%2Cdevelopment'
   ```

3. Authenticate when Codex prompts you to sign in to Supabase. OAuth sign-in is used; do not put a Supabase access token or database password in this repository.
4. Check the server with `codex mcp list`, then ask Codex to use Supabase MCP to list the project's tables.

The connection is project-scoped and read-only. If a task requires a database or Edge Function write, change the MCP URL to remove `read_only=true` and add `functions` to `features`, then restart Codex and keep tool-call approval enabled. Review generated SQL and function changes before applying them. Return to read-only mode when writes are no longer needed.

## Project backend

- Apply schema changes from `supabase/migrations/` in order.
- The current Edge Functions are `sync-matches` and `sync-standings` under `supabase/functions/`.
- Their scheduled invocations are defined in `supabase/migrations/20261213000001_cron_schedules.sql` and use `project_url` and `cron_secret` from Supabase Vault.
- Edge Function runtime secrets are configured in the Supabase Dashboard, not committed to this repository. The functions require `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `CRON_SECRET`.
- Never paste secret values into chat or commit them to migrations.

## Suggested read-only check

```text
Use the Supabase MCP in read-only mode. Confirm the connected project, list its tables and deployed Edge Functions, and compare them with the migrations and function folders in this repository. Report mismatches without changing the project.
```

## Suggested schema change workflow

```text
Use the project-scoped Supabase MCP. First inspect the existing schema. Prepare a migration in supabase/migrations/, show me the SQL, and wait for approval before applying it. Keep secrets out of migration files. After approval, apply the migration and report the result.
```
