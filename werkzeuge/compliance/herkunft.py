# Herkunft aller fremden Werke. Einzige Quelle fuer Inventar, SBOM und Prueflauf.
# Kennung: (Titel, Urheber, Lizenz SPDX, Originalseite, bezogen ueber, Stand)
PH='https://polyhaven.com/a/';OG='https://opengameart.org/content/';SP='github.com/zuujis-cc0/'
W={}
def ph(n,wer,rep,st):W['ph:'+n]=(n,wer,'CC0-1.0',PH+n,SP+rep,st)
def og(k,t,wer,s,st):W['og:'+k]=(t,wer,'CC0-1.0',OG+k,SP+'opengameart-sound-effect-'+str(s),st)
W['three']=('three.js r188','three.js authors','MIT','https://github.com/mrdoob/three.js','github.com/mrdoob/three.js','6f694ad')
W['rb']=('Microsoft Rocketbox Avatar Library','Microsoft; Rocketbox Studios, Havok','MIT','https://github.com/microsoft/Microsoft-Rocketbox','github.com/microsoft/Microsoft-Rocketbox','0943055')
W['kitten']=('Kitten TTS 2 Nano, deutsche Ausgabe (nur Werkzeug, nicht ausgeliefert)','KittenML / Stellon Labs','Apache-2.0','https://huggingface.co/KittenML/kitten-tts-2-nano','vom Projektleiter bereitgestellt','nano_de.onnx sha256 ca09996f…, voices_de.npz sha256 6e2d7924…')
W['grenze']=('Grenze Regular und Italic 1.003','The Grenze Project Authors (Omnibus-Type)','OFL-1.1','https://github.com/Omnibus-Type/Grenze','github.com/google/fonts','1.003')
W['gotisch']=('Grenze Gotisch 1.002','The Grenze Gotisch Project Authors (Omnibus-Type)','OFL-1.1','https://github.com/Omnibus-Type/Grenze-Gotisch','github.com/google/fonts','1.002')
W['acg:ThatchedRoof001A']=('ThatchedRoof001A','ambientCG','CC0-1.0','https://ambientcg.com/a/ThatchedRoof001A',SP+'ambientcg-materials-more-8','6e94401')
for z in '''leafy_grass|Charlotte Baglioni|polyhaven-textures-ground-and-terrain-3|146ba9a
withered_grass|Charlotte Baglioni|polyhaven-textures-ground-and-terrain-5|de5ffb9
leaves_forest_ground|Dario Barresi, Dimitrios Savva|polyhaven-textures-ground-and-terrain-3|146ba9a
forest_ground_04|Rico Cilliers, Rob Tuytel|polyhaven-textures-ground-and-terrain-2|55bd14a
forest_leaves_03|Dimitrios Savva, Rob Tuytel|polyhaven-textures-ground-and-terrain-2|55bd14a
mud_forest|eye-candy.xyz|polyhaven-textures-ground-and-terrain-4|3adff90
old_stone_wall|Charlotte Baglioni|polyhaven-textures-stone-2|58b6d0d
rough_plaster_broken|Rob Tuytel|polyhaven-textures-concrete-3|77cbdc6
white_plaster_rough_01|Rob Tuytel|polyhaven-textures-concrete-3|77cbdc6
rough_wood|Rob Tuytel|polyhaven-textures-wood-3|208f39d
weathered_planks|Dario Barresi, Dimitrios Savva|polyhaven-textures-wood-3|208f39d
pine_bark|Dimitrios Savva|polyhaven-textures-wood-3|208f39d
jolcham_oak_bark_01|Charlotte Baglioni|polyhaven-textures-wood-2|a6394e3
caban|Rico Cilliers, colormass|polyhaven-textures-textiles-and-leather|2dd8f80
fabric_leather_02|Rob Tuytel|polyhaven-textures-textiles-and-leather|2dd8f80
rough_linen|Rico Cilliers, colormass|polyhaven-textures-textiles-and-leather-2|027e0b7
hessian_230|Rico Cilliers, colormass|polyhaven-textures-textiles-and-leather-2|027e0b7
fir_tree_01|Rico Cilliers, Rob Tuytel|polyhaven-models-nature-2|5f89c41
grass_medium_02|Rico Cilliers|polyhaven-models-nature-2|5f89c41
tree_small_02|Rico Cilliers|polyhaven-models-nature-5|5a7479b
rock_moss_set_02|Kless Gyzen|polyhaven-models-nature-5|5a7479b
tree_stump_01|Rob Tuytel|polyhaven-models-nature-5|5a7479b
shrub_02|Rico Cilliers|polyhaven-models-nature-5|5a7479b
dead_tree_trunk_02|Jenelle van Heerden, Rico Cilliers|polyhaven-models-nature|5ee24cb
dry_branches_medium_01|Rico Cilliers|polyhaven-models-nature|5ee24cb
fern_02|Rico Cilliers, Rob Tuytel|polyhaven-models-nature|5ee24cb
nettle_plant|Rico Cilliers, Rob Tuytel|polyhaven-models-nature-3|954e2f5
pine_roots|Rob Tuytel|polyhaven-models-nature-3|954e2f5'''.split('\n'):ph(*z.split('|'))
ST={3:'3b62423',8:'f6a6985',9:'4c8ca81',10:'538d3bd',11:'a9b33a0',12:'d599dc2'}
for z in '''windy-ambient-noise|Windy Ambient Noise|Some Weirdo|3
baby-animals-sounds-pack|Baby Animals Sounds Pack|Technopeasant|8
dog-growl|Dog Growl|bonebrah|8
medieval-sound-effects-weapon-impacts|Medieval Sound Effects: Weapon Impacts|MedicineStorm|8
various-sound-effects|Various Sound Effects|laleksic|8
10-book-page-flips|10 Book Page Flips|StarNinjas|9
100-cc0-sfx-2|100 CC0 SFX #2|rubberduck|9
25-cc0-bang-firework-sfx|25 CC0 Bang/Firework SFX|rubberduck|9
7-eating-crunches|7 Eating Crunches|StarNinjas|9
crickets-ambient-noise-loopable|Crickets Ambient Noise|Wolfgang_|9
fireplace-sound-loop|Fireplace Sound Loop|PagDev|9
large-wings-flap|Large Wings Flap (nach „fast simple chop 5“, dave.des, freesound.org, CC0)|AntumDeluge|9
tree-creaking|Tree Creaking|AntumDeluge|9
waterflow-sound|Waterflow Sound|TyberiusGames|9
100-cc0-metal-and-wood-sfx|100 CC0 Metal and Wood SFX|rubberduck|10
75-cc0-breaking-falling-hit-sfx|75 CC0 Breaking/Falling/Hit SFX|rubberduck|10
80-cc0-creature-sfx|80 CC0 Creature SFX|rubberduck|10
ambient-bird-sounds|Ambient Bird Sounds|isaiah658|10
crow-caw|Crow Caw|zeroisnotnull|10
horse-trotting|Horse Trotting|EZduzziteh|10
open-chest-sfx|Open Chest SFX|Oiboo|10
coin-sounds|Coin Sounds|syncopika|11
crows-singing|Crows Singing|IgnasD|11
different-steps-on-wood-stone-leaves-gravel-and-mud|Different Steps on Wood, Stone, Leaves, Gravel and Mud|TinyWorlds|11
dog-snarl-grunt-grumble|Dog Snarl Grunt Grumble|qubodup|11
fantasy-sound-effects-tinysized-sfx|Fantasy Sound Effects (Tinysized SFX)|Vehicle (Jan Schupke)|11
fantozzis-footsteps-grasssand-stone|Fantozzi's Footsteps|qubodup|11
forest-bird-sounds|Forest Bird Sounds|pauliuw|11
15-vocal-male-strainhurtpainjump-sounds|15 Vocal Male Strain/Hurt/Pain/Jump Sounds|qubodup|12
20-rustles-dry-leaves|20 Rustles of Dry Leaves|qubodup|12
35-wooden-crackshitsdestructions|35 Wooden Cracks/Hits/Destructions|qubodup|12
37-hitspunches|37 Hits/Punches|qubodup|12
6-short-water-splashes|6 Short Water Splashes (pdsounds.org, gemeinfrei)|qubodup|12
swish-bamboo-stick-weapon-swhoshes|Swish: Bamboo Stick Weapon Swhoshes|qubodup|12'''.split('\n'):
    k,t,w,s=z.split('|');og(k,t,w,int(s),ST[int(s)])
