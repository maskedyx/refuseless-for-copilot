import type { RefuselessContentPart, RefuselessMessage } from '../types';

export interface RefuselessContentToTextOptions {
	includeImageUrls?: boolean;
	separator?: string;
}

export function refuselessContentToText(
	content: string | RefuselessContentPart[] | undefined,
	options: RefuselessContentToTextOptions = {},
): string {
	if (!content) {
		return '';
	}
	if (typeof content === 'string') {
		return content;
	}

	const includeImageUrls = options.includeImageUrls ?? false;
	const separator = options.separator ?? '';

	const parts: string[] = [];
	for (const part of content) {
		if (part.type === 'text') {
			parts.push(part.text);
			continue;
		}
		if (includeImageUrls && part.type === 'image_url') {
			parts.push(part.image_url.url);
		}
	}

	return parts.join(separator);
}

export function refuselessMessageToText(
	message: Pick<RefuselessMessage, 'content'>,
	options?: RefuselessContentToTextOptions,
): string {
	return refuselessContentToText(message.content, options);
}
