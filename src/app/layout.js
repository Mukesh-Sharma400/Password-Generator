import { JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import StyledComponentsRegistry from "@/lib/registry";
import "./globals.css";

const grotesk = Schibsted_Grotesk({ subsets: ["latin"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata = {
  title: "Password Generator",
  description:
    "Make strong random passwords in your browser. Choose the length and characters, see how long they would take to guess, and copy them in one click.",
  authors: [{ name: "Mukesh Sharma", url: "https://mukesh-sharma.vercel.app/" }],
  creator: "Mukesh Sharma",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={mono.variable}>
      <body className={grotesk.className}>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </html>
  );
}
