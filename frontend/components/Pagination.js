/**
 * Pagination Component
 * Displays page navigation controls
 */

export default function Pagination({
	currentPage,
	totalPages,
	loading,
	onPageChange,
}) {
	if (totalPages <= 1) return null;

	const getPageNumbers = () => {
		const pages = [];
		const maxPagesToShow = 5;

		if (totalPages <= maxPagesToShow) {
			// Show all pages if 5 or fewer
			for (let i = 1; i <= totalPages; i++) {
				pages.push(i);
			}
		} else {
			// Show pages around current page
			let start = Math.max(1, currentPage - 2);
			let end = Math.min(totalPages, currentPage + 2);

			// Adjust if at the beginning or end
			if (currentPage <= 3) {
				end = Math.min(totalPages, maxPagesToShow);
			}
			if (currentPage > totalPages - 3) {
				start = Math.max(1, totalPages - maxPagesToShow + 1);
			}

			// Add first page and ellipsis
			if (start > 1) {
				pages.push(1);
				if (start > 2) {
					pages.push('...');
				}
			}

			// Add page range
			for (let i = start; i <= end; i++) {
				pages.push(i);
			}

			// Add last page and ellipsis
			if (end < totalPages) {
				if (end < totalPages - 1) {
					pages.push('...');
				}
				pages.push(totalPages);
			}
		}

		return pages;
	};

	const pageNumbers = getPageNumbers();

	return (
		<div className="flex items-center justify-center gap-2 mt-8 pb-8">
			{/* Previous Button */}
			<button
				onClick={() => onPageChange(currentPage - 1)}
				disabled={currentPage === 1 || loading}
				className="px-4 py-2 border border-gray-300 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
			>
				← Previous
			</button>

			{/* Page Numbers */}
			<div className="flex gap-1">
				{pageNumbers.map((pageNum, idx) => {
					if (pageNum === '...') {
						return (
							<span key={`ellipsis-${idx}`} className="px-2 py-2">
								...
							</span>
						);
					}

					return (
						<button
							key={pageNum}
							onClick={() => onPageChange(pageNum)}
							disabled={loading}
							className={`px-3 py-2 rounded-lg border font-medium transition ${
								pageNum === currentPage
									? 'bg-blue-600 text-white border-blue-600'
									: 'border-gray-300 text-gray-700 hover:bg-gray-50'
							} disabled:cursor-not-allowed`}
						>
							{pageNum}
						</button>
					);
				})}
			</div>

			{/* Next Button */}
			<button
				onClick={() => onPageChange(currentPage + 1)}
				disabled={currentPage === totalPages || loading}
				className="px-4 py-2 border border-gray-300 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
			>
				Next →
			</button>

			{/* Page Info */}
			<div className="ml-4 text-gray-600 text-sm font-medium">
				Page {currentPage} of {totalPages}
			</div>
		</div>
	);
}
