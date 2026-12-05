# Local read API launcher

`npm run api:read` serves learner-safe resources on loopback 4327. `npm run api:admin` serves explicit admin resources on loopback 4328. Each compiles the canonical TypeScript server to its own ignored build directory. No data writes, AI calls or credential loading.

See the [API guide](../../lib/api/README.md) for routes, typed UI client, pagination, boundaries and startup requirements. Stop with Ctrl-C; do not expose the admin listener publicly.
