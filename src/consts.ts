import type {
	ModelDefinition,
	PriceCategory,
	ReasoningEffort,
	ThinkingCapability,
	ThinkingEffort,
} from './types';

/**
 * Compile-time constants shared across the extension.
 *
 * These do NOT depend on the VS Code runtime (no workspace configuration,
 * no secrets API). For run-time settings reads see `config.ts`.
 */

/** VS Code configuration section prefix for all extension settings. */
export const CONFIG_SECTION = 'refuseless-copilot';

/**
 * Default User-Agent for API requests. Refuseless is fronted by Cloudflare,
 * which rejects Node's default `undici` User-Agent with HTTP 403.
 */
export const USER_AGENT = 'refuseless-for-copilot';

export const EXTERNAL_URLS = {
	refuseless: {
		apiKeys: 'https://refuseless.com',
		usage: 'https://refuseless.com',
		status: 'https://docs.refuseless.com',
	},
} as const;

/** URI path handled by this extension to reveal the output log. */
export const SHOW_LOGS_URI_PATH = '/showLogs';

/** URI path handled by this extension to open API key configuration. */
export const CONFIGURE_API_KEY_URI_PATH = '/setApiKey';

/** URI path handled by this extension to open vision model configuration. */
export const SET_VISION_MODEL_URI_PATH = '/setVisionModel';

// VS Code's internal LanguageModelChatMessageRole.System is not exposed in @types/vscode.
export const LANGUAGE_MODEL_CHAT_SYSTEM_ROLE = 3;

// ---- Secret keys ----

/** SecretStorage key for the Refuseless API key. */
export const API_KEY_SECRET = 'refuseless-copilot.apiKey';

/** memento key tracking whether the welcome walkthrough has been shown. */
export const WELCOME_SHOWN_KEY = 'refuseless-copilot.welcomeShown';

// ---- Walkthrough ----

/** Walkthrough contribution ID. */
export const WALKTHROUGH_ID = 'maskedyx.refuseless-for-copilot#refuselessGettingStarted';

// ---- Model registry ----

function usdPricing(
	cacheMissInput: number,
	cacheHitInput: number,
	output: number,
): NonNullable<ModelDefinition['pricing']> {
	const tier = { cacheHitInput, cacheMissInput, output };
	return { USD: { peak: tier, offPeak: tier } };
}

function thinking(
	supportedEfforts: readonly ReasoningEffort[],
	defaultEffort: ThinkingEffort,
	canDisable: boolean,
): ThinkingCapability {
	return { supportedEfforts, defaultEffort, canDisable };
}

function priceCategoryFor(outputPerMillion: number): PriceCategory {
	if (outputPerMillion < 2) return 'low';
	if (outputPerMillion < 10) return 'medium';
	if (outputPerMillion < 30) return 'high';
	return 'very_high';
}

function defineModel(
	definition: Omit<ModelDefinition, 'capabilities' | 'priceCategory'> & {
		capabilities: {
			toolCalling: boolean;
			imageInput: boolean;
			nativeImageInput?: boolean;
			thinking: ThinkingCapability | false;
		};
	},
): ModelDefinition {
	const outputPrice = definition.pricing?.USD?.peak.output;
	return {
		...definition,
		...(outputPrice !== undefined ? { priceCategory: priceCategoryFor(outputPrice) } : {}),
	};
}

const ALL_REASONING_EFFORTS: readonly ReasoningEffort[] = ['low', 'medium', 'high', 'xhigh', 'max'];
const BASIC_REASONING_EFFORTS: readonly ReasoningEffort[] = ['low', 'high', 'max'];

/**
 * Fallback Refuseless model lineup used when `GET /v1/models` cannot be reached.
 * Mirrors the live catalog; the API response overrides these definitions.
 */
