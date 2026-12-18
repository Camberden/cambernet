const express = require('express');
const { hashPassword, comparePassword } = require("../services/hashingService");
const { generateToken, verifyToken } = require("../services/tokenService");
const pool = require('../config/database');
const { notifyUser } = require('../middleware/notify.js');
const { cookieJwtAuth } = require('../middleware/auth.js');
const router = express.Router();

const COOKIE_OPTIONS = {
	httpOnly: true,
	sameSite: 'lax',
	secure: process.env.NODE_ENV === 'production',
	path: '/',
	maxAge: 7 * 24 * 60 * 60 * 1000
};

// % IMPORTANT ROUTE RETURN HANDLER % //
const getSafeReturnTo = (req) => {
	const requestedUrl = req.body.returnTo || req.get('referer') || '/';

	try {
		const parsedUrl = new URL(requestedUrl, `${req.protocol}://${req.get('host')}`);
		const requestOrigin = `${req.protocol}://${req.get('host')}`;

		if (parsedUrl.origin !== requestOrigin) {
			return '/';
		}

		return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}` || '/';
	} catch (error) {
		return '/';
	}
};
// % [=== | END IMPORTANT ROUTE RETURN HANDLER |===> % //

// & PROCESS AND THREAD HANDLERS % //
router.post('/version', async (req, res) => {
	pool.getConnection();
	const [rows] = await pool.query('SELECT VERSION() AS version');
	console.log('MySQL version:', rows[0].version);
	result = (rows[0].version).toString();
	console.log('Result: ' + result);
	resultRows = rows[0];

	pool.releaseConnection();
	// res.sendFile("/workspace/workspace.html");
	res.write("MySqlVersion: " + result);
	res.end();
});
router.post('/threads', async (req, res) => {
	await pool.getConnection();
	const [rows] = await pool.query("SHOW status WHERE `Variable_name` = 'Threads_connected';");
	console.log('MySQL Threads_connected:', rows[0].Value);
	result = (rows[0].Value).toString();
	console.log('Result: ' + result);
	resultRows = rows[0];

	pool.releaseConnection();
	res.write("Threads active: " + result + " / 100");
	res.end();
});
router.post('/processes', notifyUser, async (req, res) => {
	let connection;
	connection = await pool.getConnection();
	const [rows] = await pool.query("SHOW processlist;");
	// const resultRows = (rows[0]).toString();
	// resultRows = rows[0];
	connection.release();
	const resultRows = rows.map(row => ({
		...row,
	}));
	res.json(resultRows);
});
router.get('/processes', notifyUser, async (req, res) => {
	await pool.getConnection();
	const [rows] = await pool.query("SHOW processlist;");
	// const resultRows = (rows[0]).toString();
	// resultRows = rows[0];
	const resultRows = rows.map(row => ({
		...row,
	}));

	res.json(resultRows);
	pool.releaseConnection();
	res.end();
}); // & [===| END | ====> PROCESS AND THREAD HANDLERS & //

router.post('/register', async (req, res) => {
	try {
		const { usernameRegister, emailRegister, passwordRegister } = req.body;
		const returnTo = getSafeReturnTo(req);
		if (!usernameRegister || !passwordRegister) {
			return res.status(400).json({ error: 'Username and password are required' });
		}
		await pool.getConnection();
		console.log("POOL GOT CONNECTION");
		console.log("Querying...");
		const [existingUsers] = await pool.execute(
			'SELECT id FROM users WHERE username = ?',
			[usernameRegister]
		);
		if (existingUsers.length > 0) {
			pool.releaseConnection();
			return res.status(409).json({ error: 'Username already exists' });
		}
		const newUser = (usernameRegister[0]).toString();
		console.log("Query completed. Hashing password...");
		const passwordString = passwordRegister.toString();
		const passwordHash = await hashPassword(passwordString);
		console.log("Password hashed. Inserting user...");
		await pool.execute(
			'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
			[usernameRegister, emailRegister, passwordHash]
		);
		pool.releaseConnection();
		console.log("User registered successfully");
		// res.status(201).json({ message: 'User registered successfully' });
		// return res.redirect(returnTo);
		console.log('Log before Registration Response Header');
		return res.send({
			message: 'User Registered Successfully!',
			details: newUser,
			location: '/'
		});
		// return res.send({
		// 	message: 'User Registered Successfully!',
		// 	details: newUser
		// });
	} catch (err) {
		console.error('Registration error:', err);
		return res.status(500).json({ error: 'Registration failed', details: err.message });
	}
});

router.post('/login', async (req, res,) => {
	let connection;
	try {
		console.log("AT LOGIN TRY CATCH");
		const { currentUsername, currentPassword } = req.body;

		console.log("Awaiting user query");
		connection = await pool.getConnection();

		if (!currentUsername || !currentPassword) {
			return res.status(400).json({ error: 'Username and password are required' });
		}
		console.log("Users being queried...");
		// Find user as users array
		const [users] = await connection.execute(
			'SELECT id, username, password_hash FROM users WHERE username = ?',
			[currentUsername]
		);
		console.log("USERS QUERIED");

		if (users.length === 0) {
			return res.status(401).json({ error: 'Invalid username or password' });
		}

		const selectedUser = users[0];
		console.log("Model Selected: " + selectedUser.username);

		// Compare password with stored hash
		const validPassword = await comparePassword(currentPassword, selectedUser.password_hash);
		if (!validPassword) {
			return res.status(401).json({ error: 'Invalid username or password' });
		}
		console.log("Password Compared: " + (selectedUser.password_hash).substr(0, 10) + "...");

		const token = generateToken({ id: selectedUser.id, username: selectedUser.username });
		console.log("TOKEN GENERATED");
		connection.release();
		if (!token) {
			console.log('token: undefined');
			return res.status(500).json({ error: 'Invalid token generated.' });
		} else {
			const user = verifyToken(token);
			// req.user = { id: user.payload.id, name: user.payload.username, isAuthenticated: true }
			const self = { id: user.payload.id, name: user.payload.username, isAuthenticated: true }
			console.log('Login Response Token Setting...');
			res.cookie('jwt_token', token, {
				...COOKIE_OPTIONS
			});
			console.log('Log before Login Response Header: Awaiting Success Message');
			return res.status(200).send({
				message: 'User Logged in Successfully!',
				user
			});
		}
	} catch (err) {
		console.error('Login error:', err);
		res.clearCookie('jwt_token', COOKIE_OPTIONS);
		return res.status(500).json({ error: 'Login failed', details: err.message });
	}
	// return res.status(200).send({
	// 	message: 'User Logged in Successfully!',
	// 	user: { id: user.payload.id, name: user.payload.username, isAuthenticated: true },
	// });
	// next();
});

router.get('/login', cookieJwtAuth, (req, res) => {
	console.log('[=== | BEGIN GET LOGIN |===>');
	try {
		console.log('|===| Trying to GET... |===>');

		if (!req.user) {
			console.log('|===> | NO REQ dot USER |===]');
			return res.status(200).json({
				user: { id: 0, name: null, isAuthenticated: false }
			});
		};
		const user = {
			id: req.user.id,
			name: req.user.username,
			isAuthenticated: true
		};

		console.log(`User reactivated: ${user.name} (${user.id})`);
		console.log('|===> | REQ dot USER @ Login GET |===]');
		return res.status(200).json({
			user: {
				id: req.user.id,
				name: req.user.username,
				isAuthenticated: true
			}
		});
	} catch (error) {
		console.error('ReferenceError:', error);
	}
});


router.get('/logout', (req, res) => {
	console.log("GET: Logging out user...");
	res.clearCookie('jwt_token', COOKIE_OPTIONS);
	const user = { id: 0, name: null, isAuthenticated: false }
	console.log('[=== | Cookie Cleared |===>');
	return res.status(200).json({
		user
	});
	console.log('End Logout');
	// return res.clearCookie('jwt_token', COOKIE_OPTIONS);
});

router.post('/logout', (req, res) => {

	console.log('[=== | BEGIN POST LOGOUT |===>');
	try {
		console.log('|===| Trying to POST... |===>');

		if (req.user) {
			console.log('req user: ' + req.user)
		};

		console.log("POST: Logging out user...CLEARING COOKIE...");
		res.clearCookie('jwt_token', COOKIE_OPTIONS);
		console.log('Log before LogOUT Response Header: Awaiting Success Message');
		return res.status(200).json({
			user: { "id": 0, "name": null, "isAuthenticated": false }
		});
	} catch (error) {
		console.error('ReferenceError:', error);
	}
});

router.get('/smoothlanding', (req, res) => {
	console.log('Smoothlanding.');
	return res.redirect(getSafeReturnTo(req));
});

module.exports = router;
