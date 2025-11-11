export const metadata = {
  title: "ตลาดวันพุธ – ระบบจองล็อก (เดโม่)",
  description: "ต้นแบบระบบจองล็อกตลาด",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className="bg-neutral-50 text-neutral-900">{children}</body>
    </html>
  );
}