export const MODELS: ModelDefinition[] = [
	defineModel({
		id: 'glm-5.3-abliterated',
		name: 'GLM 5.3 Abliterated',
		family: 'glm',
		version: '5.3',
		detail: 'Abliterated · Text only',
		maxInputTokens: 1048576,
		maxOutputTokens: 131072,
		capabilities: {
			toolCalling: true,
			imageInput: false,
			nativeImageInput: false,
			thinking: thinking(ALL_REASONING_EFFORTS, 'low', false),
		},
		pricing: usdPricing(1, 0.15, 2),
	}),
	defineModel({
		id: 'glm-5.3-flash-abliterated',
		name: 'GLM 5.3 Flash Abliterated',
		family: 'glm',
		version: '5.3',
		detail: 'Abliterated · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 131072,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(ALL_REASONING_EFFORTS, 'low', false),
		},
		pricing: usdPricing(0.12, 0.025, 0.5),
	}),
	defineModel({
		id: 'deepseek-v4.1-flash-abliterated',
		name: 'DeepSeek V4.1 Flash Abliterated',
		family: 'deepseek',
		version: 'v4.1',
		detail: 'Abliterated · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 131072,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(ALL_REASONING_EFFORTS, 'low', true),
		},
		pricing: usdPricing(0.12, 0.019, 0.45),
	}),
	defineModel({
		id: 'kimi-k3.1-pro-abliterated',
		name: 'Kimi K3.1 Pro Abliterated',
		family: 'kimi',
		version: 'k3.1',
		detail: 'Abliterated · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 131072,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(BASIC_REASONING_EFFORTS, 'low', false),
		},
		pricing: usdPricing(1.4, 0.14, 2.8),
	}),
	defineModel({
		id: 'deepseek-v4.1-flash-fast',
		name: 'DeepSeek V4.1 Flash Fast',
		family: 'deepseek',
		version: 'v4.1',
		detail: 'Standard weights · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 262144,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(BASIC_REASONING_EFFORTS, 'low', true),
		},
		pricing: usdPricing(0.014, 0.002, 0.09),
	}),
	defineModel({
		id: 'minimax-m3.1-flash',
		name: 'MiniMax M3.1 Flash',
		family: 'minimax',
		version: 'm3.1',
		detail: 'Standard weights · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 512000,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(BASIC_REASONING_EFFORTS, 'low', false),
		},
		pricing: usdPricing(0.02, 0.002, 0.08),
	}),
	defineModel({
		id: 'kimi-k3.1-pro',
		name: 'Kimi K3.1 Pro',
		family: 'kimi',
		version: 'k3.1',
		detail: 'Standard weights · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 131072,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(ALL_REASONING_EFFORTS, 'low', false),
		},
		pricing: usdPricing(0.25, 0.15, 2.5),
	}),
	defineModel({
		id: 'deepseek-v4.1-flash-abliterated-fast',
		name: 'DeepSeek V4.1 Flash Abliterated Fast',
		family: 'deepseek',
		version: 'v4.1',
		detail: 'Abliterated · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 131072,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(ALL_REASONING_EFFORTS, 'low', true),
		},
		pricing: usdPricing(0.12, 0.025, 0.45),
	}),
	defineModel({
		id: 'qwen4-35b-abliterated',
		name: 'Qwen 4 35B Abliterated',
		family: 'qwen',
		version: '4',
		detail: 'Abliterated · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 131072,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(ALL_REASONING_EFFORTS, 'low', true),
		},
		pricing: usdPricing(0.05, 0.0075, 0.16),
	}),
	defineModel({
		id: 'ergo-1.0',
		name: 'Ergo 1.0',
		family: 'ergo',
		version: '1.0',
		detail: 'Standard weights · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 131072,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(ALL_REASONING_EFFORTS, 'low', true),
		},
		pricing: usdPricing(1, 0.04, 3),
	}),
	defineModel({
		id: 'qwen4-35b',
		name: 'Qwen 4 35B',
		family: 'qwen',
		version: '4',
		detail: 'Standard weights · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 66560,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(BASIC_REASONING_EFFORTS, 'low', false),
		},
		pricing: usdPricing(0.04, 0.007, 0.14),
	}),
	defineModel({
		id: 'kimi-3.1-pro-fast',
		name: 'Kimi 3.1 Pro Fast',
		family: 'kimi',
		version: '3.1',
		detail: 'Standard weights · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 131072,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: thinking(BASIC_REASONING_EFFORTS, 'low', false),
		},
		pricing: usdPricing(1, 0.15, 4.5),
	}),
];
