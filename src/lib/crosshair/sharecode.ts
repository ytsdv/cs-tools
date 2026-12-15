import {
	decodeCrosshairShareCode as decodeShareCode,
	InvalidCrosshairShareCode,
	type Crosshair as ShareCodeCrosshair,
	type CrosshairLegacyV1,
	type CrosshairLegacyV3,
	type CrosshairLegacyV4
} from 'csgo-sharecode';

export { InvalidCrosshairShareCode };

export interface Crosshair {
	format: 'cs2-v1' | 'legacy-v1' | 'legacy-v3' | 'legacy-v4';
	style: number;
	followRecoil: boolean;
	centerDotEnabled: boolean;
	tStyleEnabled: boolean;
	outlineMode: number;
	red: number;
	green: number;
	blue: number;
	alpha: number;
	outlineRed: number;
	outlineGreen: number;
	outlineBlue: number;
	outlineAlpha: number;
	gap: number;
	length: number;
	thickness: number;
	dynamicSpreadLimit: number;
	splitDistance: number;
	innerSplitAlpha: number;
	outerSplitAlpha: number;
	splitSizeRatio: number;
	screenHeight: number;
	scopeDotScale: number;
	scopeDotUseCrosshairColor: boolean;
}

const LEGACY_STYLE_MAP: Record<number, number> = { 0: 0, 1: 4, 2: 2, 3: 0, 4: 4, 5: 5 };
const LEGACY_COLOR_PRESETS: Record<number, [number, number, number]> = {
	0: [250, 50, 50],
	1: [50, 250, 50],
	2: [250, 250, 50],
	3: [50, 50, 250],
	4: [50, 250, 250]
};

function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}

function roundInt(value: number, min: number, max: number): number {
	return clamp(Math.round(value), min, max);
}

function roundStep(value: number, min: number, max: number): number {
	return Number((Math.round(clamp(value, min, max) * 100) / 100).toFixed(2));
}

// The old engine uses banker's rounding for pixel sizes.
function bankerRound(value: number): number {
	const floor = Math.floor(value);
	const diff = value - floor;

	if (Math.abs(diff - 0.5) < 1e-9) {
		return floor % 2 === 0 ? floor : floor + 1;
	}

	return Math.round(value);
}

function migrateLegacyV1(old: CrosshairLegacyV1): Crosshair {
	const screenHeight = 1080;
	const size = Math.max(0, old.length);
	const oldThickness = Math.max(0, old.thickness);
	const barLength = Math.max(0, bankerRound((size * screenHeight) / 480));
	const barThickness = Math.max(1, bankerRound((oldThickness * screenHeight) / 480));
	const innerEdge = Math.trunc(4 + old.gap) + Math.floor(barThickness / 2);
	const gap = Math.max(0, innerEdge);

	let red = old.red;
	let green = old.green;
	let blue = old.blue;
	const preset = LEGACY_COLOR_PRESETS[old.color];

	if (preset) {
		[red, green, blue] = preset;
	}

	const alpha = old.alphaEnabled ? old.alpha : 255;
	const outlineMode = old.outlineEnabled && old.outline > 0 ? 1 : 0;
	const style = LEGACY_STYLE_MAP[old.style] ?? 4;

	return {
		format: 'legacy-v1',
		style: roundInt(style, 0, 9),
		followRecoil: old.followRecoil,
		centerDotEnabled: old.centerDotEnabled,
		tStyleEnabled: old.tStyleEnabled,
		outlineMode,
		red: roundInt(red, 0, 255),
		green: roundInt(green, 0, 255),
		blue: roundInt(blue, 0, 255),
		alpha: roundInt(alpha, 0, 255),
		outlineRed: 0,
		outlineGreen: 0,
		outlineBlue: 0,
		outlineAlpha: roundInt(alpha, 0, 255),
		gap: roundInt(gap, -3840, 3840),
		length: roundInt(barLength, 0, 255),
		thickness: roundInt(barThickness, 0, 32),
		dynamicSpreadLimit: 255,
		splitDistance: roundInt(old.splitDistance, 0, 127),
		innerSplitAlpha: roundStep(old.innerSplitAlpha, 0, 1),
		outerSplitAlpha: roundStep(old.outerSplitAlpha, 0.3, 1),
		splitSizeRatio: roundStep(old.splitSizeRatio, 0, 1),
		screenHeight,
		scopeDotScale: 1,
		scopeDotUseCrosshairColor: false
	};
}

