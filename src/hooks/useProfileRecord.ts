import type { OAuthSession } from "@atproto/oauth-client-browser";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { getPronomsRecord, savePronomsRecord } from "@/logic/atproto/client.ts";
import {
	type PronomsRecord,
	recordToStorage,
	storageToRecord,
} from "@/logic/atproto/record.ts";
import type { PronounStore } from "@/logic/storage/store.ts";
import { emptyStorage } from "@/logic/storage/types.ts";

export type UseProfileRecord = {
	loading: boolean;
	loadFailed: boolean;
	saving: boolean;
	save: () => Promise<void>;
};

export const useProfileRecord = (
	session: OAuthSession | undefined,
	store: PronounStore,
): UseProfileRecord => {
	const [existing, setExisting] = useState<PronomsRecord | undefined>();
	const [loading, setLoading] = useState(true);
	const [loadFailed, setLoadFailed] = useState(false);
	const [saving, setSaving] = useState(false);

	const did = session?.did;

	useEffect(() => {
		if (!did) {
			return;
		}
		let cancelled = false;
		setLoading(true);
		setLoadFailed(false);
		setExisting(undefined);
		store.load(emptyStorage());
		getPronomsRecord(did)
			.then((record) => {
				if (cancelled || !record) {
					return;
				}
				setExisting(record);
				store.load(recordToStorage(record));
			})
			.catch((err) => {
				if (cancelled) {
					return;
				}
				setLoadFailed(true);
				toast.error("Erreur lors du chargement du profil", {
					description: `${err}`,
				});
			})
			.finally(() => {
				if (!cancelled) {
					setLoading(false);
				}
			});
		return (): void => {
			cancelled = true;
		};
	}, [did, store]);

	const save = useCallback(async (): Promise<void> => {
		if (!session || loadFailed) {
			return;
		}
		setSaving(true);
		try {
			const now = new Date().toISOString();
			const record = storageToRecord(
				{ pronouns: store.getAll() },
				{ createdAt: existing?.createdAt ?? now, updatedAt: now },
			);
			await savePronomsRecord(session, record);
			setExisting(record);
			toast.success("Profil enregistré");
		} catch (err) {
			toast.error("Erreur lors de l'enregistrement", { description: `${err}` });
		} finally {
			setSaving(false);
		}
	}, [session, loadFailed, store, existing]);

	return { loadFailed, loading, save, saving };
};
