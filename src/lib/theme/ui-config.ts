import { getContext, setContext } from 'svelte';
import { cn } from '#lib/utils/cn.js';

import type { AiChatSlots } from '#lib/components/ai/AiChat.svelte';
import type { AiThoughtSlots } from '#lib/components/ai/AiThought.svelte';
import type { AiToolCallSlots } from '#lib/components/ai/AiToolCall.svelte';
import type { PromptBarSlots } from '#lib/components/ai/PromptBar.svelte';

import type { FAQSlots } from '#lib/components/blocks/FAQ.svelte';
import type { FeatureGridSlots } from '#lib/components/blocks/FeatureGrid.svelte';
import type { TestimonialsSlots } from '#lib/components/blocks/Testimonials.svelte';

import type { AreaChartSlots } from '#lib/components/charts/AreaChart.svelte';
import type { BarChartSlots } from '#lib/components/charts/BarChart.svelte';
import type { DonutChartSlots } from '#lib/components/charts/DonutChart.svelte';
import type { LineChartSlots } from '#lib/components/charts/LineChart.svelte';
import type { RadarChartSlots } from '#lib/components/charts/RadarChart.svelte';
import type { SparklineSlots } from '#lib/components/charts/Sparkline.svelte';

import type { CalloutSlots } from '#lib/components/content/Callout.svelte';
import type { CodeGroupSlots } from '#lib/components/content/CodeGroup.svelte';
import type { CollapsibleSlots } from '#lib/components/content/Collapsible.svelte';
import type { MarkdownSlots } from '#lib/components/content/Markdown.svelte';
import type { StepsSlots } from '#lib/components/content/Steps.svelte';

import type { AvatarSlots } from '#lib/components/elements/Avatar.svelte';
import type { AvatarGroupSlots } from '#lib/components/elements/AvatarGroup.svelte';
import type { BadgeSlots } from '#lib/components/elements/Badge.svelte';
import type { ButtonSlots } from '#lib/components/elements/Button.svelte';
import type { ButtonGroupSlots } from '#lib/components/elements/ButtonGroup.svelte';
import type { CalendarSlots } from '#lib/components/elements/Calendar.svelte';
import type { CarouselSlots } from '#lib/components/elements/Carousel.svelte';
import type { ChipSlots } from '#lib/components/elements/Chip.svelte';
import type { CodeBlockSlots } from '#lib/components/elements/CodeBlock.svelte';
import type { CodeDiffSlots } from '#lib/components/elements/CodeDiff.svelte';
import type { CopyButtonSlots } from '#lib/components/elements/CopyButton.svelte';
import type { DataTableSlots } from '#lib/components/elements/DataTable.svelte';
import type { EmptyStateSlots } from '#lib/components/elements/EmptyState.svelte';
import type { IconSlots } from '#lib/components/elements/Icon.svelte';
import type { KanbanBoardSlots } from '#lib/components/elements/KanbanBoard.svelte';
import type { KbdSlots } from '#lib/components/elements/Kbd.svelte';
import type { LinkSlots } from '#lib/components/elements/Link.svelte';
import type { LogoSlots } from '#lib/components/elements/Logo.svelte';
import type { MarqueeSlots } from '#lib/components/elements/Marquee.svelte';
import type { MeterSlots } from '#lib/components/elements/Meter.svelte';
import type { MetricCardSlots } from '#lib/components/elements/MetricCard.svelte';
import type { ProgressSlots } from '#lib/components/elements/Progress.svelte';
import type { ScrollAreaSlots } from '#lib/components/elements/ScrollArea.svelte';
import type { SkeletonSlots } from '#lib/components/elements/Skeleton.svelte';
import type { SortableListSlots } from '#lib/components/elements/SortableList.svelte';
import type { SpinnerSlots } from '#lib/components/elements/Spinner.svelte';
import type { TerminalSlots } from '#lib/components/elements/Terminal.svelte';
import type { TimelineSlots } from '#lib/components/elements/Timeline.svelte';
import type { TreeSlots } from '#lib/components/elements/Tree.svelte';
import type { VirtualListSlots } from '#lib/components/elements/VirtualList.svelte';

