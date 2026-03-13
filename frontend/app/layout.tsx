import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Last Minute Guide | Premium Nightlife & Dating in Canada & Mexico",
  description:
    "Don't swipe endlessly. Place a bid and instantly match with high-end local guides and dates in Toronto, Vancouver, Mexico City, and Tulum.",
  keywords: [
    "last minute guide",
    "nightlife guide Canada",
    "dating guide Mexico",
    "Toronto nightlife",
    "Tulum guide",
    "Cancun escort guide",
    "luxury date experience",
  ],
  openGraph: {
    title: "Last Minute Guide | Premium Nightlife & Dating",
    description:
      "Place a bid. Get matched instantly with a high-end local guide in Canada or Mexico.",
    url: "https://lastminutesexyguide.com",
    siteName: "Last Minute Guide",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Last Minute Guide | Premium Nightlife & Dating",
    description: "Bid. Match. Experience.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0a0a0a] text-white antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
