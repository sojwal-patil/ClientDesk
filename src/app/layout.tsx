import type { Metadata } from "next";
import "./globals.css";

const APP_TITLE = "ClientDesk — Client Relationship Management";
const APP_DESCRIPTION =
  "Manage clients, track leads, organize follow-up tasks, and monitor workspace activity in one place.";

export const metadata: Metadata = {
  metadataBase: new URL("https://clientdesk.sojwal.dev"),
  title: {
    default: APP_TITLE,
    template: "%s | ClientDesk",
  },
  description: APP_DESCRIPTION,
  openGraph: {
    type: "website",
    url: "https://clientdesk.sojwal.dev",
    siteName: "ClientDesk",
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "ClientDesk Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
