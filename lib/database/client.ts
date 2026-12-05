import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { resolve } from 'node:path';
import { userInfo } from 'node:os';
// Deliberately local-only. Never inherit a production DATABASE_URL from a shell/.env.
export function createDictionaryClient(root: string) {
	return new PrismaClient({
		adapter: new PrismaPg({
			host: resolve(root, '.local/postgres/socket'),
			port: 54329,
			user: userInfo().username,
			database: 'bocaditos',
			max: 4,
		}),
	});
}
