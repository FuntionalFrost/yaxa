<script lang="ts">
	import FormField from './FormField.svelte';
	import ColorPicker from './ColorPicker.svelte';
	import DatePicker from './DatePicker.svelte';
	import DateRangePicker from './DateRangePicker.svelte';
	import Dropzone from './Dropzone.svelte';
	import RadioGroup from './RadioGroup.svelte';
	import RichTextEditor from './RichTextEditor.svelte';
	import Slider from './Slider.svelte';
	import ToggleGroup from './ToggleGroup.svelte';
</script>

<div id="color-picker-wrap">
	<FormField
		name="brandColor"
		label="Brand Color"
		description="Pick a primary hex color"
		error="Invalid hex color"
		required
	>
		<ColorPicker inline />
	</FormField>
</div>

<div id="date-picker-wrap">
	<FormField
		name="startDate"
		label="Start Date"
		description="Choose kickoff date"
		error="Start date required"
		required
	>
		<DatePicker />
	</FormField>
</div>

<div id="date-range-wrap">
	<FormField
		name="billingWindow"
		label="Billing Window"
		description="Select date range"
		error="Range required"
		required
	>
		<DateRangePicker />
	</FormField>
</div>

<div id="dropzone-wrap">
	<FormField
		name="avatarUpload"
		label="Avatar Upload"
		description="Upload PNG or JPG"
		error="File missing"
		required
	>
		<Dropzone />
	</FormField>
</div>

<div id="radio-group-wrap">
	<FormField
		name="planTier"
		label="Plan Tier"
		description="Choose subscription tier"
		error="Selection required"
		required
	>
		<RadioGroup
			options={[
				{ value: 'starter', label: 'Starter' },
				{ value: 'pro', label: 'Pro' }
			]}
		/>
	</FormField>
</div>

<div id="rich-text-wrap">
	<FormField
		name="bio"
		label="Bio"
		description="Write a short bio"
		error="Bio is too short"
		required
	>
		<RichTextEditor />
	</FormField>
</div>

<div id="slider-wrap">
	<FormField
		name="volume"
		label="Volume"
		description="Adjust volume level"
		error="Value out of range"
		required
	>
		<Slider />
	</FormField>
</div>

<div id="toggle-group-wrap">
	<FormField
		name="alignment"
		label="Alignment"
		description="Select text alignment"
		error="Alignment required"
		required
	>
		<ToggleGroup items={['left', 'center', 'right']} />
	</FormField>
</div>
