import * as outer from './editions/outer.js'
import * as well from './editions/well.js'
import * as kratos from './editions/kratos.js'
import * as pair from './editions/pair.js'
import * as rescue from './marks/rescue.js'
import * as last from './marks/last.js'
import * as rift from './marks/rift.js'
import * as rebirth from './marks/rebirth.js'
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
import * as arcane from './editions/arcane.js'
import { fitted } from './fit.js'

export const editions = {
  outer, well, kratos, pair, rescue, last, rift, rebirth,
  ghost, astro, persona, nier, zelda, xvi, dive, arc, scarlet, ryza,
  walk, gta6, rdr2, wilds, siege, sifu, ori, doctor, dmc,
  // Drawn up to the border of its canvas: shown a little smaller.
  arcane: fitted('arcane', arcane),
}
