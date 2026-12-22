import { BrowserOAuthClient } from "@atproto/oauth-client-browser";
import { baseURL, isDev } from "@/config.ts";
import { PRONOMS_NSID } from "@/logic/atproto/record.ts";

const SCOPE = `atproto repo:${PRONOMS_NSID}`;

const clientId = isDev
	? `http://localhost?redirect_uri=${encodeURIComponent(`${baseURL.replace("localhost", "127.0.0.1")}/u/me`)}&scope=${encodeURIComponent(SCOPE)}`
	: `${baseURL}/client-metadata.json`;

let clientPromise: Promise<BrowserOAuthClient> | undefined;

export const getOAuthClient = (): Promise<BrowserOAuthClient> => {
	clientPromise ??= BrowserOAuthClient.load({
		clientId,
		handleResolver: "https://bsky.social",
	});
	return clientPromise;
};

export const signIn = async (handle: string): Promise<void> => {
	const client = await getOAuthClient();
	await client.signIn(handle);
};
