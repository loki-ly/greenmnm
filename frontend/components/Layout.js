import Header from './Header'
import Footer from './Footer'

export default function Layout({ children }) {
	return (
		<div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
			<Header />
			<main className="flex-1 w-full max-w-[1900px] mx-auto px-8 py-10">{children}</main>
			<Footer />
		</div>
	)
}
