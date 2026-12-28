/* FRON & FREVEL – „Der falsche Zeuge“: Personen, Gespräche und Aufgabe. Ursel, Anselm, der Diebstahl und jedes Wort sind erfunden (F).
   Belegt ist der Rahmen: In fränkischen Dorfordnungen durfte ein Beschuldigter Zeugen seiner Unschuld bringen (Jagstheim 1513), in Mergentheim auch einen Fürsprecher.
   Dass der Amtsvogt in Mainhardt 1768 so verhandelt hätte, ist übertragen (H2). */
(() => {
const z = s => s.h.zeuge || {}, st = s => z(s).s || 0, nix = [['Behüt Euch Gott.', null]], ad = [['Ich muss weiter.', null]];
STORY.PEOPLE.ursel = { name: 'Ursel', klasse: 'F', rolle: 'Magd im Waspenhof', akte: 'Erfundene Figur. Trägt das Bier aus und kennt jeden, der auf der Straße vorbeikommt.' };
STORY.PEOPLE.anselm = { name: 'Anselm, der Bürstenbinder', klasse: 'F', rolle: 'Hausierer auf der Durchreise', akte: 'Erfundene Figur. Zieht mit Bürsten und Besen über die Höfe und schläft, wo man ihn lässt.' };
STORY.DIALOG.ursel = { entry: [['zn_frei', 'h'], ['zn_an', 'g'], ['', 'a']],
  a: ['Pass auf, der Krug ist voll! Wenn ich ihn verschütt, zieht es mir der Wirt vom Lohn ab.', ad],
  g: ['Der Vogt lässt mich wenigstens an die Luft. Ich hab nichts genommen, Jakob. Aber mich fragt ja keiner.', ad],
  h: ['Ich trag das Bier wieder hinaus. Zwei haben gesagt, sie hätten es immer gewusst. Geredet hast nur du.', ad] };
STORY.DIALOG.anselm = { entry: [['zn_schuld', 's'], ['', 'a']],
  a: ['Bürsten, Besen, Striegel! Nur gute Schweinsborsten. Was darf es sein?', ad],
  s: ['So jung und schon so verdorben, die Ursel. Eine Bürste gefällig? Ich mach dir einen guten Preis.', ad] };
for (const w of ['ursel', 'anselm']) STORY.DAY2[w] = STORY.DIALOG[w].entry.map(([c, k]) => [c, STORY.DIALOG[w][k][0]]);
const AUS = 'Würdet Ihr das vor dem Vogt sagen?';
Object.assign(NEBEN.KNOTEN, {
  zn1: ['weiss', 'Keiner. Die Ursel sitzt in Mainhardt. Zwölf Gulden Zollgeld sind aus der Kammer fort, und der Bürstenbinder hat sie gesehen. Ich glaub es nicht. Aber er schwört.', [['Und wer redet für sie?', '@zn2'], ['Das ist schlimm.', null]]],
  zn2: ['weiss', 'Keiner bis jetzt. In sechs Tagen ist Amtstag. Eine Magd darf einen Fürsprecher haben, und Zeugen, wenn sie welche findet.', [['Dann red ich für sie.', null, { quest: 'zeuge', ruf: 'zn_los' }], ['Hoffentlich findet sich einer.', null]]],
  za1: ['anselm', 'Mit eigenen Augen! Am Scheunentor bin ich gestanden, und sie ist aus dem Kammerfenster gestiegen, hinten am Giebel. Mitternacht war es.', [['Und danach?', '@za2']]],
  za2: ['anselm', 'Danach? Geschlafen hab ich, wie ein Stein, bis die Sonne hoch war. Wer nichts gestohlen hat, der schläft gut.', [['Das merk ich mir.', null, { ruf: 'zn_anselm' }]]],
  zu1: ['ursel', 'Bei der Barbara Frey. Sie zeigt mir das Nähen, wenn alle schlafen. Bis der Hahn geschrien hat. Aber wenn der Wirt das hört, bin ich die Stelle auch noch los.', [['Lieber die Stelle als die Ehre.', null, { ruf: 'zn_ursel' }]]],
  zf1: ['frey', 'Bis zum ersten Hahnenschrei. Einen Saum hat sie genäht, so gerade wie ein Brett.', [[AUS, '@zf2', { wenn: 'frey' }], [AUS, '@zf3', { wenn: '!frey' }]]],
  zf2: ['frey', 'Eine Witwe, die nachts Licht brennt. Da reden sie gleich. Aber dir bin ich etwas schuldig, und der Ursel auch. Ich komm.', [['Vergelt es Euch Gott.', null, { ruf: 'zn_z_frey' }]]],
  zf3: ['frey', 'Vor dem Amt? Für einen, den ich kaum kenn? Dann heißt es, bei der Frey brennt nachts das Licht. Nein.', [['Ich versteh Euch.', null, { ruf: 'zn_nein' }]]],
  zb1: ['urban', 'Am alten Grenzwall hat einer gegraben, noch vor Tag, mit einem Bündel Bürsten auf dem Buckel. Ich grab auch. Aber ich mach Licht dabei.', [['Würdest du das vor dem Vogt sagen?', '@zb2', { wenn: 'urban', ruf: 'zn_ort' }], ['Würdest du das vor dem Vogt sagen?', '@zb3', { wenn: '!urban', ruf: 'zn_ort' }]]],
  zb2: ['urban', 'Der Vogt und ich, wir mögen uns nicht. Aber gelogen hab ich noch nie. Wenn du mich brauchst, dann komm ich.', [['Ich brauch dich, Urban.', null, { ruf: 'zn_z_urban' }]]],
  zb3: ['urban', 'Dem Vogt? Mich fragt sonst auch keiner etwas. Und du bist bis heut auch nicht oft gekommen. Lass mich bei meinem Feuer.', [['Wie du meinst.', null, { ruf: 'zn_nein' }]]],
  zl1: ['noller', 'Die Ursel? Die hat mir einmal zwei Kreuzer nachgetragen, bis auf den Hof. Wer tut das noch?', [[AUS, '@zl2', { wenn: 'noller' }], [AUS, '@zl3', { wenn: '!noller' }]]],
  zl2: ['noller', 'Für die Ursel, und weil du es bist. Ich zieh den guten Rock an.', [['Bis zum Amtstag, Noller.', null, { ruf: 'zn_z_noller' }]]],
  zl3: ['noller', 'Erst schau ich mir an, wer da für sie redet. Von dir weiß ich noch nicht, ob man sich neben dich stellen kann.', [['Das ist ehrlich.', null, { ruf: 'zn_nein' }]]],
  zv1: ['vogt', 'Einen Fürsprecher darf sie haben, das steht ihr zu. Aber wer hier lügt, der lügt vor Gott und vor mir. Sind deine Zeugen da?', [['Wir sind so weit.', null, { ruf: 'zn_amtstag' }], ['Noch nicht.', null]]],
  /* Verhandlung. Die Antworten hier sind die ganze Liste, zeuge.js zeigt nur, was du hast */
  zg_a: ['anselm', 'Vom Scheunentor aus hab ich es gesehen. Aus dem Kammerfenster ist sie gestiegen, am hinteren Giebel.', [['Vom Scheunentor sieht man das Fenster gar nicht.', null], ['Barbara, sagt dem Vogt, wo sie war.', null], ['Urban, was hast du gesehen?', null], ['Andreas Noller will etwas sagen.', null], ['Diese Borste hat am Fenster gehangen.', null], ['Hier ist der Beutel. Er war am Grenzwall vergraben.', null], ['Sie war bei mir.', null], ['Dazu kann ich nichts sagen.', null]]],
  zg_b: ['anselm', 'Mitternacht war es, das beschwör ich. Da war sie nicht in ihrer Kammer. Fragt sie doch, wo sie war!', []],
  zg_c: ['anselm', 'Wer soll es denn sonst gewesen sein? Ich hab geschlafen, bis die Sonne hoch war.', []],
  zg_blick: ['vogt', 'Schöll, das prüfst du nach. So, die Hausecke steht davor? Dann hat der Mann gute Augen. Zu gute.', []],
  zg_frey: ['frey', 'Bei mir war sie, Herr Vogt, bis zum Hahnenschrei. Wir haben genäht. Schreibt es ruhig auf. Ich schäm mich nicht.', []],
  zg_urban: ['urban', 'Der da hat gegraben. Am Grenzwall, vor Tag. Ich hab ihn an den Bürsten erkannt, nicht am Gesicht. Geschlafen hat der nicht.', []],
  zg_noller: ['noller', 'Ich kenn die Ursel, seit sie laufen kann. Die trägt einem zwei Kreuzer nach. Zwölf Gulden nimmt die nicht.', []],
  zg_borste: ['vogt', 'Eine Schweinsborste. Trägt die Magd Bürsten aus? Nein. Zeig mir einmal deinen Ärmel, Bürstenbinder.', []],
  zg_beutel: ['vogt', 'Das ist mein Siegel auf dem Beutel. Und zwischen den Münzen stecken Borsten. Schöll, stell dich vor die Tür.', []],
  zg_falsch: ['vogt', 'Das hat damit nichts zu tun. Weiter.', []],
  zg_eid: ['vogt', 'Bei dir? Die ganze Nacht? Legst du darauf die Hand auf die Bibel?', [['Ja. Das schwör ich.', '@zg_eid2', { ruf: 'zn_meineid' }], ['Nein.', '@zg_falsch']]],
  zg_eid2: ['vogt', 'Dann steht es so im Protokoll. Mit deinem Namen darunter. Papier vergisst nichts, Jakob.', []],
  zg_mueller: ['mueller', 'Dem da glaubt Ihr? Der ist bei mir in der Mühle herumgeschlichen und hat gestohlen!', []],
  zg_weiss: ['weiss', 'Ich sag es ungern. Aber bei mir hat der Fürsprecher auch schon lange Finger gehabt.', []],
  zg_frei3: ['vogt', 'Die Ursel geht heim, und zwar mit erhobenem Kopf. Du nicht, Bürstenbinder. Du bleibst hier.', [['Komm, Ursel.', null, { ruf: 'zn_urteil' }]]],
  zg_frei2: ['vogt', 'Bewiesen ist nichts. Also geht sie frei. Mehr kann ich nicht sagen, und weniger darf ich nicht.', [['Komm, Ursel.', null, { ruf: 'zn_urteil' }]]],
  zg_schuld: ['vogt', 'Einer gegen sie, und keiner, der taugt, für sie. Drei Wochen Turm, und danach fort aus dem Amt.', [['Das ist nicht recht.', null, { ruf: 'zn_urteil' }]]],
  zw1: ['weiss', 'Das weiß schon die ganze Straße. Ich hätt selber für sie reden müssen. Hab ich nicht. Setz dich, heut zahlst du nichts.', [['Vergelt es Gott, Wirt.', null, { fertig: 'zeuge', satt: 60, ruf: 'zn_dank' }]]],
  zw2: ['weiss', 'Ich hab es gehört. Jetzt trag ich das Bier selber hinaus. Es lacht keiner mehr dabei.', [['Behüt Euch Gott.', null, { fertig: 'zeuge', ruf: 'zn_dank' }]]],
  rast_ursel: ['ursel', 'Setz dich hinten hin, da sieht dich der Wirt nicht. Suppe ist noch da, und Brot auch.', [['Vergelt es Gott.', null, { ruf: 'rast' }]]]
});
const da = s => s.q.zeuge === 1, nr = { frey: 'zn_z_frey', urban: 'zn_z_urban', noller: 'zn_z_noller' };
NEBEN.QUESTS.zeuge = { wer: 'weiss', an: 'zn_an', t: 'Der falsche Zeuge', frage: 'Wer trägt denn heute das Bier aus?', start: '@zn1', ziel: 'zn_nie', lohn: [], ort: K => K.ZEUGE.ort(),
  schritte: (g, s) => { const q = z(s), S = st(s), T = Math.max(0, q.bis-s.tage), n = Object.values(nr).filter(k => s.f[k]).length, b = ['zn_blick', 'zn_borste', 'zn_beutel'].filter(k => s.f[k]).length, wann = T > 1 ? `Noch ${T} Tage bis zum Amtstag.` : T === 1 ? 'Morgen ist Amtstag.' : 'Heute ist Amtstag.';
    if (S >= 5) return 'Geh zu Heinrich Weiß in den Waspenhof.'; if (S === 4) return 'Der Amtsvogt verhandelt. Rede mit ihm.';
    const was = !s.f.zn_anselm ? 'Frag Anselm, den Bürstenbinder, vor dem Waspenhof, was er gesehen hat.' : !s.f.zn_ursel ? 'Frag Ursel in Mainhardt, wo sie in der Nacht war.' : !s.f.zn_blick ? 'Stell dich ans Scheunentor vom Waspenhof und schau, ob das stimmt.' : !s.f.zn_borste ? 'Sieh dir das Kammerfenster am hinteren Giebel vom Waspenhof an.' : !s.f.zn_ort ? 'Frag Urban, ob er in der Früh jemanden gesehen hat.' : !s.f.zn_beutel ? 'Such am alten Grenzwall nach frischer Erde.' : 'Geh zum Amtsvogt und rede für Ursel.';
    return `${was} (${n}/3 Zeugen, ${b}/3 Beweise) ${wann}`; } };
NEBEN.EXTRA.push(['anselm', 'Du hast die Ursel gesehen?', '@za1', (h, hat, s) => da(s) && st(s) === 1],
  ['ursel', 'Wo warst du in der Nacht?', '@zu1', (h, hat, s) => da(s) && st(s) === 1 && !s.f.zn_ursel],
  ['frey', 'War die Ursel in der Nacht bei Euch?', '@zf1', (h, hat, s) => da(s) && st(s) === 1 && s.f.zn_ursel && !s.f.zn_z_frey],
  ['urban', 'Hast du in der Früh jemanden im Wald gesehen?', '@zb1', (h, hat, s) => da(s) && st(s) === 1 && s.f.zn_anselm && !s.f.zn_z_urban],
  ['noller', 'Kennt Ihr die Ursel vom Waspenhof?', '@zl1', (h, hat, s) => da(s) && st(s) === 1 && !s.f.zn_z_noller],
  ['vogt', 'Ich red für die Ursel.', '@zv1', (h, hat, s) => da(s) && (st(s) === 1 || st(s) === 4)],
  ['weiss', 'Die Ursel ist frei.', '@zw1', (h, hat, s) => da(s) && st(s) === 5 && !!s.f.zn_frei],
  ['weiss', 'Ich hab der Ursel nicht helfen können.', '@zw2', (h, hat, s) => da(s) && st(s) === 5 && !s.f.zn_frei],
  ['ursel', 'Darf ich mich bei Euch ausruhen?', '@rast_ursel', h => h.darfRasten('ursel')]);
STORY.HISTORY.push(['Zeugen und Fürsprecher', 'H2', 'Nach Dorfordnungen aus dem württembergischen Franken durfte ein Beschuldigter Zeugen seiner Unschuld bringen, so 1513 in Jagstheim. In Mergentheim war auch ein Fürsprecher erlaubt, der für ihn redete. Dass ein Amtsvogt in Mainhardt 1768 so über eine Magd verhandelt hätte, ist nachempfunden. Ursel, Anselm und der Diebstahl sind erfunden.']);
STORY.SOURCES.push(['Bossert: Fränkisches Gemeinderecht', 'https://journals.wlb-stuttgart.de/index.php/wvjh/article/download/19439/19463/38004']);
})();
