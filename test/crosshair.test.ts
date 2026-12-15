import { expect, it } from 'vitest';
import { buildShapes, type Shape } from '#lib/crosshair/crosshair.ts';
import type { Crosshair } from '#lib/crosshair/sharecode.ts';

const W = 1920;
const H = 1080;
const CX = W / 2;
const CY = H / 2;

const BASE: Crosshair = {
	format: 'cs2-v1',
	style: 4,
	followRecoil: false,
	centerDotEnabled: false,
	tStyleEnabled: false,
	outlineMode: 1,
	red: 255,
	green: 0,
	blue: 255,
	alpha: 255,
	outlineRed: 0,
	outlineGreen: 0,
	outlineBlue: 0,
	outlineAlpha: 255,
	gap: 4,
	length: 8,
	thickness: 2,
	dynamicSpreadLimit: 255,
	splitDistance: 3,
	innerSplitAlpha: 0,
	outerSplitAlpha: 1,
	splitSizeRatio: 1,
	screenHeight: 1080,
	scopeDotScale: 1,
	scopeDotUseCrosshairColor: false
};

function geometry(shapes: Shape[]) {
	return shapes.map((shape) => ({
		type: shape.type,
		a: shape.a,
		m1: shape.m1,
		ol: shape.ol
	}));
}

const OUTLINE_MODES = [
	[1, [1, 1]],
	[2, [1, 0]]
] as const;

it('matches the reference Static Cross (style 4) geometry', () => {
	const expected = [
		[948, 539, 955, 540],
		[964, 539, 971, 540],
		[959, 544, 960, 551],
		[959, 528, 960, 535]
	];

	for (const [outlineMode, ol] of OUTLINE_MODES) {
		const shapes = buildShapes({ ...BASE, outlineMode });
		expect(geometry(shapes)).toEqual(expected.map((a) => ({ type: 0, a, m1: 0, ol })));
	}
});

it('clamps a negative gap for Classic (style 2) and Dynamic Quadrant (style 7)', () => {
	const expected = [
		[952, 539, 959, 540],
		[960, 539, 967, 540],
		[959, 540, 960, 547],
		[959, 532, 960, 539]
	];

	for (const style of [2, 7]) {
		for (const [outlineMode, ol] of OUTLINE_MODES) {
			const shapes = buildShapes({ ...BASE, style, gap: -10, outlineMode });
			expect(geometry(shapes)).toEqual(expected.map((a) => ({ type: 0, a, m1: 0, ol })));
		}
	}
});

it('matches the reference Static Square (style 8) geometry', () => {
	const expected = [
		[954, 534, 963, 535],
		[954, 544, 963, 545],
		[954, 534, 955, 545],
		[964, 534, 965, 545]
	];

	for (const [outlineMode, ol] of OUTLINE_MODES) {
		const shapes = buildShapes({ ...BASE, style: 8, outlineMode });
		expect(geometry(shapes)).toEqual(expected.map((a) => ({ type: 0, a, m1: 0, ol })));
	}
});

it('matches the reference Static Quadrant (style 9) geometry', () => {
	for (const [outlineMode, ol] of OUTLINE_MODES) {
		const shapes = buildShapes({
			...BASE,
			style: 9,
			thickness: 4,
			gap: 10,
			splitSizeRatio: 0.5,
			outlineMode
		});

		expect(shapes).toHaveLength(1);
		expect(shapes[0].type).toBe(2);
		expect(shapes[0].a).toEqual([CX - 0.5, CY - 0.5, 14, 4]);
		expect(shapes[0].m1).toBeCloseTo(Math.PI / 4, 10);
		expect(shapes[0].ol).toEqual(ol);
	}
});

it('uses the decoded outline colour and alpha for full and half outlines', () => {
	for (const [outlineMode, ol] of OUTLINE_MODES) {
		const shapes = buildShapes({
			...BASE,
			outlineMode,
			outlineRed: 51,
			outlineGreen: 102,
			outlineBlue: 255,
			outlineAlpha: 102
		});

		for (const shape of shapes) {
			expect(shape.fill).toEqual([1, 0, 1, 1]);
			expect(shape.outline).toEqual([0.2, 0.4, 1, 0.4]);
			expect(shape.ol).toEqual(ol);
		}
	}
});
