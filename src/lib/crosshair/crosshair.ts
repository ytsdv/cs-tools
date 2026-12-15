// This renderer is a TypeScript port of public/js/preview.js from
// patriqcs/cursed-crosshair-generator.
// Source: https://github.com/patriqcs/cursed-crosshair-generator
//
// MIT License
//
// Copyright (c) 2026 patriQ
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import type { Crosshair } from '#lib/crosshair/sharecode.ts';

export const PREVIEW_SCREEN_WIDTH = 1920;
export const PREVIEW_SCREEN_HEIGHT = 1080;

type Rgba = [number, number, number, number];

export interface Shape {
	type: 0 | 1 | 2;
	a: [number, number, number, number];
	m1: number;
	ol: [number, number];
	fill: Rgba;
	outline: Rgba;
}

const PI = Math.PI;
const HALF_PI = PI / 2;

function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}

function lerp(from: number, to: number, amount: number): number {
	return from + (to - from) * amount;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
	const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
	return t * t * (3 - 2 * t);
}

function halfWeight(theta: number): number {
	return Math.max(smoothstep(0, HALF_PI, theta), smoothstep(-HALF_PI, -PI, theta));
}

function roundHalfAway(value: number): number {
	return value < 0 ? -Math.round(-value) : Math.round(value);
}

export function scalePx(value: number, referenceHeight: number, screenHeight: number): number {
	if (!(value > 0)) return 0;
	if (referenceHeight === screenHeight) return value;
	return Math.max(1, roundHalfAway((value * screenHeight) / referenceHeight));
}

export function scaleGap(value: number, referenceHeight: number, screenHeight: number): number {
	if (value > 0) return scalePx(value, referenceHeight, screenHeight);
	if (!(value < 0)) return 0;
	if (referenceHeight === screenHeight) return value;
	return Math.min(-1, roundHalfAway((value * screenHeight) / referenceHeight));
}

function thicknessMetrics(value: number): { hi: number; lo: number; odd: boolean } {
	const rounded = Math.max(1, Math.round(value));
	const hi = (rounded + 1) >> 1;
	const lo = rounded - hi;
	return { hi, lo, odd: hi !== lo };
}

function outlineExtents(mode: number): { ol: [number, number]; on: boolean } {
	if (mode === 1) return { ol: [1, 1], on: true };
	if (mode === 2) return { ol: [1, 0], on: true };
	return { ol: [0, 0], on: false };
}

function shapeMask(shape: Shape, px: number, py: number): [number, number] {
	const a = shape.a;

	if (shape.type === 1) {
		const dx = px - a[0];
		const dy = py - a[1];
		const theta = Math.atan2(dx, -dy);
		const inner = a[2] - a[3];
		const radius = Math.hypot(dx, dy);
		const k = halfWeight(theta);
		const outerOutline = a[2] + lerp(shape.ol[0], shape.ol[1], k);
		const innerOutline = inner - lerp(shape.ol[1], shape.ol[0], k);
		const outlineMask =
			smoothstep(outerOutline + 0.5, outerOutline - 0.5, radius) *
			smoothstep(innerOutline - 0.5, innerOutline + 0.5, radius);
		const fillMask =
			smoothstep(a[2] + 0.5, a[2] - 0.5, radius) * smoothstep(inner - 0.5, inner + 0.5, radius);
		return [outlineMask, fillMask];
	}

	if (shape.type === 2) {
		const dx = px - a[0];
		const dy = py - a[1];
		const theta = Math.atan2(dx, -dy);
		const ang = Math.abs(theta - Math.floor(theta * (2 / PI)) * HALF_PI - PI / 4);
		const radius = Math.hypot(dx, dy);
		const radiusClamped = Math.max(radius, 1);
		const invRadius = 1 / radiusClamped;
		const halfWidth = 0.5 * shape.m1;
		const k = halfWeight(theta);
		const outlineAmount = lerp(shape.ol[0], shape.ol[1], k);
		const half = 0.5 / radiusClamped;
		const inner = a[2] - a[3];
		const outerOutline = a[2] + outlineAmount;
		const innerOutline = inner - lerp(shape.ol[1], shape.ol[0], k);
		const radialOutline =
			smoothstep(outerOutline + 0.5, outerOutline - 0.5, radius) *
			smoothstep(innerOutline - 0.5, innerOutline + 0.5, radius);
		const radialFill =
			smoothstep(a[2] + 0.5, a[2] - 0.5, radius) * smoothstep(inner - 0.5, inner + 0.5, radius);
		const angularOutline = smoothstep(
			halfWidth + (outlineAmount + 0.5) * invRadius,
			halfWidth + (outlineAmount - 0.5) * invRadius,
			ang
		);
		const angularFill = smoothstep(halfWidth + half, halfWidth - half, ang);
		return [radialOutline * angularOutline, radialFill * angularFill];
	}

	const outlineMask =
		px >= a[0] - shape.ol[0] &&
		py >= a[1] - shape.ol[0] &&
		px <= a[2] + shape.ol[1] &&
		py <= a[3] + shape.ol[1]
			? 1
			: 0;
	const fillMask = px >= a[0] && py >= a[1] && px <= a[2] && py <= a[3] ? 1 : 0;
	return [outlineMask, fillMask];
}

