// Yaxa - Nuxt UI v4 Equivalent for SvelteKit 2 & 3 & Svelte 5

// Elements
export { default as Button } from './components/elements/Button.svelte';
export type { ButtonProps, ButtonSlots } from './components/elements/Button.svelte';
export { default as ButtonGroup } from './components/elements/ButtonGroup.svelte';
export type { ButtonGroupProps, ButtonGroupSlots } from './components/elements/ButtonGroup.svelte';
export { default as Badge } from './components/elements/Badge.svelte';
export type { BadgeProps, BadgeSlots } from './components/elements/Badge.svelte';
export { default as Avatar } from './components/elements/Avatar.svelte';
export type { AvatarProps, AvatarSlots } from './components/elements/Avatar.svelte';
export { default as AvatarGroup } from './components/elements/AvatarGroup.svelte';
export type { AvatarGroupProps, AvatarGroupSlots } from './components/elements/AvatarGroup.svelte';
export { default as Kbd } from './components/elements/Kbd.svelte';
export type { KbdProps, KbdSlots } from './components/elements/Kbd.svelte';
export { default as Icon, iconVariants } from './components/elements/Icon.svelte';
export type { IconProps, IconSlots, IconSource } from './components/elements/Icon.svelte';
export { default as Spinner } from './components/elements/Spinner.svelte';
export type { SpinnerProps, SpinnerSlots } from './components/elements/Spinner.svelte';
export { default as Progress } from './components/elements/Progress.svelte';
export type { ProgressProps, ProgressSlots } from './components/elements/Progress.svelte';
export { default as Skeleton, skeletonVariants } from './components/elements/Skeleton.svelte';
export type { SkeletonProps, SkeletonSlots } from './components/elements/Skeleton.svelte';
export { default as Link } from './components/elements/Link.svelte';
export type { LinkProps, LinkSlots } from './components/elements/Link.svelte';
export { default as Logo } from './components/elements/Logo.svelte';
export type { LogoProps, LogoSlots } from './components/elements/Logo.svelte';
export { default as DataTable } from './components/elements/DataTable.svelte';
export type {
	Column,
	DataTablePaginateEvent,
	DataTableSlots
} from './components/elements/DataTable.svelte';
export { default as Chip } from './components/elements/Chip.svelte';
export type { ChipProps, ChipSlots } from './components/elements/Chip.svelte';
export { default as Meter } from './components/elements/Meter.svelte';
export type { MeterProps, MeterSlots } from './components/elements/Meter.svelte';
export { default as MetricCard } from './components/elements/MetricCard.svelte';
export type { MetricCardProps, MetricCardSlots } from './components/elements/MetricCard.svelte';
export { default as CodeBlock, tokenizeCode } from './components/elements/CodeBlock.svelte';
export type { CodeBlockProps, CodeBlockSlots } from './components/elements/CodeBlock.svelte';
export { default as CodeDiff, computeDiff } from './components/elements/CodeDiff.svelte';
export type {
	CodeDiffProps,
	CodeDiffSlots,
	DiffViewMode,
	DiffLineType,
	UnifiedDiffLine,
	SplitDiffRow,
	SplitDiffSide
} from './components/elements/CodeDiff.svelte';
export { default as SortableList } from './components/elements/SortableList.svelte';
export type {
	SortableListProps,
	SortableListSlots
} from './components/elements/SortableList.svelte';
export { default as EmptyState, emptyStateVariants } from './components/elements/EmptyState.svelte';
export type { EmptyStateProps, EmptyStateSlots } from './components/elements/EmptyState.svelte';
export { default as Timeline, timelineVariants } from './components/elements/Timeline.svelte';
export type {
	TimelineProps,
	TimelineSlots,
	TimelineItem
} from './components/elements/Timeline.svelte';
export { default as Tree, treeVariants } from './components/elements/Tree.svelte';
export type { TreeProps, TreeSlots, TreeNode } from './components/elements/Tree.svelte';
export { default as Terminal, terminalVariants } from './components/elements/Terminal.svelte';
export type {
	TerminalProps,
	TerminalSlots,
	TerminalLine
} from './components/elements/Terminal.svelte';
export {
	default as VirtualList,
	virtualListVariants
} from './components/elements/VirtualList.svelte';
export type { VirtualListProps, VirtualListSlots } from './components/elements/VirtualList.svelte';
export { default as Carousel, carouselVariants } from './components/elements/Carousel.svelte';
export type { CarouselProps, CarouselSlots } from './components/elements/Carousel.svelte';
export {
	default as KanbanBoard,
	kanbanBoardVariants
} from './components/elements/KanbanBoard.svelte';
export type {
	KanbanBoardProps,
	KanbanBoardSlots,
	KanbanBoardVariants,
	KanbanColumn,
	KanbanItem,
	KanbanMoveEvent
} from './components/elements/KanbanBoard.svelte';
export {
	default as Calendar,
	calendarVariants,
	formatIsoDate,
	parseIsoDate
} from './components/elements/Calendar.svelte';
export type {
	CalendarProps,
	CalendarSlots,
	CalendarVariants,
	CalendarEvent,
	CalendarEventColor
} from './components/elements/Calendar.svelte';
export { default as CopyButton, copyButtonVariants } from './components/elements/CopyButton.svelte';
export type {
	CopyButtonProps,
	CopyButtonSlots,
	CopyButtonVariants
} from './components/elements/CopyButton.svelte';
export { default as Marquee, marqueeVariants } from './components/elements/Marquee.svelte';
export type {
	MarqueeProps,
	MarqueeSlots,
	MarqueeVariants
} from './components/elements/Marquee.svelte';
export { default as ScrollArea, scrollAreaVariants } from './components/elements/ScrollArea.svelte';
export type {
	ScrollAreaProps,
	ScrollAreaSlots,
	ScrollAreaVariants
} from './components/elements/ScrollArea.svelte';

