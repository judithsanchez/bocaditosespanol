const { execFileSync } = require('node:child_process');
const { mkdirSync, existsSync } = require('node:fs');
const { resolve, join } = require('node:path');
const { userInfo } = require('node:os');
const root = resolve(__dirname, '..'),
	base = join(root, '.local/postgres'),
	data = join(base, 'data'),
	socket = join(base, 'socket');
const bin = process.env.BOCADITOS_PG_BIN || '/opt/homebrew/opt/postgresql@17/bin';
const run = (name, args, opts = {}) =>
	execFileSync(join(bin, name), args, { stdio: 'inherit', ...opts });
const action = process.argv[2] || 'start';
mkdirSync(socket, { recursive: true, mode: 0o700 });
if (action === 'stop') {
	run('pg_ctl', ['-D', data, '-m', 'fast', 'stop']);
	process.exit(0);
}
if (!existsSync(join(data, 'PG_VERSION')))
	run('initdb', [
		'-D',
		data,
		'--auth-local=peer',
		'--auth-host=scram-sha-256',
		'--encoding=UTF8',
		'--locale=C',
	]);
let active = false;
try {
	run('pg_ctl', ['-D', data, 'status'], { stdio: 'ignore' });
	active = true;
} catch {}
if (!active)
	run('pg_ctl', [
		'-D',
		data,
		'-l',
		join(base, 'server.log'),
		'-o',
		`-k '${socket}' -p 54329 -c listen_addresses=''`,
		'start',
	]);
const args = ['-h', socket, '-p', '54329', '-U', userInfo().username];
const exists = run(
	'psql',
	[...args, '-d', 'postgres', '-tAc', "SELECT 1 FROM pg_database WHERE datname='bocaditos'"],
	{ stdio: 'pipe' },
)
	.toString()
	.trim();
if (exists !== '1') run('createdb', [...args, 'bocaditos']);
console.log('Private local PostgreSQL ready (Unix socket only).');