function shadePixel(shapes: Shape[], px: number, py: number, out: Rgba): Rgba {
	let fillRed = 0;
	let fillGreen = 0;
	let fillBlue = 0;
	let fillAlpha = 0;
	let outlineRed = 0;
	let outlineGreen = 0;
	let outlineBlue = 0;
	let outlineAlpha = 0;

	for (const shape of shapes) {
		const [outlineMask, fillMask] = shapeMask(shape, px, py);
		const currentFillAlpha = fillMask * shape.fill[3];
		if (currentFillAlpha >= fillAlpha) {
			fillRed = shape.fill[0];
			fillGreen = shape.fill[1];
			fillBlue = shape.fill[2];
			fillAlpha = currentFillAlpha;
		}
		const currentOutlineAlpha = outlineMask * shape.outline[3];
		if (currentOutlineAlpha >= outlineAlpha) {
			outlineRed = shape.outline[0];
			outlineGreen = shape.outline[1];
			outlineBlue = shape.outline[2];
			outlineAlpha = currentOutlineAlpha;
		}
	}

	const effectiveOutlineAlpha = (1 - fillAlpha) * outlineAlpha;
	out[0] = lerp(outlineRed * effectiveOutlineAlpha, fillRed, fillAlpha);
	out[1] = lerp(outlineGreen * effectiveOutlineAlpha, fillGreen, fillAlpha);
	out[2] = lerp(outlineBlue * effectiveOutlineAlpha, fillBlue, fillAlpha);
	out[3] = lerp(effectiveOutlineAlpha, 1, fillAlpha);
	return out;
}

export function buildShapes(
	crosshair: Crosshair,
	screenHeight = PREVIEW_SCREEN_HEIGHT,
	screenWidth = PREVIEW_SCREEN_WIDTH
): Shape[] {
	const style = clamp(Math.round(crosshair.style), 0, 9);
	const referenceHeight = Math.max(240, crosshair.screenHeight);
	const length = Math.min(
		255,
		scalePx(clamp(crosshair.length, 0, 255), referenceHeight, screenHeight)
	);
	const thickness = Math.min(
		32,
		scalePx(clamp(crosshair.thickness, 0, 32), referenceHeight, screenHeight)
	);
	const gap = clamp(
		scaleGap(clamp(crosshair.gap, -3840, 3840), referenceHeight, screenHeight),
		-3840,
		3840
	);
	const gapPositive = Math.max(0, gap);
	const dot = crosshair.centerDotEnabled;
	const tStyle = crosshair.tStyleEnabled;
	const outlineMode = clamp(Math.round(crosshair.outlineMode), 0, 2);
	const { ol, on: outlineOn } = outlineExtents(outlineMode);

	const alpha = clamp(crosshair.alpha, 0, 255) / 255;
	const fill: Rgba = [
		clamp(crosshair.red, 0, 255) / 255,
		clamp(crosshair.green, 0, 255) / 255,
		clamp(crosshair.blue, 0, 255) / 255,
		alpha
	];
	const outlineAlpha = clamp(crosshair.outlineAlpha, 0, 255) / 255;
	const outline: Rgba = outlineOn
		? [
				clamp(crosshair.outlineRed, 0, 255) / 255,
				clamp(crosshair.outlineGreen, 0, 255) / 255,
				clamp(crosshair.outlineBlue, 0, 255) / 255,
				outlineAlpha
			]
		: [0, 0, 0, 0];

	const cx = Math.trunc(screenWidth / 2);
	const cy = Math.trunc(screenHeight / 2);
	const shapes: Shape[] = [];

	const addRect = (x0: number, y0: number, x1: number, y1: number): void => {
		shapes.push({
			type: 0,
			a: [x0, y0, x1 - 1, y1 - 1],
			m1: 0,
			ol,
			fill,
			outline
		});
	};

	const addRing = (
		type: 1 | 2,
		centerOffset: number,
		outer: number,
		width: number,
		m1: number
	): void => {
		shapes.push({
			type,
			a: [cx - centerOffset - 0.5, cy - centerOffset - 0.5, outer, width],
			m1,
			ol,
			fill,
			outline
		});
	};

	const cross = (rawDistance: number): void => {
		if (length <= 0 || thickness <= 0) return;

		const dist = Math.max(0, rawDistance);
		const { hi, lo, odd } = thicknessMetrics(thickness);
		const adj = odd ? -1 : 0;
		const left = Math.floor(cx - dist);
		const right = Math.ceil(cx + dist) + adj;
		const bottom = Math.ceil(cy + dist) + adj;

		addRect(left - length, cy - hi, left, cy + lo);
		addRect(right, cy - hi, right + length, cy + lo);
		addRect(cx - hi, bottom, cx + lo, bottom + length);

		if (!tStyle) {
			const top = Math.floor(cy - dist - length);
			addRect(cx - hi, top, cx + lo, top + length);
		}
	};

	const circle = (radius: number): void => {
		if (radius < 0 || thickness <= 0) return;

		const { odd } = thicknessMetrics(thickness);
		addRing(1, odd ? 0.5 : 0, radius + thickness, Math.max(1, thickness - 1), 0);
	};

	const drawDot = (): void => {
		if (thickness <= 0) return;

		const { hi, lo } = thicknessMetrics(thickness);
		shapes.push({
			type: 0,
			a: [cx - hi, cy - hi, cx + lo - 1, cy + lo - 1],
			m1: 0,
			ol,
			fill,
			outline
		});
	};

	// The static preview has zero spread. The minimum distance is the dot size.
	const dynamicDistance = dot ? thickness : 0;

	if (dot || style === 6) drawDot();

	switch (style) {
		case 0:
			cross(dynamicDistance);
			break;
		case 1:
			circle(dynamicDistance);
			break;
		case 2:
			cross(gap);
			break;
		case 3:
			circle(Math.max(1, gap));
			break;
		case 4:
		case 5:
		case 7:
			cross(gapPositive);
			break;
		case 6:
			break;
		case 8: {
			if (thickness <= 0) break;

			const { odd } = thicknessMetrics(thickness);
			const adj = odd && dot ? -1 : 0;
			const right = Math.floor(cx + gapPositive);
			const left = Math.floor(cx - gapPositive - thickness + adj);
			const bottom = Math.floor(cy + gapPositive);
			const top = Math.floor(cy - gapPositive - thickness + adj);

			addRect(left, top, right, top + thickness);
			addRect(left, bottom, right, bottom + thickness);
			addRect(left, top, left + thickness, bottom + thickness);
			addRect(right, top, right + thickness, bottom + thickness);
			break;
		}
		case 9: {
			const { odd } = thicknessMetrics(thickness);
			const ratio = clamp(crosshair.splitSizeRatio, 0, 1);
			addRing(
				2,
				odd && thickness >= 1 ? 0.5 : 0,
				Math.max(1, gap) + thickness,
				thickness,
				(ratio * 90 * PI) / 180
			);
			break;
		}
	}

	return shapes.slice(0, 64);
}

