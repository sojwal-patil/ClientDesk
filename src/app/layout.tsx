import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ClientDesk — Client Relationship Management",
    template: "%s | ClientDesk",
  },
  description:
    "Modern client relationship management platform for managing clients, leads, follow-up tasks, and activity.",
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
