"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { toast } from "sonner";

type AuthContextType = {
	isGuestLoading: boolean;
	isGoogleLoading: boolean;
	handleGuestSignIn: () => Promise<void>;
	handleGoogleSignIn: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
	const router = useRouter();
	const [isGuestLoading, setIsGuestLoading] = useState(false);
	const [isGoogleLoading, setIsGoogleLoading] = useState(false);

	const handleGuestSignIn = async () => {
		await authClient.signIn.anonymous({
			fetchOptions: {
				onRequest: () => {
					setIsGuestLoading(true);
				},
				onSuccess: () => {
					toast.success("Signed in as guest");
					router.push("/dashboard");
				},
				onError: (ctx) => {
					toast.error(ctx.error.message || "Failed to sign in as guest.");
					setIsGuestLoading(false);
				},
			},
		});
	};

	const handleGoogleSignIn = async () => {
		await authClient.signIn.social({
			provider: "google",
			fetchOptions: {
				onRequest: () => {
					setIsGoogleLoading(true);
				},
				onError: (ctx) => {
					toast.error(ctx.error.message || "Failed to sign in with Google.");
					setIsGoogleLoading(false);
				},
			},
		});
	};

	const value = {
		isGuestLoading,
		isGoogleLoading,
		handleGuestSignIn,
		handleGoogleSignIn,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
}
