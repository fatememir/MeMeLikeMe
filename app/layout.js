import '@fontsource/bagel-fat-one/latin.css';
import '@fontsource/anton/latin.css';
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css';
import Script from 'next/script';
import './globals.css';

export const metadata = {
  title: 'Meme Like Me',
  description: 'Pull a face at your camera and get a GIF that feels exactly the same.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        {/* آمار بازدید (Umami). data-domains یعنی localhost شمرده نشه؛ اگه دامنه عوض شد اینم عوض کن. */}
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="9f3ba7f6-7579-4199-95da-6d50dfe500ac"
          data-domains="me-me-like-me.vercel.app"
        />
      </body>
    </html>
  );
}
