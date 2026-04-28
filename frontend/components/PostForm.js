/**
 * PostForm Component
 * - Form for creating new posts (investors/designers only)
 * - Handles caption input and picture upload
 */
import { useState } from 'react';

export default function PostForm({ onPostCreated, user }) {
	const [caption, setCaption] = useState('');
	const [picture, setPicture] = useState(null);
	const [previewUrl, setPreviewUrl] = useState(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	// Check if user is investor or designer
	if (!user || !['investor', 'designer'].includes(user.role)) {
		return null;
	}

	const handlePictureChange = (e) => {
		const file = e.target.files[0];
		if (!file) return;

		// Validate file type
		const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
		if (!allowedTypes.includes(file.type)) {
			setError('Only JPEG, PNG, WebP, and GIF images are allowed');
			return;
		}

		// Validate file size (10MB)
		if (file.size > 10 * 1024 * 1024) {
			setError('Image size must not exceed 10MB');
			return;
		}

		setPicture(file);
		// Create preview URL
		const reader = new FileReader();
		reader.onload = e => setPreviewUrl(e.target.result);
		reader.readAsDataURL(file);
		setError(null);
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!caption.trim()) {
			setError('Caption is required');
			return;
		}

		setLoading(true);
		setError(null);

		try {
			const formData = new FormData();
			formData.append('caption', caption);
			
			if (picture) {
				formData.append('picture', picture);
			}

			const response = await fetch('http://localhost:3000/api/posts', {
				method: 'POST',
				credentials: 'include',
				// ✅ Don't set Content-Type header - browser sets it automatically for FormData
				body: formData,
			});

			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.error || data.message || 'Failed to create post');
			}

			const data = await response.json();
			
			// Reset form
			setCaption('');
			setPicture(null);
			setPreviewUrl(null);

			// Call callback
			if (onPostCreated) {
				onPostCreated(data.post || data);
			}
		} catch (err) {
			console.error('Post creation error:', err);
			setError(err.message);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="bg-white rounded-lg shadow p-6 mb-6">
			<div className="flex items-center gap-4 mb-4">
				<div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center">
					<span className="text-lg">👤</span>
				</div>
				<div>
					<p className="font-semibold text-gray-900">{user.name}</p>
					<p className="text-sm text-gray-500 capitalize">{user.role}</p>
				</div>
			</div>

			<form onSubmit={handleSubmit}>
				{/* Caption Input */}
				<textarea
					value={caption}
					onChange={e => setCaption(e.target.value.slice(0, 500))}
					placeholder="What's on your mind?"
					className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
					rows="3"
				/>
				<div className="flex justify-between items-center mt-2 mb-4">
					<span className="text-sm text-gray-500">
						{caption.length}/500 characters
					</span>
				</div>

				{/* Picture Upload */}
				<div className="mb-4">
					<label className="block text-sm font-medium text-gray-700 mb-2">
						📷 Upload Picture (Optional, Max 10MB)
					</label>
					<input
						type="file"
						accept="image/*"
						onChange={handlePictureChange}
						className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
					/>
				</div>

				{/* Picture Preview */}
				{previewUrl && (
					<div className="mb-4">
						<img
							src={previewUrl}
							alt="Preview"
							className="max-h-64 rounded-lg"
						/>
						<button
							type="button"
							onClick={() => {
								setPicture(null);
								setPreviewUrl(null);
							}}
							className="mt-2 text-sm text-red-600 hover:text-red-700"
						>
							Remove image
						</button>
					</div>
				)}

				{/* Error Message */}
				{error && (
					<div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm">
						{error}
					</div>
				)}

				{/* Submit Button */}
				<button
					type="submit"
					disabled={loading || !caption.trim()}
					className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
				>
					{loading ? '📤 Posting...' : '📤 Share Post'}
				</button>
			</form>
		</div>
	);
}