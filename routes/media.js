const express = require('express');
const router = express.Router();

const pool = require('../config/database');

const { promisify } = require('util');
const fs = require('fs');
const multer = require('multer');
const convert = require('heic-convert');
const { charterDir } = require('../services/charterService');
const { heiconversion } = require('../services/imageService');
const { cookieJwtAuth } = require('../middleware/auth.js');
const { notifyUser } = require('../middleware/notify.js');
const {
	destinationHEIC,
	destinationWALLPAPERS,
	destinationTRAVEL,
	destinationREFDOCS,
	destinationEXPEDITIONARY, } = require('../middleware/media');

function generalFileUpload(req, res, next) {
	console.groupCollapsed('|===[ generalFileUpload ]===>')
	destinationWALLPAPERS.single('wallpaper')(req, res, (err) => {
		if (err instanceof multer.MulterError) {
			console.warn('Expected Upload File Field Caught en route: ' + typeof err);
		} else {
			console.error('Other Error at File Field Upload en route: ' + err);
		}
		next();
	});
	destinationTRAVEL.single('travel')(req, res, (err) => {
		if (err instanceof multer.MulterError) {
			console.warn('Expected Upload File Field Caught en route: ' + typeof err);
		} else {
			console.error('Other Error at File Field Upload en route: ' + err);
		}
		next();
	});
	destinationREFDOCS.single('refdoc')(req, res, (err) => {
		if (err instanceof multer.MulterError) {
			console.warn('Expected Upload File Field Caught en route: ' + typeof err);
		} else {
			console.error('Other Error at File Field Upload en route: ' + err);
		}
		next();
	});
	destinationEXPEDITIONARY.single('expeditionary')(req, res, (err) => {
		if (err instanceof multer.MulterError) {
			console.warn('Expected Upload File Field Caught en route: ' + typeof err);
		} else {
			console.error('Other Error at File Field Upload en route: ' + err);
		}
		next();
	});
	console.groupEnd('|===[ END ] === [ generalFileUpload ]===|')

};

router.post('/upload', generalFileUpload, function (req, res) {
	if (!req.file) {
		console.log('Uploading...');
	}
	// (async () => {
	// const inputBuffer = await promisify(fs.readFile)(req.file.path);
	// await promisify(fs.writeFile)(`images/uploads/photo-${Date.now()}.jpg`, req.file);
	// });
	res.send('Uploaded');
});

router.post('/upload/wallpaper', destinationWALLPAPERS.single('wallpaper'), function (req, res) {
	console.log(req.file.path);
	if (!req.file) {
		console.log('Uploading...');
	}
	res.send('Uploaded');
});
router.post('/upload/travel', destinationTRAVEL.single('travel'), function (req, res) {
	console.log(req.file.path);
	if (!req.file) {
		console.log('Uploading...');
	}
	const itemLocation = req.file.path;
	res.send(itemLocation);
});
router.post('/upload/refdocs', destinationTRAVEL.single('refdoc'), function (req, res) {
	if (!req.file) {
		console.log('Uploading...');
	}
	res.send('Uploaded');
});
router.post('/upload/expeditionary', destinationEXPEDITIONARY.single('expeditionary'), function (req, res) {
	if (!req.file) {
		console.log('Uploading...');
	}
	res.send('Uploaded');
});

router.post('/upload/heic', destinationHEIC.single('heic-photo'), function (req, res) {
	if (!req.file) {
		return res.status(400).send('No file uploaded');
	}
	(async () => {
		const inputBuffer = await promisify(fs.readFile)(req.file.path);
		const outputBuffer = await convert({
			buffer: inputBuffer,
			format: 'JPEG',
			quality: 1,
			name: 'temp-photo',
			// % Possibly add 'name' here?
		});

		await promisify(fs.writeFile)(`images/uploads/photo-${Date.now()}.jpg`, outputBuffer);
	})();
	fs.unlink(req.file.path, (err) => {
		if (err) {
			console.error('File cleanup failed:', err);
		} else {
			console.log('Uploaded file cleaned up successfully');
		}
	});
	res.send('Uploaded');
});

/* // ! |====================>
* IMAGE & DOCUMENT RETRIEVAL
*/ // ! |====================>

router.get('/uploads', async (req, res) => {
	console.log("Uploads Photos Access")
	try {
		const togetFolder = './images/uploads';
		const fhouwdoughs = fs.readdirSync(togetFolder);
		console.log("fuck the what")
		if (fhouwdoughs) {
			console.log("fhouwdough prawsess...");
			res.json(fhouwdoughs);
			// next();
		}
	} catch (err) {
		console.error("Issue");
		// next();
	}
});