import type { CheckboxSlots } from '#lib/components/forms/Checkbox.svelte';
import type { ColorPickerSlots } from '#lib/components/forms/ColorPicker.svelte';
import type { ComboboxSlots } from '#lib/components/forms/Combobox.svelte';
import type { CreditCardInputSlots } from '#lib/components/forms/CreditCardInput.svelte';
import type { DatePickerSlots } from '#lib/components/forms/DatePicker.svelte';
import type { DateRangePickerSlots } from '#lib/components/forms/DateRangePicker.svelte';
import type { DropzoneSlots } from '#lib/components/forms/Dropzone.svelte';
import type { FormSlots } from '#lib/components/forms/Form.svelte';
import type { FormFieldSlots } from '#lib/components/forms/FormField.svelte';
import type { InputSlots } from '#lib/components/forms/Input.svelte';
import type { InputOTPSlots } from '#lib/components/forms/InputOTP.svelte';
import type { InputTagsSlots } from '#lib/components/forms/InputTags.svelte';
import type { MultiSelectSlots } from '#lib/components/forms/MultiSelect.svelte';
import type { NumberInputSlots } from '#lib/components/forms/NumberInput.svelte';
import type { PhoneInputSlots } from '#lib/components/forms/PhoneInput.svelte';
import type { RadioGroupSlots } from '#lib/components/forms/RadioGroup.svelte';
import type { RichTextEditorSlots } from '#lib/components/forms/RichTextEditor.svelte';
import type { SelectSlots } from '#lib/components/forms/Select.svelte';
import type { SliderSlots } from '#lib/components/forms/Slider.svelte';
import type { SwitchSlots } from '#lib/components/forms/Switch.svelte';
import type { TextareaSlots } from '#lib/components/forms/Textarea.svelte';
import type { ToggleGroupSlots } from '#lib/components/forms/ToggleGroup.svelte';

import type { CardSlots } from '#lib/components/layout/Card.svelte';
import type { ContainerSlots } from '#lib/components/layout/Container.svelte';
import type { DashboardShellSlots } from '#lib/components/layout/DashboardShell.svelte';
import type { DividerSlots } from '#lib/components/layout/Divider.svelte';
import type { FooterSlots } from '#lib/components/layout/Footer.svelte';
import type { HeaderSlots } from '#lib/components/layout/Header.svelte';
import type { ResizablePanelsSlots } from '#lib/components/layout/ResizablePanels.svelte';
import type { SectionSlots } from '#lib/components/layout/Section.svelte';
import type { YaxaAppSlots } from '#lib/components/layout/YaxaApp.svelte';

import type { BreadcrumbSlots } from '#lib/components/navigation/Breadcrumb.svelte';
import type { CommandPaletteSlots } from '#lib/components/navigation/CommandPalette.svelte';
import type { DropdownMenuSlots } from '#lib/components/navigation/DropdownMenu.svelte';
import type { NavigationMenuSlots } from '#lib/components/navigation/NavigationMenu.svelte';
import type { PaginationSlots } from '#lib/components/navigation/Pagination.svelte';
import type { StepperSlots } from '#lib/components/navigation/Stepper.svelte';
import type { TabsSlots } from '#lib/components/navigation/Tabs.svelte';

import type { LegalDocumentSlots } from '#lib/components/legal/LegalDocument.svelte';

import type { AccordionSlots } from '#lib/components/overlays/Accordion.svelte';
import type { ActionBarSlots } from '#lib/components/overlays/ActionBar.svelte';
import type { AlertSlots } from '#lib/components/overlays/Alert.svelte';
import type { BannerSlots } from '#lib/components/overlays/Banner.svelte';
import type { ContextMenuSlots } from '#lib/components/overlays/ContextMenu.svelte';
import type { DrawerSlots } from '#lib/components/overlays/Drawer.svelte';
import type { ModalSlots } from '#lib/components/overlays/Modal.svelte';
import type { NotificationCenterSlots } from '#lib/components/overlays/NotificationCenter.svelte';
import type { PopoverSlots } from '#lib/components/overlays/Popover.svelte';
import type { SlideoverSlots } from '#lib/components/overlays/Slideover.svelte';
import type { ToastSlots } from '#lib/components/overlays/Toast.svelte';
import type { ToasterSlots } from '#lib/components/overlays/Toaster.svelte';
import type { TooltipSlots } from '#lib/components/overlays/Tooltip.svelte';
import type { TourSlots } from '#lib/components/overlays/Tour.svelte';

import type { AuthCardSlots } from '#lib/components/saas/AuthCard.svelte';
import type { GateSlots } from '#lib/components/saas/Gate.svelte';
import type { OrgSwitcherSlots } from '#lib/components/saas/OrgSwitcher.svelte';
import type { PasskeyUiSlots } from '#lib/components/saas/PasskeyUI.svelte';
import type { PricingCardSlots } from '#lib/components/saas/PricingCard.svelte';
import type { PricingTableSlots } from '#lib/components/saas/PricingTable.svelte';
import type { ResetPasswordCardSlots } from '#lib/components/saas/ResetPasswordCard.svelte';
import type { SignInCardSlots } from '#lib/components/saas/SignInCard.svelte';
import type { SignUpCardSlots } from '#lib/components/saas/SignUpCard.svelte';
import type { SubscriptionCardSlots } from '#lib/components/saas/SubscriptionCard.svelte';
import type { TwoFactorModalSlots } from '#lib/components/saas/TwoFactorModal.svelte';
import type { UserMenuSlots } from '#lib/components/saas/UserMenu.svelte';

