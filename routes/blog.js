const express = require('express');
const pool = require('../config/database');
const { cookieJwtAuth } = require('../middleware/auth');
const { memStorage } = require("../middleware/media");
const { markdownMarkup } = require("../services/markdownService");

const router = express.Router();

router.post('/', cookieJwtAuth, async (req, res) => {

	console.log('BLOG API: [=====| POST / |==========>');
	let connection;
	try {
		const { newBpTitle, newBpLocation, newBpAudio, newBpPhotos, newBpTags, newBpContent } = req.body;
		const user_id = parseInt(req.user?.id);
		console.log(typeof user_id);
		console.log(user_id);
		if (!newBpTitle || !newBpContent) {
			return res.status(400).json({ error: 'Title and content are required' });
		}

		connection = await pool.getConnection();
		console.log("Pool gets first notes connection");
		const [result] = await connection.execute(
			'INSERT INTO blog_posts (user_id, title, location, audio, photos, tags, content) VALUES (?, ?, ?, ?, ?, ?, ?)',
			[user_id, newBpTitle, newBpLocation, newBpAudio, newBpPhotos, newBpTags, newBpContent]
		);

		connection.release();

		res.send({
			message: '(1) BP created successfully!',
			postId: result.insertId,
			user: req.user,
		});

	} catch (error) {
		connection?.release();
		console.error('Netjournal creation error:', error);
		res.status(500).json({ error: 'Failed to create note' });
	}
});

router.get('/', async (req, res) => {
	console.log('BLOG API: [=====| GET / (public) |==========>');
	let connection;
	if (!req.user) {
		console.log("No user.");
	};

	try {
		connection = await pool.getConnection();

		const [posts] = await connection.execute(
			'SELECT bp.id, bp.title, bp.location, bp.audio, bp.photos, bp.tags, bp.content, bp.created_at, u.username FROM blog_posts bp JOIN users u ON bp.user_id = u.id ORDER BY bp.created_at DESC'
		);

		connection.release();

		const parsedPosts = posts.map(note => ({
			...note,
		}));

		res.json(parsedPosts);
	} catch (error) {
		connection?.release();
		console.error('BP fetch error:', error);
		res.status(500).json({ error: 'Failed to fetch posts.' });
	}
});

router.get('/all/:username', cookieJwtAuth, async (req, res) => {
	console.log('Blog API: router.get(`/all/:username`) [const parsedPosts = posts.map(post => ({...post, }));]');

	try {
		if (!req.user.payload.username) {
			console.log("Not a user.");
			return res.status(404).json({ error: "Not a user." });
		}
		const currentUser = req.user.payload.username;
		console.log(currentUser);

		await pool.getConnection();

		const [posts] = await pool.execute(
			'SELECT bp.id, bp.title, bp.location, bp.tags, bp.photos, bp.audio, bp.content, bp.created_at, u.username FROM blog_posts bp JOIN users u ON bp.user_id = u.id ORDER BY bp.created_at DESC'
		);

		const [postLengths] = await pool.execute(
			'SELECT COUNT(*) AS postCount FROM blog_posts bp JOIN users u ON bp.user_id = u.id WHERE u.username = ?',
			[currentUser]
		);

		console.log("Post lengths: " + postLengths[0].postCount);

		// ! Store the post count in req.blog for later use
		req.blog = {
			posts: posts,
			postCount: postLengths[0].postCount
		};

		// ! Parse JSON fields
		const parsedPosts = posts.map(post => ({
			...post,
		}));
		//  tags: post.tags ? JSON.parse(post.tags) : [],
		// content: post.content ? markdownMarkup(post.content) : ''
		// console.log(content + 'This is content, ' + typeof content + 'This is content type, ' + typeof post.content + 'This is post.content type');
		pool.releaseConnection();
		res.json(parsedPosts);
	} catch (error) {
		console.error('Blog fetch error:', error);
		res.status(500).json({ error: 'Failed to fetch blog posts' });
	}
});

