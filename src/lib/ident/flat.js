import * as outer from './flat/outer.js'
import * as well from './flat/well.js'
import * as kratos from './flat/kratos.js'
import * as pair from './flat/pair.js'
import * as rescue from './flat/rescue.js'
import * as last from './flat/last.js'
import * as rift from './flat/rift.js'
import * as rebirth from './flat/rebirth.js'
import * as ghost from './flat/ghost.js'
import * as astro from './flat/astro.js'
import * as persona from './flat/persona.js'
import * as nier from './flat/nier.js'
import * as zelda from './flat/zelda.js'
import * as xvi from './flat/xvi.js'
import * as dive from './flat/dive.js'
import * as arc from './flat/arc.js'
import * as scarlet from './flat/scarlet.js'
import * as ryza from './flat/ryza.js'
import * as walk from './flat/walk.js'
import * as gta6 from './flat/gta6.js'
import * as rdr2 from './flat/rdr2.js'
import * as wilds from './flat/wilds.js'
import * as siege from './flat/siege.js'
import * as sifu from './flat/sifu.js'
import * as ori from './flat/ori.js'
import * as doctor from './flat/doctor.js'
import * as dmc from './flat/dmc.js'
import * as control from './flat/control.js'
import * as fallout from './flat/fallout.js'
import * as miside from './flat/miside.js'
import * as mgs from './flat/mgs.js'
import * as splat from './flat/splat.js'
import * as hifi from './flat/hifi.js'
import * as mario from './flat/mario.js'
import * as kirby from './flat/kirby.js'
import * as forest from './flat/forest.js'
import * as pt from './flat/pt.js'
import * as arcane from './flat/arcane.js'
import { fitted } from './fit.js'
export { firsts } from './firsts/flat.js'

// The same logos made of lines and shapes only, without any picture. Five of them (strand, cyber,
// portal, ring and sky) are drawn by plates.js and renderer.js themselves, and so are not in this list.
export const editions = {
  outer, well, kratos, pair, rescue, last, rift, rebirth,
  ghost: fitted('ghost', ghost), astro: fitted('astro', astro),
  persona: fitted('persona', persona), nier: fitted('nier', nier),
  zelda: fitted('zelda', zelda), xvi: fitted('xvi', xvi), dive: fitted('dive', dive),
  arc: fitted('arc', arc), scarlet: fitted('scarlet', scarlet), ryza: fitted('ryza', ryza),
  walk: fitted('walk', walk), gta6: fitted('gta6', gta6), rdr2: fitted('rdr2', rdr2),
  wilds: fitted('wilds', wilds), siege: fitted('siege', siege), sifu: fitted('sifu', sifu),
  ori: fitted('ori', ori), doctor: fitted('doctor', doctor), dmc: fitted('dmc', dmc),
  control: fitted('control', control), fallout: fitted('fallout', fallout),
  miside: fitted('miside', miside), mgs: fitted('mgs', mgs), splat: fitted('splat', splat),
  hifi: fitted('hifi', hifi), mario: fitted('mario', mario), kirby: fitted('kirby', kirby),
  forest: fitted('forest', forest), pt: fitted('pt', pt),
  arcane: fitted('arcane', arcane),
}
