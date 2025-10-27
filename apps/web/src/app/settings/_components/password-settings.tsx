"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TriangleAlert, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type Account = { id: string; providerId: string };

export function PasswordSettings() {
	const [hasPasswordAccount, setHasPasswordAccount] = useState<boolean | null>(
		null,
	);
	const [isLoading, setIsLoading] = useState(true);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [isEditing, setIsEditing] = useState(false);

	const { isPending } = authClient.useSession();

	useEffect(() => {
		if (isPending) {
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
	}, [isPending]);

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
						setIsEditing(false);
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

	if (isLoading) {
		return (
			<div className="flex gap-2 max-w-md">
				<Skeleton className="h-10 flex-1" />
				<Skeleton className="h-10 w-24" />
			</div>
		);
	}

	if (errorMessage) {
		return (
			<Alert variant="destructive" className="max-w-md">
				<TriangleAlert />
				<AlertTitle>Error Loading Account</AlertTitle>
				<AlertDescription>
					Could not load user data. Please try refreshing the page.
				</AlertDescription>
			</Alert>
		);
	}

	if (hasPasswordAccount === false) {
		return (
			<Alert className="max-w-md">
				<Info />
				<AlertTitle>Social Login Account</AlertTitle>
				<AlertDescription>
					<p>You used a social provider to sign in.</p>
					<p>Password changes should be managed through your social provider</p>
				</AlertDescription>
			</Alert>
		);
	}

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				if (hasPasswordAccount) form.handleSubmit();
			}}
		>
			{isEditing ? (
				<FieldGroup className="max-w-md">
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
						<div className="grid grid-cols-1 gap-7 md:gap-4 md:grid-cols-2">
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
						<form.Subscribe
							selector={(state) => [
								state.fieldMeta.newPassword?.errors,
								state.fieldMeta.confirmPassword?.errors,
							]}
						>
							{([newPasswordErrors, confirmPasswordErrors]) => (
								<div className="mt-2 flex flex-col gap-1">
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
											<p key={error.message} className="text-sm text-red-500">
												{error.message}
											</p>
										))}
								</div>
							)}
						</form.Subscribe>
					</Field>

					<div className="flex justify-end gap-2">
						<Button
							type="button"
							variant="ghost"
							onClick={() => {
								setIsEditing(false);
								form.reset();
							}}
						>
							Cancel
						</Button>
						<form.Subscribe
							selector={(state) => [state.canSubmit, state.isSubmitting]}
						>
							{([canSubmit, isSubmitting]) => (
								<Button
									type="submit"
									disabled={!canSubmit || isSubmitting || isLoading}
									className="min-w-[10ch]"
								>
									{isSubmitting ? "Saving..." : "Save"}
								</Button>
							)}
						</form.Subscribe>
					</div>
				</FieldGroup>
			) : (
				<FieldGroup className="max-w-md">
					<div className="flex w-full items-start gap-2">
						<Input
							value="••••••••••••"
							type="password"
							name="preview-password"
							disabled
							readOnly
						/>
						<Button
							type="button"
							variant="outline"
							onClick={() => {
								form.reset();
								setIsEditing(true);
							}}
							disabled={isFormDisabled}
							className="min-w-[10ch]"
						>
							Update
						</Button>
					</div>
				</FieldGroup>
			)}
		</form>
	);
}