function migrateLegacyPixel(old: CrosshairLegacyV3 | CrosshairLegacyV4): Crosshair {
	const outlineMode =
		old.format === 'legacy-v3' ? (old.outlineEnabled ? 1 : 0) : clamp(old.outlineMode, 0, 2);

	return {
		format: old.format,
		style: Math.min(old.style, 9),
		followRecoil: old.followRecoil,
		centerDotEnabled: old.centerDotEnabled,
		tStyleEnabled: old.tStyleEnabled,
		outlineMode,
		red: old.red,
		green: old.green,
		blue: old.blue,
		alpha: old.alpha,
		outlineRed: 0,
		outlineGreen: 0,
		outlineBlue: 0,
		outlineAlpha: old.alpha,
		gap: old.gap,
		length: old.length,
		thickness: old.thickness,
		dynamicSpreadLimit: old.dynamicSpreadLimit,
		splitDistance: old.splitDistance,
		innerSplitAlpha: old.innerSplitAlpha,
		outerSplitAlpha: old.outerSplitAlpha,
		splitSizeRatio: old.splitSizeRatio,
		screenHeight: old.screenHeight,
		scopeDotScale: 1,
		scopeDotUseCrosshairColor: false
	};
}

function convertCrosshair(decoded: ShareCodeCrosshair): Crosshair {
	switch (decoded.format) {
		case 'cs2-v1':
			return decoded;
		case 'legacy-v1':
			return migrateLegacyV1(decoded);
		case 'legacy-v3':
		case 'legacy-v4':
			return migrateLegacyPixel(decoded);
	}
}

export function decodeCrosshairShareCode(shareCode: string): Crosshair {
	let decoded: ShareCodeCrosshair;

	try {
		decoded = decodeShareCode(shareCode.trim());
	} catch {
		throw new InvalidCrosshairShareCode();
	}

	return convertCrosshair(decoded);
}

export function crosshairToConVars(crosshair: Crosshair): string {
	return `
cl_crosshairstyle "${crosshair.style}"
cl_crosshair_length "${crosshair.length}"
cl_crosshair_thickness "${crosshair.thickness}"
cl_crosshair_gap "${crosshair.gap}"
cl_crosshairdot "${Number(crosshair.centerDotEnabled)}"
cl_crosshair_t "${Number(crosshair.tStyleEnabled)}"
cl_crosshair_recoil "${Number(crosshair.followRecoil)}"
cl_crosshair_drawoutline "${crosshair.outlineMode}"
cl_crosshaircolor_r "${crosshair.red}"
cl_crosshaircolor_g "${crosshair.green}"
cl_crosshaircolor_b "${crosshair.blue}"
cl_crosshaircolor_a "${crosshair.alpha}"
cl_crosshairoutline_r "${crosshair.outlineRed}"
cl_crosshairoutline_g "${crosshair.outlineGreen}"
cl_crosshairoutline_b "${crosshair.outlineBlue}"
cl_crosshairoutline_a "${crosshair.outlineAlpha}"
cl_crosshair_dynamic_spread_limit "${crosshair.dynamicSpreadLimit}"
cl_crosshair_dynamic_splitdist "${crosshair.splitDistance}"
cl_crosshair_dynamic_splitalpha_innermod "${crosshair.innerSplitAlpha}"
cl_crosshair_dynamic_splitalpha_outermod "${crosshair.outerSplitAlpha}"
cl_crosshair_dynamic_maxdist_splitratio "${crosshair.splitSizeRatio}"
cl_ironsight_usecrosshaircolor "${Number(crosshair.scopeDotUseCrosshairColor)}"
cl_ironsight_dot_scale "${crosshair.scopeDotScale}"
cl_crosshair_screen_height "${crosshair.screenHeight}"
`;
}
