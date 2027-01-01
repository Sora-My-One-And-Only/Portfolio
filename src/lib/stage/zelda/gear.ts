import dragonPack from '../../../assets/models/zelda/dragon.pack?url';
import gearPack from '../../../assets/models/zelda/gear.pack?url';
import harePack from '../../../assets/models/zelda/hare.pack?url';
import treatsPack from '../../../assets/models/zelda/treats.pack?url';
import { type Pieces, pieces } from './pieces';

/**
 * この世界の、動く物の形をまとめて読みこむ：道しるべの板と柱・薪・鍋・宝箱・作品の鉄の板（scripts/scenes/make_gear.py）、
 * うさぎの胴・頭・腕・足（make_hare.py）、空の竜（make_dragon.py）、食べ物・皿・お面（make_treats.py）。名前は、どれも重ならない
 */
export const gear = async (): Promise<Pieces> => Object.assign({}, ...await Promise.all([
  pieces(gearPack, [['board0'], ['board1'], ['board2'], ['board3'], ['pole'], ['logs'], ['pot', 'soup'], ['boxwood', 'boxiron'], ['lidwood', 'lidiron'], ['plate']], 5),
  pieces(harePack, [['bodycloth', 'bodywool', 'bodyhide', 'bodyiron', 'bodythread', 'bodyscreen'], ['headcloth', 'headthread', 'headbutton'], ['armcloth', 'armwool'], ['legcloth', 'leghide']], 1.5),
  pieces(treatsPack, [['carrot'], ['mushroom'], ['apple'], ['dish'], ['mask']], 1.5), pieces(dragonPack),
]));