// AI-Native Primitives
export { default as AiChat } from './components/ai/AiChat.svelte';
export type {
	AiChatProps,
	AiChatSlots,
	AiMessage,
	AiMessageThought,
	AiMessageTool
} from './components/ai/AiChat.svelte';
export { default as PromptBar } from './components/ai/PromptBar.svelte';
export type {
	PromptBarProps,
	PromptBarSlots,
	SlashCommand
} from './components/ai/PromptBar.svelte';
export { default as AiThought } from './components/ai/AiThought.svelte';
export type { AiThoughtProps, AiThoughtSlots } from './components/ai/AiThought.svelte';
export { default as AiToolCall } from './components/ai/AiToolCall.svelte';
export type {
	AiToolCallProps,
	AiToolCallSlots,
	ToolCallStatus
} from './components/ai/AiToolCall.svelte';
export { useAiChat } from './components/ai/useAiChat.svelte';
export type { UseAiChatOptions, UseAiChatReturn } from './components/ai/useAiChat.svelte';

// Native Theme-Aware SVG Charts
export { default as LineChart } from './components/charts/LineChart.svelte';
export type {
	LineChartProps,
	LineChartSlots,
	LineSeries,
	ChartDataPoint
} from './components/charts/LineChart.svelte';
export { default as BarChart } from './components/charts/BarChart.svelte';
export type { BarChartProps, BarChartSlots, BarSeries } from './components/charts/BarChart.svelte';
export { default as DonutChart } from './components/charts/DonutChart.svelte';
export type {
	DonutChartProps,
	DonutChartSlots,
	DonutDataItem
} from './components/charts/DonutChart.svelte';
export { default as Sparkline, sparklineVariants } from './components/charts/Sparkline.svelte';
export type {
	SparklineProps,
	SparklineSlots,
	SparklineColor
} from './components/charts/Sparkline.svelte';
export { default as AreaChart, areaChartVariants } from './components/charts/AreaChart.svelte';
export type {
	AreaChartProps,
	AreaChartSlots,
	AreaSeries
} from './components/charts/AreaChart.svelte';
export { default as RadarChart, radarChartVariants } from './components/charts/RadarChart.svelte';
export type {
	RadarChartProps,
	RadarChartSlots,
	RadarSeries
} from './components/charts/RadarChart.svelte';

