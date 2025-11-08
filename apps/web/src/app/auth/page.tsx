"use client";

import SignInForm from "@/app/auth/_components/sign-in-form";
import SignUpForm from "@/app/auth/_components/sign-up-form";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import Loader from "@/components/loader";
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
import Image from "next/image";

function AuthContent() {
	const router = useRouter();
	const searchParams = useSearchParams();

	const { isGuestLoading, isGoogleLoading } = useAuth();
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

	if (
		isPending ||
		isGuestLoading ||
		isGoogleLoading ||
		(user && !user.isAnonymous)
	) {
		return <Loader />;
	}

	return (
		<>
			{showSignIn ? (
				<SignInForm onSwitchToSignUp={navigateToSignUp} />
			) : (
				<SignUpForm onSwitchToSignIn={navigateToSignIn} />
			)}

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

export default function AuthPage() {
	return (
		<AuthProvider>
			<div className="bg-muted dark:bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
				<div className="flex w-full max-w-sm flex-col gap-6">
					<Link
						href="/"
						className="flex items-center gap-2 self-center font-medium"
					>
						<Image
							src="/logo.png"
							alt="Kanbanzin Logo"
							width={32}
							height={32}
							className="size-8"
						/>
						<span className="font-geologica text-xl">Kanbanzin</span>
					</Link>
					<AuthContent />
				</div>
			</div>
		</AuthProvider>
	);
}
