import { describe, it, expect } from 'vitest';
import { createRawSnippet } from 'svelte';
import { renderComponent } from '#lib/testing/index.js';
import {
	Spinner,
	Button,
	Badge,
	Avatar,
	ButtonGroup,
	AvatarGroup,
	Progress,
	EmptyState,
	MetricCard,
	DataTable,
	FormField,
	Select,
	Textarea,
	Combobox,
	MultiSelect,
	NumberInput,
	Container,
	Divider,
	DropdownMenu,
	Pagination,
	Stepper,
	Popover,
	Toast,
	Slideover,
	ColorPicker,
	DatePicker,
	DateRangePicker,
	Dropzone,
	RadioGroup,
	RichTextEditor,
	Slider,
	ToggleGroup,
	CreditCardInput,
	Form,
	InputOTP,
	PhoneInput,
	DashboardShell,
	Footer,
	Header,
	ResizablePanels,
	Section,
	YaxaApp
} from '#lib/index.js';

const textSnippet = (text: string) =>
	createRawSnippet(() => ({
		render: () => `<span>${text}</span>`
	}));

describe('Core Primitives data-slot & ui Slot Overrides', () => {
	it('renders Element slots and injects custom ui classes', () => {
		const spinner = renderComponent(Spinner, { ui: { root: 'ui-spinner-root' } });
		expect(spinner.target.querySelector('[data-slot="root"]')?.getAttribute('class')).toContain(
			'ui-spinner-root'
		);
		spinner.cleanup();

		const btn = renderComponent(Button, {
			icon: 'check',
			trailingIcon: 'chevron-right',
			ui: {
				root: 'ui-btn-root',
				leadingIcon: 'ui-btn-lead',
				trailingIcon: 'ui-btn-trail'
			},
			children: textSnippet('Save')
		});
		expect(btn.target.querySelector('[data-slot="root"]')?.className).toContain('ui-btn-root');
		expect(btn.target.querySelector('[data-slot="leading-icon"]')?.getAttribute('class')).toContain(
			'ui-btn-lead'
		);
		expect(
			btn.target.querySelector('[data-slot="trailing-icon"]')?.getAttribute('class')
		).toContain('ui-btn-trail');
		btn.cleanup();

		const badge = renderComponent(Badge, {
			dot: true,
			icon: 'star',
			ui: { root: 'ui-badge-root', dot: 'ui-badge-dot', icon: 'ui-badge-icon' },
			children: textSnippet('Pro')
		});
		expect(badge.target.querySelector('[data-slot="root"]')?.className).toContain('ui-badge-root');
		expect(badge.target.querySelector('[data-slot="dot"]')?.className).toContain('ui-badge-dot');
		expect(badge.target.querySelector('[data-slot="icon"]')?.getAttribute('class')).toContain(
			'ui-badge-icon'
		);
		badge.cleanup();

		const avatar = renderComponent(Avatar, {
			alt: 'Jane Doe',
			presence: 'online',
			ui: { root: 'ui-av-root', fallback: 'ui-av-fallback', presence: 'ui-av-presence' }
		});
		expect(avatar.target.querySelector('[data-slot="root"]')?.className).toContain('ui-av-root');
		expect(avatar.target.querySelector('[data-slot="fallback"]')?.className).toContain(
			'ui-av-fallback'
		);
		expect(avatar.target.querySelector('[data-slot="presence"]')?.className).toContain(
			'ui-av-presence'
		);
		avatar.cleanup();

		const btnGroup = renderComponent(ButtonGroup, {
			ui: { root: 'ui-btn-group' },
			children: textSnippet('Group')
		});
		expect(btnGroup.target.querySelector('[data-slot="root"]')?.className).toContain(
			'ui-btn-group'
		);
		btnGroup.cleanup();

		const avGroup = renderComponent(AvatarGroup, {
			ui: { root: 'ui-av-group' },
			children: textSnippet('Avatars')
		});
		expect(avGroup.target.querySelector('[data-slot="root"]')?.className).toContain('ui-av-group');
		avGroup.cleanup();

		const progress = renderComponent(Progress, {
			value: 45,
			ui: { root: 'ui-prog-root', indicator: 'ui-prog-ind' }
		});
		expect(progress.target.querySelector('[data-slot="root"]')?.className).toContain(
			'ui-prog-root'
		);
		expect(progress.target.querySelector('[data-slot="indicator"]')?.className).toContain(
			'ui-prog-ind'
		);
		progress.cleanup();

		const empty = renderComponent(EmptyState, {
			title: 'Empty',
			description: 'Nothing here',
			actions: textSnippet('Action'),
			children: textSnippet('Body'),
			ui: {
				root: 'ui-es-root',
				icon: 'ui-es-icon',
				title: 'ui-es-title',
				description: 'ui-es-desc',
				body: 'ui-es-body',
				actions: 'ui-es-actions'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-es-root'],
			['icon', 'ui-es-icon'],
			['title', 'ui-es-title'],
			['description', 'ui-es-desc'],
			['body', 'ui-es-body'],
			['actions', 'ui-es-actions']
		] as const) {
			expect(empty.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		empty.cleanup();

		const metric = renderComponent(MetricCard, {
			title: 'MRR',
			value: '$12,400',
			change: 14,
			icon: 'bolt',
			sparkline: [10, 20, 30],
			children: textSnippet('Updated now'),
			ui: {
				root: 'ui-mc-root',
				header: 'ui-mc-hdr',
				title: 'ui-mc-title',
				icon: 'ui-mc-icon',
				value: 'ui-mc-val',
				change: 'ui-mc-chg',
				sparkline: 'ui-mc-spk',
				footer: 'ui-mc-ftr'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-mc-root'],
			['header', 'ui-mc-hdr'],
			['title', 'ui-mc-title'],
			['icon', 'ui-mc-icon'],
			['value', 'ui-mc-val'],
			['change', 'ui-mc-chg'],
			['sparkline', 'ui-mc-spk'],
			['footer', 'ui-mc-ftr']
		] as const) {
			expect(metric.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		metric.cleanup();

		const table = renderComponent(DataTable, {
			data: [{ id: '1', name: 'Alpha' }],
			columns: [{ key: 'name', label: 'Name' }],
			showSearch: true,
			pagination: true,
			ui: {
				root: 'ui-dt-root',
				toolbar: 'ui-dt-tb',
				search: 'ui-dt-search',
				wrapper: 'ui-dt-wrap',
				table: 'ui-dt-tbl',
				thead: 'ui-dt-head',
				th: 'ui-dt-th',
				tbody: 'ui-dt-body',
				tr: 'ui-dt-tr',
				td: 'ui-dt-td',
				pagination: 'ui-dt-pg'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-dt-root'],
			['toolbar', 'ui-dt-tb'],
			['search', 'ui-dt-search'],
			['wrapper', 'ui-dt-wrap'],
			['table', 'ui-dt-tbl'],
			['thead', 'ui-dt-head'],
			['th', 'ui-dt-th'],
			['tbody', 'ui-dt-body'],
			['tr', 'ui-dt-tr'],
			['td', 'ui-dt-td'],
			['pagination', 'ui-dt-pg']
		] as const) {
			expect(table.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		table.cleanup();
	});

	it('renders Form slots and injects custom ui classes', () => {
		const field = renderComponent(FormField, {
			name: 'email',
			label: 'Email',
			hint: 'Required',
			description: 'Work email',
			error: 'Invalid email',
			children: textSnippet('Input slot'),
			ui: {
				root: 'ui-ff-root',
				header: 'ui-ff-hdr',
				label: 'ui-ff-lbl',
				hint: 'ui-ff-hint',
				description: 'ui-ff-desc',
				error: 'ui-ff-err'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-ff-root'],
			['header', 'ui-ff-hdr'],
			['label', 'ui-ff-lbl'],
			['hint', 'ui-ff-hint'],
			['description', 'ui-ff-desc'],
			['error', 'ui-ff-err']
		] as const) {
			expect(field.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		field.cleanup();

		const select = renderComponent(Select, {
			icon: 'globe',
			options: [{ value: 'a', label: 'Option A' }],
			ui: {
				root: 'ui-sel-root',
				leading: 'ui-sel-lead',
				base: 'ui-sel-base',
				trailing: 'ui-sel-trail'
			}
		});
		expect(select.target.querySelector('[data-slot="root"]')?.className).toContain('ui-sel-root');
		expect(select.target.querySelector('[data-slot="leading"]')?.className).toContain(
			'ui-sel-lead'
		);
		expect(select.target.querySelector('[data-slot="base"]')?.className).toContain('ui-sel-base');
		expect(select.target.querySelector('[data-slot="trailing"]')?.className).toContain(
			'ui-sel-trail'
		);
		select.cleanup();

		const textarea = renderComponent(Textarea, {
			maxlength: 100,
			showCount: true,
			value: 'hi',
			ui: { root: 'ui-ta-root', base: 'ui-ta-base', count: 'ui-ta-count' }
		});
		expect(textarea.target.querySelector('[data-slot="root"]')?.className).toContain('ui-ta-root');
		expect(textarea.target.querySelector('[data-slot="base"]')?.className).toContain('ui-ta-base');
		expect(textarea.target.querySelector('[data-slot="count"]')?.className).toContain(
			'ui-ta-count'
		);
		textarea.cleanup();

		const combobox = renderComponent(Combobox, {
			options: [{ value: 'sv', label: 'Svelte' }],
			ui: { root: 'ui-cb-root', trigger: 'ui-cb-trig' }
		});
		expect(combobox.target.querySelector('[data-slot="root"]')?.className).toContain('ui-cb-root');
		expect(combobox.target.querySelector('[data-slot="trigger"]')?.className).toContain(
			'ui-cb-trig'
		);
		combobox.cleanup();

		const multi = renderComponent(MultiSelect, {
			options: [{ value: 'a', label: 'Alpha' }],
			values: ['a'],
			ui: { root: 'ui-ms-root', trigger: 'ui-ms-trig', chip: 'ui-ms-chip' }
		});
		expect(multi.target.querySelector('[data-slot="root"]')?.className).toContain('ui-ms-root');
		expect(multi.target.querySelector('[data-slot="chip"]')?.className).toContain('ui-ms-chip');
		expect(multi.target.querySelector('[data-slot="trigger"]')?.className).toContain('ui-ms-trig');
		multi.cleanup();

		const num = renderComponent(NumberInput, {
			value: 5,
			prefix: '$',
			suffix: 'USD',
			ui: {
				root: 'ui-ni-root',
				decrement: 'ui-ni-dec',
				increment: 'ui-ni-inc',
				input: 'ui-ni-in',
				prefix: 'ui-ni-pre',
				suffix: 'ui-ni-suf'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-ni-root'],
			['decrement', 'ui-ni-dec'],
			['increment', 'ui-ni-inc'],
			['input', 'ui-ni-in'],
			['prefix', 'ui-ni-pre'],
			['suffix', 'ui-ni-suf']
		] as const) {
			expect(num.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		num.cleanup();
	});

	it('renders Layout, Navigation & Overlay slots and injects custom ui classes', () => {
		const container = renderComponent(Container, {
			ui: { root: 'ui-cont-root' },
			children: textSnippet('Content')
		});
		expect(container.target.querySelector('[data-slot="root"]')?.className).toContain(
			'ui-cont-root'
		);
		container.cleanup();

		const divider = renderComponent(Divider, {
			label: 'OR',
			ui: { root: 'ui-div-root', line: 'ui-div-line', label: 'ui-div-lbl' }
		});
		expect(divider.target.querySelector('[data-slot="root"]')?.className).toContain('ui-div-root');
		expect(divider.target.querySelector('[data-slot="line"]')?.className).toContain('ui-div-line');
		expect(divider.target.querySelector('[data-slot="label"]')?.className).toContain('ui-div-lbl');
		divider.cleanup();

		const pagination = renderComponent(Pagination, {
			total: 100,
			pageSize: 10,
			page: 5,
			ui: {
				root: 'ui-pg-root',
				prev: 'ui-pg-prev',
				next: 'ui-pg-next',
				page: 'ui-pg-item',
				ellipsis: 'ui-pg-ell'
			}
		});
		expect(pagination.target.querySelector('[data-slot="root"]')?.className).toContain(
			'ui-pg-root'
		);
		expect(pagination.target.querySelector('[data-slot="prev"]')?.className).toContain(
			'ui-pg-prev'
		);
		expect(pagination.target.querySelector('[data-slot="next"]')?.className).toContain(
			'ui-pg-next'
		);
		expect(pagination.target.querySelector('[data-slot="page"]')?.className).toContain(
			'ui-pg-item'
		);
		expect(pagination.target.querySelector('[data-slot="ellipsis"]')?.className).toContain(
			'ui-pg-ell'
		);
		pagination.cleanup();

		const stepper = renderComponent(Stepper, {
			currentStep: 1,
			steps: [
				{ id: '1', title: 'Step 1', description: 'First' },
				{ id: '2', title: 'Step 2', description: 'Second' }
			],
			ui: {
				root: 'ui-st-root',
				step: 'ui-st-step',
				trigger: 'ui-st-trig',
				indicator: 'ui-st-ind',
				label: 'ui-st-lbl',
				title: 'ui-st-ttl',
				description: 'ui-st-dsc',
				connector: 'ui-st-con'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-st-root'],
			['step', 'ui-st-step'],
			['trigger', 'ui-st-trig'],
			['indicator', 'ui-st-ind'],
			['label', 'ui-st-lbl'],
			['title', 'ui-st-ttl'],
			['description', 'ui-st-dsc'],
			['connector', 'ui-st-con']
		] as const) {
			expect(stepper.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		stepper.cleanup();

		const dropdown = renderComponent(DropdownMenu, {
			items: [{ id: '1', label: 'Edit' }],
			ui: { trigger: 'ui-dd-trig' }
		});
		expect(dropdown.target.querySelector('[data-slot="trigger"]')?.className).toContain(
			'ui-dd-trig'
		);
		dropdown.cleanup();

		const popover = renderComponent(Popover, {
			trigger: textSnippet('Open'),
			children: textSnippet('Pop body'),
			ui: { trigger: 'ui-pop-trig' }
		});
		expect(popover.target.querySelector('[data-slot="trigger"]')?.className).toContain(
			'ui-pop-trig'
		);
		popover.cleanup();

		const toastItem = renderComponent(Toast, {
			item: {
				id: 't1',
				title: 'Saved',
				description: 'All good',
				color: 'success',
				variant: 'soft',
				duration: 3000,
				createdAt: 1000,
				remaining: 3000,
				paused: false,
				startedAt: 1000,
				progress: true,
				actions: [{ label: 'Undo', onClick: () => {} }]
			},
			ui: {
				root: 'ui-toast-root',
				icon: 'ui-toast-icon',
				content: 'ui-toast-cnt',
				title: 'ui-toast-ttl',
				description: 'ui-toast-dsc',
				actions: 'ui-toast-act',
				close: 'ui-toast-cls',
				progress: 'ui-toast-prg'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-toast-root'],
			['icon', 'ui-toast-icon'],
			['content', 'ui-toast-cnt'],
			['title', 'ui-toast-ttl'],
			['description', 'ui-toast-dsc'],
			['actions', 'ui-toast-act'],
			['close', 'ui-toast-cls'],
			['progress', 'ui-toast-prg']
		] as const) {
			expect(toastItem.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		toastItem.cleanup();

		const slideover = renderComponent(Slideover, {
			open: false,
			title: 'Settings',
			trigger: textSnippet('Open Slideover'),
			ui: { content: 'ui-so-cnt' }
		});
		expect(slideover.target.textContent).toContain('Open Slideover');
		slideover.cleanup();
	});

	it('renders newly added Form & Layout slots and injects custom ui classes', () => {
		const colorPicker = renderComponent(ColorPicker, {
			inline: true,
			ui: {
				root: 'ui-cp-root',
				swatches: 'ui-cp-swatches',
				swatch: 'ui-cp-swatch',
				input: 'ui-cp-input'
			}
		});
		expect(colorPicker.target.querySelector('[data-slot="root"]')?.className).toContain(
			'ui-cp-root'
		);
		expect(colorPicker.target.querySelector('[data-slot="swatches"]')?.className).toContain(
			'ui-cp-swatches'
		);
		expect(colorPicker.target.querySelector('[data-slot="swatch"]')?.className).toContain(
			'ui-cp-swatch'
		);
		expect(colorPicker.target.querySelector('[data-slot="input"]')?.className).toContain(
			'ui-cp-input'
		);
		colorPicker.cleanup();

		const datePicker = renderComponent(DatePicker, {
			ui: { root: 'ui-dp-root', trigger: 'ui-dp-trig' }
		});
		expect(datePicker.target.querySelector('[data-slot="root"]')?.className).toContain(
			'ui-dp-root'
		);
		expect(datePicker.target.querySelector('[data-slot="trigger"]')?.className).toContain(
			'ui-dp-trig'
		);
		datePicker.cleanup();

		const dateRange = renderComponent(DateRangePicker, {
			ui: { root: 'ui-dr-root', trigger: 'ui-dr-trig' }
		});
		expect(dateRange.target.querySelector('[data-slot="root"]')?.className).toContain('ui-dr-root');
		expect(dateRange.target.querySelector('[data-slot="trigger"]')?.className).toContain(
			'ui-dr-trig'
		);
		dateRange.cleanup();

		const dropzone = renderComponent(Dropzone, {
			files: [new File(['abc'], 'spec.txt', { type: 'text/plain' })],
			ui: {
				root: 'ui-dz-root',
				zone: 'ui-dz-zone',
				icon: 'ui-dz-icon',
				label: 'ui-dz-label',
				description: 'ui-dz-desc',
				list: 'ui-dz-list',
				item: 'ui-dz-item'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-dz-root'],
			['zone', 'ui-dz-zone'],
			['icon', 'ui-dz-icon'],
			['label', 'ui-dz-label'],
			['description', 'ui-dz-desc'],
			['list', 'ui-dz-list'],
			['item', 'ui-dz-item']
		] as const) {
			expect(dropzone.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		dropzone.cleanup();

		const radio = renderComponent(RadioGroup, {
			options: [{ value: 'a', label: 'Option A', description: 'First choice' }],
			ui: {
				root: 'ui-rg-root',
				item: 'ui-rg-item',
				indicator: 'ui-rg-ind',
				label: 'ui-rg-lbl',
				description: 'ui-rg-desc'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-rg-root'],
			['item', 'ui-rg-item'],
			['indicator', 'ui-rg-ind'],
			['label', 'ui-rg-lbl'],
			['description', 'ui-rg-desc']
		] as const) {
			expect(radio.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		radio.cleanup();

		const rte = renderComponent(RichTextEditor, {
			ui: { root: 'ui-rte-root', toolbar: 'ui-rte-tb', editor: 'ui-rte-ed' }
		});
		expect(rte.target.querySelector('[data-slot="root"]')?.className).toContain('ui-rte-root');
		expect(rte.target.querySelector('[data-slot="toolbar"]')?.className).toContain('ui-rte-tb');
		expect(rte.target.querySelector('[data-slot="editor"]')?.className).toContain('ui-rte-ed');
		rte.cleanup();

		const slider = renderComponent(Slider, {
			ui: { root: 'ui-sl-root', input: 'ui-sl-input' }
		});
		expect(slider.target.querySelector('[data-slot="root"]')?.className).toContain('ui-sl-root');
		expect(slider.target.querySelector('[data-slot="input"]')?.className).toContain('ui-sl-input');
		slider.cleanup();

		const tg = renderComponent(ToggleGroup, {
			items: ['One', 'Two'],
			ui: { root: 'ui-tg-root', item: 'ui-tg-item' }
		});
		expect(tg.target.querySelector('[data-slot="root"]')?.className).toContain('ui-tg-root');
		expect(tg.target.querySelector('[data-slot="item"]')?.className).toContain('ui-tg-item');
		tg.cleanup();

		const cc = renderComponent(CreditCardInput, {
			ui: {
				root: 'ui-cc-root',
				field: 'ui-cc-field',
				label: 'ui-cc-lbl',
				input: 'ui-cc-inp',
				brand: 'ui-cc-brand',
				row: 'ui-cc-row'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-cc-root'],
			['field', 'ui-cc-field'],
			['label', 'ui-cc-lbl'],
			['input', 'ui-cc-inp'],
			['brand', 'ui-cc-brand'],
			['row', 'ui-cc-row']
		] as const) {
			expect(cc.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		cc.cleanup();

		const form = renderComponent(Form, {
			ui: { root: 'ui-form-root' },
			children: textSnippet('Fields')
		});
		expect(form.target.querySelector('[data-slot="root"]')?.className).toContain('ui-form-root');
		form.cleanup();

		const otp = renderComponent(InputOTP, {
			ui: { root: 'ui-otp-root', input: 'ui-otp-inp', separator: 'ui-otp-sep' }
		});
		expect(otp.target.querySelector('[data-slot="root"]')?.className).toContain('ui-otp-root');
		expect(otp.target.querySelector('[data-slot="input"]')?.className).toContain('ui-otp-inp');
		expect(otp.target.querySelector('[data-slot="separator"]')?.className).toContain('ui-otp-sep');
		otp.cleanup();

		const phone = renderComponent(PhoneInput, {
			ui: { root: 'ui-ph-root', trigger: 'ui-ph-trig', input: 'ui-ph-inp' }
		});
		expect(phone.target.querySelector('[data-slot="root"]')?.className).toContain('ui-ph-root');
		expect(phone.target.querySelector('[data-slot="trigger"]')?.className).toContain('ui-ph-trig');
		expect(phone.target.querySelector('[data-slot="input"]')?.className).toContain('ui-ph-inp');
		phone.cleanup();

		const dash = renderComponent(DashboardShell, {
			ui: {
				root: 'ui-ds-root',
				sidebar: 'ui-ds-side',
				brand: 'ui-ds-brand',
				navigation: 'ui-ds-nav',
				main: 'ui-ds-main',
				topbar: 'ui-ds-top',
				content: 'ui-ds-cnt'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-ds-root'],
			['sidebar', 'ui-ds-side'],
			['brand', 'ui-ds-brand'],
			['navigation', 'ui-ds-nav'],
			['main', 'ui-ds-main'],
			['topbar', 'ui-ds-top'],
			['content', 'ui-ds-cnt']
		] as const) {
			expect(dash.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		dash.cleanup();

		const footer = renderComponent(Footer, {
			ui: {
				root: 'ui-ft-root',
				container: 'ui-ft-cnt',
				grid: 'ui-ft-grid',
				brand: 'ui-ft-brand',
				column: 'ui-ft-col',
				heading: 'ui-ft-head'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-ft-root'],
			['container', 'ui-ft-cnt'],
			['grid', 'ui-ft-grid'],
			['brand', 'ui-ft-brand'],
			['column', 'ui-ft-col'],
			['heading', 'ui-ft-head']
		] as const) {
			expect(footer.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		footer.cleanup();

		const header = renderComponent(Header, {
			ui: {
				root: 'ui-hd-root',
				inner: 'ui-hd-inner',
				brand: 'ui-hd-brand',
				nav: 'ui-hd-nav',
				actions: 'ui-hd-actions'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-hd-root'],
			['inner', 'ui-hd-inner'],
			['brand', 'ui-hd-brand'],
			['nav', 'ui-hd-nav'],
			['actions', 'ui-hd-actions']
		] as const) {
			expect(header.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		header.cleanup();

		const panels = renderComponent(ResizablePanels, {
			ui: {
				root: 'ui-rp-root',
				first: 'ui-rp-first',
				handle: 'ui-rp-handle',
				grip: 'ui-rp-grip',
				second: 'ui-rp-second'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-rp-root'],
			['first', 'ui-rp-first'],
			['handle', 'ui-rp-handle'],
			['grip', 'ui-rp-grip'],
			['second', 'ui-rp-second']
		] as const) {
			expect(panels.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		panels.cleanup();

		const section = renderComponent(Section, {
			badge: 'New',
			title: 'Features',
			description: 'Built for speed',
			ui: {
				root: 'ui-sec-root',
				header: 'ui-sec-head',
				badge: 'ui-sec-badge',
				title: 'ui-sec-title',
				description: 'ui-sec-desc'
			}
		});
		for (const [slot, cls] of [
			['root', 'ui-sec-root'],
			['header', 'ui-sec-head'],
			['badge', 'ui-sec-badge'],
			['title', 'ui-sec-title'],
			['description', 'ui-sec-desc']
		] as const) {
			expect(section.target.querySelector(`[data-slot="${slot}"]`)?.className).toContain(cls);
		}
		section.cleanup();

		const yaxaApp = renderComponent(YaxaApp, {
			enableDefaultSeo: false,
			ui: { yaxaApp: { root: 'ui-yaxa-app-root' } }
		});
		expect(yaxaApp.target.querySelector('[data-slot="root"]')?.className).toContain(
			'ui-yaxa-app-root'
		);
		yaxaApp.cleanup();
	});
});
