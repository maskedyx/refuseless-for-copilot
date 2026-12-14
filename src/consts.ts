import type { ModelDefinition } from './types';

/**
 * Compile-time constants shared across the extension.
 *
 * These do NOT depend on the VS Code runtime (no workspace configuration,
 * no secrets API). For run-time settings reads see `config.ts`.
 */

/** VS Code configuration section prefix for all extension settings. */
export const CONFIG_SECTION = 'refuseless-copilot';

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

/**
 * Fallback Refuseless model lineup used when `GET /v1/models` cannot be reached.
 * The live catalog is fetched from the API and overrides these definitions.
 */
export const MODELS: ModelDefinition[] = [
	{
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
			thinking: {
				supportedEfforts: ['low', 'high', 'max'],
				defaultEffort: 'low',
				canDisable: false,
			},
		},
	},
	{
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
			thinking: {
				supportedEfforts: ['low', 'high', 'max'],
				defaultEffort: 'low',
				canDisable: false,
			},
		},
		pricing: {
			USD: {
				offPeak: { cacheHitInput: 0.06, cacheMissInput: 0.3, output: 1.2 },
				peak: { cacheHitInput: 0.06, cacheMissInput: 0.3, output: 1.2 },
			},
		},
		priceCategory: 'low',
	},
	{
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
			thinking: {
				supportedEfforts: ['low', 'high', 'max'],
				defaultEffort: 'low',
				canDisable: true,
			},
		},
	},
	{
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
			thinking: {
				supportedEfforts: ['low', 'high', 'max'],
				defaultEffort: 'low',
				canDisable: true,
			},
		},
	},
	{
		id: 'deepseek-v4.1-flash-fast',
		name: 'DeepSeek V4.1 Flash Fast',
		family: 'deepseek',
		version: 'v4.1',
		detail: 'Standard weights · Vision',
		maxInputTokens: 1048576,
		maxOutputTokens: 131072,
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
	},
	{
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
			thinking: {
				supportedEfforts: ['low', 'high', 'max'],
				defaultEffort: 'low',
				canDisable: false,
			},
		},
	},
	{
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
			thinking: {
				supportedEfforts: ['low', 'high', 'max'],
				defaultEffort: 'low',
				canDisable: false,
			},
		},
	},
	{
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
			thinking: {
				supportedEfforts: ['low', 'high', 'max'],
				defaultEffort: 'low',
				canDisable: false,
			},
		},
	},
	{
		id: 'gemma-4-26b-storyteller',
		name: 'Gemma 4 26B Storyteller',
		family: 'gemma',
		version: '4',
		detail: 'Standard weights · Vision',
		maxInputTokens: 262144,
		maxOutputTokens: 32768,
		capabilities: {
			toolCalling: true,
			imageInput: true,
			nativeImageInput: true,
			thinking: {
				supportedEfforts: ['low', 'high', 'max'],
				defaultEffort: 'none',
				canDisable: true,
			},
		},
	},
];
