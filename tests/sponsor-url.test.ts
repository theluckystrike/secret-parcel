// s1113a L1: the own adapter of secret-parcel must open the NoteMods $15 one-time tier, like the shared license package.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App, Setting } from 'obsidian-test-mocks/obsidian';
import manifest from '../manifest.json';
import { SPONSORS } from '../src/pro';
import { createGitHubSponsors, fillGetProSetting, showProNotice } from '../src/sponsors-adapter';

const WANT = 'https://github.com/sponsors/theluckystrike/sponsorships?tier_id=690565&frequency=one-time&metadata_source=secret-parcel-all';
const UI = { proSummary: 'Pro adds saved export profiles.', priceText: 'Sponsor $29 once or $9 a month.' };

function manager() {
	const app = App.createConfigured__({ files: {} });
	return createGitHubSponsors(app as never, manifest.id, SPONSORS, { register: () => undefined });
}

describe('secret-parcel Sponsor URL', () => {
	afterEach(() => vi.restoreAllMocks());

	it('the Get pro row opens the $29 one-time, $9 monthly, tools, and starter vault links', () => {
		expect(manifest.id).toBe('secret-parcel');
		const pro = manager();
		const open = vi.spyOn(window, 'open').mockImplementation(() => null);
		const setting = new Setting(document.createElement('div'));
		fillGetProSetting(setting as never, pro, UI);
		const buttons = Array.from(setting.controlEl.querySelectorAll('button'));
		expect(buttons.map((b) => b.textContent)).toEqual(['Sponsor $29 once', 'Sponsor $9/mo', 'Free tools', 'Starter vault']);
		for (const b of buttons) b.click();
		expect(open.mock.calls).toEqual([
			[WANT],
			['https://github.com/sponsors/theluckystrike/sponsorships?tier_id=690564&frequency=recurring&metadata_source=secret-parcel-all'],
			['https://notemods.com/tools/'],
			['https://notemods.com/starter-vault/'],
		]);
	});

	it('the Pro notice button opens the same URL', () => {
		const pro = manager();
		const open = vi.spyOn(window, 'open').mockImplementation(() => null);
		const g = globalThis as unknown as { createFragment: (cb: (f: DocumentFragment) => void) => DocumentFragment };
		const real = g.createFragment;
		const made: DocumentFragment[] = [];
		vi.spyOn(g, 'createFragment').mockImplementation((cb) => {
			const f = real(cb);
			made.push(f);
			return f;
		});
		expect(showProNotice(pro, 'Backups are part of Pro.')).not.toBeNull();
		const button = made.at(-1)?.querySelector('button.pf-pro-notice-sponsor') as HTMLButtonElement | null | undefined;
		expect(button?.textContent).toBe('Sponsor on GitHub');
		button?.click();
		expect(open.mock.calls).toEqual([[WANT]]);
	});
});
