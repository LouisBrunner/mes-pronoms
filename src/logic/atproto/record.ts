import { choosePronoun, computeShortForm } from "@/logic/business.ts";
import { getPronounSingular } from "@/logic/pronouns/_helpers.ts";
import { type PronounKind, PronounList } from "@/logic/pronouns/index.ts";
import { ensureChoice } from "@/logic/storage/format/common.ts";
import { emptyStorage, type PronounsStorage } from "@/logic/storage/types.ts";

export const PRONOMS_NSID = "net.lbrunner.pronoms";

export type PronomsGrammar = Partial<Record<PronounKind, string>>;

export type PronomsRecord = {
	$type: typeof PRONOMS_NSID;
	shortForm?: string;
	grammar: PronomsGrammar;
	createdAt: string;
	updatedAt?: string;
};

const MAX_WORD_LENGTH = 64;

type RawRecord = Partial<Record<keyof PronomsRecord, unknown>>;

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null;

export const parseRecord = (raw: unknown): PronomsRecord | undefined => {
	if (!isObject(raw)) {
		return;
	}
	const value: RawRecord = raw;
	if (!isObject(value.grammar)) {
		return;
	}
	const grammar: PronomsGrammar = {};
	for (const pronoun of PronounList) {
		const word = value.grammar[pronoun];
		if (typeof word !== "string") {
			continue;
		}
		const trimmed = word.trim();
		if (trimmed !== "" && Array.from(trimmed).length <= MAX_WORD_LENGTH) {
			grammar[pronoun] = trimmed;
		}
	}
	return {
		$type: PRONOMS_NSID,
		createdAt:
			typeof value.createdAt === "string"
				? value.createdAt
				: new Date().toISOString(),
		grammar,
		shortForm:
			typeof value.shortForm === "string" ? value.shortForm : undefined,
		updatedAt:
			typeof value.updatedAt === "string" ? value.updatedAt : undefined,
	};
};

export const storageToRecord = (
	store: PronounsStorage,
	{ createdAt, updatedAt }: { createdAt: string; updatedAt?: string },
): PronomsRecord => {
	const grammar: PronomsGrammar = {};
	for (const pronoun of PronounList) {
		const chosen = choosePronoun(pronoun, store.pronouns[pronoun])?.word;
		if (chosen !== undefined) {
			grammar[pronoun] = getPronounSingular(chosen);
		}
	}
	return {
		$type: PRONOMS_NSID,
		createdAt,
		grammar,
		shortForm: computeShortForm(store.pronouns),
		updatedAt,
	};
};

export const recordToStorage = (
	record: Pick<PronomsRecord, "grammar">,
): PronounsStorage => {
	const store = emptyStorage();
	for (const pronoun of PronounList) {
		const word = record.grammar[pronoun];
		if (word !== undefined) {
			store.pronouns[pronoun] = ensureChoice(pronoun, word);
		}
	}
	return store;
};
