import { describe, it, expect } from 'vitest';
import { mount, unmount } from 'svelte';
import FormContextHarness from './FormContextHarness.test.svelte';

describe('FormField -> Form Control Context Propagation', () => {
	it('wires id, name, required, aria-invalid, and aria-describedby to all 8 newly integrated controls', () => {
		const target = document.createElement('div');
		document.body.appendChild(target);

		const instance = mount(FormContextHarness, { target });

		try {
			// ColorPicker (inline mode)
			const cpInput = target.querySelector('#color-picker-wrap input[type="text"]');
			expect(cpInput?.getAttribute('id')).toBe('yaxa-field-brandColor');
			expect(cpInput?.getAttribute('name')).toBe('brandColor');
			expect(cpInput?.getAttribute('aria-invalid')).toBe('true');
			expect(cpInput?.getAttribute('aria-describedby')).toContain('yaxa-field-brandColor-desc');
			expect(cpInput?.getAttribute('aria-describedby')).toContain('yaxa-field-brandColor-err');
			expect(cpInput?.hasAttribute('required')).toBe(true);

			// DatePicker
			const dpTrigger = target.querySelector('#date-picker-wrap [data-slot="trigger"]');
			expect(dpTrigger?.getAttribute('id')).toBe('yaxa-field-startDate');
			expect(dpTrigger?.getAttribute('aria-invalid')).toBe('true');
			expect(dpTrigger?.getAttribute('aria-required')).toBe('true');
			expect(dpTrigger?.getAttribute('aria-describedby')).toContain('yaxa-field-startDate-desc');
			expect(dpTrigger?.getAttribute('aria-describedby')).toContain('yaxa-field-startDate-err');
			const dpHidden = target.querySelector('#date-picker-wrap input[type="hidden"]');
			expect(dpHidden?.getAttribute('name')).toBe('startDate');

			// DateRangePicker
			const drTrigger = target.querySelector('#date-range-wrap [data-slot="trigger"]');
			expect(drTrigger?.getAttribute('id')).toBe('yaxa-field-billingWindow');
			expect(drTrigger?.getAttribute('aria-invalid')).toBe('true');
			expect(drTrigger?.getAttribute('aria-required')).toBe('true');
			expect(drTrigger?.getAttribute('aria-describedby')).toContain(
				'yaxa-field-billingWindow-desc'
			);
			expect(drTrigger?.getAttribute('aria-describedby')).toContain('yaxa-field-billingWindow-err');
			expect(
				target.querySelector('#date-range-wrap input[name="billingWindow_start"]')
			).not.toBeNull();
			expect(
				target.querySelector('#date-range-wrap input[name="billingWindow_end"]')
			).not.toBeNull();

			// Dropzone
			const dzButton = target.querySelector('#dropzone-wrap [data-slot="zone"]');
			const dzInput = target.querySelector('#dropzone-wrap input[type="file"]');
			expect(dzInput?.getAttribute('id')).toBe('yaxa-field-avatarUpload');
			expect(dzInput?.getAttribute('name')).toBe('avatarUpload');
			expect(dzInput?.hasAttribute('required')).toBe(true);
			expect(dzInput?.getAttribute('aria-invalid')).toBe('true');
			expect(dzInput?.getAttribute('aria-describedby')).toContain('yaxa-field-avatarUpload-desc');
			expect(dzInput?.getAttribute('aria-describedby')).toContain('yaxa-field-avatarUpload-err');
			expect(dzButton?.getAttribute('aria-describedby')).toContain('yaxa-field-avatarUpload-desc');
			expect(dzButton?.className).toContain('border-rose-500');

			// RadioGroup
			const rgRoot = target.querySelector('#radio-group-wrap [role="radiogroup"]');
			const rgInput = target.querySelector('#radio-group-wrap input[type="radio"]');
			expect(rgRoot?.getAttribute('id')).toBe('yaxa-field-planTier');
			expect(rgRoot?.getAttribute('aria-invalid')).toBe('true');
			expect(rgRoot?.getAttribute('aria-required')).toBe('true');
			expect(rgRoot?.getAttribute('aria-describedby')).toContain('yaxa-field-planTier-desc');
			expect(rgRoot?.getAttribute('aria-describedby')).toContain('yaxa-field-planTier-err');
			expect(rgInput?.getAttribute('name')).toBe('planTier');
			expect(rgInput?.hasAttribute('required')).toBe(true);

			// RichTextEditor
			const rteArea = target.querySelector('#rich-text-wrap textarea');
			expect(rteArea?.getAttribute('id')).toBe('yaxa-field-bio');
			expect(rteArea?.getAttribute('name')).toBe('bio');
			expect(rteArea?.hasAttribute('required')).toBe(true);
			expect(rteArea?.getAttribute('aria-invalid')).toBe('true');
			expect(rteArea?.getAttribute('aria-describedby')).toContain('yaxa-field-bio-desc');
			expect(rteArea?.getAttribute('aria-describedby')).toContain('yaxa-field-bio-err');

			// Slider
			const sliderInput = target.querySelector('#slider-wrap input[type="range"]');
			expect(sliderInput?.getAttribute('id')).toBe('yaxa-field-volume');
			expect(sliderInput?.getAttribute('name')).toBe('volume');
			expect(sliderInput?.hasAttribute('required')).toBe(true);
			expect(sliderInput?.getAttribute('aria-invalid')).toBe('true');
			expect(sliderInput?.getAttribute('aria-describedby')).toContain('yaxa-field-volume-desc');
			expect(sliderInput?.getAttribute('aria-describedby')).toContain('yaxa-field-volume-err');

			// ToggleGroup
			const tgRoot = target.querySelector('#toggle-group-wrap [role="group"]');
			const tgHidden = target.querySelector('#toggle-group-wrap input[type="hidden"]');
			expect(tgRoot?.getAttribute('id')).toBe('yaxa-field-alignment');
			expect(tgRoot?.getAttribute('data-invalid')).toBe('true');
			expect(tgRoot?.getAttribute('data-required')).toBe('true');
			expect(tgRoot?.className).toContain('ring-rose-500');
			expect(tgRoot?.getAttribute('aria-describedby')).toContain('yaxa-field-alignment-desc');
			expect(tgRoot?.getAttribute('aria-describedby')).toContain('yaxa-field-alignment-err');
			expect(tgHidden?.getAttribute('name')).toBe('alignment');
		} finally {
			unmount(instance);
			target.remove();
		}
	});
});
