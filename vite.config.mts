import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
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
			input: {
				main: fileURLToPath(new URL('./frontend/index.html', import.meta.url)),
				review: fileURLToPath(new URL('./frontend/review.html', import.meta.url)),
				admin: fileURLToPath(new URL('./frontend/admin.html', import.meta.url)),
			},
		},
	},
});