export function drawCrosshair(crosshair: Crosshair, canvas: HTMLCanvasElement): HTMLCanvasElement {
	const context = canvas.getContext('2d');
	if (!context) return canvas;

	context.clearRect(0, 0, canvas.width, canvas.height);

	const shapes = buildShapes(crosshair);
	if (shapes.length === 0) return canvas;

	const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
	const logicalWidth = Math.max(1, Math.round(canvas.width / dpr));
	const logicalHeight = Math.max(1, Math.round(canvas.height / dpr));
	const centerX = Math.trunc(PREVIEW_SCREEN_WIDTH / 2);
	const centerY = Math.trunc(PREVIEW_SCREEN_HEIGHT / 2);
	const left = Math.floor(centerX - logicalWidth / 2);
	const top = Math.floor(centerY - logicalHeight / 2);

	const offscreen = document.createElement('canvas');
	offscreen.width = logicalWidth;
	offscreen.height = logicalHeight;
	const offscreenContext = offscreen.getContext('2d');
	if (!offscreenContext) return canvas;

	const image = offscreenContext.createImageData(logicalWidth, logicalHeight);
	const pixel: Rgba = [0, 0, 0, 0];

	for (let y = 0; y < logicalHeight; y++) {
		for (let x = 0; x < logicalWidth; x++) {
			shadePixel(shapes, left + x, top + y, pixel);
			if (pixel[3] <= 0) continue;

			const index = (y * logicalWidth + x) * 4;
			image.data[index] = Math.round(clamp(pixel[0], 0, 1) * 255);
			image.data[index + 1] = Math.round(clamp(pixel[1], 0, 1) * 255);
			image.data[index + 2] = Math.round(clamp(pixel[2], 0, 1) * 255);
			image.data[index + 3] = Math.round(clamp(pixel[3], 0, 1) * 255);
		}
	}

	offscreenContext.putImageData(image, 0, 0);
	context.imageSmoothingEnabled = false;
	context.drawImage(
		offscreen,
		0,
		0,
		logicalWidth,
		logicalHeight,
		0,
		0,
		canvas.width,
		canvas.height
	);

	return canvas;
}
