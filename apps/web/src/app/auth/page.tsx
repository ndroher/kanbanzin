"use client";

import SignInForm from "@/components/sign-in-form";
import SignUpForm from "@/components/sign-up-form";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import Loader from "@/components/loader";
import { GalleryVerticalEnd } from "lucide-react";

export default function AuthPage() {
	const router = useRouter();
	const searchParams = useSearchParams();

	const { data, isPending } = authClient.useSession();
	const session = data?.session;

	useEffect(() => {
		if (!isPending && session) {
			router.replace("/dashboard");
		}
	}, [session, isPending, router]);

	const currentView = searchParams.get("view") ?? "signup";
	const showSignIn = currentView === "signin";

	const navigateToSignIn = () => {
		const params = new URLSearchParams();
		params.set("view", "signin");
		router.push(`/auth?${params.toString()}`);
	};

	const navigateToSignUp = () => {
		const params = new URLSearchParams();
		params.set("view", "signup");
		router.push(`/auth?${params.toString()}`);
	};

	let content;

	if (isPending || session) {
		content = <Loader />;
	} else {
		content = showSignIn ? (
			<SignInForm onSwitchToSignUp={navigateToSignUp} />
		) : (
			<SignUpForm onSwitchToSignIn={navigateToSignIn} />
		);
	}

	return (
		<div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
			<div className="flex w-full max-w-sm flex-col gap-6">
				<Link
					href="/"
					className="flex items-center gap-2 self-center font-medium"
				>
					<div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
						<GalleryVerticalEnd className="size-4" />
					</div>
					Kanbanzin
				</Link>
				{content}
			</div>
		</div>
	);
}
