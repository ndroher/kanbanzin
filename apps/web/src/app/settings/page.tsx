import { type ReactNode } from "react";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@kanbanzin/auth";
import { AvatarSettings } from "./_components/avatar-settings";
import { NameSettings } from "./_components/name-settings";
import { EmailSettings } from "./_components/email-settings";
import { PasswordSettings } from "./_components/password-settings";
import { DeleteAccountSettings } from "./_components/delete-account-settings";
import { Separator } from "@/components/ui/separator";

function SettingsSection({
	title,
	description,
	children,
}: {
	title: string;
	description: string;
	children: ReactNode;
}) {
	return (
		<div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-8 md:min-h-24">
			<div className="md:col-span-1">
				<h2 className="text-lg font-semibold">{title}</h2>
				<p className="text-sm text-muted-foreground md:max-w-60">
					{description}
				</p>
			</div>
			<div className="md:col-span-2">{children}</div>
		</div>
	);
}

export default async function SettingsPage() {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	const user = session?.user;

	if (!user || user.isAnonymous) {
		redirect("/auth");
	}

	return (
		<main className="flex-1 overflow-y-auto">
			<div className="container mx-auto max-w-4xl px-4 py-8 md:py-12">
				<h1 className="mb-6 text-2xl font-semibold md:mb-8 md:text-3xl">
					Account Settings
				</h1>
				<div className="flex flex-col gap-12 md:gap-16">
					<SettingsSection
						title="Profile Picture"
						description="The image that represents you"
					>
						<AvatarSettings />
					</SettingsSection>

					<SettingsSection
						title="Display Name"
						description="The name that identifies you"
					>
						<NameSettings />
					</SettingsSection>

					<SettingsSection
						title="Email Address"
						description="The email associated with your account"
					>
						<EmailSettings />
					</SettingsSection>

					<SettingsSection
						title="Password"
						description="The security measure for your account"
					>
						<PasswordSettings />
					</SettingsSection>

					<Separator />

					<SettingsSection
						title="Delete Account"
						description="Permanently delete your account and all associated data"
					>
						<DeleteAccountSettings />
					</SettingsSection>
				</div>
			</div>
		</main>
	);
}
