import type { Metadata } from "next";
import {
	Inter,
	Merriweather,
	JetBrains_Mono,
	Geologica,
} from "next/font/google";
import "../index.css";
import Providers from "@/components/providers";
import Header from "@/components/header";

const fontSans = Inter({
	variable: "--font-sans",
	subsets: ["latin"],
});

const fontSerif = Merriweather({
	variable: "--font-serif",
	subsets: ["latin"],
});

const fontMono = JetBrains_Mono({
	variable: "--font-mono",
	subsets: ["latin"],
});

const fontGeologica = Geologica({
	variable: "--font-geologica",
	weight: ["400"],
});

export const metadata: Metadata = {
	title: "Kanbanzin",
	description: "kanbanzin",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body
				className={`${fontSans.variable} ${fontSerif.variable} ${fontMono.variable} ${fontGeologica.variable} antialiased`}
			>
				<Providers>
					<div className="grid grid-rows-[auto_1fr] h-svh">
						<Header />
						{children}
					</div>
				</Providers>
			</body>
		</html>
	);
}
