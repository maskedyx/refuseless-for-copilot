export const OFFICIAL_REFUSELESS_API_HOST = 'api.refuseless.com';
export const OFFICIAL_REFUSELESS_BASE_URL = `https://${OFFICIAL_REFUSELESS_API_HOST}/v1`;

export function isOfficialRefuselessBaseUrl(baseUrl: string): boolean {
	try {
		return new URL(baseUrl).hostname.toLowerCase() === OFFICIAL_REFUSELESS_API_HOST;
	} catch {
		return false;
	}
}

export function normalizeBaseUrl(baseUrl: string): string {
	return baseUrl.trim().replace(/\/+$/u, '');
}