// Form Controls & Superforms Context
export { default as Form } from './components/forms/Form.svelte';
export type { FormSchema, FormProps, FormSlots } from './components/forms/Form.svelte';
export { default as FormField } from './components/forms/FormField.svelte';
export type { FormFieldProps, FormFieldSlots } from './components/forms/FormField.svelte';
export {
	setFormContext,
	getFormContext,
	setFormFieldContext,
	getFormFieldContext
} from './components/forms/form-context';
export type {
	SuperFormContract,
	FormContextValue,
	FormFieldContextValue
} from './components/forms/form-context';
export { default as Input } from './components/forms/Input.svelte';
export type { InputProps, InputSlots } from './components/forms/Input.svelte';
export { default as InputOTP } from './components/forms/InputOTP.svelte';
export type { InputOTPProps, InputOTPSlots } from './components/forms/InputOTP.svelte';
export { default as Textarea } from './components/forms/Textarea.svelte';
export type { TextareaProps, TextareaSlots } from './components/forms/Textarea.svelte';
export { default as Checkbox } from './components/forms/Checkbox.svelte';
export { default as Switch } from './components/forms/Switch.svelte';
export { default as Select } from './components/forms/Select.svelte';
export type { SelectProps, SelectSlots, SelectOption } from './components/forms/Select.svelte';
export { default as RadioGroup } from './components/forms/RadioGroup.svelte';
export type {
	RadioGroupProps,
	RadioGroupSlots,
	RadioOption
} from './components/forms/RadioGroup.svelte';
export { default as Slider } from './components/forms/Slider.svelte';
export type { SliderProps, SliderSlots } from './components/forms/Slider.svelte';
export { default as ColorPicker } from './components/forms/ColorPicker.svelte';
export type { ColorPickerProps, ColorPickerSlots } from './components/forms/ColorPicker.svelte';
export { default as ToggleGroup } from './components/forms/ToggleGroup.svelte';
export type {
	ToggleItem,
	ToggleGroupProps,
	ToggleGroupSlots
} from './components/forms/ToggleGroup.svelte';
export { default as DatePicker } from './components/forms/DatePicker.svelte';
export type {
	DatePreset,
	DatePickerProps,
	DatePickerSlots
} from './components/forms/DatePicker.svelte';
export { default as DateRangePicker } from './components/forms/DateRangePicker.svelte';
export type {
	DateRange,
	DateRangePreset,
	DateRangePickerProps,
	DateRangePickerSlots
} from './components/forms/DateRangePicker.svelte';
export { default as Dropzone } from './components/forms/Dropzone.svelte';
export type { DropzoneProps, DropzoneSlots } from './components/forms/Dropzone.svelte';
export { default as Combobox, comboboxVariants } from './components/forms/Combobox.svelte';
export type {
	ComboboxProps,
	ComboboxSlots,
	ComboboxOption
} from './components/forms/Combobox.svelte';
export { default as MultiSelect, multiSelectVariants } from './components/forms/MultiSelect.svelte';
export type {
	MultiSelectProps,
	MultiSelectSlots,
	MultiSelectOption
} from './components/forms/MultiSelect.svelte';
export { default as NumberInput, numberInputVariants } from './components/forms/NumberInput.svelte';
export type { NumberInputProps, NumberInputSlots } from './components/forms/NumberInput.svelte';
export { default as InputTags, inputTagsVariants } from './components/forms/InputTags.svelte';
export type {
	InputTagsProps,
	InputTagsSlots,
	InputTagsVariants
} from './components/forms/InputTags.svelte';
export { default as RichTextEditor } from './components/forms/RichTextEditor.svelte';
export type {
	RichTextEditorProps,
	RichTextEditorSlots
} from './components/forms/RichTextEditor.svelte';
export { default as PhoneInput, COUNTRIES } from './components/forms/PhoneInput.svelte';
export type {
	PhoneInputProps,
	PhoneInputSlots,
	Country
} from './components/forms/PhoneInput.svelte';
export {
	default as CreditCardInput,
	detectCardBrand
} from './components/forms/CreditCardInput.svelte';
export type {
	CreditCardInputProps,
	CreditCardInputSlots,
	CardBrand
} from './components/forms/CreditCardInput.svelte';

