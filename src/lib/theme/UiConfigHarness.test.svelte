<script lang="ts">
	import YaxaApp from '../components/layout/YaxaApp.svelte';
	import Button from '../components/elements/Button.svelte';
	import Badge from '../components/elements/Badge.svelte';
	import Card from '../components/layout/Card.svelte';
	import Input from '../components/forms/Input.svelte';
	import UiConfigNested from './UiConfigNested.test.svelte';
	import type { YaxaUiConfig } from './ui-config';

	interface Props {
		globalUi?: YaxaUiConfig;
		nestedUi?: YaxaUiConfig;
	}

	let { globalUi, nestedUi }: Props = $props();
</script>

<YaxaApp enableDefaultSeo={false} ui={globalUi}>
	<div id="global-scope">
		<Button data-testid="btn-global">Global</Button>
		<Button data-testid="btn-local" ui={{ root: 'px-2 text-xs' }}>Local</Button>
		<Badge>Pro</Badge>
		<Card>
			{#snippet header()}
				Header
			{/snippet}
			Body
		</Card>
		<Input aria-label="Global Input" />
	</div>

	<div id="nested-scope">
		<UiConfigNested ui={nestedUi}>
			<Button data-testid="btn-nested">Nested</Button>
			<span id="nested-badge-wrap">
				<Badge>Nested Badge</Badge>
			</span>
		</UiConfigNested>
	</div>
</YaxaApp>