router.delete('/uploads/:pathway', async (req, res) => {
	const { pathway } = req.file.path;
	fs.unlink(req.file.path, (err) => {
		if (err) {
			console.error('File cleanup failed:', err);
		} else {
			console.log('Uploaded file cleaned up successfully');
		}
	});
})
router.get('/travel-photos', async (req, res) => {
	console.log("Travel Photos Access")
	try {
		const togetFolder = './assets/travel-photos';
		const fhouwdoughs = fs.readdirSync(togetFolder);
		console.log("|==[][FS][][ TRAVEL ][][GET][]==|")
		if (fhouwdoughs) {
			console.log("Sending Travel Fhouwdoughs...");
			res.json(fhouwdoughs);
		}
	} catch (err) {
		console.error("Issue");
	}
});
router.get('/reference-docs', async (req, res) => {
	console.log("Reference Docs Access")
	try {
		const togetFolder = './assets/reference-docs';
		const fhouwdoughs = fs.readdirSync(togetFolder);
		console.log("|==[][FS][][ REFDOCS ][][GET][]==|")
		if (fhouwdoughs) {
			console.warn("Sending Refdocs...");
			res.json(fhouwdoughs);
		}
	} catch (err) {
		console.error('Media send issue: ' + err);
		res.status(500).json({ error: 'Did not get media' });
	}
});
router.get('/fantasy-graphics', async (req, res) => {
	console.log("Fantasy Graphics Access")
	try {
		const togetFolder = './assets/fantasy-graphics';
		const fhouwdoughs = fs.readdirSync(togetFolder);
		console.log("|==[][FS][][ FANTASY ][][GET][]==|")
		if (fhouwdoughs) {
			console.warn("Sending...");
			res.json(fhouwdoughs);
		}
	} catch (err) {
		console.error('Media send issue: ' + err);
		res.status(500).json({ error: 'Did not get media' });
	}
});
router.get('/artifacts', async (req, res) => {
	console.log("Artifacts Access")
	try {
		const togetFolder = './assets/artifacts';
		const fhouwdoughs = fs.readdirSync(togetFolder);
		console.log("|==[][FS][][ ARTIFACTS ][][GET][]==|")
		if (fhouwdoughs) {
			console.warn("Sending...");
			res.json(fhouwdoughs);
		}
	} catch (err) {
		console.error('Media send issue: ' + err);
		res.status(500).json({ error: 'Did not get media' });
	}
});
router.get('/netjournal', async (req, res) => {
	console.log("Netjournal Access")
	try {
		const togetFolder = './depository/netjournal';
		const fhouwdoughs = fs.readdirSync(togetFolder);
		console.log("|==[][FS][][ NETJOURNAL ][][GET][]==|")
		if (fhouwdoughs) {
			console.warn("Sending...");
			res.json(fhouwdoughs);
		}
	} catch (err) {
		console.error('Media send issue: ' + err);
		res.status(500).json({ error: 'Did not get media' });
	}
});
router.get('/blog-photos', async (req, res) => {
	console.log("Blog Photos Access")
	try {
		const togetFolder = './assets/blog-photos';
		const fhouwdoughs = fs.readdirSync(togetFolder);
		console.log("fuck the what")
		if (fhouwdoughs) {
			console.warn("Sending...");
			res.json(fhouwdoughs);
		}
	} catch (err) {
		console.error('Media send issue: ' + err);
		res.status(500).json({ error: 'Did not get media' });
	}
});

/* // ! |====================>
^ CLOUDS	
*/ // ! |====================>

router.get('/clouds', async (req, res) => {
	if (!req.message) {
		console.log('No message... yet!');
	}
	try {
		const connection = await pool.getConnection();
		console.log("cloud before query");
		const [clouds] = await connection.execute(
			'SELECT cl.id, cl.user_id, cl.title, cl.thought, cl.weight, cl.compelled, u.username FROM clouds cl JOIN users u ON cl.user_id = u.id ORDER BY cl.compelled DESC'
		);
		console.log("cloud after query before release");
		connection.release();
		console.log("cloud after release");

		// Parse JSON fields
		const parsedClouds = clouds.map(cloud => ({
			id: cloud.id,
			username: cloud.username,
			title: cloud.title,
			thought: cloud.thought,
			weight: cloud.weight,
		}));
		console.log("clouds parsed");

		res.json(parsedClouds);
	} catch (error) {
		console.error('fetch error:', error);
		res.status(500).json({ error: 'Failed to fetch clouds' });
	}
});

