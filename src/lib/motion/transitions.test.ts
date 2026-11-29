import { describe, it, expect, vi, beforeEach } from 'vitest';
import { staggerFly, smoothSlide } from './transitions.js';

describe('Motion Transitions', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	it('staggerFly calculates stagger delay and transform/opacity CSS over t and u', () => {
		const dummy = document.createElement('div');
		const cfg = staggerFly(dummy, { index: 3, step: 50, y: 24, x: 8, duration: 400, opacity: 0.2 });

		expect(cfg.delay).toBe(150);
		expect(cfg.duration).toBe(400);
		expect(cfg.css?.(0, 1)).toBe('transform: translate3d(8px, 24px, 0); opacity: 0.2;');
		expect(cfg.css?.(1, 0)).toBe('transform: translate3d(0px, 0px, 0); opacity: 1;');

		const clamped = staggerFly(dummy, { index: -2 });
		expect(clamped.delay).toBe(0);
	});

	it('smoothSlide interpolates vertical box metrics and supports axis: "x"', () => {
		const el = document.createElement('div');
		vi.spyOn(window, 'getComputedStyle').mockReturnValue({
			opacity: '1',
			height: '120px',
			paddingTop: '10px',
			paddingBottom: '10px',
			marginTop: '4px',
			marginBottom: '4px'
		} as unknown as CSSStyleDeclaration);

		const yCfg = smoothSlide(el, { duration: 200, delay: 15, axis: 'y' });
		expect(yCfg.duration).toBe(200);
		expect(yCfg.delay).toBe(15);
		const midCss = yCfg.css?.(0.5, 0.5) ?? '';
		expect(midCss).toContain('overflow: hidden;');
		expect(midCss).toContain('height: 60px;');
		expect(midCss).toContain('padding-top: 5px;');
		expect(midCss).toContain('margin-bottom: 2px;');

		const xCfg = smoothSlide(el, { axis: 'x' });
		expect(xCfg.css?.(0.5, 0.5)).toBe('overflow: hidden; opacity: 0.5;');
	});
});
