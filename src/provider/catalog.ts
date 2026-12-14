import { getBaseUrl } from '../config';
import { MODELS as FALLBACK_MODELS } from '../consts';
import { USER_AGENT } from '../consts';
import { normalizeBaseUrl } from '../endpoint';
import { logger } from '../logger';
import type {
	ModelDefinition,
	ModelPricing,
	PriceCategory,
	ReasoningEffort,
	ThinkingCapability,
	ThinkingEffort,
} from '../types';

interface RefuselessModelPricing {
	currency?: unknown;
	input_per_m?: unknown;
	cached_input_per_m?: unknown;
	output_per_m?: unknown;
}

interface RefuselessModelRecord {
	id?: unknown;
	abliterated?: unknown;
	vision?: unknown;
	context_length?: unknown;
	max_output_tokens?: unknown;
	reasoning_efforts?: unknown;
	reasoning_default?: unknown;
	pricing?: unknown;
}

interface CachedCatalog {
	readonly baseUrl: string;
	readonly apiKey: string | undefined;
	readonly fetchedAt: number;
	readonly models: ModelDefinition[];
}

const CATALOG_TTL_MS = 5 * 60 * 1000;
const CATALOG_TIMEOUT_MS = 10_000;
const DEFAULT_CONTEXT_LENGTH = 1_048_576;
const DEFAULT_MAX_OUTPUT_TOKENS = 131_072;

let cache: CachedCatalog | undefined;
let inFlight: Promise<ModelDefinition[]> | undefined;

export function invalidateModelCatalog(): void {
	cache = undefined;
	inFlight = undefined;
}

/**
 * Fetch the Refuseless model lineup from `GET {baseUrl}/models`.
 * Falls back to the cached or built-in lineup when the API is unreachable.
 */
export async function fetchModelCatalog(
	options: {
		apiKey?: string;
		force?: boolean;
	} = {},
): Promise<ModelDefinition[]> {
	const baseUrl = normalizeBaseUrl(getBaseUrl());
	const apiKey = options.apiKey?.trim() || undefined;

	if (
		!options.force &&
		cache &&
		cache.baseUrl === baseUrl &&
		cache.apiKey === apiKey &&
		Date.now() - cache.fetchedAt < CATALOG_TTL_MS
	) {
		return cache.models;
	}

	if (inFlight) {
		return inFlight;
	}

	let request: Promise<ModelDefinition[]>;
	request = fetchModelsFromApi(baseUrl, apiKey)
		.then((models) => {
			cache = { baseUrl, apiKey, fetchedAt: Date.now(), models };
			return models;
		})
		.catch((error) => {
			logger.warn('Failed to fetch Refuseless model catalog; using fallback lineup', error);
			return cache?.models ?? FALLBACK_MODELS;
		})
		.finally(() => {
			if (inFlight === request) {
				inFlight = undefined;
			}
		});
	inFlight = request;
	return request;
}

/**
 * Resolve a VS Code model id to its current definition, refreshing the catalog
 * when it is not already available locally.
 */
export async function resolveModelDefinition(
	modelId: string,
	apiKey?: string,
): Promise<ModelDefinition> {
	const models = await fetchModelCatalog({ apiKey });
	return (
		models.find((model) => model.id === modelId) ??
		FALLBACK_MODELS.find((model) => model.id === modelId) ??
		createUnknownModelDefinition(modelId)
	);
}

async function fetchModelsFromApi(
	baseUrl: string,
	apiKey: string | undefined,
): Promise<ModelDefinition[]> {
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), CATALOG_TIMEOUT_MS);

	try {
		const headers: Record<string, string> = {
			Accept: 'application/json',
			'User-Agent': USER_AGENT,
		};
		if (apiKey) {
			headers.Authorization = `Bearer ${apiKey}`;
		}

		const response = await fetch(`${baseUrl}/models`, {
			method: 'GET',
			headers,
			signal: controller.signal,
		});
		if (!response.ok) {
			throw new Error(`Refuseless models request failed with HTTP ${response.status}`);
		}

		const payload: unknown = await response.json();
		const data = getCatalogData(payload);
		if (!data) {
			throw new Error('Refuseless models response did not contain a data array');
		}

		return data
			.map(toModelDefinition)
			.filter((model): model is ModelDefinition => model !== undefined);
	} finally {
		clearTimeout(timeout);
	}
}

function getCatalogData(payload: unknown): RefuselessModelRecord[] | undefined {
	if (typeof payload !== 'object' || payload === null) {
		return undefined;
	}
	const data = (payload as { data?: unknown }).data;
	return Array.isArray(data) ? (data as RefuselessModelRecord[]) : undefined;
}

