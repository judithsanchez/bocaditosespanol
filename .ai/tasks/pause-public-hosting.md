---
status: done
branch: codex/shared-ai-setup
updated: 2026-11-30
---

# Pause public hosting

## Outcome and scope

Inspect the Vercel build and take Bocaditos out of public service for an indefinite work-in-progress period, preserving the source for future development. Choose the exact hosting action after inspecting project settings. Obtain confirmation immediately before changing production or deleting the project. The user explicitly confirmed pausing production and disconnecting Git; both actions are complete.

## Done when

- [x] Inspect the failed deployment's detailed build error.
- [x] Identify current production domains and the exact pause/removal action.
- [x] Obtain confirmation, perform the chosen change, and verify its public effect.
- [x] Stop unwanted automatic deployments and document how to resume.

## Current checkpoint

Production is paused and the Git repository is disconnected from the Vercel project. Vercel confirmed both states. Both public domains display `503 DEPLOYMENT_PAUSED`. Existing previews, configuration, and data remain preserved. No project or repository was deleted.

## Next step and recovery

No further action is needed during the work-in-progress period. When explicitly authorized to return online, use General → Resume Project to restore the existing production deployment without rebuilding. Reconnect `judithsanchez/bocaditosespanol` in Git settings only when automatic deployments are wanted; review branch-specific settings because disconnecting can affect them. Before building again, replace the discontinued Node.js 18.x project setting with a supported version compatible with the app, and address the separately documented application validation failures.

## Findings

- Vercel Preview Comments and GitGuardian checks passed for that commit; the separate Vercel deployment status failed. A comment check is not a successful build.
- Official Vercel documentation describes project pause as reversible; production visitors receive a deployment-paused error. Deleting a project also removes deployments, associated domains, environment variables, and settings. Prefer assessing pause plus disabling automatic deployments for an indefinite development period.
- Pausing production and stopping future builds are separate actions. Pause leaves existing previews unaffected; disconnecting Git stops repository-triggered deployments. No deploy hooks were configured. Manual deployment capabilities were not removed.

## Verification and sources

Checked on 2026-11-30: failed build reports discontinued Node.js 18.x before compilation; Vercel shows Project paused and no Git repository connected; browser visits to both custom domains show 503 DEPLOYMENT_PAUSED. No fresh application build was run.

- [Failed deployment](https://vercel.com/judithsanchezs-projects/bocaditosespanol/9hD1dtWb1xvkciSEv4kZKvijCsFc)
- [Vercel project management](https://vercel.com/docs/projects/managing-projects)
- [Vercel Git configuration](https://vercel.com/docs/project-configuration/git-configuration)

## Knowledge impact and delivery

Hosting state is documented in the knowledge base and a private recovery runbook. Production pause and Git disconnection are live; repository documentation is included with the core-only cleanup branch.
