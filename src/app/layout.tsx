import type { Metadata } from "next";
import { Inter, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-source-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Groundwork — learn it properly, in order",
    template: "%s · Groundwork",
  },
  description:
    "Multi-part tutorial series about JavaScript, TypeScript and UI state — with live playgrounds, flip-through diffs and progress that tracks itself.",
  keywords: [
    "JavaScript",
    "TypeScript",
    "async",
    "generics",
    "state machines",
    "tutorials",
    "developer blog",
  ],
  icons: {
    icon: "/groundwork-mark.svg",
  },
  openGraph: {
    title: "Groundwork",
    description:
      "Multi-part tutorial series with live playgrounds — learn it properly, in order.",
    siteName: "Groundwork",
    type: "website",
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('gw:theme');if(t==='dim'){document.documentElement.classList.add('dim');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${sourceSerif.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen">
        <div className="flex min-h-screen flex-col">
          <Nav />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
