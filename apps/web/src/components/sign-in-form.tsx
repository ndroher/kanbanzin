import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/auth-provider";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import z from "zod";
import Loader from "./loader";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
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

export default function SignInForm({
	onSwitchToSignUp,
}: {
	onSwitchToSignUp: () => void;
}) {
	const { handleGuestSignIn, isGuestLoading } = useAuth();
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

						<Field className="grid gap-2">
							<Button
								variant="outline"
								type="button"
								onClick={handleGuestSignIn}
								disabled={isGuestLoading}
							>
								{isGuestLoading ? "Signing in..." : "Continue as Guest"}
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
