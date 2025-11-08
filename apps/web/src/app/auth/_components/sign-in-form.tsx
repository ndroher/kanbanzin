import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/auth-provider";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import z from "zod";
import Loader from "../../../components/loader";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { useRouter } from "next/navigation";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Field,
	FieldDescription,
	FieldGroup,
	FieldSeparator,
} from "@/components/ui/field";
import { UserRound } from "lucide-react";

export default function SignInForm({
	onSwitchToSignUp,
}: {
	onSwitchToSignUp: () => void;
}) {
	const {
		handleGuestSignIn,
		isGuestLoading,
		handleGoogleSignIn,
		isGoogleLoading,
	} = useAuth();
	const router = useRouter();
	const { isPending } = authClient.useSession();

	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
		},
		onSubmit: async ({ value }) => {
			await authClient.signIn.email(
				{
					email: value.email,
					password: value.password,
				},
				{
					onSuccess: () => {
						router.push("/dashboard");
						toast.success("Sign in successful");
					},
					onError: (error) => {
						toast.error(error.error.message || error.error.statusText);
					},
				},
			);
		},
		validators: {
			onSubmit: z.object({
				email: z.email("Please enter a valid email address"),
				password: z.string().min(1, "Please enter your password"),
			}),
		},
	});

	if (isPending) {
		return <Loader />;
	}

	return (
		<Card className="max-w-md w-full">
			<CardHeader className="text-center">
				<CardTitle className="text-xl">Welcome Back</CardTitle>
				<CardDescription>
					Sign in to access your Kanbanzin boards
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
				>
					<FieldGroup>
						<form.Field name="email">
							{(field) => (
								<Field>
									<Label htmlFor={field.name}>Email</Label>
									<Input
										id={field.name}
										name={field.name}
										type="email"
										placeholder="user@example.com"
										autoComplete="true"
										spellCheck="false"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
									/>
									{field.state.meta.errors.map((error) => (
										<p key={error?.message} className="text-sm text-red-500">
											{error?.message}
										</p>
									))}
								</Field>
							)}
						</form.Field>

						<form.Field name="password">
							{(field) => (
								<Field>
									<Label htmlFor={field.name}>Password</Label>
									<Input
										id={field.name}
										name={field.name}
										type="password"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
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
							<form.Subscribe>
								{(state) => (
									<Button
										type="submit"
										className="w-full"
										disabled={!state.canSubmit || state.isSubmitting}
									>
										{state.isSubmitting ? "Signing In..." : "Sign In"}
									</Button>
								)}
							</form.Subscribe>
						</Field>

						<FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
							Or
						</FieldSeparator>

						<Field className="grid gap-4">
							<Button
								variant="outline"
								type="button"
								onClick={handleGoogleSignIn}
								disabled={isGuestLoading || isGoogleLoading}
							>
								{isGoogleLoading ? (
									"Redirecting..."
								) : (
									<>
										<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
											<path
												d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
												fill="currentColor"
											/>
										</svg>
										<span className="w-[22ch]">Continue with Google</span>
									</>
								)}
							</Button>
							<Button
								variant="outline"
								type="button"
								onClick={handleGuestSignIn}
								disabled={isGuestLoading}
							>
								<UserRound />
								<span className="w-[22ch]">
									{isGuestLoading ? "Signing in..." : "Continue as Guest"}
								</span>
							</Button>
							<FieldDescription className="text-center mt-2">
								Don't have an account?{" "}
								<Button
									variant="link"
									type="button"
									onClick={onSwitchToSignUp}
									className="p-1 h-auto"
								>
									Sign Up
								</Button>
							</FieldDescription>
						</Field>
					</FieldGroup>
				</form>
			</CardContent>
		</Card>
	);
}
