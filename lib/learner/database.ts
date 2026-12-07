import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { createDictionaryClient } from '../database/client';
let client: PrismaClient | undefined;
export function learnerDatabase() {
	if (client) return client;
	// Neon’s Vercel integration prepends the configured prefix to DATABASE_URL.
	const url = process.env.LEARNER_DATABASE_URL ?? process.env.LEARNER_DATABASE_DATABASE_URL;
	if (process.env.VERCEL && !url) throw Error('LEARNER_DATABASE_NOT_CONFIGURED');
	client = url
		? new PrismaClient({
				adapter: new PrismaPg(
					{ connectionString: url, max: 3, connectionTimeoutMillis: 5000 },
					{ schema: 'learner' },
				),
			})
		: createDictionaryClient(process.cwd());
	return client;
}
