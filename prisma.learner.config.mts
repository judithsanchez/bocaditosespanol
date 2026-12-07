import { defineConfig } from 'prisma/config';
// Explicit hosted setup only; the normal Prisma config remains local-only.
const value =
	process.env.LEARNER_DATABASE_DATABASE_URL_UNPOOLED ?? process.env.LEARNER_DATABASE_URL;
if (!value) throw Error('Hosted learner database URL is required');
const url = new URL(value);
url.searchParams.set('schema', 'learner');
export default defineConfig({
	schema: 'prisma/schema.prisma',
	migrations: { path: 'prisma/learner-migrations' },
	datasource: { url: url.toString() },
});
