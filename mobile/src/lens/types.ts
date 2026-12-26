import type {DayTile, Geo} from './week';

export type WeekP = {geo: Geo; days: DayTile[]; today: number; day: number; onDay: (i: number) => void; deck?: {current: DeckApi | null}};
/* what the deck of cards needs from the tiles: a picture of each one, where it stands, and a way to choose one */
export type DeckApi = {shot: (i: number) => HTMLCanvasElement | null; pose: (i: number) => {x: number; y: number; s: number; a: number; rx: number; ry: number; rz: number}; hide: (v: boolean) => void; jump: (i: number) => void};
export type RestGeo = {w: number; h: number; cy: number; RR: number};
/* clock: seconds left. breath: seconds since the first breath. hold: a finger is on the light. set: the light was let go here */
export type RestP = {geo: RestGeo; clock: () => number; breath: () => number; hold: () => void; set: (s: number) => void};
export type DoneP = {w: number; h: number; cy: number; k: number; before: DayTile /* the plan */; tile: DayTile /* what you did */; go: boolean; done: () => void};
export type WeeksGeo = {w: number; cols: number; pitch: number; y0: number; H: number};
export type WeeksP = {geo: WeeksGeo; n: number; now: number; held: string[]; /* seven letters for each week: t trained, b breathed, s cover day, n nothing, f to come */ marks: string[]; rows: string[]; onWeek: (i: number) => void};
export type BarsP = {w: number; h: number; vals: (number | null)[]; names: string[]; onPick: (i: number) => void};
