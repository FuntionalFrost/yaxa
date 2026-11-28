import { describe, it, expect } from 'vitest';
import { createRawSnippet } from 'svelte';
import { renderComponent } from '#lib/testing/index.js';
import {
	AiChat,
	AiThought,
	AiToolCall,
	PromptBar,
	FAQ,
	FeatureGrid,
	Testimonials,
	BarChart,
	DonutChart,
	LineChart,
	Chip,
	Kbd,
	Link,
	Logo,
	Meter,
	Skeleton,
	CodeBlock,
	CodeDiff,
	Timeline,
	Tree,
	Terminal,
	Carousel,
	SortableList,
	VirtualList,
	NotificationCenter,
	LegalDocument,
	PricingCard,
	PricingTable,
	SubscriptionCard,
	OrgSwitcher,
	Gate,
	UserMenu,
	ThemeStudio
} from '#lib/index.js';

const textSnippet = (text: string) =>
	createRawSnippet(() => ({
		render: () => `<span>${text}</span>`
	}));

function expectSlotClass(root: ParentNode, slot: string, expectedClass: string) {
	const el = root.querySelector(`[data-slot="${slot}"]`);
	expect(el, `Missing [data-slot="${slot}"]`).not.toBeNull();
	expect(el?.getAttribute('class') ?? '').toContain(expectedClass);
}

