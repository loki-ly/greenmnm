// Global app wrapper for Next.js
// - Loads global styles and renders the site Layout
// - Important notes for collaborators:
//   * Authentication is cookie-based (HTTP-only cookies set by the backend).
//     Client-side JavaScript should not attempt to read auth tokens.
//   * Pages should normalize inputs before sending to the API, but the
//     server is the source of truth and enforces validation and sanitization.
//   * Keep this file presentation-only; avoid adding application logic here.
import '../styles/globals.css';
import Layout from '../components/Layout';

export default function MyApp({ Component, pageProps }) {
    // Wrap each page in the `Layout` (Header + Footer + container)
    return (
        <Layout>
            <Component {...pageProps} />
        </Layout>
    );
}
