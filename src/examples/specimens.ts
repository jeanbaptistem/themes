export interface CodeSample { readonly file: string; readonly text: string }

/**
 * An invented project per page. `«classes|text»` marks a colored run; `paint` in parts.ts turns it into a span.
 */
export interface Specimens {
  readonly shell: string;
  readonly code: readonly CodeSample[];
  readonly diff: string;
  readonly monitor: string;
  readonly cpu: readonly number[];
  /** Names for the component examples: three files and an ignored folder, then three hosts. */
  readonly files: readonly [string, string, string, string];
  readonly hosts: readonly [string, string, string];
}

const cpu = [12, 14, 18, 15, 22, 31, 28, 24, 36, 44, 41, 52, 61, 58, 66, 74, 83, 91, 88, 79, 71, 64, 69, 57, 48, 42, 46, 39, 33, 37, 29, 24, 27, 35, 43, 55, 62, 71, 86, 94, 90, 82, 68, 54, 47, 38, 30, 26];

/** A gauge that reads the thickness of fjord ice. */
export const ice: Specimens = {
  cpu,
  files: ["gauge.rs", "crossing.rs", "alarm.rs", "target/"],
  hosts: ["skerry", "holm", "nes"],
  shell: `«cyan bold|~/work/ice-gauge» «magenta bold|main» «yellow|[~2]»«green|[+1]»«blue|[?1]»
«green|>» git log --oneline -4
«yellow|b41d7e2» («brightCyan bold|HEAD -> »«brightGreen bold|main») Warn when the ice drops under 12 cm
«yellow|0c93fa8» Read the gauge every ten minutes
«yellow|e7725bd» («brightRed bold|origin/main») Mark the safe crossings
«yellow|5a1f046» Drop the summer schedule
«green|>» cargo test
«brightGreen bold|   Compiling» ice-gauge v0.3.0
«brightYellow bold|warning»: unused variable: «strong|\`wind\`»
«brightGreen bold|     Running» unittests src/lib.rs
test gauge::reads_depth ... «green|ok»
test crossing::closes_when_thin ... «green|ok»
test alarm::rings_at_night ... «red|FAILED»

test result: «red|FAILED». 46 passed; 1 failed
«cyan bold|~/work/ice-gauge» «magenta bold|main» «yellow|[~2]»«green|[+1]»«blue|[?1]»
«red|>» «cursor| »`,
  code: [] = [
  { file: "ice.ts", text: `«faint|// Ice under 12 cm does not carry a person.»
«syn-keyword|import» { readGauge } «syn-keyword|from» «syn-string|"./gauge.ts"»;

«syn-keyword|const» «syn-constant|SAFE_CM» = «syn-constant|12»;

«syn-keyword|export interface» «syn-type|Reading» {
  station: «syn-type|string»;
  depth: «syn-type|number»;
}

«syn-keyword|export async function» «syn-function|canCross»(id: «syn-type|string») {
  «syn-keyword|const» { depth } = «syn-keyword|await» «syn-function|readGauge»(id);
  «syn-keyword|if» (depth >= «syn-constant|SAFE_CM») «syn-keyword|return» «syn-constant|true»;
  console.«syn-function|warn»(«syn-string|\`thin ice at \${id}\`»);
  «syn-keyword|return» «syn-constant|false»;
}`, },
  { file: "gauge.py", text: `«syn-keyword|from» dataclasses «syn-keyword|import» dataclass

«faint|# Depth is in centimetres.»
«syn-function|@dataclass»(frozen=«syn-constant|True»)
«syn-keyword|class» «syn-type|Reading»:
    station: «syn-type|str»
    depth: «syn-type|float» = «syn-constant|0.0»

    «syn-keyword|def» «syn-function|safe»(self, limit: «syn-type|int» = «syn-constant|12») -> «syn-type|bool»:
        «syn-keyword|if» self.depth < «syn-constant|0»:
            «syn-keyword|raise» «syn-type|ValueError»(«syn-string|f"bad: {self.depth}"»)
        «syn-keyword|return» self.depth >= limit` },
],
  diff: `«strong bold|diff --git a/src/crossing.rs b/src/crossing.rs»
«strong bold|--- a/src/crossing.rs»
«strong bold|+++ b/src/crossing.rs»
«cyan|@@ -18,5 +18,8 @@» impl Crossing {
     pub fn update(&mut self, depth: f32) {
«del|-        self.open = depth > 10.0;»
«del|-        self.sledges = 4;»
«add|+        if depth < SAFE_CM {»
«add|+            self.open = false;»
«add|+            return;»
«add|+        }»
«add|+        self.sledges = (depth / 6.0) as u8;»
         self.checked = true;
     }

«faint| 1 file changed, »«green|5 insertions(+)»«faint|, »«red|2 deletions(-)»`,
  monitor: `«soft|  pid  command          user      cpu     mem»
 4121  ice-gauge        inga    «red|91.4%»    1.2G
«sel| 3987  tide-map         inga    34.0%    412M»
 1204  readings         db       «green|6.2%»    288M
  881  harbour          www      «green|1.1%»     46M
 5530  lantern          inga     «green|0.9%»     14M

«accent|f» filter  «accent|k» kill  «accent|s» sort  «accent|q» quit`,
};

