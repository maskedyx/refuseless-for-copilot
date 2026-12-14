/**
 * Shared types for the Refuseless Copilot extension.
 */

// ---- API request/response types ----

/** API-level reasoning efforts. Disabling thinking is modeled separately. */
export type ReasoningEffort = 'low' | 'medium' | 'high' | 'xhigh' | 'max';

export interface RefuselessTextContentPart {
	type: 'text';
	text: string;
}

export interface RefuselessImageUrlContentPart {
	type: 'image_url';
	image_url: {
		url: string;
	};
}

export type RefuselessContentPart = RefuselessTextContentPart | RefuselessImageUrlContentPart;

export interface RefuselessMessage {
	role: 'system' | 'user' | 'assistant' | 'tool';
	content: string | RefuselessContentPart[];
	tool_call_id?: string;
	tool_calls?: RefuselessToolCall[];
	reasoning_content?: string;
}

export interface RefuselessToolCall {
	id: string;
	type: 'function';
	function: {
		name: string;
		arguments: string;
	};
}

export interface RefuselessTool {
	type: 'function';
	function: {
		name: string;
		description?: string;
		parameters?: Record<string, unknown>;
	};
}

export interface RefuselessUsage {
	prompt_tokens: number;
	completion_tokens: number;
	total_tokens: number;
	prompt_cache_hit_tokens?: number;
	prompt_cache_miss_tokens?: number;
	prompt_tokens_details?: {
		cached_tokens?: number;
	};
}

export interface RefuselessRequest {
	model: string;
	messages: RefuselessMessage[];
	stream: boolean;
	temperature?: number;
	top_p?: number;
	max_tokens?: number;
	tools?: RefuselessTool[];
	tool_choice?: 'none' | 'auto' | 'required';
	reasoning_effort?: ReasoningEffort | 'off';
	stream_options?: {
		include_usage: boolean;
	};
}

export interface RefuselessStreamChunk {
	id: string;
	object: string;
	created: number;
	model: string;
	choices: Array<{
		index: number;
		delta: {
			role?: string;
			content?: string;
			reasoning_content?: string;
			tool_calls?: Array<{
				index: number;
				id?: string;
				type?: string;
				function?: {
					name?: string;
					arguments?: string;
				};
			}>;
		};
		finish_reason: string | null;
	}>;
	usage?: RefuselessUsage;
}

// ---- Stream callbacks ----

export interface StreamCallbacks {
	onContent: (content: string) => void;
	onThinking: (text: string) => void;
	onToolCall: (toolCall: RefuselessToolCall) => void;
	onError: (error: Error) => void;
	onDone: () => void;
	onUsage?: (usage: RefuselessUsage) => void;
}

// ---- Model definitions ----

export type PricingCurrency = 'USD' | 'CNY';

export type PriceCategory = 'low' | 'medium' | 'high' | 'very_high';

export interface ModelPricing {
	cacheHitInput: number;
	cacheMissInput: number;
	output: number;
}

export type ThinkingEffort = 'none' | ReasoningEffort;

/** Current Refuseless prices for the peak and off-peak billing periods. */
export interface ModelPricingSchedule {
	offPeak: ModelPricing;
	peak: ModelPricing;
}

export interface ThinkingCapability {
	/** Effort values this model implements and may receive in API requests. */
	supportedEfforts: readonly ReasoningEffort[];
	defaultEffort: ThinkingEffort;
	canDisable: boolean;
}

export interface ModelDefinition {
	id: string;
	name: string;
	family: string;
	version: string;
	detail: string;
	maxInputTokens: number;
	maxOutputTokens: number;
	capabilities: {
		toolCalling: boolean;
		imageInput: boolean;
		nativeImageInput?: boolean;
		thinking: ThinkingCapability | false;
	};
	pricing?: Readonly<Partial<Record<PricingCurrency, ModelPricingSchedule>>>;
	priceCategory?: PriceCategory;
}
