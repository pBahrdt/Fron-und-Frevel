/* FRON & FREVEL – „Das abgebrannte Haus“: Personen, Gespräche und Aufgabe. Die Familie Traub und jedes Wort sind erfunden (F).
   Belegt ist der Rahmen: Abgebrannte zogen mit einem Brandbrief bettelnd umher, eine Brandversicherung gibt es in Württemberg erst 1773,
   und Bauholz aus Herrschaftswald brauchte eine Erlaubnis (württembergische Forstordnung 1614). Dass es im Amt Mainhardt genauso zuging, ist übertragen (H2). */
(() => {
const bs = s => (s.h.brand || {}).s || 0, br = s => s.h.brand || {};
Object.assign(STORY.PEOPLE, {
  traubin: { name: 'Margret Traub', klasse: 'F', rolle: 'Taglöhnersfrau vom Waldrand', akte: 'Erfundene Figur. Ihr Häuslein ist Anfang Oktober 1768 abgebrannt. Abgebrannte bekamen damals einen Brandbrief, mit dem sie betteln durften.' },
  traub: { name: 'Christian Traub', klasse: 'F', rolle: 'Taglöhner vom Waldrand', akte: 'Erfundene Figur. Drischt, fährt Mist und hackt Holz für andere.' } });
const nix = [['Behüt Euch Gott.', null]];
STORY.DIALOG.traubin = { entry: [['br_haus', 'h'], ['br_fort', 'f'], ['br_an', 'n'], ['', 'a']],
  a: ['Bleib auf dem Weg. Unter der Asche glüht es noch, und das nach acht Tagen.', [['Was ist hier geschehen?', 'b'], ...nix]],
  b: ['Ein Funke aus dem Backofen, sagt der Christian. Ich hab die Kinder hinausgetragen und dann den Kessel. Dann ist das Dach gekommen.', [['Wo schlaft ihr jetzt?', 'c'], ...nix]],
  c: ['Da, unter den Brettern. Die Kinder sind bei meiner Schwester. Der Pfarrer hat uns einen Brandbrief geschrieben. Damit dürfen wir betteln, ganz amtlich, von Dorf zu Dorf.', nix],
  n: ['Der Christian sagt, bis Weihnachten steht es. Er hat nicht gesagt, welches Weihnachten.', nix],
  f: ['Eine milde Gabe für Abgebrannte! Wir haben einen Brandbrief. Ach, du bist das, Jakob.', nix],
  h: ['Komm herein und putz dir die Schuhe ab. Dass ich das noch einmal zu einem sagen darf.', nix] };

STORY.DIALOG.traub = { entry: [['br_strafe', 'z'], ['br_frevel', 'v'], ['br_haus', 'h'], ['', 'a']],
  a: ['Ich hab das Haus gebaut, als wir geheiratet haben. Eine Nacht, und du kannst durch deine eigene Stube in den Wald schauen.', nix],
  h: ['Die Tür klemmt ein wenig. Lass sie klemmen. Ich hör sie so gern.', nix],
  v: ['Der Schöll hat gefragt, woher das Holz ist. Angeschwemmt, hab ich gesagt. Vom Regen.', nix],
  z: ['Die Geiß haben sie mitgenommen, für die Strafe. Ich hab gesagt, das Holz war ich. Einer muss es ja gewesen sein.', nix] };
const tag2 = w => STORY.DIALOG[w].entry.map(([c, k]) => [c, STORY.DIALOG[w][k][0]]); STORY.DAY2.traubin = tag2('traubin'); STORY.DAY2.traub = tag2('traub');
Object.assign(NEBEN.KNOTEN, {
  bh1: ['traubin', 'Helfen? Im Schutt liegen noch Nägel, und der Ofenring auch. Ich trau mich nicht hinein. Was wir aus der Asche holen, müssen wir nicht kaufen.', [['Ich such es zusammen.', null, { quest: 'brand', ruf: 'br_an' }], ['Ein andermal.', null]]],
  bh2: ['traubin', 'Der Schuh von der Kleinen. Den anderen hat sie an. Der Meister Kübler richtet uns das Haus ohne Lohn auf, hat er gesagt. Er kann bloß kein Holz herzaubern. Zwölf Balken.', [['Wem gehört das Holz hier?', '@bh3']]],
  bh3: ['traubin', 'Dem Fürsten, wie alles, was höher wächst als ich. Ein Abgebrannter darf um Bauholz bitten. Aber bitten heißt warten.', [['Ich red mit dem Amtsvogt.', null, { ruf: 'br_holz' }], ['Vielleicht kann man es kaufen.', null, { ruf: 'br_holz' }], ['Ich kenn den Wald auch bei Nacht.', '@bh4', { ruf: 'br_holz' }]]],
  bh4: ['traubin', 'Das hab ich nicht gehört. Und wenn mich einer fragt, dann hab ich es auch nicht gehört.', [['Gute Nacht, Margret.', null]]],
  bhv1: ['vogt', 'Zwölf Stämme, angewiesen vom Forstknecht. Das Stammgeld kann ich ihnen stunden. Die Fron nicht: zwei Tage am Weg, und zwar gleich.', [['Ich mach die zwei Tage.', null, { ruf: 'br_fron' }], ['Das muss ich mir überlegen.', null]]],
  bhk1: ['kuebler', 'Für die Traubs? Vier Gulden, und daran verdien ich nichts. Behauen und trocken, und ich fahr sie hin.', [['Hier sind vier Gulden.', null, { ruf: 'br_kauf', wenn: (h, s) => s.fl >= 4 }], ['So viel hab ich nicht.', null]]],
  bhk2: ['kuebler', 'Dann richten wir auf. Schwelle, Ständer, Rähm, Sparren, und erst dann der Lehm. Wer mit dem Dach anfängt, der schläft im Regen.', [['Ich geh voraus.', null, { ruf: 'br_los' }]]],
  bhk3: ['traub', 'Der Kübler hat keine Zeit? Dann eben wir zwei. Ich hab ihm oft genug zugeschaut.', [['Fangen wir an.', null, { ruf: 'br_los' }]]],
  bhn1: ['noller', 'Stroh für ein Dach? Zehn Bund. Sein Vater hat meinem Vater die Scheune gelöscht. Nimm es, und red nicht darüber.', [['Vergelt es Euch Gott.', null, { gib: { stroh: 10 }, ruf: 'br_stroh' }]]],
  bh8: ['traubin', 'So viele Nächte unter Brettern, und jetzt hör ich den Regen bloß noch. Wenn du einmal eine Tür brauchst, Jakob, die hier geht auf. Auch bei Nacht.', [['Das merk ich mir.', null, { fertig: 'brand', ruf: 'br_einzug' }]]],
  bhb1: ['traubin', 'Vergelt es dir Gott. Ich hätt nie gedacht, dass ich das einmal zu dir sag.', [['Behüt Euch Gott.', null]]],
  bhh1: ['traub', 'Geh nicht heim, Jakob. Der Korporal steht vor eurer Tür. Bei uns ist Platz unter dem Dach.', [['Und wenn sie bei euch suchen?', '@bhh2'], ['Nein. Ich zieh euch da nicht hinein.', null, { ruf: 'br_allein' }]]],
  bhh2: ['traub', 'Dann hab ich dich nicht gesehen. Die Margret auch nicht. Das können wir gut.', [['Dann komm ich mit.', null, { ruf: 'br_versteck' }]]],
  /* Rast bei Leuten, die dir etwas danken; Wiedergutmachung bei denen, die du bestohlen hast */
  rast_noller: ['noller', 'Du schaust aus wie mein Gaul nach der Ernte. Setz dich, da steht noch Suppe.', [['Vergelt es Gott.', null, { ruf: 'rast' }]]],
  rast_mutter: ['mutter', 'Kind, du fällst mir ja vom Stuhl. Setz dich her und iss.', [['Danke, Mutter.', null, { ruf: 'rast' }]]],
  rast_urban: ['urban', 'Setz dich an den Meiler, da ist es warm. Ich weck dich, wenn er brennt.', [['Danke, Urban.', null, { ruf: 'rast' }]]],
  rast_frey: ['frey', 'Leg dich auf die Ofenbank. Der Webstuhl stört dich hoffentlich nicht.', [['Vergelt es Gott.', null, { ruf: 'rast' }]]],
  rast_traubin: ['traubin', 'Da ist die Bank, da ist das Brot. Frag nicht jedes Mal.', [['Vergelt es Gott.', null, { ruf: 'rast' }]]],
  reue_noller: ['noller', 'Ich hab gewusst, dass du es warst. Ich wollt sehen, ob du kommst.', [['Hier sind zwanzig Kreuzer.', null, { kr: -20, ruf: 'reue_noller' }]]],
  reue_frey: ['frey', 'Von einem, der hat, das hätt ich verstanden. Aber von mir?', [['Hier sind zwanzig Kreuzer.', null, { kr: -20, ruf: 'reue_frey' }]]],
  reue_weiss: ['weiss', 'Der Dieb zahlt seine Zeche. Das kommt in meinem Haus auch nicht oft vor.', [['Hier sind zwanzig Kreuzer.', null, { kr: -20, ruf: 'reue_weiss' }]]]
});
const fehlt = s => { const m = br(s).m || {}; return `Balken ${m.balken || 0}/12, Lehm ${m.lehm || 0}/8, Stroh ${m.stroh || 0}/10`; };
NEBEN.QUESTS.brand = { wer: 'traubin', t: 'Das abgebrannte Haus', frage: 'Kann ich euch helfen?', start: '@bh1', abgabe: 'Das Dach ist dicht.', ende: '@bh8', ziel: 'br_fertig', lohn: ['rel.bauern+3', 'skill.ueberleben+1'], ort: K => K.BRAND.ort(),
  schritte: (g, s) => { const b = br(s), S = bs(s), n = (b.f || []).length; if (S < 2) return n < 4 ? `Such in der Brandstatt nach Brauchbarem (${n}/4).` : 'Zeig Margret Traub, was du gefunden hast.';
    if (S === 2) return 'Besorg zwölf Balken: Bitte den Amtsvogt in Mainhardt, kauf sie bei Meister Kübler, oder fäll und behau selbst Bäume und leg die Balken an die Brandstatt.';
    if (S === 3) return `Hol Meister Kübler aus Mainhardt zum Aufrichten. (${fehlt(s)})`;
    if (S === 4) { const q = window.GAME && GAME.BRAND && GAME.BRAND.naechst(); return !q ? 'Bau weiter am Haus.' : q.fehlt ? `Es fehlt ${q.fehlt}. ${q.hilfe}` : `${q.t} (${q.i}/${q.n}).${s.l.mued >= 45 ? ' Du bist müde: Ruh dich im Verschlag aus.' : ''}`; }
    return 'Sag Margret Traub, dass das Dach dicht ist.'; } };

NEBEN.EXTRA.push(['traubin', 'Das hab ich in der Asche gefunden.', '@bh2', (h, hat, s) => bs(s) === 1 && (br(s).f || []).length >= 4],
  ['traubin', 'Hier, sechs Kreuzer.', '@bhb1', (h, hat, s) => s.f.br_fort && !s.f.br_almosen && h.kasse() >= 6, { kr: -6, ruf: 'br_almosen' }],
  ['vogt', 'Die Traubs brauchen Bauholz.', '@bhv1', (h, hat, s) => bs(s) === 2],
  ['kuebler', 'Was kosten bei Euch zwölf Balken?', '@bhk1', (h, hat, s) => bs(s) === 2],
  ['kuebler', 'Das Holz liegt bei den Traubs.', '@bhk2', (h, hat, s) => bs(s) === 3],
  ['traub', 'Können wir auch ohne den Kübler anfangen?', '@bhk3', (h, hat, s) => bs(s) === 3 && h.akt() >= 5],
  ['noller', 'Habt Ihr Stroh für die Traubs?', '@bhn1', (h, hat, s) => bs(s) >= 2 && bs(s) < 5 && !br(s).stroh]);
for (const w of ['noller', 'mutter', 'urban', 'frey', 'traubin']) NEBEN.EXTRA.push([w, 'Darf ich mich bei Euch ausruhen?', '@rast_'+w, h => h.darfRasten(w)]);
for (const w of ['noller', 'frey', 'weiss']) NEBEN.EXTRA.push([w, 'Ich hab etwas von Euch genommen.', '@reue_'+w, h => h.bestohlen(w) && h.kasse() >= 20]);
STORY.HISTORY.push(['Brandbrief und Bauholz', 'H2', 'Wer abbrannte, bekam vom Pfarrer oder Amt einen Brandbrief und durfte damit betteln. Eine Brandversicherung für Gebäude gibt es in Württemberg erst ab 1773. Bauholz aus Herrschaftswald brauchte nach der württembergischen Forstordnung eine Erlaubnis. Wie das Amt Mainhardt es genau hielt, ist hier nachempfunden, die Familie Traub ist erfunden.']);
STORY.SOURCES.push(['Stadtarchiv Wasserburg: Vom Brandbettel zur Versicherung', 'https://www.wasserburg.de/fileadmin/Dateien/Dateien/Stadtarchiv/Vermittlungsarbeit/2016_nr._4.pdf'], ['Württembergische Forstordnung 1614, Vom Bauholz', 'https://www.schule-bw.de/faecher-und-schularten/gesellschaftswissenschaftliche-und-philosophische-faecher/landeskunde-landesgeschichte/module/epochen/neuzeit/schickhardt/holzsparkunst/t1b.pdf']);
STORY.HO.v_traub = 'Was ist los, Christian?';
/* Zurufe beim Bauen: [wer, Satz] */
const R = NEBEN.RUFE; R.kuebler = [...(R.kuebler || []), 'Sitzt. Jetzt die Ständer.', 'Halt ihn! Halt ihn! Steht.', 'Rähm drauf, dann hält sich das Haus selbst.', 'Jetzt der Lehm. Mit der Hand, nicht mit dem Verstand.', 'Und das Stroh von unten nach oben. Sonst regnet es hinein.', 'Ein Haus steht nicht auf Holz. Es steht auf Nachbarn.']; R.traub = ['Jakob! Komm her, schnell!']; R.schoell.push('Zwölf neue Balken. Und keiner ist angewiesen.');
})();
