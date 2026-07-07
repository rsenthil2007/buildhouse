export class CanvasRenderer {
    constructor(canvasElement) {
        this.canvas = canvasElement;
        this.ctx = canvasElement.getContext('2d');
        this.padding = 50;
    }

    draw(layoutData) {
        const ctx = this.ctx;
        const canvas = this.canvas;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const plotW = layoutData.plot.width;
        const plotL = layoutData.plot.length;
        const scale = Math.min((canvas.width - this.padding * 2) / plotW, (canvas.height - this.padding * 2) / plotL);
        const offsetX = (canvas.width - (plotW * scale)) / 2;
        const offsetY = (canvas.height - (plotL * scale)) / 2;

        ctx.lineWidth = 4;
        ctx.strokeStyle = '#1e293b';
        ctx.strokeRect(offsetX, offsetY, plotW * scale, plotL * scale);

        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Facing Direction: ${layoutData.plot.facing}`, canvas.width / 2, offsetY - 15);

        layoutData.rooms.forEach(room => {
            const geom = room.geometry;
            const rx = offsetX + (geom.x * scale);
            const ry = offsetY + (geom.y * scale);
            const rw = geom.w * scale;
            const rh = geom.h * scale;

            // Apply distinct soft tint to bathroom utilities for structural separation
            ctx.fillStyle = room.name === "Bathroom" ? "#f0fdf4" : "#f8fafc";
            ctx.fillRect(rx, ry, rw, rh);
            ctx.lineWidth = 2;
            ctx.strokeStyle = room.name === "Bathroom" ? "#16a34a" : "#64748b";
            ctx.strokeRect(rx, ry, rw, rh);

            // Adapt text layouts gracefully to narrower split boxes
            const isSmallBox = rw < 100 || rh < 100;
            ctx.fillStyle = '#0f172a';
            ctx.font = isSmallBox ? 'bold 10px sans-serif' : 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(room.name, rx + (rw / 2), ry + (rh / 2) - (isSmallBox ? 5 : 8));

            ctx.fillStyle = '#94a3b8';
            ctx.font = isSmallBox ? '7px sans-serif' : '9px sans-serif';
            ctx.fillText(`(${room.zone})`, rx + (rw / 2), ry + (rh / 2) + (isSmallBox ? 7 : 10));
        });
    }
}
