import type {SolidBox} from '../../engine/world/props';
type Box = SolidBox;
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
