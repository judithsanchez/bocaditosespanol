// Preview is non-AI by default. --run explicitly starts the two-stage API experiment once.
const { createServer } = require('node:http');
const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const net = require('node:net');
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);
const root = resolve(__dirname, '../..'),
	build = resolve(root, 'logs/lexical-ai/.build');
execFileSync(
	process.execPath,
	[
		resolve(root, 'node_modules/typescript/bin/tsc'),
		'--strict',
		'--target',
		'ES2022',
		'--module',
		'commonjs',
		'--moduleResolution',
		'node',
		'--esModuleInterop',
		'--resolveJsonModule',
		'--skipLibCheck',
		'--rootDir',
		root,
		'--outDir',
		build,
		resolve(__dirname, 'prepare.ts'),
	],
	{ stdio: 'inherit' },
);
const { prepareExperiment } = require(resolve(build, 'tools/lexical-ai/prepare.js'));
let data = { state: 'loading non-AI evidence' };
const page = `<!doctype html><html><head><meta charset="utf-8"><title>Lexical AI experiment</title><style>body{font:16px/1.6 system-ui;max-width:1000px;margin:40px auto;padding:0 20px;background:#f5f7f3;color:#21352c}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:white;padding:20px;border:1px solid #dce4da;border-radius:10px}h2{margin-top:30px}</style></head><body><h1>Two-stage lexical enrichment</h1><p>avelino · desafina'o · tumbao</p><p id="status"></p><main id="content"></main><script src="/app.js"></script></body></html>`;
const script = `async function load(){const d=await fetch('/data').then(r=>r.json());document.getElementById('status').textContent=d.state;const host=document.getElementById('content');host.replaceChildren();for(const [key,value] of Object.entries(d)){if(['state','tokens'].includes(key))continue;const h=document.createElement('h2');h.textContent=key;const p=document.createElement('pre');p.textContent=typeof value==='string'?value:JSON.stringify(value,null,2);host.append(h,p);}if(d.state.startsWith('loading'))setTimeout(load,1500)}load();`;
createServer((req, res) => {
	res.setHeader('Cache-Control', 'no-store');
	res.setHeader(
		'Content-Security-Policy',
		"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'",
	);
	if (req.headers.host !== '127.0.0.1:4322' || req.method !== 'GET') {
		res.writeHead(403);
		return res.end();
	}
	const routes = {
		'/': ['text/html', page],
		'/app.js': ['text/javascript', script],
		'/data': ['application/json', JSON.stringify(data)],
	};
	const route = routes[req.url];
	if (!route) {
		res.writeHead(404);
		return res.end();
	}
	res.setHeader('Content-Type', route[0]);
	res.end(route[1]);
}).listen(4322, '127.0.0.1', () => {
	console.log('Lexical experiment: http://127.0.0.1:4322/');
	prepareExperiment(root, process.argv.includes('--run'))
		.then((result) => {
			data = result;
			console.log('Lexical experiment ready; ' + data.state);
		})
		.catch(() => {
			data = { state: 'failed; inspect configuration and source availability; no automatic retry' };
		});
});
