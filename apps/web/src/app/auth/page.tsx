"use client";

import SignInForm from "@/components/sign-in-form";
import SignUpForm from "@/components/sign-up-form";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import Loader from "@/components/loader";
import { GalleryVerticalEnd } from "lucide-react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AuthPage() {
	const router = useRouter();
	const searchParams = useSearchParams();

	const { data, isPending } = authClient.useSession();
	const user = data?.user;

	useEffect(() => {
		if (!isPending && user && !user.isAnonymous) {
			router.replace("/dashboard");
		}
	}, [user, isPending, router]);

	const [isAlertOpen, setIsAlertOpen] = useState(false);

	const currentView = searchParams.get("view") ?? "signup";
	const showSignIn = currentView === "signin";

	const handleConfirmSignIn = () => {
		const params = new URLSearchParams();
		params.set("view", "signin");
		router.push(`/auth?${params.toString()}`);
	};

	const navigateToSignIn = () => {
		if (user && user.isAnonymous) {
			setIsAlertOpen(true);
		} else {
			handleConfirmSignIn();
		}
	};

	const navigateToSignUp = () => {
		const params = new URLSearchParams();
		params.set("view", "signup");
		router.push(`/auth?${params.toString()}`);
	};

	let content;

	if (isPending || (user && !user.isAnonymous)) {
		content = <Loader />;
	} else {
		content = showSignIn ? (
			<SignInForm onSwitchToSignUp={navigateToSignUp} />
		) : (
			<SignUpForm onSwitchToSignIn={navigateToSignIn} />
		);
	}

	return (
		<>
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

			<AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Sign in to another account?</AlertDialogTitle>
						<AlertDialogDescription>
							You are currently in a guest session. Any progress you've made
							will be lost if you sign in to a different account.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction onClick={handleConfirmSignIn}>
							Sign In
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