router.get('/all', async (req, res) => {
	console.log('Blog API: router.get(`/all`) [const parsedPosts = posts.map(post => ({...post, }));]');

	if (req.message) {
		console.log(message);
	}
	try {
		await pool.getConnection();

		const [posts] = await pool.execute(
			'SELECT bp.id, bp.title, bp.location, bp.audio, bp.photos, bp.tags, bp.content, bp.created_at, u.username FROM blog_posts bp JOIN users u ON bp.user_id = u.id ORDER BY bp.created_at DESC'
		);

		pool.releaseConnection();
		console.log("Connection released; checking posts length:", posts.length);

		// ! Parse JSON fields
		const parsedPosts = posts.map(post => ({
			...post,
		}));
		// tags: post.tags ? JSON.parse(post.tags) : []

		res.json(parsedPosts);
	} catch (error) {
		console.error('Blog fetch error:', error);
		res.status(500).json({ error: 'Failed to fetch blog posts' });
	}
});

router.get('/:id', async (req, res) => {
	console.log('Blog API: router.get(`/:id`) [const id = req.params.id]');
	try {
		const id = parseInt(req.params.id).toFixed(0);
		console.log("Fetching blog post with ID:", id);
		console.log("Id type:", typeof id);

		await pool.getConnection();
		console.log("Getting connection; checking type:")
		const [posts] = await pool.execute(
			`SELECT bp.id, bp.title, bp.location, bp.audio, bp.photos, bp.tags, bp.content, bp.created_at FROM blog_posts bp WHERE bp.id = ?`
			, [id]
		);

		pool.releaseConnection();
		console.log("Connection released; checking posts length:", posts.length);
		if (posts.length === 0) {
			return res.status(404).json({ error: 'Blog post not found' });
		}

		const parsedPost = posts.map(post => ({
			...post,
		}));
		console.log(parsedPost);

		res.json(parsedPost);
	} catch (error) {
		console.error('Blog fetch error:', error);
		res.status(500).json({ error: 'Failed to fetch blog post' });
	}
});

router.put('/update/:id', cookieJwtAuth, async (req, res) => {
	console.log('BLOG API: [=====| PUT :id |==========>');
	const id = Number.parseInt(req.params.id);
	const userId = req.user?.id;
	if (!Number.isInteger(id) || id < 1) {
		return res.status(400).json({ error: 'Invalid BP ID' });
	}

	if (!userId) {
		return res.status(401).json({ error: 'Unauthorized' });
	}
	let connection;

	try {
		connection = await pool.getConnection();
		const updateBpId = parseInt(req.params.id).toFixed(0);
		const {
			updateBpTitle: title,
			updateBpLocation: location,
			updateBpAudio: audio,
			updateBpPhotos: photos,
			updateBpTags: tags,
			updateBpContent: content
		} = req.body;

		// Check ownership
		const [posts] = await pool.execute(
			'SELECT user_id FROM blog_posts WHERE id = ?',
			[updateBpId]
		);

		if (posts.length === 0) {
			connection.release();
			return res.status(404).json({ error: 'BP not found' });
		}

		if (Number(posts[0].user_id) !== userId) {
			connection.release();
			return res.status(403).json({ error: 'Unauthorized' });
		}

		if (posts.length === 0) {

			await connection.execute(
				'UPDATE blog_posts SET title = ?, location = ?, audio = ?, photos = ?, tags = ?, content = ? WHERE id = ?',
				[title, location, audio, photos, tags, content, updateBpId]
			);
		}
		connection.release();

		res.send('Netjournal updated successfully');
	} catch (error) {
		connection?.release();
		console.error('Blog update error:', error);
		res.status(500).json({ error: 'Failed to update blog post' });
	}
});
// Delete a blog post (owner only)
router.delete('/:id', cookieJwtAuth, async (req, res) => {
	console.log('BLOG API: [=====| DELETE :id |==========>');
	let connection;
	try {
		const { id } = req.params;
		const user_id = req.user.id;

		connection = await pool.getConnection();

		// Check ownership
		const [posts] = await connection.execute(
			'SELECT user_id FROM blog_posts WHERE id = ?',
			[id]
		);

		if (posts.length === 0) {
			connection.release();
			return res.status(404).json({ error: 'Note not found' });
		}

		if (posts[0].user_id !== user_id) {
			connection.release();
			return res.status(403).json({ error: 'Unauthorized' });
		}

		await connection.execute('DELETE FROM blog_posts WHERE id = ?', [id]);

		connection.release();

		res.send('BP deleted successfully');
	} catch (error) {
		connection?.release();
		console.error('Note delete error:', error);
		res.status(500).json({ error: 'Failed to delete note' });
	}
});

module.exports = router;
