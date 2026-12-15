import { expect, it } from 'vitest';
import {
	crosshairToConVars,
	decodeCrosshairShareCode,
	InvalidCrosshairShareCode
} from '#lib/crosshair/sharecode.ts';

it('decodes a cs2-v1 code', () => {
	expect(decodeCrosshairShareCode('CSvbPubOq37zTGqtsPTP5QTrp5CB4xFXiKRLfzJsm49ZRe')).toEqual({
		format: 'cs2-v1',
		style: 2,
		followRecoil: false,
		centerDotEnabled: true,
		tStyleEnabled: false,
		outlineMode: 0,
		red: 255,
		green: 0,
		blue: 0,
		alpha: 255,
		outlineRed: 0,
		outlineGreen: 0,
		outlineBlue: 0,
		outlineAlpha: 255,
		gap: 0,
		length: 5,
		thickness: 1,
		dynamicSpreadLimit: 181,
		splitDistance: 3,
		innerSplitAlpha: 1,
		outerSplitAlpha: 0.35,
		splitSizeRatio: 0,
		screenHeight: 768,
		scopeDotScale: 1,
		scopeDotUseCrosshairColor: false
	});
});

it('decodes a legacy CSGO v4 code into the new model', () => {
	expect(decodeCrosshairShareCode('CSGO-G8oAC-RyvWc-Hi3CZ-voSwn-QJbfE')).toEqual({
		format: 'legacy-v4',
		style: 8,
		followRecoil: false,
		centerDotEnabled: true,
		tStyleEnabled: false,
		outlineMode: 1,
		red: 124,
		green: 57,
		blue: 57,
		alpha: 255,
		outlineRed: 0,
		outlineGreen: 0,
		outlineBlue: 0,
		outlineAlpha: 255,
		gap: 25,
		length: 7,
		thickness: 20,
		dynamicSpreadLimit: 181,
		splitDistance: 3,
		innerSplitAlpha: 1,
		outerSplitAlpha: 0.35,
		splitSizeRatio: 0,
		screenHeight: 768,
		scopeDotScale: 1,
		scopeDotUseCrosshairColor: false
	});
});

it('migrates a legacy CSGO v1 code with the old size formulas', () => {
	expect(decodeCrosshairShareCode('CSGO-Cn37R-YE7vo-pLCAL-aURmZ-z6zkG')).toMatchObject({
		format: 'legacy-v1',
		style: 2,
		centerDotEnabled: true,
		tStyleEnabled: true,
		outlineMode: 1,
		red: 175,
		green: 81,
		blue: 213,
		alpha: 137,
		outlineAlpha: 137,
		gap: 3,
		length: 10,
		thickness: 3,
		dynamicSpreadLimit: 255,
		splitDistance: 6,
		innerSplitAlpha: 0.6,
		outerSplitAlpha: 0.4,
		splitSizeRatio: 0.5,
		screenHeight: 1080
	});
});

it('rejects an invalid code', () => {
	expect(() => decodeCrosshairShareCode('not-a-code')).toThrow(InvalidCrosshairShareCode);
});

it('emits the current console variables and keeps screen height last', () => {
	const output = crosshairToConVars(
		decodeCrosshairShareCode('CSvbPubOq37zTGqtsPTP5QTrp5CB4xFXiKRLfzJsm49ZRe')
	);
	const names = Array.from(output.matchAll(/^(cl_[a-z_]+) "/gm), (match) => match[1]);

	expect(names).toHaveLength(24);
	expect(names.at(-1)).toBe('cl_crosshair_screen_height');
	expect(output).toContain('cl_crosshair_drawoutline "0"');
	expect(output).toContain('cl_crosshairoutline_a "255"');
	expect(output).toContain('cl_ironsight_dot_scale "1"');
});
