const express = require('express');
const pool = require('../config/database');
const { cookieJwtAuth } = require('../middleware/auth');

const router = express.Router();

// Get all notes (public)
router.get('/', async (req, res) => {

    console.log('NOTES API: [=====| GET / (public) |==========>');
    let connection;
    if (!req.user) {
        console.log("No user.");
    };

    try {
        connection = await pool.getConnection();

        const [notes] = await connection.execute(
            'SELECT n.id, n.title, n.location, n.audio, n.photos, n.tags, n.content, n.created_at, u.username FROM notes n JOIN users u ON n.user_id = u.id ORDER BY n.created_at DESC'
        );

        connection.release();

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

// All notes for User (private)
router.get('/all/:username', cookieJwtAuth, async (req, res) => {
    console.log('NOTES API: [=====| GET all/:username |==========>');

    let connection;
    try {
        // const { id } = req.params;
        const { username } = req.params;
        console.log("Fetching NOTE with username:", username);
        console.log("username type:", typeof username);

        console.log('currentUser from NOTES API' + username);
        if (!req.user) {
            console.log("Not a user.");
            return res.status(404).json({ error: "Not logged in at NOTES API Access" });
        }
        connection = await pool.getConnection();
        // 'SELECT bp.id, bp.title, bp.location, bp.tags, bp.photos, bp.audio, bp.content, bp.created_at, u.username FROM blog_posts bp JOIN users u ON bp.user_id = u.id ORDER BY bp.created_at DESC'
        const [notes] = await connection.execute(
            'SELECT n.*, u.username FROM notes n JOIN users u ON n.user_id = u.id WHERE u.username = ? ORDER BY n.id DESC',
            [username]
        );

        if (notes.length === 0) {
            connection.release();
            res.send({
                message: 'No notes found for this user.',
                counts: totalNotes[0].notesCount,
                user: currentUser,
            });
        }
        // ! Parse JSON fields
        const parsedNotes = notes.map(note => ({
            ...note,
        }));

        connection.release();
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

router.get('count/:username', cookieJwtAuth, async (req, res) => {

    let connection;
    try {
        // const { id } = req.params;
        const { username } = req.params;
        console.log("Fetching NOTE with username:", username);
        console.log("username type:", typeof username);

        console.log('currentUser from NOTES API' + username);
        if (!req.user) {
            console.log("Not a user.");
            return res.status(404).json({ error: "Not logged in at NOTES API Access" });
        }
        connection = await pool.getConnection();
        const [totalNotes] = await connection.execute(
            'SELECT COUNT(*) AS notesCount FROM notes n JOIN users u ON n.user_id = u.id WHERE u.username = ?',
            [username]
        );
        console.log("Total Notes Count for User: " + totalNotes[0].notesCount);

        res.send(totalNotes[0].notesCount);

    } catch (error) {
        console.error('Note fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch all notes of user.' });
    }

});

router.get('/:id', cookieJwtAuth, async (req, res) => {

    console.log('NOTES API: [=====| GET :id |==========>');
    let connection;
    try {
        const id = parseInt(req.params.id).toFixed(0);
        console.log("Fetching NOTE with ID:", id);
        console.log("Id type:", typeof id);

        connection = await pool.getConnection();
        console.log("Getting connection; checking type:")
        const [notes] = await connection.execute(
            `SELECT n.id, n.title, n.location, n.audio, n.photos, n.tags, n.content, n.created_at, n.updated_at FROM notes n WHERE n.id = ?`
            , [id]
        );

        connection.release();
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

    console.log('NOTES API: [=====| POST / |==========>');
    let connection;
    try {
        const { newNoteTitle, newNoteLocation, newNoteAudio, newNotePhotos, newNoteTags, newNoteContent } = req.body;
        const user_id = parseInt(req.user?.id);
        console.log(typeof user_id);
        console.log(user_id);
        if (!newNoteTitle || !newNoteContent) {
            return res.status(400).json({ error: 'Title and content are required' });
        }

        connection = await pool.getConnection();
        console.log("Pool gets first notes connection");
        const [result] = await connection.execute(
            'INSERT INTO notes (user_id, title, location, audio, photos, tags, content) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [user_id, newNoteTitle, newNoteLocation, newNoteAudio, newNotePhotos, newNoteTags, newNoteContent]
        );

        connection.release();

        res.send({
            message: '(1) Note created successfully!',
            postId: result.insertId,
            user: req.user,
        });

    } catch (error) {
        connection.release();
        console.error('Note creation error:', error);
        res.status(500).json({ error: 'Failed to create note' });
    }
});

// Update a note (owner only)
router.put('/update/:id', cookieJwtAuth, async (req, res) => {

    console.log('NOTES API: [=====| PUT :id |==========>');
    const id = Number.parseInt(req.params.id);
    const userId = req.user?.id;
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'Invalid Note ID' });
    }

    if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    let connection;
    try {

        // console.log("Putting NOTE with ID:", id);
        // console.log("Id type:", typeof id);
        connection = await pool.getConnection();
        // TODO updateNoteTitle, updateNoteLocation, updateNoteAudio, updateNotePhotos, updateNoteTags, updateNoteContent
        const {
            updateNoteTitle: title,
            updateNoteLocation: location,
            updateNoteAudio: audio,
            updateNotePhotos: photos,
            updateNoteTags: tags,
            updateNoteContent: content
        } = req.body;
        // Check ownership
        const [notes] = await connection.execute(
            'SELECT user_id FROM notes WHERE id = ?',
            [id]
        );

        if (notes.length === 0) {
            connection.release();
            return res.status(404).json({ error: 'Note not found' });
        }

        if (Number(notes[0].user_id) !== userId) {
            connection.release();
            return res.status(403).json({ error: 'Unauthorized' });
        }

        await connection.execute(
            `UPDATE notes SET title = ?, location = ?, audio = ?, photos = ?, tags = ?, content = ? WHERE id = ?`,
            [title, location, audio, photos, tags, content, id]
        );
        connection.release();
        res.send('Note updated successfully');

    } catch (error) {
        connection?.release();
        console.error('Note update error:', error);
        res.status(500).json({ error: 'Failed to update note' });
    }
});

// Delete a note (owner only)
router.delete('/:id', cookieJwtAuth, async (req, res) => {

    console.log('NOTES API: [=====| DELETE :id |==========>');
    let connection;
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        connection = await pool.getConnection();

        // Check ownership
        const [notes] = await connection.execute(
            'SELECT user_id FROM notes WHERE id = ?',
            [id]
        );

        if (notes.length === 0) {
            connection.release();
            return res.status(404).json({ error: 'Note not found' });
        }

        if (notes[0].user_id !== user_id) {
            connection.release();
            return res.status(403).json({ error: 'Unauthorized' });
        }

        await connection.execute('DELETE FROM notes WHERE id = ?', [id]);

        connection.release();

        res.send('Note deleted successfully');
    } catch (error) {
        connection.release();
        console.error('Note delete error:', error);
        res.status(500).json({ error: 'Failed to delete note' });
    }
});

module.exports = router;