router.post('/clouds', cookieJwtAuth, async (req, res) => {

	try {
		if (!req.user || !req.user.payload) {
			return res.status(401).json({ error: 'Unauthorized: No user payload found.' });
		}
		const { title, thought, weight } = req.body;
		const user_id = req.user.payload.id;

		if (!title || !thought) {
			return res.status(400).json({ error: 'Title and Thought are required' });
		}

		await pool.getConnection();

		const [result] = await pool.execute(
			'INSERT INTO clouds (user_id, title, thought, weight) VALUES (?, ?, ?, ?)',
			[user_id, title, thought, weight]
		);

		pool.releaseConnection();

		res.json({
			message: 'Cloud created successfully',
			cloudId: result.insertId
		});
	} catch (error) {
		console.error('Cloud creation error:', error);
		res.status(500).json({ error: 'Failed to create cloud' });
	}
});

router.delete('/clouds/:id', cookieJwtAuth, async (req, res) => {
	console.log("Clouds API: router.delete(`/:id`) [const { deleteCloudId } = req.params;]");
	// pool.releaseConnection();
	await pool.getConnection();
	try {

		const deleteCloudId = req.params.id;
		const user_id = req.user.payload.id;
		console.log("Fetching delete param:", deleteCloudId);
		console.log("Id type:", typeof deleteCloudId);


		// Check ownership
		const [cloudposts] = await pool.execute(
			'SELECT user_id FROM clouds WHERE id = ?',
			[deleteCloudId]
		);

		if (cloudposts.length === 0) {
			pool.releaseConnection();
			return res.status(404).json({ error: 'cloudposts not found' });
		}

		if (cloudposts[0].user_id !== user_id) {
			pool.releaseConnection();
			console.log("Unauthorized delete attempt by user:", user_id);
			return res.status(403).json({ error: 'Unauthorized' });
		}

		await pool.execute('DELETE FROM clouds WHERE id = ?', [deleteCloudId]);

		pool.releaseConnection();

		res.send({
			message: 'Cloud deleted successfully!',
			deleted: 'Deleted Cloud: ' + deleteCloudId
		});
	} catch (error) {
		console.error('CloudId delete error:', error);
		res.status(500).json({ error: 'Failed to delete cloudposts' });
	} finally {
		pool.releaseConnection();
	}
});


/* // ! |====================>
% CALENDAR EVENTS
*/ // ! |====================>

// * PUBLIC
router.get('/calendar', async (req, res) => {
	let connection;
	try {
		connection = await pool.getConnection();
		console.log("Calendar Events before query");
		const [calendarEvents] = await connection.execute(
			'SELECT cal.id, cal.user_id, cal.title, cal.start, cal.end, cal.info, cal.category, u.username FROM calendar cal JOIN users u ON cal.user_id = u.id ORDER BY cal.start DESC'
		);
		console.log("Cal after query before release");

		const parsedCalendarEvents = calendarEvents.map(calendarEvent => ({
			id: calendarEvent.id,
			title: calendarEvent.title,
			start: calendarEvent.start,
			end: calendarEvent.end,
			extendedProps: {
				info: calendarEvent.info || null,
				category: calendarEvent.category || null,
			}
		}));
		console.log("Calendar Events parsed");

		return res.json(parsedCalendarEvents);
	} catch (error) {
		console.error('fetch error:', error);
		return res.status(500).json({ error: 'Failed to fetch calendar events!' });
	} finally {
		connection?.release();
	}
});

// * PRIVATE
router.get('/calendar/private', cookieJwtAuth, async (req, res) => {
	const userId = req.user?.payload?.id;
	if (!userId) {
		return res.status(401).json({ error: 'Unauthorized' });
	}
	let connection;
	try {
		connection = await pool.getConnection();
		console.log("Calendar Events before query");
		const [calendarEvents] = await connection.execute(
			'SELECT cal.id, cal.user_id, cal.title, cal.start, cal.end, cal.info, cal.category FROM calendar cal WHERE cal.user_id = ? ORDER BY cal.start DESC'
		);
		console.log("Cal after query before release");

		const parsedCalendarEvents = calendarEvents.map(calendarEvent => ({
			id: calendarEvent.id,
			title: calendarEvent.title,
			start: calendarEvent.start,
			end: calendarEvent.end,
			extendedProps: {
				info: calendarEvent.info || null,
				category: calendarEvent.category || null,
			}
		}));
		console.log("Calendar Events parsed");

		return res.json(parsedCalendarEvents);
	} catch (error) {
		console.error('fetch error:', error);
		return res.status(500).json({ error: 'Failed to fetch calendar events!' });
	} finally {
		connection?.release();
	}
});