P=lambda *a:['ph:'+x for x in a];O=lambda *a:['og:'+x for x in a]
KURZ=O('different-steps-on-wood-stone-leaves-gravel-and-mud','20-rustles-dry-leaves','fantozzis-footsteps-grasssand-stone','35-wooden-crackshitsdestructions','37-hitspunches','medieval-sound-effects-weapon-impacts','100-cc0-sfx-2','100-cc0-metal-and-wood-sfx','swish-bamboo-stick-weapon-swhoshes','15-vocal-male-strainhurtpainjump-sounds','10-book-page-flips','open-chest-sfx','coin-sounds','crows-singing','crow-caw','forest-bird-sounds','baby-animals-sounds-pack','tree-creaking','various-sound-effects','25-cc0-bang-firework-sfx','7-eating-crunches','75-cc0-breaking-falling-hit-sfx','large-wings-flap','fantasy-sound-effects-tinysized-sfx','horse-trotting','6-short-water-splashes')
STOFF=P('caban','rough_linen','hessian_230','fabric_leather_02');E=[]
# (Muster, fremde Werke, Bearbeitung). Erste passende Zeile gilt. Leere Liste = eigens fuer dieses Spiel gemacht.
REGELN=[
('lib/three.*.js',['three'],'unverändert, bytegleich mit dem Original'),
('schrift/grenze_gotisch.woff',['gotisch'],'nur als WOFF verpackt'),('schrift/grenze*.woff',['grenze'],'nur als WOFF verpackt'),('schrift/OFL.txt',['grenze','gotisch'],'Lizenztext'),
('ton/st_*.mp3',['kitten'],'Sprachausgabe eigener Texte, Klangfarbe, Höhe und Tempo je Rolle verändert'),('ton/stimmen.json',E,'eigenes Verzeichnis der Dialogaufnahmen'),
('ton/kurz.mp3',KURZ,'geschnitten, gefiltert, gemischt, teils selbst errechnet'),('ton/kurz.json',E,'eigenes Schnittverzeichnis'),('ton/tier.json',E,'eigenes Schnittverzeichnis'),
('ton/tier.mp3',O('baby-animals-sounds-pack','dog-growl','dog-snarl-grunt-grumble','80-cc0-creature-sfx','large-wings-flap'),'geschnitten, Tonhöhe verändert; Enten, Gänse, Geheul, Winseln selbst errechnet'),
('ton/tag.mp3',O('ambient-bird-sounds','forest-bird-sounds'),'gemischt, Schleife'),('ton/wind.mp3',O('windy-ambient-noise'),'gefiltert, Schleife'),('ton/feuer.mp3',O('fireplace-sound-loop'),'gefiltert, Schleife'),('ton/nacht.mp3',O('crickets-ambient-noise-loopable'),'gefiltert, Schleife'),('ton/bach.mp3',O('waterflow-sound'),'gefiltert, Schleife'),
('ton/wagen.mp3',O('tree-creaking','medieval-sound-effects-weapon-impacts'),'mit errechnetem Rollen gemischt'),('ton/muehle.mp3',O('medieval-sound-effects-weapon-impacts'),'Klappern, mit errechnetem Mahlgeräusch gemischt'),('ton/ofen.mp3',O('fireplace-sound-loop'),'gefiltert, mit errechnetem Rauschen gemischt'),('ton/kessel.mp3',E,'selbst errechnet'),
('ton/sz_*.mp3',E,'selbst errechnet'),('ton/abspann.mp3',E,'eigene Melodie, selbst errechnet'),('ton/regen.mp3',E,'selbst errechnet'),
('tex/gras*',P('leafy_grass','withered_grass'),'umgefärbt, gemischt'),('tex/laub*',P('leaves_forest_ground'),'umgefärbt'),('tex/weg*',P('forest_ground_04'),'umgefärbt'),('tex/stein*',P('old_stone_wall'),'umgefärbt'),('tex/putz*',P('rough_plaster_broken','white_plaster_rough_01'),'umgefärbt, gemischt'),('tex/balken*',P('rough_wood'),'umgefärbt'),('tex/brett*',P('weathered_planks'),'umgefärbt'),('tex/ziegel*',E,'selbst errechnet (Biberschwanz)'),('tex/stroh*',['acg:ThatchedRoof001A'],'umgefärbt'),('tex/rinde_f*',P('pine_bark'),'umgefärbt'),('tex/rinde_b*',P('jolcham_oak_bark_01'),'umgefärbt'),('tex/stoff*',P('rough_linen'),'verkleinert, entfärbt'),
('tex/fichte_*',P('fir_tree_01'),'zu Baumkarten gerechnet'),('tex/buche*',P('tree_small_02'),'zu Baumkarten gerechnet'),('tex/baeume.json',P('fir_tree_01','tree_small_02'),'Maße der Baumkarten'),('tex/wiese.webp',P('fern_02'),'zwei Farnbüschel, alles übrige selbst errechnet'),
('tex/pflaster*',E,'selbst errechnet'),('tex/quader*',E,'selbst errechnet'),('tex/fels*',E,'selbst errechnet'),('tex/himmel.jpg',E,'selbst errechnet'),
('natur/b_laub*',P('leaves_forest_ground'),'umgefärbt, Höhe errechnet'),('natur/b_streu*',P('forest_leaves_03'),'umgefärbt, Höhe errechnet'),('natur/b_erde*',P('mud_forest'),'umgefärbt, Höhe errechnet'),('natur/b_moos*',P('leafy_grass'),'umgefärbt, Höhe errechnet'),('natur/blatt.webp',P('tree_small_02'),'einzelnes Blatt'),
('natur/ast*',P('dry_branches_medium_01'),'vereinfacht'),('natur/buche*',P('tree_small_02'),'vereinfacht'),('natur/farn*',P('fern_02'),'vereinfacht'),('natur/fels*',P('rock_moss_set_02'),'vereinfacht'),('natur/halm*',P('grass_medium_02'),'vereinfacht'),('natur/nessel*',P('nettle_plant'),'vereinfacht'),('natur/rinde*',P('fir_tree_01'),'vereinfacht'),('natur/stamm_*',P('fir_tree_01'),'vereinfacht'),('natur/strauch*',P('shrub_02'),'vereinfacht'),('natur/stumpf*',P('tree_stump_01'),'vereinfacht'),('natur/totholz*',P('dead_tree_trunk_02'),'vereinfacht'),('natur/wurzel*',P('pine_roots'),'vereinfacht'),
('natur/modelle*',P('fir_tree_01','tree_small_02','rock_moss_set_02','tree_stump_01','dead_tree_trunk_02','pine_roots','dry_branches_medium_01','fern_02','nettle_plant','grass_medium_02','shrub_02'),'Netze auf wenige Dreiecke vereinfacht'),
('natur/kronen*',P('fir_tree_01','tree_small_02'),'Baumkronen neu gerechnet'),('natur/laubwerk*',P('tree_small_02'),'Zweigbilder neu gerechnet'),('natur/nadelwerk*',P('fir_tree_01'),'Zweigbilder neu gerechnet'),('natur/flor*',E,'selbst errechnet'),
('leute/hase*',E,'eigenes Modell'),('leute/kanin.json',E,'eigenes Modell'),('leute/leute.json',E,'eigenes Verzeichnis'),('leute/bewegung.bin.json',['rb'],'Bewegungsaufnahmen gekürzt, eigene Haltungen ergänzt'),('leute/g_*.webp',['rb'],'Porträts, im Spiel aufgenommen'),
('leute/*_leib.jpg',['rb']+STOFF,'Kleidung für 1768 neu gemalt, Stoffmuster aus Poly Haven'),('leute/*',['rb'],'Kleidung, Formen, Fell oder Gangarten bearbeitet'),
('fauna/*',E,'eigene Modelle (Hirsch und Rottier werden erst im Spiel aus dem Rocketbox-Reh geformt)'),
('bilder.webp',E,'Symbole aus dem Spiel aufgenommen oder selbst gezeichnet'),
('*.js',E,'eigener Programmtext und eigene Spieltexte'),('index.html',E,'eigene Seite'),('lizenzen.txt',E,'Lizenzhinweise'),('LICENSE.txt',E,'Wortlaut der GNU GPL 3.0, unverändert von der Free Software Foundation')]
