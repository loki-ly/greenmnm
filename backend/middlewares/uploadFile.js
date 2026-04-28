/**
 * File Upload Middleware
 * - Handles picture uploads for posts
 * - Validates file type and size
 * - Saves to local storage (backend/uploads/posts/)
 */
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../uploads/posts');
if (!fs.existsSync(uploadsDir)) {
	fs.mkdirSync(uploadsDir, { recursive: true });
}

// Allowed file types
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// Configure multer storage
const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, uploadsDir);
	},
	filename: (req, file, cb) => {
		// Generate unique filename
		const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${path.extname(file.originalname)}`;
		cb(null, uniqueName);
	},
});

// File filter
const fileFilter = (req, file, cb) => {
	// Check file type
	if (!ALLOWED_TYPES.includes(file.mimetype)) {
		return cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed'));
	}

	// Size check will be done by multer limits
	cb(null, true);
};

// Create multer instance
const upload = multer({
	storage,
	fileFilter,
	limits: {
		fileSize: MAX_FILE_SIZE,
	},
});

/**
 * Middleware to handle single file upload with error handling
 */
const uploadPostPicture = (req, res, next) => {
	const singleUpload = upload.single('picture');

	singleUpload(req, res, (err) => {
		if (err) {
			// Handle multer errors
			if (err.code === 'LIMIT_FILE_SIZE') {
				return res.status(413).json({ error: 'File size exceeds 10MB limit' });
			}
			return res.status(400).json({ error: err.message || 'File upload error' });
		}

		// If file was uploaded, validate it
		if (req.file) {
			// Double-check file size (in case of edge cases)
			if (req.file.size > MAX_FILE_SIZE) {
				// Delete the uploaded file
				fs.unlink(req.file.path, () => {});
				return res.status(413).json({ error: 'File size exceeds 10MB limit' });
			}
		}

		next();
	});
};

module.exports = uploadPostPicture;
