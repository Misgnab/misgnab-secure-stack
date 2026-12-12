<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Portfolio management
- Use database-backed projects as the public portfolio source; never fall back to static samples because deleted projects would reappear.
- Keep owner privileges in protected role rows assigned only after verified-email allowlist matching; browser state never authorizes writes.
- Keep project media in a private bucket readable only by the owner; public media URLs are signed server-side for published projects only and expire.
- Keep the root auth subscriber as the sole session listener; protected loaders use the pathless authenticated layout and database RLS enforces writes.
- Project editor submissions explicitly choose published or draft status; preserve the current status on implicit submissions so editing never silently changes visibility.
- Refresh project media queries before signed links expire, and retry failed video loads once with fresh links; this prevents long-open pages from keeping expired playback URLs without creating retry loops.
