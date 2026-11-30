import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "Shop Buddy",
  description: "Shop-specific marketplace storefront",
  icons: {
    icon: "/bizzbuddyLogo.png",
    shortcut: "/bizzbuddyLogo.png",
    apple: "/bizzbuddyLogo.png",
  },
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
