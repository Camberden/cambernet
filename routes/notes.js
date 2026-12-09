const express = require('express');
const pool = require('../config/database');
const { cookieJwtAuth } = require('../middleware/auth');

const router = express.Router();

// Get all notes (public)
router.get('/', async (req, res) => {
    console.log('Notes API: router.get(`/`)');
    pool.releaseConnection();
    if (!req.user) {
        console.log("No user.");
    };

    try {
        console.log("accessing router.get('/')");
        await pool.getConnection();

        const [notes] = await pool.execute(
            'SELECT n.id, n.title, n.location, n.audio, n.photos, n.tags, n.content, n.created_at, u.username FROM notes n JOIN users u ON n.user_id = u.id ORDER BY n.created_at DESC'
        );

        pool.releaseConnection();

        // Parse JSON fields
        const parsedNotes = notes.map(note => ({
            ...note,
            // tags: note.tags ? JSON.parse(note.tags) : [],
            // photos: note.photos ? JSON.parse(note.photos) : [],
            // audio: note.audio ? JSON.parse(note.audio) : []
        }));

        res.json(parsedNotes);
    } catch (error) {
        console.error('Notes fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch notes' });
    }
});

// Single Note for any User (public)
router.get('/all/:username', cookieJwtAuth, async (req, res) => {
    console.log('NOTES API: router.get(`/all/:username`) [const parsedPosts = posts.map(post => ({...post, }));]');

    try {
        // const { id } = req.params;
        const { username } = req.params;

        // const currentUser = req.user.name;
        // console.log('currentUser from NOTES API' + currentUser);
        if (!req.user.payload.username) {
            console.log("Not a user.");
            return res.status(404).json({ error: "Not logged in at NOTES API Access" });
        }
        const currentUser = req.user.payload.username;
        console.log('NOTES API User [=====> ' + currentUser);

        await pool.getConnection();

        // 'SELECT bp.id, bp.title, bp.location, bp.tags, bp.photos, bp.audio, bp.content, bp.created_at, u.username FROM blog_posts bp JOIN users u ON bp.user_id = u.id ORDER BY bp.created_at DESC'
        const [notes] = await pool.execute(
            'SELECT n.*, u.username FROM notes n JOIN users u ON n.user_id = u.id WHERE u.username = ? ORDER BY n.id DESC',
            [currentUser]
        );
        const [totalNotes] = await pool.execute(
            'SELECT COUNT(*) AS notesCount FROM notes n JOIN users u ON n.user_id = u.id WHERE u.username = ?',
            [currentUser]
        );

        console.log("Total Notes Count for User: " + totalNotes[0].notesCount);

        if (notes.length === 0) {
            res.send({
                message: 'No notes found for this user.',
                user: currentUser,
            });
        }

        // ! Parse JSON fields
        const parsedNotes = notes.map(note => ({
            ...note,
        }));
        pool.releaseConnection();
        res.json(parsedNotes);
        // ? BELOW IS TO SEND SINGLE NOTE ?
        // ? This is why I would get the wrong one onClick! ?
        // const note = notes[0];
        // res.json(note);
    } catch (error) {
        console.error('Note fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch all notes of user.' });
    }
});

router.get('/:id', cookieJwtAuth, async (req, res) => {
    console.log('NOTESAPI: router.get(`/:id`) [const id = req.params.id]');
    try {
        const id = parseInt(req.params.id).toFixed(0);
        console.log("Fetching NOTE with ID:", id);
        console.log("Id type:", typeof id);

        await pool.getConnection();
        console.log("Getting connection; checking type:")
        const [notes] = await pool.execute(
            `SELECT n.id, n.title, n.location, n.audio, n.photos, n.tags, n.content, n.created_at, n.updated_at FROM notes n WHERE n.id = ?`
            , [id]
        );

        pool.releaseConnection();
        console.log("Connection released; checking NOTES length:", notes.length);
        if (notes.length === 0) {
            return res.status(404).json({ error: 'NOTE not found for user' });
        }

        const parsedNote = notes.map(note => ({
            ...note,
        }));
        console.log(parsedNote);

        res.json(parsedNote);
    } catch (error) {
        console.error('NOTES fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch NOTE AT ID' });
    }
});

// Create a new note
router.post('/', cookieJwtAuth, async (req, res) => {
    console.log('Notes API: router.post(`/`)');
    pool.releaseConnection();
    try {
        const { newNoteTitle, newNoteLocation, newNoteAudio, newNotePhotos, newNoteTags, newNoteContent } = req.body;
        const user_id = req.user.payload.id;

        if (!newNoteTitle || !newNoteContent) {
            return res.status(400).json({ error: 'Title and content are required' });
        }

        await pool.getConnection();
        console.log("Pool gets first notes connection");
        const [result] = await pool.execute(
            'INSERT INTO notes (user_id, title, location, audio, photos, tags, content) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [user_id, newNoteTitle, newNoteLocation, newNoteAudio, newNotePhotos, newNoteTags, newNoteContent]
        );

        pool.releaseConnection();

        res.send({
            message: '(1) Note created successfully!',
            postId: result.insertId,
            user: req.user,
        });

    } catch (error) {
        console.error('Note creation error:', error);
        res.status(500).json({ error: 'Failed to create note' });
    } finally {
        pool.releaseConnection();
    }
});

// Update a note (owner only)
router.put('/:id', cookieJwtAuth, async (req, res) => {
    try {
        const { id } = req.params;
        // TODO updateNoteTitle, updateNoteLocation, updateNoteAudio, updateNotePhotos, updateNoteTags, updateNoteContent
        const { title, location, audio, photos, tags, content } = req.body;
        const user_id = req.user.id;

        await pool.getConnection();

        // Check ownership
        const [notes] = await pool.execute(
            'SELECT user_id FROM notes WHERE id = ?',
            [id]
        );

        if (notes.length === 0) {
            pool.releaseConnection();
            return res.status(404).json({ error: 'Note not found' });
        }

        if (notes[0].user_id !== user_id) {
            pool.releaseConnection();
            return res.status(403).json({ error: 'Unauthorized' });
        }

        await pool.execute(
            'UPDATE notes SET title = ?, location = ?, audio = ?, photos = ?, tags = ?, content = ? WHERE id = ?',
            [title, location, audio, photos, tags, content, id]
        );

        pool.releaseConnection();

        res.json({ message: 'Note updated successfully' });
    } catch (error) {
        console.error('Note update error:', error);
        res.status(500).json({ error: 'Failed to update note' });
    }
});

// Delete a note (owner only)
router.delete('/:id', cookieJwtAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        await pool.getConnection();

        // Check ownership
        const [notes] = await pool.execute(
            'SELECT user_id FROM notes WHERE id = ?',
            [id]
        );

        if (notes.length === 0) {
            pool.releaseConnection();
            return res.status(404).json({ error: 'Note not found' });
        }

        if (notes[0].user_id !== user_id) {
            pool.releaseConnection();
            return res.status(403).json({ error: 'Unauthorized' });
        }

        await pool.execute('DELETE FROM notes WHERE id = ?', [id]);

        pool.releaseConnection();

        res.json({ message: 'Note deleted successfully' });
    } catch (error) {
        console.error('Note delete error:', error);
        res.status(500).json({ error: 'Failed to delete note' });
    }
});

module.exports = router;
