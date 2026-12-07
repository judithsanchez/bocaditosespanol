import { defineConfig, type ViteDevServer, type PreviewServer } from 'vite';
import { fileURLToPath } from 'node:url';

// YouTube rejects this local IP origin for some embeds; use the named loopback host.
function canonicalLocalOrigin(server: ViteDevServer | PreviewServer) {
	server.middlewares.use((req, res, next) => {
		if (req.headers.host === '127.0.0.1:4326' && req.headers.accept?.includes('text/html')) {
			res.writeHead(307, {
				Location: `http://localhost:4326${req.url?.startsWith('/') ? req.url : '/'}`,
			});
			res.end();
			return;
		}
		next();
	});
}
export default defineConfig(({ mode }) => ({
	plugins: [
		{
			name: 'local-learner-api',
			configureServer(server) {
				if (mode === 'learner')
					server.middlewares.use('/api/learner', async (req, res) => {
						const { learnerHttp } = await server.ssrLoadModule('/../lib/learner/http.ts');
						// Without a hosted database URL, preview builds each song from local
						// admin data, exactly as sync:learner would publish it.
						const hosted =
							process.env.LEARNER_DATABASE_URL ?? process.env.LEARNER_DATABASE_DATABASE_URL;
						const build = hosted
							? undefined
							: (await server.ssrLoadModule('/../lib/learner/publish.ts')).publishedActivity;
						await learnerHttp(req, res, build);
					});
			},
		},
		{
			name: 'canonical-local-origin',
			configureServer: canonicalLocalOrigin,
			configurePreviewServer: canonicalLocalOrigin,
		},
	],
	root: 'frontend',
	// No environment-backed integrations. Only the learner build serves static files
	// (frontend/public: robots.txt); the local admin build has none.
	envDir: false,
	publicDir: mode === 'learner' ? 'public' : false,
	server: {
		host: '127.0.0.1',
		port: 4326,
		strictPort: true,
		fs: {
			allow: [
				'frontend',
				'lib/contracts',
				'lib/api/client',
				'styles',
				'docs/design/ui/assets',
				'node_modules',
			].map((path) => fileURLToPath(new URL(path, import.meta.url))),
		},
	},
	preview: { host: '127.0.0.1', port: 4326, strictPort: true },
	build: {
		outDir: '../dist/frontend',
		emptyOutDir: true,
		rolldownOptions: {
			input:
				mode === 'learner'
					? fileURLToPath(new URL('./frontend/index.html', import.meta.url))
					: {
							tokens: fileURLToPath(new URL('./frontend/tokens.html', import.meta.url)),
							main: fileURLToPath(new URL('./frontend/index.html', import.meta.url)),
							review: fileURLToPath(new URL('./frontend/review.html', import.meta.url)),
							admin: fileURLToPath(new URL('./frontend/admin.html', import.meta.url)),
						},
		},
	},
}));
