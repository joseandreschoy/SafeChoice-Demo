import { ThemeProvider } from "next-themes";
import { Toaster } from "@/app/components/ui/sonner";
import "@/app/styles/index.css";

export const metadata = {
  title: "Dermatology Treatment Management",
  description: "Advanced dermatology treatment management system for practitioners and patients",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}