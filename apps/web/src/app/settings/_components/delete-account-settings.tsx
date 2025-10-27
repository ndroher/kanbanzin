"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function DeleteAccountSettings() {
	const router = useRouter();
	const [isDeleting, setIsDeleting] = useState(false);
	const [isAlertOpen, setIsAlertOpen] = useState(false);
	const [passwordConfirm, setPasswordConfirm] = useState("");
	const [passwordError, setPasswordError] = useState<string | null>(null);

	const handleDeleteConfirm = async (
		event: React.MouseEvent<HTMLButtonElement>,
	) => {
		event.preventDefault();

		if (!passwordConfirm) {
			setPasswordError("Please enter your password to confirm deletion");
			return;
		}

		setPasswordError(null);
		setIsDeleting(true);

		try {
			const result = await authClient.deleteUser({
				password: passwordConfirm,
			});

			if (result.error) {
				throw new Error(
					result.error.message || "Incorrect password or failed to verify",
				);
			}

			toast.success(result.data?.message || "Account deleted successfully");
			setIsAlertOpen(false);
			await authClient.signOut();
			router.push("/");
		} catch (error: any) {
			setPasswordError(error.message || "An unexpected error occurred");
			setPasswordConfirm("");
			setIsDeleting(false);
		}
	};

	const handleOpenChange = (open: boolean) => {
		setIsAlertOpen(open);
		if (!open) {
			setPasswordConfirm("");
			setPasswordError(null);
			setIsDeleting(false);
		}
	};

	const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setPasswordConfirm(e.target.value);
		if (passwordError) {
			setPasswordError(null);
		}
	};

	return (
		<AlertDialog open={isAlertOpen} onOpenChange={handleOpenChange}>
			<div className="flex flex-col sm:flex-row gap-4 sm:gap-0 justify-between items-center w-fit my-0 mx-auto md:mr-0 sm:ml-0 sm:w-full max-w-md rounded-lg border border-destructive p-4">
				<p className="text-sm text-destructive">
					This action cannot be undone!
				</p>
				<AlertDialogTrigger asChild>
					<Button variant="destructive">Delete My Account</Button>
				</AlertDialogTrigger>
			</div>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
					<AlertDialogDescription>
						This action cannot be undone. This will permanently delete your
						account. To confirm, please enter your current password
					</AlertDialogDescription>
				</AlertDialogHeader>
				<div className="flex flex-col gap-3 my-2">
					<Label htmlFor="delete-confirm-password">Current Password</Label>
					<Input
						id="delete-confirm-password"
						name="delete-confirm-password"
						type="password"
						value={passwordConfirm}
						onChange={handlePasswordChange}
						disabled={isDeleting}
						className={
							passwordError
								? "border-destructive focus-visible:ring-destructive/50"
								: ""
						}
					/>
					{passwordError && (
						<p className="text-sm text-destructive">{passwordError}</p>
					)}
				</div>
				<AlertDialogFooter>
					<AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
					<AlertDialogAction
						onClick={handleDeleteConfirm}
						disabled={isDeleting || !passwordConfirm}
						className={buttonVariants({ variant: "destructive" })}
					>
						{isDeleting ? "Deleting..." : "Yes, delete account"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
