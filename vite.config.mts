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
						await learnerHttp(req, res);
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
	// This preview has no environment-backed integrations or public data directory.
	envDir: false,
	publicDir: false,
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
							cognates: fileURLToPath(new URL('./frontend/cognates.html', import.meta.url)),
							main: fileURLToPath(new URL('./frontend/index.html', import.meta.url)),
							review: fileURLToPath(new URL('./frontend/review.html', import.meta.url)),
							admin: fileURLToPath(new URL('./frontend/admin.html', import.meta.url)),
						},
		},
	},
}));
