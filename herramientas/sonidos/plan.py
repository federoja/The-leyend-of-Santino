# Lista de sonidos y músicas del juego de Santino (ElevenLabs). id -> (tipo, duración, prompt, variantes, extra)
EST = "for a cute cel-shaded kids 3D adventure game for a 5-year-old, soft and friendly, clean transient, no music, no voice"
SFX = {
 # recoger y premiar
 "estrella": (0.9, f"magical sparkle pickup, rising glass chime twinkle, bright and happy, short shimmer tail, {EST}", 3),
 "moneda": (0.7, f"cartoon coin pickup, two-note metallic ding, bright, tiny sparkle tail, {EST}", 3),
 "magia": (2.2, f"magical reveal, ascending harp glissando with twinkling bells and soft shimmer, wonder and surprise, {EST}", 2),
 "jingle_premio": (3.0, "short item get fanfare for a kids adventure game, bright orchestral brass and glockenspiel, rising arpeggio ending on a sparkling major chord, magical and proud, no voices", 2),
 "jingle_jefe": (4.5, "short victory fanfare after winning a boss battle in a kids adventure game, triumphant brass, timpani roll, cymbal and glockenspiel, happy major key ending, no voices", 2),
 "fiesta": (2.0, f"short victory jingle, cheerful toy xylophone and glockenspiel fanfare, four rising notes and a sparkle, {EST}", 2),
 "mal": (0.8, f"gentle wrong-answer sound, soft descending two-note woodblock and slide whistle, playful not harsh, {EST}", 2),
 "timbre": (3.0, "classic mechanical school bell, metal clapper ringing fast on a round brass bell for two seconds, echo of a school hallway, no voices, no music, not a phone", 1),
 "ohh": (1.6, f"magical wonder swell, soft rising chimes and airy shimmer, like a surprise appearing, {EST}", 1),
 # Santino
 "salto": (0.5, f"cartoon jump, soft springy boing with a light whoosh, small child character, {EST}", 3),
 "espada": (0.5, f"toy wooden sword swing, quick airy swoosh, light and fast, {EST}", 3),
 "golpe": (0.5, f"cartoon hit on a soft ink blob monster, squishy bonk with a tiny pop, {EST}", 3),
 "ay": (0.6, f"cartoon bump when a small hero gets hurt, soft bonk with a little descending wobble, not scary, {EST}", 2),
 "puf": (0.8, f"cartoon poof, a scribble monster disappears in a puff of smoke, soft airy pop with sparkles, {EST}", 3),
 "raya": (0.35, f"crayon scribbling on paper, short waxy scratch, {EST}", 3),
 "aterriza": (0.4, f"small child landing on the ground after a jump, soft thud with grass rustle, {EST}", 2),
 # perras
 "guau_kira": (0.7, "single bark of a French bulldog, friendly and happy, short, close microphone, no other sounds, no music", 3),
 "guau_lola": (0.6, "single high-pitched yap of a tiny fluffy toy poodle puppy, happy and playful, close microphone, no other sounds, no music", 3),
 "lamida": (0.6, "happy puppy giving wet slurpy kisses, cartoon slurp, playful, close, no voice, no music", 2),
 # cofres y mundo
 "cofre": (1.6, f"wooden treasure chest opening, creaky hinge, lid thump and jingling gold coins, {EST}", 2),
 "arbusto": (0.6, f"walking through a leafy bush, quick leaves rustle, {EST}", 2),
 "vasija": (0.7, f"small clay pot breaking, ceramic crack and shards, light, {EST}", 2),
 "splash": (0.8, "small stone dropping into a shallow puddle, playful water splash with droplets, no voices, no laughter, no music", 2),
 # pasos (muy cortos, varios para que no se repitan)
 "paso_pasto": (0.25, "single soft footstep of a small child on grass, quiet, close, no other sounds", 4),
 "paso_tierra": (0.25, "single soft footstep of a small child on a dirt path, quiet, close, no other sounds", 4),
 "paso_piedra": (0.25, "single footstep of a small child with sneakers on stone floor, quiet, close, no other sounds", 4),
 "paso_madera": (0.25, "single footstep of a small child on a wooden bridge plank, hollow, quiet, close, no other sounds", 4),
 "paso_nieve": (0.3, "single footstep of a small child on fresh snow, soft crunch, quiet, close, no other sounds", 4),
 "paso_agua": (0.35, "single footstep of a small child in shallow water, small splash, quiet, close, no other sounds", 4),
 # interfaz
 "ui_toque": (0.25, f"soft menu tap, rounded wooden click with a tiny sparkle, quiet, {EST}", 2),
 "ui_abrir": (0.5, f"menu panel opening, soft paper swoosh with a light chime, {EST}", 1),
 "ui_cerrar": (0.45, f"menu panel closing, soft paper swoosh downward, {EST}", 1),
}
# ambientes que se repiten en lazo
AMB = {
 "amb_pradera": (20, "seamless looping ambience of a sunny meadow, gentle breeze, distant songbirds, soft grass rustle, peaceful, no music, no voices"),
 "amb_bosque": (20, "seamless looping ambience of an enchanted forest at dusk, crickets, soft rustling leaves, an occasional distant owl, calm, no music, no voices"),
 "amb_montes": (20, "seamless looping ambience of snowy mountains, soft whistling wind, calm, no music, no voices"),
 "amb_laguna": (20, "seamless looping ambience of a calm colorful lagoon, gentle lapping water, a few frogs, light breeze, no music, no voices"),
 "amb_pueblo": (20, "seamless looping ambience of a small friendly town square, distant children playing, birds, a faraway bicycle bell, no music, no clear words"),
 "amb_cueva": (20, "seamless looping ambience of a small cave, slow water drips, soft low room tone, gentle not scary, no music, no voices"),
}
# músicas en lazo (instrumentales)
BASE = "instrumental music for a cute 3D adventure game for a 5-year-old Argentine kid, warm and playful, constant energy with no intro and no fade-out, designed to loop seamlessly"
MUS = {
 "mus_pradera": (60, f"gentle cheerful exploration theme, 100 BPM, ukulele, glockenspiel, soft hand percussion, pizzicato strings, sunny and happy, {BASE}"),
 "mus_bosque": (60, f"mysterious but cozy enchanted forest theme, 76 BPM, celesta, soft flute, harp, light woodblocks, curious and magical, {BASE}"),
 "mus_montes": (60, f"bright mountain adventure theme, 92 BPM, bouncy marimba, acoustic guitar, light orchestral strings, counting rhythm, brave and fresh, {BASE}"),
 "mus_valle": (60, f"energetic school playground theme, 124 BPM, bouncy bass, claps, toy piano, whistles, fun and lively, {BASE}"),
 "mus_pueblo": (60, f"warm small-town theme with a gentle Argentine folk touch, 98 BPM, acoustic guitar, accordion, light percussion, friendly, {BASE}"),
 "mus_laguna": (60, f"dreamy colorful lagoon theme, 82 BPM, vibraphone, soft synth pads, harp, water-like arpeggios, calm and sparkling, {BASE}"),
 "mus_torre": (60, f"exciting final tower climb theme, 112 BPM, playful orchestral strings, pizzicato, timpani, bright brass, heroic and determined but not scary, no sleigh bells, not Christmas, {BASE}"),
 "mus_jefe": (60, f"fun boss battle theme for kids, 132 BPM, driving cartoon orchestra, brass stabs, snare, playful tension, never scary, {BASE}"),
 "mus_salita": (60, f"gentle kindergarten classroom theme, 92 BPM, soft piano, music box, pizzicato strings, light hand claps, curious and cozy, a calm morning at school, {BASE}"),
 "mus_egreso": (45, f"joyful graduation party celebration, 124 BPM, bright brass, glockenspiel, ukulele, hand claps, festive drums, triumphant and happy, kids cheering feeling but no voices, {BASE}"),
 "mus_fin": (60, f"warm emotional ending theme for kids, 88 BPM, piano, soft strings, glockenspiel, gentle and hopeful, proud and tender, a new beginning, the first day of school, {BASE}"),
 "mus_menu": (45, f"warm title screen theme, 96 BPM, music box, ukulele, soft strings, inviting and sweet, {BASE}"),
}
