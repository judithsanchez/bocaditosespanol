import { defineConfig } from 'prisma/config';
import { resolve } from 'node:path';
import { userInfo } from 'node:os';
const socket = resolve('.local/postgres/socket');
export default defineConfig({
	schema: 'prisma/schema.prisma',
	migrations: { path: 'prisma/migrations' },
	datasource: {
		url: `postgresql://${encodeURIComponent(userInfo().username)}@localhost:54329/bocaditos?host=${encodeURIComponent(socket)}`,
	},
});
