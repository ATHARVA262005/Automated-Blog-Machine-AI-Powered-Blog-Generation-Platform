require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { SecretManagerServiceClient } = require('@google-cloud/secret-manager');

const app = express();
const PORT = process.env.PORT || 5000;
const secretClient = new SecretManagerServiceClient();

app.use(cors());
app.use(express.json());

// Function to get secrets from Secret Manager
async function getSecret(secretName) {
	try {
		const projectId = process.env.GOOGLE_CLOUD_PROJECT || 'automated-blog-machine';
		const name = `projects/${projectId}/secrets/${secretName}/versions/latest`;
		const [version] = await secretClient.accessSecretVersion({ name });
		return version.payload.data.toString('utf8');
	} catch (error) {
		console.error(`Error fetching secret ${secretName}:`, error);
		// Fallback to environment variables for local development
		return process.env[secretName.toUpperCase().replace('-', '_')];
	}
}

// Initialize database connection with secrets
async function initializeApp() {
	try {
		const mongoUri = await getSecret('mongodb-uri');    // Connect to MongoDB Atlas
    await mongoose.connect(mongoUri);
		
		console.log('Connected to MongoDB');
	} catch (error) {
		console.error('Database connection error:', error);
		process.exit(1);
	}
}

const postSchema = new mongoose.Schema({
	title: String,
	content: String,
	author: String
}, { timestamps: true });

const Post = mongoose.model('Post', postSchema);

// Get all posts
app.get('/api/posts', async (req, res) => {
	try {
		const posts = await Post.find().sort({ createdAt: -1 });
		res.json(posts);
	} catch (err) {
		res.status(500).json({ error: 'Failed to fetch posts' });
	}
});

// Get post by id
app.get('/api/posts/:id', async (req, res) => {
	try {
		const post = await Post.findById(req.params.id);
		if (post) {
			res.json(post);
		} else {
			res.status(404).json({ error: 'Post not found' });
		}
	} catch (err) {
		res.status(500).json({ error: 'Failed to fetch post' });
	}
});

// Create new post
app.post('/api/posts', async (req, res) => {
	const { title, content, author } = req.body;
	if (!title || !content || !author) {
		return res.status(400).json({ error: 'Missing fields' });
	}
	try {
		const newPost = new Post({ title, content, author });
		await newPost.save();
		res.status(201).json(newPost);
	} catch (err) {
		res.status(500).json({ error: 'Failed to create post' });
	}
});

app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});

// Initialize the app
initializeApp();
