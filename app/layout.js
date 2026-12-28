import '@fontsource/lalezar';
import '@fontsource-variable/vazirmatn';
import './globals.css';

export const metadata = {
  title: 'آینه‌ی میم',
  description: 'شکلک دربیار، میمش رو ببین.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
