import Document, { Html, Head, Main, NextScript } from 'next/document';

// Custom Document for adding static <head> elements used across all pages.
// Notes:
// - This file runs only on the server during SSR. Avoid adding client-only
//   runtime logic here.
// - Keep fonts and static preconnect links here for performance, but prefer
//   non-blocking strategies if you add large assets.
class MyDocument extends Document {
    render() {
        return (
            <Html>
                <Head>
                    <link
                        rel="preconnect"
                        href="https://fonts.googleapis.com"
                    />
                    <link
                        rel="preconnect"
                        href="https://fonts.gstatic.com"
                        crossOrigin="true"
                    />
                    <link
                        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined"
                        rel="stylesheet"
                    />
                </Head>
                <body>
                    <Main />
                    <NextScript />
                </body>
            </Html>
        );
    }
}

export default MyDocument;
