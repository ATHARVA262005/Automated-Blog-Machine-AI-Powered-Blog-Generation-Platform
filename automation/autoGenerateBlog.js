require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');
const { SecretManagerServiceClient } = require('@google-cloud/secret-manager');

// Define Post model (same as in server.js)
const postSchema = new mongoose.Schema({
    title: String,
    content: String,
    author: String
}, { timestamps: true });

const Post = mongoose.model('Post', postSchema);

const secretClient = new SecretManagerServiceClient();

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

async function initializeDatabase() {
    const mongoUri = await getSecret('mongodb-uri');
    await mongoose.connect(mongoUri);
}

async function fetchTrendingTopic() {
    try {
        // Get top articles from Dev.to
        const url = "https://dev.to/api/articles?top=1";
        const res = await axios.get(url);

        if (res.data && res.data.length > 0) {
            const topArticle = res.data[0];
            const title = topArticle.title;
            console.log("Trending topic from Dev.to:", title);
            return title;
        } else {
            throw new Error("No trending articles found on Dev.to");
        }
    } catch (err) {
        console.error("Error fetching trending topic from Dev.to:", err);
        return "Latest trends in web development"; // fallback
    }
}


async function generateBlog() {
    try {
        // Initialize database connection
        await initializeDatabase();
        console.log('Database connected successfully');
        
        const apiKey = await getSecret('gemini-api-key');

        // Step 1: Generate clean blog title
        const topic = await fetchTrendingTopic();

        // Step 2: Generate clean blog content
        const blogPrompt = `Write a blog post with the title: "${topic}". 
        
        Requirements:
        - Write in simple, readable paragraphs
        - NO markdown formatting (no #, **, *, etc.)
        - NO bullet points or lists
        - Write as flowing text with proper paragraphs
        - Keep it informative but easy to read
        - Around 200-300 words
        - End with a conclusion paragraph
        
        Write ONLY the blog content, no title needed.`;
        
        const blogRes = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
            {
                contents: [{
                    parts: [{
                        text: blogPrompt
                    }]
                }]
            }
        );
        const content = blogRes.data.candidates[0].content.parts[0].text.trim();

        // Step 3: Save to MongoDB
        const newPost = new Post({
            title: topic,
            content,
            author: "AI Generator"
        });
        await newPost.save();
        console.log("Blog generated and saved:", topic);
        
        // Close database connection
        await mongoose.connection.close();
        console.log("Database connection closed");
        
        return { title: topic, success: true };
    } catch (error) {
        console.error("Error generating blog:", error);
        // Close database connection even if there's an error
        try {
            await mongoose.connection.close();
        } catch (closeError) {
            console.error("Error closing database connection:", closeError);
        }
        throw error;
    }
}

// Main execution
async function main() {
    try {
        console.log('Starting automated blog generation...');
        const result = await generateBlog();
        console.log('Blog generation completed successfully:', result);
        process.exit(0);
    } catch (error) {
        console.error('Blog generation failed:', error);
        process.exit(1);
    }
}

// Run the script
main();
