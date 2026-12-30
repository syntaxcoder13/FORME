import type { services } from "./services";

interface Pose {
  scale: number;
  rotate: number;
  offsetX: number;
  offsetY: number;
  shadowWidth: number;
  shadowOpacity: number;
  entranceRotation: number;
  exitRotation: number;
  drift: number;
  period: number;
  origin?: string;
}

// Positions are percentages of a square stage. The razor pivots on its rivet.
export const poses: Record<typeof services[number]["id"], Pose> = {
  haircut:        { scale: .98, rotate: 4, offsetX: -1, offsetY: 0, shadowWidth: 46, shadowOpacity: .15, entranceRotation: 17, exitRotation: -12, drift: 53, period: 3.7 },
  "beard-sculpt": { scale: 1.02, rotate: -6, offsetX: 0, offsetY: 1, shadowWidth: 59, shadowOpacity: .12, entranceRotation: -22, exitRotation: 16, drift: -74, period: 4.2 },
  "hot-shave":    { scale: .98, rotate: -5, offsetX: 0, offsetY: 1, shadowWidth: 58, shadowOpacity: .14, entranceRotation: 32, exitRotation: -22, drift: 12, period: 4, origin: "25.7% 47.5%" },
  "hair-colour":  { scale: .95, rotate: -3, offsetX: 0, offsetY: 1, shadowWidth: 58, shadowOpacity: .17, entranceRotation: 12, exitRotation: -8, drift: 8, period: 4.6 },
  "hair-spa":     { scale: 1, rotate: 3, offsetX: 2, offsetY: 0, shadowWidth: 41, shadowOpacity: .14, entranceRotation: -9, exitRotation: 9, drift: -5, period: 4.5 },
  facial:         { scale: .94, rotate: -3, offsetX: -2, offsetY: 0, shadowWidth: 39, shadowOpacity: .13, entranceRotation: 7, exitRotation: -8, drift: 3, period: 5 },
  "womens-styling": { scale: .97, rotate: -6, offsetX: 1, offsetY: 0, shadowWidth: 52, shadowOpacity: .14, entranceRotation: -19, exitRotation: 14, drift: 69, period: 3.8 },
};
