/* FRON & FREVEL – Tierkunde: Haustiere, Ställe, Zucht und was von einem Tier übrig bleibt. Reine Daten, geladen vor allen anderen Teilen.
   Tragzeiten sind im Spiel auf ein Zehntel gekürzt, die wirklichen stehen als `echt` dabei. Preise und Mengen sind Spielwerte.
   Belegt für die Zeit: Hasenkasten und Königshase, Farrenhaltung durch die Gemeinde, Aufbruch an den Wasenmeister, Nutzung von Horn, Bein, Talg und Darm. */
/* t Name, w/m Namen der Geschlechter, stall, p Preis, je Ertrag am Tag, futter Heu am Tag, r Dicke, v Tempo, tr Tragzeit, echt, reif Tage bis erwachsen, wurf, art der Geburt */
export const VIEHART = {
  huhn:     { t: 'Huhn', w: 'Henne', m: 'Hahn', stall: 'huehnerstall', p: 14, gibt: 'ei', je: .7, futter: .1, r: .16, v: .5, tr: 4, echt: '21 Tage Brut', reif: 16, wurf: [3, 6], geb: 'brut', jung: 'Küken', n: 'huhn' },
  gans:     { t: 'Gans', w: 'Gans', m: 'Ganter', stall: 'gaensestall', p: 40, gibt: 'feder', je: .5, futter: .2, r: .2, v: .55, tr: 5, echt: '30 Tage Brut', reif: 20, wurf: [3, 5], geb: 'brut', jung: 'Gössel', n: 'hausgans' },
  ente:     { t: 'Ente', w: 'Ente', m: 'Erpel', stall: 'gaensestall', p: 22, gibt: 'ei', je: .4, futter: .12, r: .16, v: .45, tr: 5, echt: '28 Tage Brut', reif: 16, wurf: [4, 7], geb: 'brut', jung: 'Entenküken', n: 'ente', nm: 'erpel' },
  taube:    { t: 'Haustaube', w: 'Täubin', m: 'Täuber', stall: 'taubenschlag', p: 7, gibt: '', je: 0, futter: 0, r: .12, v: .4, tr: 3, echt: '18 Tage Brut', reif: 5, wurf: [2, 2], geb: 'brut', jung: 'junge Tauben', n: 'taube' },
  kanin:    { t: 'Stallhase', w: 'Häsin', m: 'Rammler', stall: 'hasenstall', p: 12, gibt: '', je: 0, futter: .1, r: .14, v: 0, tr: 4, echt: '31 Tage', reif: 14, wurf: [3, 7], geb: 'nest', jung: 'Junges', n: 'kanin' },
  ziege:    { t: 'Ziege', w: 'Geiß', m: 'Bock', stall: 'ziegenstall', p: 100, gibt: 'milch', je: 1, futter: .4, r: .34, v: .5, tr: 15, echt: '150 Tage', reif: 30, wurf: [1, 2], geb: 'nest', jung: 'Kitz', n: 'ziege' },
  schaf:    { t: 'Schaf', w: 'Aue', m: 'Widder', stall: 'schafstall', p: 85, gibt: 'wolle', je: .12, beide: 1, futter: .4, r: .36, v: .45, tr: 15, echt: '150 Tage', reif: 30, wurf: [1, 2], geb: 'nest', jung: 'Lamm', n: 'schaf' },
  schwein:  { t: 'Schwein', w: 'Muttersau', m: 'Eber', stall: 'schweinekoben', p: 130, gibt: '', je: 0, futter: .6, r: .42, v: .45, tr: 12, echt: '115 Tage', reif: 60, wurf: [4, 8], geb: 'nest', jung: 'Ferkel', n: 'schwein' },
  kuh:      { t: 'Rind', w: 'Kuh', m: 'Stier', stall: 'kuhstall', p: 620, gibt: 'milch', je: 3, futter: 1, r: .6, v: .5, tr: 28, echt: '283 Tage', reif: 60, wurf: [1, 1], geb: 'gross', jung: 'Kalb', n: 'kuh', nm: 'ochse', deck: 18 },
  esel:     { t: 'Esel', w: 'Eselstute', m: 'Eselhengst', stall: 'pferdestall', p: 420, gibt: '', je: 0, futter: .7, r: .45, v: .55, tr: 36, echt: 'rund ein Jahr', reif: 70, wurf: [1, 1], geb: 'gross', jung: 'Eselfohlen', n: 'esel', deck: 24 },
  pferd:    { t: 'Pferd', w: 'Stute', m: 'Hengst', stall: 'pferdestall', p: 1300, gibt: '', je: 0, futter: 1.2, r: .6, v: .6, tr: 34, echt: '11 Monate', reif: 70, wurf: [1, 1], geb: 'gross', jung: 'Fohlen', n: 'pferd', deck: 40 }
};
/* Ställe: gr Tiefe und Breite in Schritt, platz Tiere, hh Traufhöhe */
export const STALL = {
  hasenstall:    { n: 'Hasenstall', gr: [1, 1], platz: 7, hh: 1.25, k: { brett: 6, ast: 2, stroh: 1 }, x: 'Bretterkasten auf Beinen, vorn Holzstäbe, damit weder Marder noch Fuchs hineinkommt.' },
  huehnerstall:  { n: 'Hühnerstall', gr: [2, 1], platz: 10, hh: 1.1, k: { brett: 8, balken: 1, stroh: 2 }, x: 'Auf Pfosten gestellt, mit Leiter, Schlupfloch und Sitzstangen. Nachts schützt die Höhe vor dem Fuchs.' },
  gaensestall:   { n: 'Gänse- und Entenstall', gr: [2, 3], platz: 10, hh: 1.05, k: { brett: 8, balken: 2, stroh: 3 }, x: 'Niedrig und ebenerdig, denn Gänse schlafen auf dem Boden.' },
  ziegenstall:   { n: 'Ziegenstall', gr: [3, 3], platz: 6, hh: 1.75, k: { balken: 5, brett: 10, stroh: 6 }, x: 'Bretterstall mit Raufe und trockener Streu.' },
  schafstall:    { n: 'Schafstall', gr: [3, 5], platz: 10, hh: 1.75, k: { balken: 7, brett: 12, stroh: 8 }, x: 'Breit und luftig. Schafe vertragen Kälte, aber keine Zugluft und keine Nässe.' },
  schweinekoben: { n: 'Schweinekoben', gr: [3, 3], platz: 10, hh: 1.35, k: { stein: 14, balken: 3, brett: 4, stroh: 4 }, x: 'Niedrige Mauern aus Bruchstein, weil Schweine Holz zernagen, davor ein Trog.' },
  kuhstall:      { n: 'Kuhstall', gr: [4, 5], platz: 6, hh: 2.05, k: { balken: 12, brett: 10, lehm: 8, stroh: 12 }, x: 'Fachwerk mit Krippe, Anbindebalken und dicker Streu.' },
  taubenschlag:  { n: 'Taubenschlag', gr: [1, 1], platz: 16, hh: 2.4, k: { balken: 3, brett: 10, schindel: 8 }, x: 'Ein Häuschen auf hoher Säule, damit weder Marder noch Katze hinaufkommt.' },
  bienenstand:   { n: 'Bienenstand', gr: [1, 3], platz: 4, hh: 1.5, k: { balken: 2, brett: 8, schindel: 6 }, x: 'Brett auf Pfosten mit Rückwand und Dach. Vier Strohkörbe finden Platz, das Flugloch zeigt nach vorn.' },
  fischteich:    { n: 'Fischteich', gr: [3, 3], platz: 48, hh: .52, k: { stein: 12, lehm: 8, brett: 6 }, x: 'Mit Lehm gedichtet und mit Steinen gefasst. Zwei Karpfen oder Schleien genügen für den Anfang.' },
  pferdestall:   { n: 'Pferde- und Eselstall', gr: [4, 5], platz: 5, hh: 2.3, k: { balken: 14, brett: 14, lehm: 8, stroh: 12 }, x: 'Hoch gebaut, mit Raufe und Standbäumen zwischen den Tieren.' }
};
/* Was ein ausgewachsenes Tier hergibt; vom Jungtier entsprechend weniger */
export const TEILE_VOM = {
  huhn: { huhn_tot: 1 }, gans: { ente_roh: 2, feder: 6, schmalz: 1, knochen: 1 }, ente: { ente_roh: 1, feder: 3 }, kanin: { fleisch_roh: 1, balg: 1, knochen: 1 }, taube: { taube_roh: 1, feder: 2 },
  ziege: { fleisch_roh: 3, haut: 1, knochen: 2, darm: 1, talg: 1, horn: 1, innereien: 1 }, schaf: { fleisch_roh: 3, balg: 1, knochen: 2, darm: 2, talg: 2, innereien: 1 },
  schwein: { fleisch_roh: 9, speck: 3, borsten: 2, knochen: 3, darm: 2, innereien: 2 }, kuh: { fleisch_roh: 14, haut: 2, knochen: 6, talg: 4, horn: 2, darm: 3, innereien: 3 },
  esel: { fleisch_roh: 6, haut: 1, knochen: 4, talg: 1, innereien: 1 }, pferd: { fleisch_roh: 11, haut: 2, knochen: 6, rosshaar: 2, innereien: 2 }
};
/* Dasselbe für Wild und fremdes Vieh in wild.js */
export const WILDTEILE = { hase: { knochen: 1 }, reh: { haut: 1, knochen: 2, innereien: 1, horn: .5 }, fuchs: { talg: 1, knochen: 1 }, sau: { haut: 1, borsten: 2, speck: 1, knochen: 2, innereien: 1 }, wolf: { knochen: 2 }, schaf: { knochen: 2, darm: 1, talg: 1 }, schwein: { speck: 2, borsten: 2, knochen: 3, darm: 1 }, ziege: { knochen: 1, horn: 1, darm: 1 }, kuh: { haut: 2, knochen: 5, talg: 3, horn: 2, darm: 2 }, ochse: { haut: 2, knochen: 6, talg: 3, horn: 2, darm: 2 }, pferd: { haut: 2, knochen: 5, rosshaar: 2 }, gans: { knochen: 1 }, hirsch: { haut: 2, knochen: 4, innereien: 1, talg: 1 }, hirschkuh: { haut: 2, knochen: 3, innereien: 1, talg: 1 }, dachs: { knochen: 1 }, biber: { knochen: 1 } };
/* Neue Dinge im Beutel */
Object.assign(NEBEN.DINGE, {
  haut:       { t: 'Rohe Haut', x: 'Muss ins Gerben, sonst fault sie. Mit Asche enthaaren, mit Eichenrinde gerben.', art: 'stoff', b: 'leder' },
  knochen:    { t: 'Knochen', x: 'Für Brühe und Leim. Aus geraden Stücken werden Knöpfe.', art: 'stoff', b: 'knochen' },
  horn:       { t: 'Horn', x: 'Warm gemacht lässt es sich biegen und zu Kämmen sägen.', art: 'stoff', b: 'horn' },
  talg:       { t: 'Talg', x: 'Festes Fett. Wer abends Licht will, braucht es.', art: 'stoff', b: 'topf' },
  darm:       { t: 'Gereinigter Darm', x: 'Hülle für Würste. Gedreht und getrocknet gibt er Saiten.', art: 'stoff', b: 'garn' },
  borsten:    { t: 'Schweineborsten', x: 'Steif und zäh. Der Bürstenbinder nimmt sie, der Schuster auch.', art: 'stoff', b: 'borsten' },
  innereien:  { t: 'Herz, Leber und Nieren', x: 'Halten nicht lange. Am Schlachttag kommen sie zuerst auf den Tisch.', art: 'stoff', b: 'fleisch' },
  speck:      { t: 'Seite Speck', x: 'Gibt Schmalz für den ganzen Winter.', art: 'stoff', b: 'schinken' },
  rosshaar:   { t: 'Rosshaar', x: 'Für Siebe, Stricke und Polster.', art: 'stoff', b: 'borsten' },
  innereien_gar: { t: 'Gebratene Leber', x: 'Schmeckt nur frisch.', art: 'essen', satt: 30, hp: 30, b: 'braten' },
  schmalz:    { t: 'Topf Schmalz', x: 'Aufs Brot, in die Pfanne und auf rissige Hände.', art: 'essen', satt: 22, hp: 12, b: 'topf' },
  bruehe:     { t: 'Knochenbrühe', x: 'Lange gekocht, mit einer Rübe darin.', art: 'essen', satt: 28, hp: 30, b: 'topf' },
  wurst:      { t: 'Geräucherte Wurst', x: 'Hält bis ins Frühjahr, wenn man sie lässt.', art: 'essen', satt: 26, hp: 16, b: 'wurst' },
  rauchfleisch: { t: 'Rauchfleisch', x: 'Gesalzen und in den Kamin gehängt.', art: 'essen', satt: 38, hp: 24, b: 'schinken' },
  talglicht:  { t: 'Talglicht', x: 'Rußt, riecht und leuchtet.', art: 'stoff', b: 'talglicht' },
  seife:      { t: 'Stück Seife', x: 'Aus Talg und Aschenlauge gekocht.', art: 'stoff', b: 'seife' },
  leim:       { t: 'Topf Knochenleim', x: 'Hält besser als Nägel. Schreiner zahlen dafür.', art: 'stoff', b: 'topf' },
  knopf:      { t: 'Beinknöpfe', x: 'Aus Knochen gedreht und gelocht.', art: 'stoff', b: 'knopf' },
  kamm:       { t: 'Hornkamm', x: 'Feine Zinken auf der einen, grobe auf der anderen Seite.', art: 'stoff', b: 'kamm' },
  buerste:    { t: 'Bürste', x: 'Borsten in gebohrtes Holz gezogen.', art: 'stoff', b: 'buerste' },
  kissen:     { t: 'Federkissen', x: 'Zehn Hände voll Federn in fester Leinwand.', art: 'stoff', b: 'kissen' },
  saite:      { t: 'Darmsaiten', x: 'Für Geigen und für den Bogen des Drechslers.', art: 'stoff', b: 'garn' },
  geweih:     { t: 'Geweihstange', x: 'Hart wie Bein. Der Drechsler macht daraus Knöpfe und Messergriffe.', art: 'stoff', b: 'geweih' },
  marderpelz: { t: 'Marderpelz', x: 'Weich und dicht. Im Winter gefangen bringt er am meisten.', art: 'stoff', b: 'pelz' },
  hermelinfell: { t: 'Hermelinfell', x: 'Klein, aber begehrt. Der Hof kauft jedes Stück.', art: 'stoff', b: 'pelz' },
  otterpelz:  { t: 'Otterpelz', x: 'Hält Wasser ab wie kein anderer.', art: 'stoff', b: 'pelz' },
  biberpelz:  { t: 'Biberpelz', x: 'Aus der Unterwolle filzt der Hutmacher die besten Hüte.', art: 'stoff', b: 'pelz' },
  luchsfell:  { t: 'Luchsfell', x: 'Gefleckt und selten. Danach fragt jeder Kürschner.', art: 'stoff', b: 'pelz' },
  feh:        { t: 'Fehfell', x: 'Kleiner grauer Pelz. Viele davon geben ein Futter.', art: 'stoff', b: 'pelz' },
  igelhaut:   { t: 'Igelhaut', x: 'Auf ein Brett genagelt kämmt man damit Flachs und Wolle.', art: 'stoff', b: 'buerste' },
  dachsfett:  { t: 'Dachsfett', x: 'Die Leute reiben es sich auf Brust und Gelenke.', art: 'stoff', b: 'topf' },
  bibergeil:  { t: 'Bibergeil', x: 'Riecht streng. Der Apotheker in Hall zahlt viel dafür.', art: 'stoff', b: 'sack' },
  dachssalbe: { t: 'Dachssalbe', x: 'Dachsfett mit Kräutern. Wärmt, auch wenn es sonst nichts hilft.', art: 'essen', satt: 1, hp: 45, b: 'topf' },
  pelzkragen: { t: 'Marderkragen', x: 'Für den Mantel einer feinen Frau.', art: 'stoff', b: 'pelz' },
  muff:       { t: 'Pelzmuff', x: 'Mit Feh gefüttert. In Hall trägt man so etwas zur Kirche.', art: 'stoff', b: 'pelz' },
  biberhut:   { t: 'Biberhut', x: 'Aus Biberhaar gefilzt und mit Leim gesteift.', art: 'stoff', b: 'pelz' },
  federwild_roh: { t: 'Federwild, gerupft', x: 'Mager. Es braucht Speck oder viel Geduld.', art: 'stoff', b: 'huhn' },
  federwild_gar: { t: 'Gebratenes Federwild', x: 'Das kommt sonst nur im Schloss auf den Tisch.', art: 'essen', satt: 42, hp: 34, b: 'braten' },
  taube_roh:  { t: 'Taube, gerupft', x: 'Jung ist sie zart, alt gibt sie wenigstens eine gute Brühe.', art: 'stoff', b: 'huhn' },
  taube_gar:  { t: 'Gebratene Taube', x: 'Klein, aber fein.', art: 'essen', satt: 24, hp: 20, b: 'braten' },
  taubenmist: { t: 'Korb Taubenmist', x: 'Scharf und kräftig. Beete wachsen damit deutlich schneller.', art: 'stoff', b: 'korb' },
  stuelpkorb: { t: 'Strohkorb für Bienen', x: 'Leer. Damit fängst du im Mai oder Juni einen Schwarm.', art: 'stoff', b: 'korb' },
  bienenvolk: { t: 'Bienenvolk im Korb', x: 'Es summt darin. Stell es bald auf einen Bienenstand.', art: 'stoff', b: 'korb' },
  met:        { t: 'Krug Met', x: 'Honig, Wasser und Geduld.', art: 'essen', satt: 12, hp: 12, b: 'wein' },
  kerze:      { t: 'Wachskerze', x: 'Brennt hell und riecht gut. Kirche und Schloss kaufen sie.', art: 'stoff', b: 'talglicht' },
  forelle:    { t: 'Bachforelle', x: 'Frisch aus dem Bach. Sie gehört eigentlich der Herrschaft.', art: 'stoff', b: 'fisch' },
  aesche:     { t: 'Äsche', x: 'Festes weißes Fleisch.', art: 'stoff', b: 'fisch' },
  hecht:      { t: 'Hecht', x: 'Viele Gräten, aber ein Festessen.', art: 'stoff', b: 'fisch' },
  karpfen:    { t: 'Karpfen', x: 'Lebt lange in nassem Moos. So trägt man ihn zum Teich oder zum Markt.', art: 'stoff', b: 'fisch' },
  schleie:    { t: 'Schleie', x: 'Glitschig und zäh. Auch sie überlebt den Weg zum Teich.', art: 'stoff', b: 'fisch' },
  kleinfisch: { t: 'Kleine Fische', x: 'Groppen, Elritzen und Stichlinge. Im Ganzen gebraten oder als Köder für die Reuse.', art: 'stoff', b: 'fisch' },
  fisch_gar:  { t: 'Gebratener Fisch', x: 'Mit Salz und knuspriger Haut.', art: 'essen', satt: 34, hp: 28, b: 'fisch' },
  raeucherfisch: { t: 'Räucherfisch', x: 'Golden und haltbar. Gut für die Fastenzeit.', art: 'essen', satt: 32, hp: 22, b: 'fisch' },
  edelkrebs:  { t: 'Edelkrebs', x: 'Fastenspeise. In Hall zahlt man gut dafür.', art: 'stoff', b: 'krebs' },
  steinkrebs: { t: 'Steinkrebs', x: 'Klein, aber viele geben auch eine Suppe.', art: 'stoff', b: 'krebs' },
  krebs_gar:  { t: 'Gekochte Krebse', x: 'Leuchtend rot. Man isst sie mit den Fingern.', art: 'essen', satt: 18, hp: 16, b: 'krebs' },
  muschel:    { t: 'Flussmuschel', x: 'Zäh zu essen. Die Schale glänzt innen wie Perlmutt.', art: 'stoff', b: 'muschel' },
  froschkeule: { t: 'Froschkeulen', x: 'In der Fastenzeit erlaubt.', art: 'stoff', b: 'fleisch' },
  froschkeule_gar: { t: 'Gebratene Froschkeulen', x: 'Schmecken wie Huhn, sagen alle.', art: 'essen', satt: 14, hp: 12, b: 'braten' },
  angel:      { t: 'Haselrute', x: 'Drei Schritt lang, mit Garnschnur, Kork und einem Haken aus einem Nagel.', art: 'werkzeug', b: 'angel' },
  reuse:      { t: 'Weidenreuse', x: 'Der Fisch findet hinein, aber nicht heraus. Mit Innereien darin kommen auch Krebse.', art: 'werkzeug', b: 'reuse' },
  schlinge:   { t: 'Schlinge', x: 'Ein gebogener Zweig, ein Stück Garn. Darauf steht Strafe.', art: 'werkzeug', b: 'schlinge' },
  kastenfalle: { t: 'Kastenfalle', x: 'Fängt lebend. Für Marder, Iltis, Wiesel und Kaninchen.', art: 'werkzeug', b: 'falle' },
  pelzmuetze: { t: 'Pelzmütze', x: 'Zwei Bälge, das Haar nach innen.', art: 'stoff', b: 'leder' }
});
NEBEN.KOCHEN.push(['taube_roh', 'taube_gar', 25], ['innereien', 'innereien_gar', 20], ['speck', 'schmalz', 40, 2], ...['forelle', 'aesche', 'karpfen', 'schleie'].map(k => [k, 'fisch_gar', 20]), ['hecht', 'fisch_gar', 35, 2], ['kleinfisch', 'fisch_gar', 15], ['edelkrebs', 'krebs_gar', 15], ['steinkrebs', 'krebs_gar', 12], ['froschkeule', 'froschkeule_gar', 15], ['federwild_roh', 'federwild_gar', 35]);
/* Preise [Hall, Öhringen, Mainhardt] */
export const PREISE = { taube_roh: [6, 7, 4], taubenmist: [2, 2, 2], stuelpkorb: [6, 6, 5], bienenvolk: [84, 88, 70], met: [13, 14, 10], kerze: [6, 7, 5], geweih: [16, 18, 12], marderpelz: [110, 118, 84], hermelinfell: [58, 74, 40], otterpelz: [140, 150, 110], biberpelz: [170, 178, 130], luchsfell: [480, 520, 380], feh: [9, 10, 6], igelhaut: [3, 3, 2], dachsfett: [18, 18, 14], bibergeil: [240, 220, 150], dachssalbe: [26, 26, 20], pelzkragen: [170, 190, 128], muff: [96, 108, 70], biberhut: [260, 280, 190], federwild_roh: [14, 16, 9], forelle: [16, 18, 10], aesche: [13, 14, 8], hecht: [26, 28, 18], karpfen: [18, 19, 12], schleie: [14, 15, 9], kleinfisch: [2, 2, 1], raeucherfisch: [14, 15, 10], edelkrebs: [7, 8, 4], steinkrebs: [2, 2, 1], muschel: [1, 1, 1], froschkeule: [4, 5, 2], angel: [8, 8, 7], reuse: [7, 7, 6], schlinge: [1, 1, 1], kastenfalle: [12, 12, 9], haut: [11, 12, 9], knochen: [1, 1, 1], horn: [5, 5, 3], talg: [6, 6, 4], darm: [3, 3, 2], borsten: [5, 6, 4], innereien: [4, 4, 3], speck: [12, 12, 9], rosshaar: [7, 8, 5], schmalz: [9, 9, 7], wurst: [6, 7, 5], rauchfleisch: [14, 15, 10], talglicht: [3, 3, 2], seife: [8, 9, 6], leim: [10, 11, 7], knopf: [3, 3, 2], kamm: [12, 14, 9], buerste: [11, 12, 8], kissen: [38, 42, 30], saite: [9, 11, 5], pelzmuetze: [44, 50, 34] };
/* Werkstoffe für das Werkfeld: Buchstabe → Ding, dazu Rezepte im Format von bauen.js */
export const ZEICHEN = { H: 'haut', K: 'knochen', O: 'horn', G: 'talg', D: 'darm', W: 'borsten', F: 'feder', I: 'innereien', Q: 'fleisch_roh', Z: 'salz', C: 'asche', N: 'garn', X: 'leinwand', V: 'balg', Y: 'ruebe', o: 'honig', q: 'wachs', z: 'stroh', w: 'weide', m: 'marderpelz', h: 'feh', b: 'biberpelz', g: 'geweih', u: 'muschel', d: 'dachsfett', k: 'heilkraut', t: 'tuch', l: 'leim', n: 'naegel', f: 'forelle', a: 'aesche', p: 'karpfen', s: 'schleie', e: 'hecht' };
export const VERARBEITEN = [
  ['leder', 1, { haut: 1, asche: 1, scheit: 1 }, 'werkbank', 'H  C  S  '], ['talglicht', 4, { talg: 1, garn: 1 }, 'herd', 'N  G     '], ['seife', 3, { talg: 2, asche: 1 }, 'herd', 'GG  C    '], ['wurst', 4, { darm: 1, innereien: 1, fleisch_roh: 1, salz: 1 }, 'herd', 'IQ ZD    '], ['rauchfleisch', 2, { fleisch_roh: 2, salz: 1, scheit: 1 }, 'herd', 'QQ ZS    '],
  ['bruehe', 2, { knochen: 1, ruebe: 1 }, 'herd', 'KY       '], ['leim', 1, { knochen: 3, scheit: 1 }, 'herd', 'KKK S    '], ['knopf', 6, { knochen: 1 }, 'werkbank', 'K        '], ['kamm', 1, { horn: 1 }, 'werkbank', 'O        '], ['buerste', 1, { borsten: 1, brett: 1 }, 'werkbank', 'R  W     '], ['kissen', 1, { feder: 10, leinwand: 1 }, 'werkbank', 'FXF      '], ['saite', 2, { darm: 1 }, 'werkbank', 'D        '], ['pelzmuetze', 1, { balg: 2, garn: 1 }, 'werkbank', 'VV N     '],
  ['stuelpkorb', 1, { stroh: 4, weide: 1 }, '', ' z zwz z '], ['kerze', 3, { wachs: 1, garn: 1 }, 'herd', 'q  N     '], ['met', 2, { honig: 2 }, 'herd', 'oo       '],
  ['angel', 1, { ast: 1, garn: 1, naegel: 1 }, '', '  A N  n '], ['schlinge', 2, { ast: 1, garn: 1 }, '', ' N  A    '], ['reuse', 1, { weide: 4 }, '', ' w w w w '], ['kastenfalle', 1, { brett: 4, garn: 1 }, 'werkbank', 'RNRR R   '],
  ['knopf', 5, { geweih: 1 }, 'werkbank', 'g        '], ['knopf', 3, { muschel: 1 }, 'werkbank', 'u        '], ['pelzkragen', 1, { marderpelz: 1, tuch: 1, garn: 1 }, 'werkbank', 'mt N     '], ['muff', 1, { feh: 4, tuch: 1, garn: 1 }, 'werkbank', 'hhhht N  '], ['biberhut', 1, { biberpelz: 1, leim: 1 }, 'werkbank', 'b  l     '], ['dachssalbe', 2, { dachsfett: 1, heilkraut: 1 }, 'herd', 'dk       '],
  ...[['f', 'forelle', 1], ['a', 'aesche', 1], ['p', 'karpfen', 2], ['s', 'schleie', 1], ['e', 'hecht', 3]].map(([z, k, n]) => ['raeucherfisch', n, { [k]: 1, salz: 1, scheit: 1 }, 'herd', z+'Z S     '])
];
