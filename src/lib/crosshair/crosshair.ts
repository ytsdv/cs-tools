import type { Crosshair } from "./sharecode";

interface CrosshairOutline {
    enabled: boolean;
    value: number;
}

interface OutlineOffset {
    xy: number;
    wh: number;
}

export function drawCrosshair(
    crosshair: Crosshair,
    canvas: HTMLCanvasElement,
    isDeployed: boolean = false
): HTMLCanvasElement {
    const context = canvas.getContext('2d');
    if (!context) return canvas;

    // Clear the canvas
    context.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate center coordinates
    const centerX = canvas.clientWidth / 2;
    const centerY = canvas.clientHeight / 2;

    // Save context state
    context.save();

    // Set initial outline properties
    context.strokeStyle = "#000";
    context.globalAlpha = 0.03;

    // Configure outline settings
    const outline: CrosshairOutline = {
        enabled: crosshair.outlineEnabled,
        value: crosshair.outline
    };

    const outlineWidth = Math.max(1, Math.floor(outline.value));
    const offset: OutlineOffset = {
        xy: 0.5 * outlineWidth,
        wh: 1 * outlineWidth
    };
    console.log(crosshair);

    // Set crosshair style
    context.fillStyle = `rgb(${crosshair.red}, ${crosshair.green}, ${crosshair.blue})`;
    context.lineWidth = outlineWidth;
    context.globalAlpha = (crosshair.alphaEnabled ? crosshair.alpha : 200) / 255;

    // Calculate crosshair dimensions
    const thickness = Math.max(1, Math.floor((crosshair.thickness + 0.2222) / 0.4444));
    const length = Math.floor((crosshair.length + 0.2222) / 0.4445);
    const startX = centerX - Math.floor(thickness / 2);
    const startY = centerY - Math.floor(thickness / 2);

    // Calculate gap
    let gap = (crosshair.gap < 0 ? -Math.floor(-crosshair.gap) : Math.floor(crosshair.gap)) + 4;

    // Adjust gap based on style and deployment state
    if (crosshair.style !== 2 || isDeployed) {
        gap = (crosshair.gap < -4 ? -Math.floor(-crosshair.gap) : Math.floor(crosshair.gap)) + 4;
        if (isDeployed && crosshair.deployedWeaponGapEnabled) {
            gap += 3;
        }
    } else {
        gap += 1;
    }

    // Draw crosshair parts
    drawCrosshairPart(context, startX + thickness + gap, startY, length, thickness, offset, outline);
    drawCrosshairPart(context, startX - gap - length, startY, length, thickness, offset, outline);

    if (!crosshair.tStyleEnabled) {
        drawCrosshairPart(context, startX, startY - gap - length, thickness, length, offset, outline);
    }

    drawCrosshairPart(context, startX, startY + thickness + gap, thickness, length, offset, outline);

    // Draw center dot if enabled
    if (crosshair.centerDotEnabled) {
        drawCrosshairPart(context, startX, startY, thickness, thickness, offset, outline);
    }

    // Restore context state
    context.restore();

    return canvas;
}

export function drawCrosshairPart(
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    offset: OutlineOffset,
    outline: CrosshairOutline
): void {
    // Draw the main crosshair part
    context.fillRect(x, y, width, height);

    // Draw outline if enabled
    if (outline.enabled && outline.value !== 0) {
        if (outline.value < 1) {
            // Draw thin outline
            context.beginPath();
            context.moveTo(x - offset.xy, y + height);
            context.lineTo(x - offset.xy, y - offset.xy);
            context.lineTo(x + width, y - offset.xy);
            context.stroke();
        } else {
            // Draw full outline
            context.strokeRect(x - offset.xy, y - offset.xy, width + offset.wh, height + offset.wh);
        }
    }
}