import type { ThemeStudioSlots } from '#lib/components/theme/ThemeStudio.svelte';

export type UiSlotMap = Record<string, string | undefined>;

/**
 * Global component slot class defaults, passed to `<YaxaApp ui={...}>` or `setYaxaUiConfig(...)`.
 */
export interface YaxaUiConfig {
	// AI
	aiChat?: AiChatSlots;
	aiThought?: AiThoughtSlots;
	aiToolCall?: AiToolCallSlots;
	promptBar?: PromptBarSlots;

	// Blocks
	faq?: FAQSlots;
	featureGrid?: FeatureGridSlots;
	testimonials?: TestimonialsSlots;

	// Elements
	avatar?: AvatarSlots;
	avatarGroup?: AvatarGroupSlots;
	badge?: BadgeSlots;
	button?: ButtonSlots;
	buttonGroup?: ButtonGroupSlots;
	calendar?: Partial<Record<CalendarSlots, string>>;
	carousel?: CarouselSlots;
	chip?: ChipSlots;
	codeBlock?: CodeBlockSlots;
	codeDiff?: CodeDiffSlots;
	copyButton?: Partial<Record<CopyButtonSlots, string>>;
	dataTable?: DataTableSlots;
	emptyState?: EmptyStateSlots;
	icon?: IconSlots;
	kanbanBoard?: Partial<Record<KanbanBoardSlots, string>>;
	kbd?: KbdSlots;
	link?: LinkSlots;
	logo?: LogoSlots;
	marquee?: Partial<Record<MarqueeSlots, string>>;
	meter?: MeterSlots;
	metricCard?: MetricCardSlots;
	progress?: ProgressSlots;
	scrollArea?: Partial<Record<ScrollAreaSlots, string>>;
	skeleton?: SkeletonSlots;
	sortableList?: SortableListSlots;
	spinner?: SpinnerSlots;
	terminal?: TerminalSlots;
	timeline?: TimelineSlots;
	tree?: TreeSlots;
	virtualList?: VirtualListSlots;

	// Forms
	checkbox?: CheckboxSlots;
	colorPicker?: ColorPickerSlots;
	combobox?: ComboboxSlots;
	creditCardInput?: CreditCardInputSlots;
	datePicker?: DatePickerSlots;
	dateRangePicker?: DateRangePickerSlots;
	dropzone?: DropzoneSlots;
	form?: FormSlots;
	formField?: FormFieldSlots;
	input?: InputSlots;
	inputOTP?: InputOTPSlots;
	multiSelect?: MultiSelectSlots;
	numberInput?: NumberInputSlots;
	inputTags?: Partial<Record<InputTagsSlots, string>>;
	phoneInput?: PhoneInputSlots;
	radioGroup?: RadioGroupSlots;
	richTextEditor?: RichTextEditorSlots;
	select?: SelectSlots;
	slider?: SliderSlots;
	switch?: SwitchSlots;
	textarea?: TextareaSlots;
	toggleGroup?: ToggleGroupSlots;

	// Layout
	card?: CardSlots;
	container?: ContainerSlots;
	dashboardShell?: DashboardShellSlots;
	divider?: DividerSlots;
	footer?: FooterSlots;
	header?: HeaderSlots;
	resizablePanels?: ResizablePanelsSlots;
	section?: SectionSlots;
	yaxaApp?: YaxaAppSlots;

	// Navigation
	breadcrumb?: BreadcrumbSlots;
	commandPalette?: CommandPaletteSlots;
	dropdownMenu?: DropdownMenuSlots;
	navigationMenu?: Partial<Record<NavigationMenuSlots, string>>;
	pagination?: PaginationSlots;
	stepper?: StepperSlots;
	tabs?: TabsSlots;

	// Overlays
	accordion?: AccordionSlots;
	actionBar?: Partial<Record<ActionBarSlots, string>>;
	alert?: AlertSlots;
	banner?: Partial<Record<BannerSlots, string>>;
	contextMenu?: ContextMenuSlots;
	drawer?: DrawerSlots;
	modal?: ModalSlots;
	notificationCenter?: NotificationCenterSlots;
	popover?: PopoverSlots;
	slideover?: SlideoverSlots;
	toast?: ToastSlots;
	toaster?: ToasterSlots;
	tooltip?: TooltipSlots;
	tour?: Partial<Record<TourSlots, string>>;