// Layout & Shell
export { default as Container } from './components/layout/Container.svelte';
export type { ContainerProps, ContainerSlots } from './components/layout/Container.svelte';
export { default as Header } from './components/layout/Header.svelte';
export type { HeaderProps, HeaderSlots } from './components/layout/Header.svelte';
export { default as Footer } from './components/layout/Footer.svelte';
export type { FooterProps, FooterSlots } from './components/layout/Footer.svelte';
export { default as Section } from './components/layout/Section.svelte';
export type { SectionProps, SectionSlots } from './components/layout/Section.svelte';
export { default as Card } from './components/layout/Card.svelte';
export type { CardProps, CardSlots } from './components/layout/Card.svelte';
export { default as Divider } from './components/layout/Divider.svelte';
export type { DividerProps, DividerSlots } from './components/layout/Divider.svelte';
export { default as YaxaApp } from './components/layout/YaxaApp.svelte';
export type { YaxaAppProps, YaxaAppSlots } from './components/layout/YaxaApp.svelte';
export {
	default as DashboardShell,
	dashboardShellVariants
} from './components/layout/DashboardShell.svelte';
export type {
	DashboardShellProps,
	DashboardShellSlots
} from './components/layout/DashboardShell.svelte';
export {
	default as ResizablePanels,
	resizablePanelsVariants
} from './components/layout/ResizablePanels.svelte';
export type {
	ResizablePanelsProps,
	ResizablePanelsSlots
} from './components/layout/ResizablePanels.svelte';

// Navigation & Command
export { default as Tabs } from './components/navigation/Tabs.svelte';
export type { TabItem } from './components/navigation/Tabs.svelte';
export { default as Breadcrumb } from './components/navigation/Breadcrumb.svelte';
export type { BreadcrumbItem as NavBreadcrumbItem } from './components/navigation/Breadcrumb.svelte';
export { default as Pagination } from './components/navigation/Pagination.svelte';
export type { PaginationProps, PaginationSlots } from './components/navigation/Pagination.svelte';
export { default as CommandPalette } from './components/navigation/CommandPalette.svelte';
export type { CommandItem } from './components/navigation/CommandPalette.svelte';
export { default as DropdownMenu } from './components/navigation/DropdownMenu.svelte';
export type {
	MenuItem,
	DropdownMenuProps,
	DropdownMenuSlots
} from './components/navigation/DropdownMenu.svelte';
export {
	default as NavigationMenu,
	navigationMenuVariants
} from './components/navigation/NavigationMenu.svelte';
export type {
	NavigationMenuProps,
	NavigationMenuSlots,
	NavigationMenuVariants,
	NavigationMenuItem,
	NavigationMenuChild
} from './components/navigation/NavigationMenu.svelte';
export { default as Stepper, stepperVariants } from './components/navigation/Stepper.svelte';
export type {
	StepperProps,
	StepperSlots,
	StepItem,
	StepStatus
} from './components/navigation/Stepper.svelte';

