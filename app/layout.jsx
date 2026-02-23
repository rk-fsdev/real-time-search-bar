import './globals.css';
import Providers from './providers';

export const metadata = {
  title: 'Real-time Search App',
  description: 'Real-time search suggestions with React Query',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

