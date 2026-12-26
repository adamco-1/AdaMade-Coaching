import type {RefObject} from 'react';
import type {DayTile, Geo} from '../lens/week';
import type {DeckApi} from '../lens/types';

export type DeckP = {geo: Geo; top: number; h: number; days: DayTile[]; day: number; today: number; scroll: RefObject<any>; api: {current: DeckApi | null}};
/* The tiles become seven day buttons when the page scrolls. The phone builds do not have this yet: their page scrolls as it always did */
export const deckRoom = (_g: Geo, _h: number, _top: number) => 0;
export function Deck(_: DeckP) { return null; }
