import type { NpcId } from "../types/game";

export interface NpcWorldPlacement {
  npcId: NpcId;
  position: [number, number, number];
  rotationY: number;
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hairColor: string;
  accentColor: string;
  interactionRadius: number;
}

export interface BuildingColliderDef {
  id: string;
  position: [number, number, number];
  size: [number, number, number];
}

export const CITY_HALF_EXTENT = 36;
export const PLAYER_SPAWN: [number, number, number] = [0, 1.1, 7];

export const NPC_PLACEMENTS: Record<NpcId, NpcWorldPlacement> = {
  raju: {
    npcId: "raju",
    position: [-12.2, 0.08, 11.2],
    rotationY: Math.PI * 0.28,
    shirtColor: "#d97706",
    pantsColor: "#334155",
    skinColor: "#c68b59",
    hairColor: "#1e293b",
    accentColor: "#f59e0b",
    interactionRadius: 4.5,
  },
  maya: {
    npcId: "maya",
    position: [0, 0.08, -11.8],
    rotationY: 0,
    shirtColor: "#0e7490",
    pantsColor: "#0f172a",
    skinColor: "#d49a6a",
    hairColor: "#18181b",
    accentColor: "#06b6d4",
    interactionRadius: 4.5,
  },
  kabir: {
    npcId: "kabir",
    position: [12.2, 0.08, 11.2],
    rotationY: -Math.PI * 0.28,
    shirtColor: "#581c87",
    pantsColor: "#111827",
    skinColor: "#b87d52",
    hairColor: "#27272a",
    accentColor: "#a855f7",
    interactionRadius: 4.5,
  },
};

export const DISTRICT_COLLIDERS: BuildingColliderDef[] = [
  // Raju's Auto Garage main building & parked apron car
  { id: "garage-main", position: [-18.5, 2.7, 17], size: [11, 5.4, 8.4] },
  { id: "garage-car", position: [-15.2, 0.75, 9.6], size: [3.9, 1.5, 2.0] },
  // Maya's Tech Hub
  { id: "tech-hub-main", position: [0, 5.0, -20.5], size: [13, 10, 9.5] },
  // Kabir's Night Lounge
  { id: "lounge-main", position: [18.5, 3.2, 17], size: [11, 6.4, 8.4] },
  // Surrounding mid-rise coastal city corner blocks
  { id: "infill-nw", position: [-19, 6, -18], size: [12, 12, 10] },
  { id: "infill-ne", position: [19, 7, -18], size: [12, 14, 10] },
  // Parked street sedans along boulevard shoulders
  { id: "street-car-1", position: [6.4, 0.75, -6.5], size: [2.0, 1.5, 3.9] },
  { id: "street-car-2", position: [-6.4, 0.75, 16.5], size: [2.0, 1.5, 3.9] },
  { id: "street-car-3", position: [16.5, 0.75, -5.8], size: [3.9, 1.5, 2.0] },
  // Perimeter safety boundaries keeping player in the coastal district
  { id: "bound-north", position: [0, 3, -34], size: [74, 6, 2] },
  { id: "bound-south", position: [0, 3, 34], size: [74, 6, 2] },
  { id: "bound-west", position: [-34, 3, 0], size: [2, 6, 70] },
  { id: "bound-east", position: [34, 3, 0], size: [2, 6, 70] },
];

export const STREET_LAMPS: Array<{
  id: string;
  position: [number, number, number];
  armRotationY: number;
  color: string;
}> = [
  { id: "lamp-nw", position: [-5.1, 0.08, -5.1], armRotationY: Math.PI * 0.25, color: "#ffd28a" },
  { id: "lamp-ne", position: [5.1, 0.08, -5.1], armRotationY: -Math.PI * 0.25, color: "#ffd28a" },
  { id: "lamp-sw", position: [-5.1, 0.08, 5.1], armRotationY: Math.PI * 0.75, color: "#ffd28a" },
  { id: "lamp-se", position: [5.1, 0.08, 5.1], armRotationY: -Math.PI * 0.75, color: "#ffd28a" },
  { id: "lamp-west-1", position: [-14.5, 0.08, -4.8], armRotationY: 0, color: "#ffd28a" },
  { id: "lamp-east-1", position: [14.5, 0.08, -4.8], armRotationY: 0, color: "#ffd28a" },
  { id: "lamp-south-1", position: [-4.8, 0.08, 18.5], armRotationY: Math.PI * 0.5, color: "#ffd28a" },
  { id: "lamp-south-2", position: [4.8, 0.08, 18.5], armRotationY: -Math.PI * 0.5, color: "#ffd28a" },
];