router.post('/calendar', cookieJwtAuth, async (req, res) => {
	const userId = req.user?.payload?.id;
	const payload = req.body ?? {};
	const customProps = payload.extendedProps ?? {};
	const {
		title,
		start,
		end = null,
		info: directInfo,
		category: directCategory,
	} = payload;
	const info = directInfo ?? customProps.info ?? null;
	const category = directCategory ?? customProps.category ?? null;

	if (!userId) {
		return res.status(401).json({ error: 'Unauthorized' });
	}

	if (typeof title !== 'string' || !title.trim() || !start) {
		return res.status(400).json({ error: 'Title and start date are required' });
	}

	let connection;

	try {
		connection = await pool.getConnection();

		const [result] = await connection.execute(
			'INSERT INTO calendar (user_id, title, `start`, `end`, info, category) VALUES (?, ?, ?, ?, ?, ?)',
			[userId, title.trim(), start, end || null, info, category]
		);

		return res.status(201).json({
			id: result.insertId,
			title: title.trim(),
			start,
			end: end || null,
			extendedProps: {
				info,
				category,
			},
		});
	} catch (error) {
		console.error('Calendar event creation error:', error);
		return res.status(500).json({ error: 'Failed to create calendar event' });
	} finally {
		connection?.release();
	}

});

router.put('/calendar/:id', cookieJwtAuth, async (req, res) => {
	const eventId = Number.parseInt(req.params.id, 10);
	const userId = req.user?.payload?.id;
	const { start, end = null } = req.body ?? {};

	if (!Number.isInteger(eventId) || eventId < 1) {
		return res.status(400).json({ error: 'Invalid calendar event id' });
	}

	if (!userId) {
		return res.status(401).json({ error: 'Unauthorized' });
	}

	if (typeof start !== 'string' || !start.trim()) {
		return res.status(400).json({ error: 'A start date is required' });
	}

	if (end !== null && typeof end !== 'string') {
		return res.status(400).json({ error: 'The end date must be a string or null' });
	}

	let connection;

	try {
		connection = await pool.getConnection();

		const [calendarEvents] = await connection.execute(
			'SELECT user_id FROM calendar WHERE id = ?',
			[eventId]
		);

		if (calendarEvents.length === 0) {
			return res.status(404).json({ error: 'Calendar event not found' });
		}

		if (String(calendarEvents[0].user_id) !== String(userId)) {
			return res.status(403).json({ error: 'Unauthorized' });
		}

		const [result] = await connection.execute(
			'UPDATE calendar SET `start` = ?, `end` = ? WHERE id = ? AND user_id = ?',
			[start, end || null, eventId, userId]
		);


		if (result.affectedRows !== 1) {
			return res.status(404).json({ error: 'Calendar event not found' });
		}

		return res.json({
			message: 'Calendar event updated successfully',
			id: eventId,
		});
	} catch (error) {
		if (ReferenceError) {
			console.error('ReferenceError:', error);
			console.info(error.type);
		} else {
			console.error('Calendar event PUT Non-Reference Error:', error);
			console.info(error.type);
		}
		return res.status(500).json({ error: 'Failed to update calendar event at PUT' });
	} finally {
		connection?.release();
	}
});

router.delete('/calendar/:id', cookieJwtAuth, async (req, res) => {
	const eventId = Number.parseInt(req.params.id, 10);
	const userId = req.user?.payload?.id;

	if (!Number.isInteger(eventId) || eventId < 1) {
		return res.status(400).json({ error: 'Invalid calendar event id' });
	}

	if (!userId) {
		return res.status(401).json({ error: 'Unauthorized' });
	}

	let connection;

	try {
		connection = await pool.getConnection();

		const [calendarEvents] = await connection.execute(
			'SELECT user_id FROM calendar WHERE id = ?',
			[eventId]
		);

		if (calendarEvents.length === 0) {
			return res.status(404).json({ error: 'Calendar event not found' });
		}

		if (String(calendarEvents[0].user_id) !== String(userId)) {
			return res.status(403).json({ error: 'Unauthorized' });
		}

		const [result] = await connection.execute(
			'DELETE FROM calendar WHERE id = ? AND user_id = ?',
			[eventId, userId]
		);

		if (result.affectedRows !== 1) {
			return res.status(404).json({ error: 'Calendar event not found' });
		}

		return res.json({
			message: 'Calendar event DELETE successful',
			id: eventId,
		});
	} catch (error) {
		if (ReferenceError) {
			console.error('ReferenceError:', error);
			console.info(error.type);
		} else {
			console.error('Calendar event DELETE Non-Reference Error:', error);
			console.info(error.type);
		}
		return res.status(500).json({ error: 'Failed to DELETE calendar event' });
	} finally {
		connection?.release();
	}
});

// |==========| MODULE EXPORTS |==========| //
module.exports = router;
