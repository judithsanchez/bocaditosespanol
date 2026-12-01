# Hosting paused for development

Verified on 2026-11-30 through the Vercel dashboard and browser visits to both public domains.

- Vercel project `bocaditosespanol` under `judithsanchezs-projects` is paused.
- `bocaditosespanol.com` and `www.bocaditosespanol.com` show `503 DEPLOYMENT_PAUSED`.
- The Git connection to `judithsanchez/bocaditosespanol` is removed, stopping automatic repository-triggered deployments. No deploy hooks were configured.
- Existing preview deployments, project settings, data, and source repository remain preserved. This is not a deletion or a custom maintenance landing page.
- The inspected preview build failed before compilation because Vercel's Node.js `18.x` setting is discontinued. It was not repaired or redeployed as part of taking the site offline.

When the user authorizes returning online, resume the project in General settings. Reconnecting Git is a separate choice that restores automatic deployments; review branch-specific configuration before reconnecting. The [core-only cleanup](../tasks/remove-frontend.md) removes the deployable web application. Before any future deployment, restore or build an explicitly authorized web entry point, select a compatible Node version, and validate it. See the [hosting task](../tasks/pause-public-hosting.md) for verification and recovery details.
