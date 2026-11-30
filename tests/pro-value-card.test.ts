import { describe, expect, it } from 'vitest';
import { App } from 'obsidian-test-mocks/obsidian';
import { PRO_VALUE_HEADLINE } from '../src/license/github-obsidian';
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
		const link = tab.containerEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta');
		expect(link?.getAttribute('href')).toBe('https://notemods.com/pro/go?p=secret-parcel&s=settings');

		plugin.pro = fakePro(true) as never;
		tab.display();
		expect(tab.containerEl.querySelector('a.pf-pro-value-card-cta')).toBeNull();
	});
});