// Overlays & Feedback
export { default as Modal } from './components/overlays/Modal.svelte';
export type { ModalProps, ModalSlots } from './components/overlays/Modal.svelte';
export { default as Drawer, drawerVariants } from './components/overlays/Drawer.svelte';
export type { DrawerProps } from './components/overlays/Drawer.svelte';
export { default as Slideover } from './components/overlays/Slideover.svelte';
export type { SlideoverProps, SlideoverSlots } from './components/overlays/Slideover.svelte';
export { default as Popover } from './components/overlays/Popover.svelte';
export type { PopoverProps, PopoverSlots } from './components/overlays/Popover.svelte';
export { default as Tooltip } from './components/overlays/Tooltip.svelte';
export { default as Alert } from './components/overlays/Alert.svelte';
export type { AlertProps } from './components/overlays/Alert.svelte';
export { default as Accordion } from './components/overlays/Accordion.svelte';
export type { AccordionProps, AccordionItem } from './components/overlays/Accordion.svelte';
export { default as ContextMenu } from './components/overlays/ContextMenu.svelte';
export type {
	ContextMenuItem,
	ContextMenuProps,
	ContextMenuSlots
} from './components/overlays/ContextMenu.svelte';
export {
	default as NotificationCenter,
	notificationCenterVariants
} from './components/overlays/NotificationCenter.svelte';
export type {
	NotificationCenterProps,
	NotificationCenterSlots,
	NotificationItem
} from './components/overlays/NotificationCenter.svelte';
export { default as Toast, toastVariants } from './components/overlays/Toast.svelte';
export type { ToastProps, ToastSlots } from './components/overlays/Toast.svelte';
export { default as Toaster } from './components/overlays/Toaster.svelte';
export type { ToasterProps, ToasterSlots } from './components/overlays/Toaster.svelte';
export { default as ActionBar, actionBarVariants } from './components/overlays/ActionBar.svelte';
export type { ActionBarProps, ActionBarSlots } from './components/overlays/ActionBar.svelte';
export { default as Banner, bannerVariants } from './components/overlays/Banner.svelte';
export type { BannerProps, BannerSlots, BannerVariants } from './components/overlays/Banner.svelte';
export {
	default as Tour,
	default as Spotlight,
	tourVariants
} from './components/overlays/Tour.svelte';
export type {
	TourProps,
	TourSlots,
	TourStep,
	TourPlacement,
	TourVariants
} from './components/overlays/Tour.svelte';

// Headless Actions Suite
export {
	autosize,
	clickOutside,
	portal,
	infiniteScroll as infiniteScrollAction,
	sortableItem,
	springTilt
} from './actions';
export type {
	AutosizeOptions,
	ClickOutsideOptions,
	PortalOptions,
	InfiniteScrollActionOptions,
	SortableItemOptions,
	SpringTiltOptions
} from './actions';

// Motion & Physics Transitions
export { staggerFly, smoothSlide } from './motion/transitions';
export type { StaggerFlyOptions, SmoothSlideOptions } from './motion/transitions';

// Composables & Runes (Nuxt UI v4 Composables Parity)
export { useClipboard } from './composables/useClipboard.svelte';
export type { UseClipboardOptions } from './composables/useClipboard.svelte';
export { useShortcuts } from './composables/useShortcuts.svelte';
export type { ShortcutItem, ShortcutConfig } from './composables/useShortcuts.svelte';
export { useColorMode } from './composables/useColorMode.svelte';
export { toast, useToast, ToastStore } from './composables/useToast.svelte';
export type {
	ToastOptions,
	ToastItem,
	ToastAction,
	ToastColor,
	ToastVariant,
	ToastPosition
} from './composables/useToast.svelte';
export { useMediaQuery } from './composables/useMediaQuery.svelte';
export { useDebounce } from './composables/useDebounce.svelte';
export { InfiniteScroll, useInfiniteScroll } from './composables/useInfiniteScroll.svelte';
export type { UseInfiniteScrollOptions } from './composables/useInfiniteScroll.svelte';
export {
	LocaleStore,
	setLocaleContext,
	getLocaleContext,
	useLocale,
	useRtl,
	localeStore
} from './composables/useLocale.svelte';
export type { UseLocaleOptions, TextDirection } from './composables/useLocale.svelte';
export { Sortable, useSortable } from './composables/useSortable.svelte';
export type { UseSortableOptions } from './composables/useSortable.svelte';
export { useDataTable } from './composables/useDataTable.svelte';
export type { UseDataTableOptions, DataTableStore } from './composables/useDataTable.svelte';
export { useFormAction } from './composables/useFormAction.svelte';
export type { UseFormActionOptions } from './composables/useFormAction.svelte';
export { useIdle } from './composables/useIdle.svelte';
export type { UseIdleOptions } from './composables/useIdle.svelte';
export { useSSE } from './composables/useSSE.svelte';
export type {
	SSEStatus,
	UseSSEOptions,
	SSEEventHandler,
	SSEResult
} from './composables/useSSE.svelte';

