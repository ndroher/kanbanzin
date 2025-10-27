import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@kanbanzin/auth";
import { AvatarSettings } from "./_components/avatar-settings";
import { NameSettings } from "./_components/name-settings";
import { EmailSettings } from "./_components/email-settings";
import { PasswordSettings } from "./_components/password-settings";
import { DeleteAccountSettings } from "./_components/delete-account-settings";
import { Separator } from "@/components/ui/separator";

export default async function SettingsPage() {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	if (!session?.user || session?.user.isAnonymous) {
		redirect("/auth");
	}

	return (
		<main className="flex-1 overflow-y-auto">
			<div className="container mx-auto max-w-2xl px-4 py-8 md:py-12">
				<h1 className="mb-6 text-2xl font-semibold md:mb-8 md:text-3xl">
					Account Settings
				</h1>
				<div className="flex flex-col gap-8">
					<AvatarSettings />
					<NameSettings />
					<EmailSettings />
					<PasswordSettings />
					<Separator className="my-4" />
					<DeleteAccountSettings />
				</div>
			</div>
		</main>
	);
}
