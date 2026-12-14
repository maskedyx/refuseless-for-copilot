import type vscode from 'vscode';
import type { AuthManager } from '../../auth';
import { getBaseUrl } from '../../config';
import { isOfficialRefuselessBaseUrl, normalizeBaseUrl } from '../../endpoint';
import type { PricingCurrency } from '../../types';

/**
 * Refuseless bills in USD credits (see `GET /v1/credits`), so model pricing
 * from the official catalog is always displayed in USD.
 */
export class BalanceCurrencyResolver {
	constructor(
		_context: vscode.ExtensionContext,
		_authManager: AuthManager,
		_onDidChangeCurrency: () => void,
	) {}

	getDisplayCurrency(): PricingCurrency | undefined {
		const baseUrl = normalizeBaseUrl(getBaseUrl());
		return isOfficialRefuselessBaseUrl(baseUrl) ? 'USD' : undefined;
	}

	refreshInBackground(): void {}

	async invalidate(): Promise<void> {}
}
