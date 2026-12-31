import * as sora from './editions/sora.js'
import * as strand from './editions/strand.js'
import * as cyber from './editions/cyber.js'
import * as portal from './editions/portal.js'
import * as ring from './editions/ring.js'
import * as sky from './editions/sky.js'
import * as outer from './editions/outer.js'
import * as well from './editions/well.js'
import * as kratos from './editions/kratos.js'
import * as pair from './editions/pair.js'
import * as rescue from './editions/rescue.js'
import * as last from './editions/last.js'
import * as rift from './editions/rift.js'
import * as rebirth from './editions/rebirth.js'
import * as ghost from './editions/ghost.js'
import * as astro from './editions/astro.js'
import * as persona from './editions/persona.js'
import * as nier from './editions/nier.js'
import * as zelda from './editions/zelda.js'
import * as xvi from './editions/xvi.js'
import * as dive from './editions/dive.js'
import * as arc from './editions/arc.js'
import * as scarlet from './editions/scarlet.js'
import * as ryza from './editions/ryza.js'
import * as walk from './editions/walk.js'
import * as gta6 from './editions/gta6.js'
import * as rdr2 from './editions/rdr2.js'
import * as wilds from './editions/wilds.js'
import * as siege from './editions/siege.js'
import * as sifu from './editions/sifu.js'
import * as ori from './editions/ori.js'
import * as doctor from './editions/doctor.js'
import * as dmc from './editions/dmc.js'
import * as control from './editions/control.js'
import * as fallout from './editions/fallout.js'
import * as miside from './editions/miside.js'
import * as mgs from './editions/mgs.js'
import * as splat from './editions/splat.js'
import * as hifi from './editions/hifi.js'
import * as mario from './editions/mario.js'
import * as kirby from './editions/kirby.js'
import * as forest from './editions/forest.js'
import * as arcane from './editions/arcane.js'
import { fitted } from './fit.js'
export { firsts } from './firsts/drawn.js'

// The logos painted with pictures of objects made in 3D. Each has a sheet in assets/marks.
// 工作室の標志は、目録に 2 つある（はじめの sora と、流れの中の return）。関数の名前だけを替えて、同じ絵を使う
const again = { ...sora, shader: sora.shader.replace(/\bsora(Layer|Cut)\b/g, 'return$1') }

export const editions = {
  sora, return: again,
  strand, cyber, portal, ring, sky, outer, well, kratos, pair, rescue, last, rift, rebirth,
  ghost, astro, persona, nier, zelda, xvi, dive, arc, scarlet, ryza, walk, gta6, rdr2, wilds,
  siege, sifu, ori, doctor, dmc, control, fallout, miside, mgs, splat, hifi, mario, kirby,
  forest,
  // Drawn up to the border of its canvas: shown a little smaller.
  arcane: fitted('arcane', arcane),
}
