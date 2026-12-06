import "./globals.css";

export const metadata = {
  title: 'Digital ID Verifier',
  description: 'A digital ID demo: build an ID, sign it with an HMAC using the Web Crypto API, render a verification matrix and check tokens for tampering or expiry.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