// Theming & Theme Studio
export { default as ThemeStudio } from './components/theme/ThemeStudio.svelte';
export type { ThemeStudioProps, ThemeStudioSlots } from './components/theme/ThemeStudio.svelte';
export {
	theme,
	themeInitScript,
	ACCENT_PALETTES,
	NEUTRAL_PALETTES,
	FONT_PRESETS,
	RADIUS_PRESETS,
	FONT_SIZE_PRESETS,
	DEFAULT_CHART_COLORS
} from './theme/theme.svelte';
export type {
	ThemeMode,
	AccentName,
	NeutralName,
	FontFamily,
	RadiusPreset,
	BaseFontSize,
	AccentOption
} from './theme/theme.svelte';
export {
	defineYaxaUi,
	setYaxaUiConfig,
	getYaxaUiConfig,
	useComponentUi,
	mergeUi
} from './theme/ui-config';
export type { YaxaUiConfig, UiSlotMap } from './theme/ui-config';

// Site Essentials & SEO Suite
export { default as Seo } from './components/seo/Seo.svelte';
export { default as Favicons } from './components/seo/Favicons.svelte';
export { default as OgImage } from './components/seo/OgImage.svelte';
export { default as LegalDocument } from './components/legal/LegalDocument.svelte';
export type {
	LegalDocumentType,
	LegalClause,
	LegalDocumentProps,
	LegalDocumentSlots
} from './components/legal/LegalDocument.svelte';
export { defineSiteConfig, computeProjectBadge, DEFAULT_SITE_CONFIG } from './site/config';
export type {
	SiteConfig,
	NavItem,
	AuthorConfig,
	CompanyConfig,
	LegalConfig,
	LegalLinksConfig,
	ProjectLicense,
	ProjectType,
	PricingModel,
	ProjectConfig
} from './site/config';
export { YaxaState, initYaxaState, useYaxa, useSiteConfig, useAuthUser } from './site/context';
export type { AuthUserContext } from './site/context';
export { createYaxaHook, YAXA_HOOK_ROUTES } from './site/hook';
export type { YaxaHookOptions } from './site/hook';
export { createRobotsHandler } from './site/robots';
export type { RobotsOptions } from './site/robots';
export { createSitemapHandler, discoverRoutesFromPaths } from './site/sitemap';
export type { SitemapRoute, SitemapImage, SitemapOptions } from './site/sitemap';
export { createSitemapXslHandler, generateSitemapXsl } from './site/sitemap-xsl';
export { createOgImageHandler, generateOgSvg } from './site/og';
export type { OgImageOptions } from './site/og';
export { createManifestHandler } from './site/manifest';
export { createLlmsTxtHandler, generateLlmsTxt } from './site/llms';
export type { LlmsTxtOptions, LlmsSection, LlmsLink } from './site/llms';
export { createSkillHandler, generateSkillMd } from './site/skill';
export type { SkillOptions, SkillAction } from './site/skill';
export {
	generateWebSiteSchema,
	generateOrganizationSchema,
	generateSoftwareApplicationSchema,
	generateSoftwareSourceCodeSchema,
	generatePersonSchema,
	generateArticleSchema,
	generateBreadcrumbSchema,
	generateFaqSchema,
	generateProductSchema
} from './site/schema';
export type {
	SchemaType,
	BreadcrumbItem,
	ArticleSchemaData,
	FaqItem,
	ProductSchemaData
} from './site/schema';
export { definePageSeo } from './site/seo-helpers';
export type { PageSeoConfig } from './site/seo-helpers';
export { useSeo } from './site/useSeo.svelte';
export { yaxa } from './vite/index';
export type { YaxaPluginOptions } from './vite/index';