/** A dye workshop that turns pastel leaves into blue wool. */
export const pastel: Specimens = {
  cpu,
  files: ["vat.rs", "leaves.rs", "wool.rs", "target/"],
  hosts: ["bazacle", "daurade", "matabiau"],
  shell: `«cyan bold|~/atelier/pastel» «magenta bold|main» «yellow|[~2]»«green|[+1]»«blue|[?1]»
«green|>» git log --oneline -4
«yellow|d18e6c4» («brightCyan bold|HEAD -> »«brightGreen bold|main») Let the wool rest before the second dip
«yellow|72a90bf» Weigh the leaves before the mill
«yellow|f3056ea» («brightRed bold|origin/main») Dry each cocagne for forty days
«yellow|19cb8d7» Stop heating the vat at noon
«green|>» cargo test
«brightGreen bold|   Compiling» pastel v0.4.2
«brightYellow bold|warning»: unused variable: «strong|\`rain\`»
«brightGreen bold|     Running» unittests src/lib.rs
test leaves::weighs_the_harvest ... «green|ok»
test vat::keeps_its_heat ... «green|ok»
test wool::turns_blue_in_the_air ... «red|FAILED»

test result: «red|FAILED». 58 passed; 1 failed
«cyan bold|~/atelier/pastel» «magenta bold|main» «yellow|[~2]»«green|[+1]»«blue|[?1]»
«red|>» «cursor| »`,
  code: [] = [
  { file: "brick.ts", text: `«faint|// Foraine bricks are 42 cm long, 28 wide and 5 high.»
«syn-keyword|import» { quarry } «syn-keyword|from» «syn-string|"./garonne.ts"»;

«syn-keyword|const» «syn-constant|LENGTH_CM» = «syn-constant|42»;

«syn-keyword|export interface» «syn-type|Arch» {
  span: «syn-type|number»;
  open: «syn-type|boolean»;
}

«syn-keyword|export async function» «syn-function|layCourse»(arch: «syn-type|Arch») {
  «syn-keyword|const» clay = «syn-keyword|await» «syn-function|quarry»(«syn-string|"rive gauche"»);
  «syn-keyword|if» (!arch.open) «syn-keyword|throw new» «syn-type|RangeError»(«syn-string|"river closed"»);
  «syn-keyword|return» Math.«syn-function|ceil»(arch.span / «syn-constant|LENGTH_CM») * clay;
}` },
  { file: "bridge.py", text: `«syn-keyword|from» dataclasses «syn-keyword|import» dataclass

«syn-function|@dataclass»(frozen=«syn-constant|True»)
«syn-keyword|class» «syn-type|Bridge»:
    name: «syn-type|str»
    arches: «syn-type|int» = «syn-constant|7»

    «syn-keyword|def» «syn-function|reflect»(self) -> «syn-type|list»[«syn-type|str»]:
        «faint|# The river doubles every arch.»
        «syn-keyword|return» [self.name] * self.arches * «syn-constant|2»` },
],
  diff: `«strong bold|diff --git a/src/vat.rs b/src/vat.rs»
«strong bold|--- a/src/vat.rs»
«strong bold|+++ b/src/vat.rs»
«cyan|@@ -27,5 +27,8 @@» impl Vat {
     pub fn dip(&mut self, wool: &mut Wool) {
«del|-        wool.shade = Shade::Blue;»
«del|-        self.dips = 1;»
«add|+        if self.heat < WARM {»
«add|+            wool.shade = Shade::Green;»
«add|+            return;»
«add|+        }»
«add|+        self.dips += 1;»
         wool.hang(AIR);
     }

«faint| 1 file changed, »«green|5 insertions(+)»«faint|, »«red|2 deletions(-)»`,
  monitor: `«soft|  pid  command          user      cpu     mem»
 4121  pastel           ines    «red|91.4%»    1.2G
«sel| 3987  mill             ines    34.0%    412M»
 1204  ledger           db       «green|6.2%»    288M
  881  market           www      «green|1.1%»     46M
 5530  lamps            ines     «green|0.9%»     14M

«accent|f» filter  «accent|k» kill  «accent|s» sort  «accent|q» quit`,
};
