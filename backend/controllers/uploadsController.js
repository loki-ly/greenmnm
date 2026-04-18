/**
 * Uploads controller - presign endpoint
 * Returns a presigned PUT URL for direct client -> S3 uploads
 */
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const REGION =
    process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1';
const BUCKET = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET;

const s3Client = new S3Client({ region: REGION });

// S3 client is intentionally lightweight here. Credentials should be provided
// via environment variables or IAM role in production (don't hardcode keys).

exports.presign = async (req, res, next) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

        // Expect basic metadata from the client so we can pre-validate and
        // generate a secure presigned upload URL for direct client -> S3 upload.
        const { filename, contentType, size } = req.body || {};
        if (!filename || !contentType || typeof size === 'undefined') {
            return res
                .status(400)
                .json({ error: 'filename, contentType and size are required' });
        }

        const MAX = 50 * 1024 * 1024; // 50MB
        if (Number(size) > MAX)
            return res.status(400).json({ error: 'File too large (max 50MB)' });

        if (!BUCKET)
            return res
                .status(500)
                .json({ error: 'S3 bucket not configured on server' });

        // Build a safe S3 object key. We include the user id and timestamp to
        // avoid collisions and to allow easy per-user object listing if needed.
        const safeName = String(filename).replace(/[^a-zA-Z0-9_.-]/g, '_');
        const key = `uploads/${req.user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

        const command = new PutObjectCommand({
            Bucket: BUCKET,
            Key: key,
            ContentType: contentType,
        });

        // URL valid for 15 minutes
        const expiresIn = 15 * 60;
        const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn });

        res.json({ uploadUrl, key, expiresIn });
    } catch (err) {
        next(err);
    }
};
