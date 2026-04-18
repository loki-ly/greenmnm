export default function Footer() {
	return (
		<footer className="bg-white border-t mt-12">
			<div className="max-w-6xl mx-auto px-4 py-6 text-sm text-gray-600 flex items-center justify-between">
				<div>© {new Date().getFullYear()} Demo Store</div>
				<div className="space-x-4">
					<a className="hover:underline" href="#">
						Privacy
					</a>
					<a className="hover:underline" href="#">
						Terms
					</a>
					<a className="hover:underline" href="#">
						Contact
					</a>
				</div>
			</div>
		</footer>
	);
}
