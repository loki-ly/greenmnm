// Global app wrapper for Next.js
// - Loads global styles and renders the site Layout
import "../styles/globals.css";
import Layout from "../components/Layout";

export default function MyApp({ Component, pageProps }) {
	// Wrap each page in the `Layout` (Header + Footer + container)
	return (
		<Layout>
			<Component {...pageProps} />
		</Layout>
	);
}
