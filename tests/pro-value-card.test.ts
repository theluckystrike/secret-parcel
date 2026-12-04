import { describe, expect, it } from 'vitest';
import { App } from 'obsidian-test-mocks/obsidian';
import {
	PRO_BRAT_CTA_TEXT,
	PRO_SPONSOR_CHECKOUT_URL,
	PRO_VALUE_ACTIVATION_NOTE,
	PRO_VALUE_CTA_TEXT,
	PRO_VALUE_HEADLINE,
	PRO_VALUE_PRIMARY_CTA_TEXT,
} from '../src/license/github-obsidian';
import SecretParcelPlugin from '../src/main';
import { SecretParcelSettingTab } from '../src/settings';
import manifest from '../manifest.json';

function fakePro(active: boolean) {
	return {
		isPro: () => active,
		isConfigured: () => true,
		hasToken: () => active,
		isChecking: () => false,
		getState: () => ({ status: active ? 'pro' : 'signed-out', lastAttemptAt: 0 }),
		onChange: () => () => undefined,
	};
}

describe('ProValueCard in settings', () => {
	it('renders the Pro value card when free and hides it when Pro', () => {
		const app = App.createConfigured__({ files: { 'a.md': '' } });
		const plugin = new SecretParcelPlugin(app as never, manifest as never);
		plugin.pro = fakePro(false) as never;
		const tab = new SecretParcelSettingTab(app as never, plugin);
		tab.display();
		expect(tab.containerEl.textContent).toContain(PRO_VALUE_HEADLINE);
		expect(tab.containerEl.textContent).toContain(PRO_VALUE_ACTIVATION_NOTE);

		const primary = tab.containerEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta-primary');
		expect(primary?.getAttribute('href')).toBe(PRO_SPONSOR_CHECKOUT_URL);
		expect(primary?.textContent).toBe(PRO_VALUE_PRIMARY_CTA_TEXT);

		const compare = tab.containerEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta');
		expect(compare?.getAttribute('href')).toBe('https://notemods.com/pro/go?p=secret-parcel&s=settings');
		expect(compare?.textContent).toBe(PRO_VALUE_CTA_TEXT);

		const brat = tab.containerEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-brat');
		expect(brat?.textContent).toBe(PRO_BRAT_CTA_TEXT);

		const features = tab.containerEl.querySelectorAll('ul.pf-pro-value-card-features li');
		expect(features.length).toBe(3);

		plugin.pro = fakePro(true) as never;
		tab.display();
		expect(tab.containerEl.querySelector('a.pf-pro-value-card-cta')).toBeNull();
		expect(tab.containerEl.querySelector('a.pf-pro-value-card-cta-primary')).toBeNull();
	});
});
