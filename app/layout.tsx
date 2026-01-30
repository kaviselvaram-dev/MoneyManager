import "./globals.css";

export const metadata = {
  title: "AI Money Manager",
  description: "Spend smart. Save daily.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