// SaaS Suite: UI Components & Composables (Pure UI & Context Runes)
export { default as Gate } from './components/saas/Gate.svelte';
export type { GateProps, GateSlots } from './components/saas/Gate.svelte';
export { default as UserMenu } from './components/saas/UserMenu.svelte';
export type { UserMenuProps, UserMenuSlots } from './components/saas/UserMenu.svelte';
export { default as OrgSwitcher, orgSwitcherVariants } from './components/saas/OrgSwitcher.svelte';
export type {
	OrgSwitcherProps,
	OrgSwitcherSlots,
	OrgItem
} from './components/saas/OrgSwitcher.svelte';
export { default as PricingCard } from './components/saas/PricingCard.svelte';
export type { PricingCardProps, PricingCardSlots } from './components/saas/PricingCard.svelte';
export { default as PricingTable } from './components/saas/PricingTable.svelte';
export type { PricingTableProps, PricingTableSlots } from './components/saas/PricingTable.svelte';
export { default as SubscriptionCard } from './components/saas/SubscriptionCard.svelte';
export type {
	SubscriptionCardProps,
	SubscriptionCardSlots
} from './components/saas/SubscriptionCard.svelte';
export { useGate } from './composables/useGate.svelte';
export type { UseGateOptions } from './composables/useGate.svelte';
export {
	defineFlags,
	useFeatureFlag,
	evaluateFeatureFlag,
	setFeatureFlagOverride,
	clearFeatureFlagOverrides,
	getRegisteredFlags,
	computeRolloutBucket
} from './composables/useFeatureFlag.svelte';
export type {
	FeatureFlagConfig,
	FeatureFlagInput,
	RegisteredFlagSnapshot,
	UseFeatureFlagOptions
} from './composables/useFeatureFlag.svelte';
export { useUpload } from './composables/useUpload.svelte';
export type { UseUploadOptions, UploadResult } from './composables/useUpload.svelte';

// Pre-Built SaaS Blocks
export {
	default as Testimonials,
	testimonialsVariants
} from './components/blocks/Testimonials.svelte';
export type {
	TestimonialsProps,
	TestimonialsSlots,
	TestimonialItem
} from './components/blocks/Testimonials.svelte';
export { default as FAQ, faqVariants } from './components/blocks/FAQ.svelte';
export type { FAQProps, FAQSlots, FAQItem } from './components/blocks/FAQ.svelte';
export {
	default as FeatureGrid,
	featureGridVariants
} from './components/blocks/FeatureGrid.svelte';
export type {
	FeatureGridProps,
	FeatureGridSlots,
	FeatureItem
} from './components/blocks/FeatureGrid.svelte';

// Docs & Content Primitives (Prose Callouts, Synced CodeGroups, Step Guides, Markdown & Collapsible)
export {
	Callout,
	calloutVariants,
	CodeGroup,
	codeGroupVariants,
	Steps,
	stepsVariants,
	Markdown,
	markdownVariants,
	parseMarkdownBlocks,
	tokenizeInlineMarkdown,
	Collapsible,
	collapsibleVariants
} from './components/content/index';
export type {
	CalloutProps,
	CalloutSlots,
	CalloutType,
	CodeGroupProps,
	CodeGroupSlots,
	CodeGroupItem,
	StepsProps,
	StepsSlots,
	StepGuideItem,
	MarkdownProps,
	MarkdownSlots,
	MarkdownBlock,
	InlineToken,
	CollapsibleProps,
	CollapsibleSlots,
	CollapsibleVariants
} from './components/content/index';

// Testing Utilities
export { createMockSiteConfig, createMockUser, createTestWrapperProps } from './testing';
export type { YaxaTestOptions } from './testing';

// Type-Safe Client RPC & Runes Query Engine
export {
	createApiClient,
	interpolatePath,
	serializeQueryParams,
	createQuery,
	createMutation,
	QueryClient,
	getQueryClient,
	setQueryClient,
	hashQueryKey
} from './client';
export type {
	ApiClient,
	ApiClientConfig,
	ClientRequestOptions,
	ClientResponse,
	InferEndpoint,
	RouteMethods,
	ProblemDetails as ClientProblemDetails,
	QueryKey,
	QueryStatus,
	QueryCacheEntry,
	CreateQueryOptions,
	CreateQueryResult,
	CreateMutationOptions,
	CreateMutationResult,
	QueryFn,
	MutationFn
} from './client';

// Utilities
export { cn, tv } from './utils/cn';
export type { VariantProps } from './utils/cn';