describe('Long-Tail Component data-slot & ui Slot Overrides', () => {
	it('renders AI, Blocks, Charts, Legal & Theme slots with ui overrides', () => {
		const aiChat = renderComponent(AiChat, {
			messages: [{ id: '1', role: 'user', content: 'Hi' }],
			header: textSnippet('Chat Header'),
			footer: textSnippet('Chat Footer'),
			ui: {
				root: 'ui-ac-root',
				header: 'ui-ac-hdr',
				messages: 'ui-ac-msgs',
				message: 'ui-ac-msg',
				bubble: 'ui-ac-bbl',
				footer: 'ui-ac-ftr'
			}
		});
		expectSlotClass(aiChat.target, 'root', 'ui-ac-root');
		expectSlotClass(aiChat.target, 'header', 'ui-ac-hdr');
		expectSlotClass(aiChat.target, 'messages', 'ui-ac-msgs');
		expectSlotClass(aiChat.target, 'message', 'ui-ac-msg');
		expectSlotClass(aiChat.target, 'bubble', 'ui-ac-bbl');
		expectSlotClass(aiChat.target, 'footer', 'ui-ac-ftr');
		aiChat.cleanup();

		const aiThought = renderComponent(AiThought, {
			open: true,
			steps: ['Analyze AST', 'Emit plan'],
			ui: { root: 'ui-at-root', trigger: 'ui-at-trig', content: 'ui-at-cnt' }
		});
		expectSlotClass(aiThought.target, 'root', 'ui-at-root');
		expectSlotClass(aiThought.target, 'trigger', 'ui-at-trig');
		expectSlotClass(aiThought.target, 'content', 'ui-at-cnt');
		aiThought.cleanup();

		const aiTool = renderComponent(AiToolCall, {
			name: 'search_docs',
			status: 'success',
			ui: { root: 'ui-atc-root', trigger: 'ui-atc-trig', status: 'ui-atc-st' }
		});
		expectSlotClass(aiTool.target, 'root', 'ui-atc-root');
		expectSlotClass(aiTool.target, 'trigger', 'ui-atc-trig');
		expectSlotClass(aiTool.target, 'status', 'ui-atc-st');
		aiTool.cleanup();

		const promptBar = renderComponent(PromptBar, {
			value: 'Hello',
			ui: { root: 'ui-pb-root', container: 'ui-pb-cnt', input: 'ui-pb-inp', submit: 'ui-pb-sub' }
		});
		expectSlotClass(promptBar.target, 'root', 'ui-pb-root');
		expectSlotClass(promptBar.target, 'container', 'ui-pb-cnt');
		expectSlotClass(promptBar.target, 'input', 'ui-pb-inp');
		expectSlotClass(promptBar.target, 'submit', 'ui-pb-sub');
		promptBar.cleanup();

		const faq = renderComponent(FAQ, {
			title: 'FAQ',
			description: 'Common answers',
			items: [{ id: 'f1', question: 'Works?', answer: 'Yes', category: 'General' }],
			ui: { root: 'ui-faq-root', header: 'ui-faq-hdr', list: 'ui-faq-list', item: 'ui-faq-item' }
		});
		expectSlotClass(faq.target, 'root', 'ui-faq-root');
		expectSlotClass(faq.target, 'header', 'ui-faq-hdr');
		expectSlotClass(faq.target, 'list', 'ui-faq-list');
		expectSlotClass(faq.target, 'item', 'ui-faq-item');
		faq.cleanup();

		const feat = renderComponent(FeatureGrid, {
			title: 'Features',
			features: [{ id: 'feat1', title: 'Fast', description: 'Runes', icon: 'bolt' }],
			ui: { root: 'ui-fg-root', grid: 'ui-fg-grid', item: 'ui-fg-item' }
		});
		expectSlotClass(feat.target, 'root', 'ui-fg-root');
		expectSlotClass(feat.target, 'grid', 'ui-fg-grid');
		expectSlotClass(feat.target, 'item', 'ui-fg-item');
		feat.cleanup();

		const testm = renderComponent(Testimonials, {
			title: 'Love',
			items: [{ id: 't1', quote: 'Great lib', author: 'Alex' }],
			ui: { root: 'ui-tm-root', grid: 'ui-tm-grid', quote: 'ui-tm-quote' }
		});
		expectSlotClass(testm.target, 'root', 'ui-tm-root');
		expectSlotClass(testm.target, 'grid', 'ui-tm-grid');
		expectSlotClass(testm.target, 'quote', 'ui-tm-quote');
		testm.cleanup();

		const bar = renderComponent(BarChart, {
			data: [{ label: 'Jan', sales: 10 }],
			series: [{ key: 'sales', label: 'Sales' }],
			ui: { root: 'ui-bc-root', svg: 'ui-bc-svg', legend: 'ui-bc-leg' }
		});
		expectSlotClass(bar.target, 'root', 'ui-bc-root');
		expectSlotClass(bar.target, 'svg', 'ui-bc-svg');
		expectSlotClass(bar.target, 'legend', 'ui-bc-leg');
		bar.cleanup();

		const donut = renderComponent(DonutChart, {
			data: [{ label: 'Direct', value: 60 }],
			centerLabel: '100%',
			ui: { root: 'ui-dc-root', svg: 'ui-dc-svg', center: 'ui-dc-ctr', legend: 'ui-dc-leg' }
		});
		expectSlotClass(donut.target, 'root', 'ui-dc-root');
		expectSlotClass(donut.target, 'svg', 'ui-dc-svg');
		expectSlotClass(donut.target, 'center', 'ui-dc-ctr');
		expectSlotClass(donut.target, 'legend', 'ui-dc-leg');
		donut.cleanup();

		const line = renderComponent(LineChart, {
			data: [
				{ label: 'Jan', users: 10 },
				{ label: 'Feb', users: 20 }
			],
			series: [{ key: 'users', label: 'Users' }],
			ui: { root: 'ui-lc-root', svg: 'ui-lc-svg', legend: 'ui-lc-leg' }
		});
		expectSlotClass(line.target, 'root', 'ui-lc-root');
		expectSlotClass(line.target, 'svg', 'ui-lc-svg');
		expectSlotClass(line.target, 'legend', 'ui-lc-leg');
		line.cleanup();

		const legal = renderComponent(LegalDocument, {
			type: 'privacy',
			customClauses: [{ id: 'c1', title: 'Data', content: 'Minimal data.' }],
			ui: { root: 'ui-ld-root', header: 'ui-ld-hdr', title: 'ui-ld-ttl', content: 'ui-ld-cnt' }
		});
		expectSlotClass(legal.target, 'root', 'ui-ld-root');
		expectSlotClass(legal.target, 'header', 'ui-ld-hdr');
		expectSlotClass(legal.target, 'title', 'ui-ld-ttl');
		expectSlotClass(legal.target, 'content', 'ui-ld-cnt');
		legal.cleanup();

		const studio = renderComponent(ThemeStudio, {
			ui: { root: 'ui-ts-root', grid: 'ui-ts-grid', controls: 'ui-ts-ctl', preview: 'ui-ts-prv' }
		});
		expectSlotClass(studio.target, 'root', 'ui-ts-root');
		expectSlotClass(studio.target, 'grid', 'ui-ts-grid');
		expectSlotClass(studio.target, 'controls', 'ui-ts-ctl');
		expectSlotClass(studio.target, 'preview', 'ui-ts-prv');
		studio.cleanup();
	});

	it('renders remaining Elements slots with ui overrides', () => {
		const carousel = renderComponent(Carousel, {
			items: [{ id: 1, title: 'Slide 1' }],
			item: textSnippet('Slide'),
			ui: { root: 'ui-car-root', viewport: 'ui-car-vp', track: 'ui-car-trk', slide: 'ui-car-sl' }
		});
		expectSlotClass(carousel.target, 'root', 'ui-car-root');
		expectSlotClass(carousel.target, 'viewport', 'ui-car-vp');
		expectSlotClass(carousel.target, 'track', 'ui-car-trk');
		expectSlotClass(carousel.target, 'slide', 'ui-car-sl');
		carousel.cleanup();

		const chip = renderComponent(Chip, {
			text: '3',
			children: textSnippet('Inbox'),
			ui: { root: 'ui-ch-root', badge: 'ui-ch-bdg', text: 'ui-ch-txt' }
		});
		expectSlotClass(chip.target, 'root', 'ui-ch-root');
		expectSlotClass(chip.target, 'badge', 'ui-ch-bdg');
		expectSlotClass(chip.target, 'text', 'ui-ch-txt');
		chip.cleanup();

		const cb = renderComponent(CodeBlock, {
			code: 'const x = 1;',
			filename: 'demo.ts',
			ui: { root: 'ui-cb-root', header: 'ui-cb-hdr', pre: 'ui-cb-pre', code: 'ui-cb-code' }
		});
		expectSlotClass(cb.target, 'root', 'ui-cb-root');
		expectSlotClass(cb.target, 'header', 'ui-cb-hdr');
		expectSlotClass(cb.target, 'pre', 'ui-cb-pre');
		expectSlotClass(cb.target, 'code', 'ui-cb-code');
		cb.cleanup();

		const cd = renderComponent(CodeDiff, {
			original: 'a = 1',
			modified: 'a = 2',
			filename: 'diff.ts',
			ui: { root: 'ui-cd-root', header: 'ui-cd-hdr', body: 'ui-cd-body' }
		});
		expectSlotClass(cd.target, 'root', 'ui-cd-root');
		expectSlotClass(cd.target, 'header', 'ui-cd-hdr');
		expectSlotClass(cd.target, 'body', 'ui-cd-body');
		cd.cleanup();

		const kbd = renderComponent(Kbd, {
			combo: ['meta', 'k'],
			ui: { root: 'ui-kbd-root', key: 'ui-kbd-key' }
		});
		expectSlotClass(kbd.target, 'root', 'ui-kbd-root');
		expectSlotClass(kbd.target, 'key', 'ui-kbd-key');
		kbd.cleanup();

		const link = renderComponent(Link, {
			href: '/docs/intro',
			external: true,
			children: textSnippet('Docs'),
			ui: { root: 'ui-lnk-root' }
		});
		expectSlotClass(link.target, 'root', 'ui-lnk-root');
		link.cleanup();

		const logo = renderComponent(Logo, {
			showText: true,
			text: 'Yaxa',
			ui: { root: 'ui-lgo-root', mark: 'ui-lgo-mrk', text: 'ui-lgo-txt' }
		});
		expectSlotClass(logo.target, 'root', 'ui-lgo-root');
		expectSlotClass(logo.target, 'mark', 'ui-lgo-mrk');
		expectSlotClass(logo.target, 'text', 'ui-lgo-txt');
		logo.cleanup();

		const meter = renderComponent(Meter, {
			label: 'Storage',
			value: 55,
			ui: { root: 'ui-mtr-root', track: 'ui-mtr-trk', indicator: 'ui-mtr-ind' }
		});
		expectSlotClass(meter.target, 'root', 'ui-mtr-root');
		expectSlotClass(meter.target, 'track', 'ui-mtr-trk');
		expectSlotClass(meter.target, 'indicator', 'ui-mtr-ind');
		meter.cleanup();

		const skel = renderComponent(Skeleton, {
			recipe: 'user',
			ui: { root: 'ui-sk-root', avatar: 'ui-sk-av', line: 'ui-sk-ln' }
		});
		expectSlotClass(skel.target, 'root', 'ui-sk-root');
		expectSlotClass(skel.target, 'avatar', 'ui-sk-av');
		expectSlotClass(skel.target, 'line', 'ui-sk-ln');
		skel.cleanup();

		const sort = renderComponent(SortableList, {
			items: [{ id: '1', label: 'First' }],
			item: textSnippet('Row'),
			ui: { root: 'ui-sl-root', item: 'ui-sl-item', content: 'ui-sl-cnt' }
		});
		expectSlotClass(sort.target, 'root', 'ui-sl-root');
		expectSlotClass(sort.target, 'item', 'ui-sl-item');
		expectSlotClass(sort.target, 'content', 'ui-sl-cnt');
		sort.cleanup();

		const term = renderComponent(Terminal, {
			lines: [{ command: 'pnpm test', output: 'ok' }],
			ui: { root: 'ui-trm-root', header: 'ui-trm-hdr', body: 'ui-trm-body' }
		});
		expectSlotClass(term.target, 'root', 'ui-trm-root');
		expectSlotClass(term.target, 'header', 'ui-trm-hdr');
		expectSlotClass(term.target, 'body', 'ui-trm-body');
		term.cleanup();

		const tl = renderComponent(Timeline, {
			items: [{ id: '1', title: 'Released', description: 'v2.11' }],
			ui: { root: 'ui-tl-root', item: 'ui-tl-item', title: 'ui-tl-ttl' }
		});
		expectSlotClass(tl.target, 'root', 'ui-tl-root');
		expectSlotClass(tl.target, 'item', 'ui-tl-item');
		expectSlotClass(tl.target, 'title', 'ui-tl-ttl');
		tl.cleanup();

		const tree = renderComponent(Tree, {
			items: [{ id: 'src', label: 'src', children: [{ id: 'app', label: 'app.ts' }] }],
			ui: { root: 'ui-tr-root', list: 'ui-tr-lst', item: 'ui-tr-itm', label: 'ui-tr-lbl' }
		});
		expectSlotClass(tree.target, 'root', 'ui-tr-root');
		expectSlotClass(tree.target, 'list', 'ui-tr-lst');
		expectSlotClass(tree.target, 'item', 'ui-tr-itm');
		expectSlotClass(tree.target, 'label', 'ui-tr-lbl');
		tree.cleanup();

		const vlist = renderComponent(VirtualList, {
			items: ['Row A', 'Row B'],
			itemHeight: 32,
			height: 160,
			children: textSnippet('Item'),
			ui: { root: 'ui-vl-root', spacer: 'ui-vl-spc', row: 'ui-vl-row' }
		});
		expectSlotClass(vlist.target, 'root', 'ui-vl-root');
		expectSlotClass(vlist.target, 'spacer', 'ui-vl-spc');
		expectSlotClass(vlist.target, 'row', 'ui-vl-row');
		vlist.cleanup();
	});

	it('renders NotificationCenter & non-auth SaaS slots with ui overrides', () => {
		const notif = renderComponent(NotificationCenter, {
			notifications: [],
			ui: { root: 'ui-nc-root', trigger: 'ui-nc-trig' }
		});
		expectSlotClass(notif.target, 'root', 'ui-nc-root');
		expectSlotClass(notif.target, 'trigger', 'ui-nc-trig');
		notif.cleanup();

		const gate = renderComponent(Gate, {
			requiredPlan: 'enterprise',
			fallback: textSnippet('Locked'),
			children: textSnippet('Secret'),
			ui: { root: 'ui-gt-root', fallback: 'ui-gt-fb' }
		});
		expectSlotClass(gate.target, 'root', 'ui-gt-root');
		expectSlotClass(gate.target, 'fallback', 'ui-gt-fb');
		gate.cleanup();

		const org = renderComponent(OrgSwitcher, {
			orgs: [{ id: 'o1', name: 'Acme Corp', plan: 'pro' }],
			ui: { root: 'ui-org-root', trigger: 'ui-org-trig' }
		});
		expectSlotClass(org.target, 'root', 'ui-org-root');
		expectSlotClass(org.target, 'trigger', 'ui-org-trig');
		org.cleanup();

		const pcard = renderComponent(PricingCard, {
			name: 'Pro',
			description: 'For teams',
			price: 29,
			features: ['Unlimited apps'],
			ui: {
				root: 'ui-pc-root',
				title: 'ui-pc-ttl',
				price: 'ui-pc-prc',
				features: 'ui-pc-feat'
			}
		});
		expectSlotClass(pcard.target, 'root', 'ui-pc-root');
		expectSlotClass(pcard.target, 'title', 'ui-pc-ttl');
		expectSlotClass(pcard.target, 'price', 'ui-pc-prc');
		expectSlotClass(pcard.target, 'features', 'ui-pc-feat');
		pcard.cleanup();

		const ptable = renderComponent(PricingTable, {
			ui: { root: 'ui-pt-root', toggleWrapper: 'ui-pt-tw', grid: 'ui-pt-grid' }
		});
		expectSlotClass(ptable.target, 'root', 'ui-pt-root');
		expectSlotClass(ptable.target, 'toggleWrapper', 'ui-pt-tw');
		expectSlotClass(ptable.target, 'grid', 'ui-pt-grid');
		ptable.cleanup();

		const sub = renderComponent(SubscriptionCard, {
			ui: {
				root: 'ui-sc-root',
				title: 'ui-sc-ttl',
				details: 'ui-sc-det',
				detailItem: 'ui-sc-di'
			}
		});
		expectSlotClass(sub.target, 'root', 'ui-sc-root');
		expectSlotClass(sub.target, 'title', 'ui-sc-ttl');
		expectSlotClass(sub.target, 'details', 'ui-sc-det');
		expectSlotClass(sub.target, 'detailItem', 'ui-sc-di');
		sub.cleanup();

		const umenu = renderComponent(UserMenu, {
			user: { name: 'Ada', email: 'ada@example.com' },
			ui: { root: 'ui-um-root' }
		});
		expectSlotClass(umenu.target, 'root', 'ui-um-root');
		umenu.cleanup();
	});
});
