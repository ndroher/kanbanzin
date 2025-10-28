import { nextCookies } from "better-auth/next-js";
import { betterAuth, type Auth } from "better-auth";
import { anonymous } from "better-auth/plugins";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@kanbanzin/db";

export const auth: Auth = betterAuth({
	database: prismaAdapter(prisma, {
		provider: "mongodb",
	}),
	trustedOrigins: [process.env.CORS_ORIGIN || ""],
	emailAndPassword: {
		enabled: true,
	},
	socialProviders: {
		google: {
			clientId: process.env.GOOGLE_CLIENT_ID as string,
			clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
		},
	},
	user: {
		deleteUser: {
			enabled: true,
		},
	},
	plugins: [
		nextCookies(),
		anonymous({
			onLinkAccount: async ({ anonymousUser, newUser }) => {
				// TODO: migrate data from anonymousUser to newUser
			},
		}),
	],
});
