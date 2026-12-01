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

## SSD & RTI TV SMART NEWS (migrated from Replit "Telugu-News-Hub")
- Original screens live in src/screens/* (thin route files in src/routes import them, all `ssr: false`) — the app is phone/APK-first and screens read browser state.
- Screens still use a wouter-style API via src/lib/router-compat.tsx (Link href, useLocation, useRoute) so the ported code stays close to the original.
- Ported screens carry `// @ts-nocheck`; all data access is typed in src/lib (store.ts news, ads.ts, auth.ts, media.ts, reporter-photo.ts). Put new logic in src/lib, not the screens.
- Permissions are enforced by RLS: only approved+enabled reporters insert news (always pending); only admins update/delete news, reporters and ads. Roles live in public.user_roles.
- First admin is claimed via `claim_first_admin()` only while no admin exists; never add hardcoded credentials.
- Images go to the private `media` bucket (public buckets are blocked in this workspace); DB stores `media:<path>` and src/lib/media.ts resolves signed URLs.
- Reporter signup data travels in signup metadata and the `handle_new_user` trigger creates the pending `reporters` row (email confirmation is on, so no session exists at signup).
- Aadhaar numbers are never collected or stored.
