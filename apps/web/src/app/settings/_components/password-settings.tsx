"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Account = { id: string; providerId: string };

export function PasswordSettings() {
	const [hasPasswordAccount, setHasPasswordAccount] = useState<boolean | null>(
		null,
	);
	const [isLoading, setIsLoading] = useState(true);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const { isPending: isSessionPending } = authClient.useSession();

	useEffect(() => {
		if (isSessionPending) {
			setIsLoading(true);
			return;
		}

		setIsLoading(true);
		setErrorMessage(null);
		setHasPasswordAccount(null);

		const checkAccounts = async () => {
			try {
				const result = await authClient.listAccounts();
				if (result.error)
					throw new Error(result.error.message || "Failed to fetch accounts");
				if (!result.data) throw new Error("No account data received");

				const passwordAccountExists = result.data.some(
					(acc: Account) => acc.providerId === "credential",
				);
				setHasPasswordAccount(passwordAccountExists);
			} catch (error: any) {
				console.error("Failed to fetch user accounts:", error);
				setErrorMessage(error.message || "Could not load account details");
				setHasPasswordAccount(false);
			} finally {
				setIsLoading(false);
			}
		};

		checkAccounts();
	}, [isSessionPending]);

	const form = useForm({
		defaultValues: {
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		},
		onSubmit: async ({ value }) => {
			if (!hasPasswordAccount) return;

			await authClient.changePassword(
				{
					currentPassword: value.currentPassword,
					newPassword: value.newPassword,
					revokeOtherSessions: true,
				},
				{
					onSuccess: () => {
						toast.success("Password updated successfully");
						form.reset();
					},
					onError: (error) => {
						toast.error(error.error.message || error.error.statusText);
					},
				},
			);
		},
		validators: {
			onSubmit: z
				.object({
					currentPassword: z
						.string()
						.min(1, "Please enter your current password"),
					newPassword: z
						.string()
						.min(8, "Password must be at least 8 characters"),
					confirmPassword: z.string(),
				})
				.refine((data) => data.newPassword === data.confirmPassword, {
					message: "Passwords must match",
					path: ["confirmPassword"],
				}),
		},
	});

	const isFormDisabled = !hasPasswordAccount || isLoading;

	let descriptionMessage = "Update your password to keep your account secure";
	let infoMessage = null;
	if (isLoading) {
		descriptionMessage = "Checking account type...";
	} else if (hasPasswordAccount === false) {
		descriptionMessage =
			"Password management is not available for social login accounts";
		infoMessage =
			"Password changes should be managed through your social provider";
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-xl">Change Password</CardTitle>
				<CardDescription>{descriptionMessage}</CardDescription>
			</CardHeader>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					if (hasPasswordAccount) form.handleSubmit();
				}}
			>
				<CardContent>
					{isLoading ? (
						<div className="space-y-4">
							<Skeleton className="h-10 w-full" />
							<div className="flex gap-4">
								<Skeleton className="h-10 w-full" />
								<Skeleton className="h-10 w-full" />
							</div>
						</div>
					) : errorMessage ? (
						<p className="text-sm text-destructive">{errorMessage}</p>
					) : (
						<FieldGroup>
							<form.Field name="currentPassword">
								{(field) => (
									<Field>
										<Label htmlFor={field.name}>Current Password</Label>
										<Input
											id={field.name}
											name={field.name}
											type="password"
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
											disabled={isFormDisabled}
										/>
										{field.state.meta.errors.map((error) => (
											<p key={error?.message} className="text-sm text-red-500">
												{error?.message}
											</p>
										))}
									</Field>
								)}
							</form.Field>

							<Field>
								<div className="grid md:grid-cols-2 gap-7 md:gap-4">
									<form.Field name="newPassword">
										{(field) => (
											<div className="flex flex-col gap-2">
												<Label htmlFor={field.name}>New Password</Label>
												<Input
													id={field.name}
													name={field.name}
													type="password"
													value={field.state.value}
													onBlur={field.handleBlur}
													onChange={(e) => field.handleChange(e.target.value)}
													disabled={isFormDisabled}
												/>
											</div>
										)}
									</form.Field>
									<form.Field name="confirmPassword">
										{(field) => (
											<div className="flex flex-col gap-2">
												<Label htmlFor={field.name}>Confirm New Password</Label>
												<Input
													id={field.name}
													name={field.name}
													type="password"
													value={field.state.value}
													onBlur={field.handleBlur}
													onChange={(e) => field.handleChange(e.target.value)}
													disabled={isFormDisabled}
												/>
											</div>
										)}
									</form.Field>
								</div>
								{hasPasswordAccount && (
									<form.Subscribe
										selector={(state) => [
											state.fieldMeta.newPassword?.errors,
											state.fieldMeta.confirmPassword?.errors,
										]}
									>
										{([newPasswordErrors, confirmPasswordErrors]) => (
											<>
												<FieldDescription
													className={cn(
														"!mt-0 text-sm",
														newPasswordErrors &&
															newPasswordErrors.length > 0 &&
															"text-red-500",
													)}
												>
													Password must be at least 8 characters
												</FieldDescription>

												{confirmPasswordErrors &&
													confirmPasswordErrors.map((error) => (
														<p
															key={error.message}
															className="text-sm text-red-500"
														>
															{error.message}
														</p>
													))}
											</>
										)}
									</form.Subscribe>
								)}
							</Field>

							<Field>
								<form.Subscribe
									selector={(state) => [state.canSubmit, state.isSubmitting]}
								>
									{([canSubmit, isSubmitting]) => (
										<Button
											type="submit"
											disabled={
												!canSubmit ||
												isSubmitting ||
												isLoading ||
												isFormDisabled
											}
										>
											{isSubmitting ? "Saving..." : "Update Password"}
										</Button>
									)}
								</form.Subscribe>
								{isFormDisabled && infoMessage && (
									<p className="text-sm text-muted-foreground">{infoMessage}</p>
								)}
							</Field>
						</FieldGroup>
					)}
				</CardContent>
			</form>
		</Card>
	);
}
