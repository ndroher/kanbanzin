"use client";
import Link from "next/link";
import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";
import { usePathname } from "next/navigation";
import Image from "next/image";

export default function Header() {
	const pathname = usePathname();

	if (pathname.startsWith("/auth")) {
		return null;
	}

	return (
		<div>
			<div className="flex flex-row items-center justify-between px-4 sm:px-8 md:px-16 xl:px-32 py-1">
				<Link href="/" className="flex items-center gap-2">
					<Image
						src="/logo.png"
						alt="Kanbanzin Logo"
						width={32}
						height={32}
						className="size-8"
					/>
					<span className="font-geologica text-xl">Kanbanzin</span>
				</Link>

				<div className="flex items-center gap-4">
					<ModeToggle />
					<UserMenu />
				</div>
			</div>
			<hr />
		</div>
	);
}