	// Content
	callout?: CalloutSlots;
	codeGroup?: CodeGroupSlots;
	collapsible?: Partial<Record<CollapsibleSlots, string>>;
	markdown?: Partial<Record<MarkdownSlots, string>>;
	steps?: StepsSlots;

	// Charts
	areaChart?: Partial<Record<AreaChartSlots, string>>;
	barChart?: BarChartSlots;
	donutChart?: DonutChartSlots;
	lineChart?: LineChartSlots;
	radarChart?: Partial<Record<RadarChartSlots, string>>;
	sparkline?: Partial<Record<SparklineSlots, string>>;

	// SaaS
	authCard?: AuthCardSlots;
	gate?: GateSlots;
	orgSwitcher?: OrgSwitcherSlots;
	passkeyUI?: PasskeyUiSlots;
	pricingCard?: PricingCardSlots;
	pricingTable?: PricingTableSlots;
	resetPasswordCard?: ResetPasswordCardSlots;
	signInCard?: SignInCardSlots;
	signUpCard?: SignUpCardSlots;
	subscriptionCard?: SubscriptionCardSlots;
	twoFactorModal?: TwoFactorModalSlots;
	userMenu?: UserMenuSlots;

	// Legal & Theme
	legalDocument?: LegalDocumentSlots;
	themeStudio?: ThemeStudioSlots;

	[componentName: string]: object | undefined;
}

const YAXA_UI_CONFIG_KEY = Symbol('yaxa-ui-config');

/**
 * Identity helper for defining typed global Yaxa UI component defaults.
 */
export function defineYaxaUi(config: YaxaUiConfig): YaxaUiConfig {
	return config;
}

/**
 * Merges a base UI slot map with a local override slot map using `cn` (tailwind-merge)
 * so local slot classes cleanly override conflicting utility classes from global defaults.
 */
export function mergeUi<T extends object>(base?: T, override?: T): T | undefined {
	if (!base) return override;
	if (!override) return base;

	const baseMap = base as UiSlotMap;
	const overrideMap = override as UiSlotMap;
	const keys = new Set([...Object.keys(baseMap), ...Object.keys(overrideMap)]);
	const merged: UiSlotMap = {};

	for (const key of keys) {
		const combined = cn(baseMap[key], overrideMap[key]);
		if (combined) {
			merged[key] = combined;
		}
	}

	return merged as T;
}

/**
 * Deeply merges two `YaxaUiConfig` objects component-by-component.
 */
export function mergeYaxaUiConfigs(
	parent?: YaxaUiConfig,
	child?: YaxaUiConfig
): YaxaUiConfig | undefined {
	if (!parent) return child;
	if (!child) return parent;

	const parentMap = parent as Record<string, UiSlotMap | undefined>;
	const childMap = child as Record<string, UiSlotMap | undefined>;
	const keys = new Set([...Object.keys(parentMap), ...Object.keys(childMap)]);
	const merged: Record<string, UiSlotMap | undefined> = {};

	for (const key of keys) {
		const slotMap = mergeUi(parentMap[key], childMap[key]);
		if (slotMap) {
			merged[key] = slotMap;
		}
	}

	return merged as YaxaUiConfig;
}

/**
 * Registers global component `ui` defaults for all descendant Yaxa components.
 * Supports nested providers by merging with any outer `YaxaUiConfig` context.
 */
export function setYaxaUiConfig(getter: () => YaxaUiConfig | undefined): void {
	let parentGetter: (() => YaxaUiConfig | undefined) | undefined;
	try {
		parentGetter = getContext<(() => YaxaUiConfig | undefined) | undefined>(YAXA_UI_CONFIG_KEY);
	} catch {
		parentGetter = undefined;
	}

	setContext(YAXA_UI_CONFIG_KEY, () => mergeYaxaUiConfigs(parentGetter?.(), getter()));
}

/**
 * Reads the resolved `YaxaUiConfig` from Svelte component context.
 */
export function getYaxaUiConfig(): YaxaUiConfig | undefined {
	try {
		const getter = getContext<(() => YaxaUiConfig | undefined) | undefined>(YAXA_UI_CONFIG_KEY);
		return getter?.();
	} catch {
		return undefined;
	}
}

/**
 * Captures the UI config context getter at component initialization and returns a reactive lookup function
 * for the specified component's global slot overrides.
 */
export function useComponentUi<K extends keyof YaxaUiConfig>(component: K): () => YaxaUiConfig[K] {
	let getter: (() => YaxaUiConfig | undefined) | undefined;
	try {
		getter = getContext<(() => YaxaUiConfig | undefined) | undefined>(YAXA_UI_CONFIG_KEY);
	} catch {
		getter = undefined;
	}

	return () => getter?.()?.[component];
}