function toModelDefinition(record: RefuselessModelRecord): ModelDefinition | undefined {
	if (typeof record.id !== 'string' || !record.id.trim()) {
		return undefined;
	}

	const id = record.id.trim();
	const vision = record.vision !== false;
	const abliterated = record.abliterated === true;
	const thinking = buildThinkingCapability(record.reasoning_efforts, record.reasoning_default);
	const pricing = buildPricing(record.pricing);
	const maxInputTokens = toPositiveInteger(record.context_length) ?? DEFAULT_CONTEXT_LENGTH;
	const maxOutputTokens = toPositiveInteger(record.max_output_tokens) ?? DEFAULT_MAX_OUTPUT_TOKENS;

	return {
		id,
		name: prettifyModelName(id),
		family: id.split('-')[0] || 'refuseless',
		version: extractVersion(id),
		detail: `${abliterated ? 'Abliterated' : 'Standard weights'} · ${vision ? 'Vision' : 'Text only'}`,
		maxInputTokens,
		maxOutputTokens,
		capabilities: {
			toolCalling: true,
			imageInput: vision,
			nativeImageInput: vision,
			thinking,
		},
		...(pricing
			? {
					pricing: { USD: { peak: pricing, offPeak: pricing } },
					priceCategory: classifyPriceCategory(pricing.output),
				}
			: {}),
	};
}

function buildThinkingCapability(
	rawEfforts: unknown,
	rawDefault: unknown,
): ThinkingCapability | false {
	const effortSet = new Set(
		Array.isArray(rawEfforts)
			? rawEfforts.filter((value): value is string => typeof value === 'string')
			: [],
	);
	const supportedEfforts = (['low', 'medium', 'high', 'xhigh', 'max'] as const).filter((effort) =>
		effortSet.has(effort),
	) as ReasoningEffort[];
	const canDisable = effortSet.has('off') || effortSet.has('none');

	if (supportedEfforts.length === 0 && !canDisable) {
		return false;
	}

	const requestedDefault = typeof rawDefault === 'string' ? rawDefault : undefined;
	let defaultEffort: ThinkingEffort;
	if (requestedDefault === 'off' || requestedDefault === 'none') {
		defaultEffort = canDisable ? 'none' : (supportedEfforts[0] ?? 'low');
	} else if (
		requestedDefault &&
		(supportedEfforts as readonly string[]).includes(requestedDefault)
	) {
		defaultEffort = requestedDefault as ReasoningEffort;
	} else {
		defaultEffort = supportedEfforts[0] ?? 'none';
	}

	return { supportedEfforts, defaultEffort, canDisable };
}

function buildPricing(rawPricing: unknown): ModelPricing | undefined {
	if (typeof rawPricing !== 'object' || rawPricing === null) {
		return undefined;
	}
	const pricing = rawPricing as RefuselessModelPricing;
	const input = toFiniteNumber(pricing.input_per_m);
	const output = toFiniteNumber(pricing.output_per_m);
	if (input === undefined || output === undefined) {
		return undefined;
	}
	const cachedInput = toFiniteNumber(pricing.cached_input_per_m) ?? 0;
	return {
		cacheHitInput: cachedInput,
		cacheMissInput: input,
		output,
	};
}

function classifyPriceCategory(outputPerMillion: number): PriceCategory {
	if (outputPerMillion < 2) return 'low';
	if (outputPerMillion < 10) return 'medium';
	if (outputPerMillion < 30) return 'high';
	return 'very_high';
}

function createUnknownModelDefinition(id: string): ModelDefinition {
	return {
		id,
		name: prettifyModelName(id),
		family: id.split('-')[0] || 'refuseless',
		version: extractVersion(id),
		detail: '',
		maxInputTokens: DEFAULT_CONTEXT_LENGTH,
		maxOutputTokens: DEFAULT_MAX_OUTPUT_TOKENS,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: {
				supportedEfforts: ['low', 'high', 'max'],
				defaultEffort: 'low',
				canDisable: true,
			},
		},
	};
}

const VENDOR_DISPLAY_NAMES: Readonly<Record<string, string>> = {
	deepseek: 'DeepSeek',
	glm: 'GLM',
	kimi: 'Kimi',
	minimax: 'MiniMax',
	gemma: 'Gemma',
	qwen: 'Qwen',
};

function prettifyModelName(id: string): string {
	return id
		.split('-')
		.map((part, index) => {
			const lower = part.toLowerCase();
			if (index === 0 && VENDOR_DISPLAY_NAMES[lower]) {
				return VENDOR_DISPLAY_NAMES[lower];
			}
			if (/^\d+b$/u.test(lower)) {
				return lower.toUpperCase();
			}
			if (/^v\d+(?:\.\d+)*$/u.test(lower)) {
				return `V${lower.slice(1)}`;
			}
			if (/^[a-z]\d+(?:\.\d+)*$/u.test(lower)) {
				return lower.toUpperCase();
			}
			return part ? `${part[0].toUpperCase()}${part.slice(1)}` : part;
		})
		.join(' ');
}

function extractVersion(id: string): string {
	for (const part of id.split('-')) {
		const match = /^v?(\d+(?:\.\d+)*)$/u.exec(part.toLowerCase());
		if (match) {
			return match[1];
		}
		const prefixed = /^([a-z])(\d+(?:\.\d+)*)$/u.exec(part.toLowerCase());
		if (prefixed) {
			return `${prefixed[1]}${prefixed[2]}`;
		}
	}
	return '';
}

function toPositiveInteger(value: unknown): number | undefined {
	const num = toFiniteNumber(value);
	if (num === undefined || num <= 0) {
		return undefined;
	}
	return Math.trunc(num);
}

function toFiniteNumber(value: unknown): number | undefined {
	return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}
