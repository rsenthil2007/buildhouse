export class VastuEngine {
    /**
     * Advanced coordinate parser supporting dual-occupancy sub-grids
     */
    static generateLayout(width, length, facing, requestedRooms, rules) {
        const cellWidth = width / rules.grid_layout.cols;
        const cellLength = length / rules.grid_layout.rows;
        
        let roomsOutput = [];
        // Track the count of items assigned inside specific zones
        let zoneOccupancyCount = {}; 

        const executionQueue = rules.room_priorities.filter(room => requestedRooms.includes(room));

        for (const roomName of executionQueue) {
            let placed = false;

            for (let r = 0; r < rules.grid_layout.rows; r++) {
                for (let c = 0; c < rules.grid_layout.cols; c++) {
                    const cellKey = `${r},${c}`;
                    const zoneInfo = rules.grid_layout.zones[cellKey];
                    const currentOccupancy = zoneOccupancyCount[cellKey] || 0;

                    // Condition 1: Zone is completely untouched and empty
                    if (zoneInfo.allowed_rooms.includes(roomName) && currentOccupancy === 0) {
                        roomsOutput.push({
                            name: roomName,
                            zone: zoneInfo.name,
                            geometry: { x: c * cellWidth, y: r * cellLength, w: cellWidth, h: cellLength }
                        });
                        zoneOccupancyCount[cellKey] = 1;
                        placed = true;
                        break;
                    } 
                    
                    // Condition 2: Zone has 1 room, but configuration rules permit a dual sub-split
                    else if (zoneInfo.allowed_rooms.includes(roomName) && currentOccupancy === 1 && zoneInfo.sub_split !== "none") {
                        // Find the original item placed in this zone to resize its boundary boxes
                        const originalRoom = roomsOutput.find(rm => rm.zone === zoneInfo.name);
                        
                        if (originalRoom) {
                            const baseX = c * cellWidth;
                            const baseY = r * cellLength;

                            if (zoneInfo.sub_split === "horizontal") {
                                // Cut block horizontally: top half gets primary room, bottom half gets secondary room
                                originalRoom.geometry.h = cellLength / 2;
                                roomsOutput.push({
                                    name: roomName,
                                    zone: `${zoneInfo.name} (Util)`,
                                    geometry: { x: baseX, y: baseY + (cellLength / 2), w: cellWidth, h: cellLength / 2 }
                                });
                            } else if (zoneInfo.sub_split === "vertical") {
                                // Cut block vertically: left half gets primary room, right half gets secondary room
                                originalRoom.geometry.w = cellWidth / 2;
                                roomsOutput.push({
                                    name: roomName,
                                    zone: `${zoneInfo.name} (Util)`,
                                    geometry: { x: baseX + (cellWidth / 2), y: baseY, w: cellWidth / 2, h: cellLength }
                                });
                            }
                            
                            zoneOccupancyCount[cellKey] = 2; // Mark block as completely saturated
                            placed = true;
                            break;
                        }
                    }
                }
                if (placed) break;
            }
        }
        return { plot: { width, length, facing }, rooms: roomsOutput };
    }
}
