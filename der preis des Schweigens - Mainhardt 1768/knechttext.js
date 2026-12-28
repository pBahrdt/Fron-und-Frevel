/* FRON & FREVEL – „Der verschwundene Knecht“: Personen, Gespräche und Aufgabe. Simon und jedes Wort sind erfunden (F).
   Belegt ist der Rahmen: Die württembergische Mühl- und Müllerordnung von 1729 befasst sich ausführlich mit Betrügereien und verbietet dem Müller bei hoher Strafe,
   seinen Anteil (Milter) selbst zu erhöhen. Ältere Ordnungen aus der Region sagen, wer aus dem Dienst läuft, verliert den Lohn, und wer ihn dingt, zahlt vier Gulden.
   Ob das im Amt Mainhardt 1768 genauso galt, ist übertragen (H2). */
(() => {
const kn = s => s.h.knecht || {}, st = s => kn(s).s || 0, nix = [['Behüt Euch Gott.', null]], ad = [['Leb wohl, Simon.', null]];
STORY.PEOPLE.simon = { name: 'Simon', klasse: 'F', rolle: 'Mühlknecht an der Bachmühle', akte: 'Erfundene Figur. Auf ein Jahr gedingt, nach elf Monaten davongelaufen. Wer so ging, verlor nach vielen Ordnungen seinen ganzen Lohn.' };
STORY.DIALOG.simon = { entry: [['kn_heim', 'h'], ['kn_urban', 'u'], ['kn_frey', 'f'], ['kn_folgt', 'g'], ['kn_metzeda', 'm'], ['', 'a']],
  a: ['Bleib stehen! Wenn dich der Müller schickt, dann lauf ich wieder.', ad],
  g: ['Geh du voraus. Und bleib von der Straße weg, wenn der Schöll kommt.', ad],
  m: ['Du hast sie? Dann glaubt mir vielleicht zum ersten Mal einer.', ad],
  h: ['Du hast deinen Gulden. Ich hab einen Monat weniger Lohn und eine Schaufel mehr im Kreuz. Geh weiter, Jakob.', nix],
  u: ['Ich heiß jetzt Vetter. An den Rauch gewöhnt man sich, und der Meiler schreit einen nicht an.', ad],
  f: ['Ich spalt der Barbara das Holz, und sie webt mir ein Hemd. Bezahlt hat mich der Müller auch. Bis auf den letzten Kreuzer.', ad] };
STORY.DAY2.simon = STORY.DIALOG.simon.entry.map(([c, k]) => [c, STORY.DIALOG.simon[k][0]]);
Object.assign(NEBEN.KNOTEN, {
  kn1: ['mueller', 'Der Simon? Fort ist er, seit vorgestern. Mitten im Jahr, und ein Sack Mehl ist auch fort. Bring ihn mir, und du kriegst einen Gulden.', [['Ich hör mich um.', null, { quest: 'knecht', ruf: 'kn_an' }], ['Das ist nicht meine Sache.', null]]],
  kn_w: ['weiss', 'Vorgestern Nacht ist er hier gesessen und hat nichts getrunken. Gefragt hat er, wo im Wald eine Hütte steht, die keinem gehört. Beim alten Grenzwall, hab ich gesagt.', [['Danke, Wirt.', null, { ruf: 'kn_weiss' }]]],
  kn_f: ['frey', 'Einen Sack Mehl hat er mir vor die Tür gestellt, noch vor Tag. Das ist der, der dir fehlt, hat er gesagt. Mir hat nie einer gesagt, dass mir etwas fehlt.', [['Der Müller hat Euch zu wenig gegeben?', '@kn_f2', { ruf: 'kn_freyin' }]]],
  kn_f2: ['frey', 'Jeden Monat ein bisschen, wenn es stimmt. Nachmessen kann ich es nicht. Aber dass der Sack jetzt da steht, das bezeug ich.', [['Behaltet das für Euch, bis ich wiederkomm.', null]]],
  kn_a: ['anna', 'Am Mühlbach hab ich ihn gesehen, barfuß im Wasser, den Bach hinauf. Wer im Bach geht, der will keine Spur lassen.', [['Danke, Anna.', null, { ruf: 'kn_anna' }]]],
  sk2: ['simon', 'Zwei Metzen hat er. Die richtige steht im Regal, für die Mühlschau. Mit der anderen misst er, und die fasst ein Viertel mehr.', [['Und das hast du ihm gesagt?', '@sk3']]],
  sk3: ['simon', 'Ja. Da hat er die Schaufel genommen. Und wer aus dem Dienst läuft, dem gehört kein Lohn. Elf Monate, Jakob. Für nichts.', [['Komm mit zurück. Sonst holt dich das Amt.', null, { ruf: 'kn_zurueck' }], ['Ich kenn einen, der keine Fragen stellt.', null, { ruf: 'kn_weg' }], ['Wo hat er die große Metze?', '@sk4'], ['Ich muss darüber nachdenken.', null, { ruf: 'kn_denk' }]]],
  sk4: ['simon', 'Hinter dem Mehlfass. Er hört gut, also geh leise. Und dann brauchst du noch einen, dem er zu wenig gegeben hat. Einem Knecht allein glaubt keiner.', [['Bleib hier. Ich hol sie.', null, { ruf: 'kn_holen' }], ['Das ist mir zu heiß.', '@sk3']]],
  ku1: ['urban', 'Am Meiler fragt nur das Feuer. Wer einen Entlaufenen nimmt, zahlt vier Gulden. Also hab ich keinen genommen. Ich hab einen Vetter.', [['Grüß mir den Vetter.', null, { ruf: 'kn_urban' }]]],
  km_a: ['mueller', 'Na also. Einen Monat Lohn zieh ich ihm ab, für die Laufschuhe. Und hier ist dein Gulden. Auf dich ist Verlass.', [['Mhm.', null, { fertig: 'knecht', ruf: 'kn_ende_heim' }]]],
  km_b: ['mueller', 'Dann soll ihn der Teufel holen. Den Lohn spar ich mir. Und den Gulden auch.', [['Behüt Euch Gott, Müller.', null, { fertig: 'knecht', ruf: 'kn_ende_urban' }]]],
  km_c: ['mueller', 'Wo hast du die her? Gib sie her! Oder nein. Sag, was du dafür willst.', [['Dem Simon seinen Lohn. Alle elf Monate.', '@km_d'], ['Drei Gulden, und ich hab nichts gesehen.', '@km_s']]],
  km_d: ['mueller', 'Das sind zwölf Gulden! Gut. Gut, sag ich. Aber die da kommt in den Ofen, und zwar jetzt, und du schaust zu.', [['Ich schau zu.', null, { fertig: 'knecht', ruf: 'kn_ende_druck' }]]],
  km_s: ['mueller', 'Siehst du, mit dir kann man reden. Der Simon hat immer gleich so laut geschrien.', [['Gebt mir das Geld.', null, { fertig: 'knecht', ruf: 'kn_ende_schweig' }]]],
  kv0: ['vogt', 'Groß ist sie, das sieht ein Blinder. Aber ein Holzkübel ist noch kein Betrug. Bring mir einen, der zu wenig bekommen hat.', [['Ich find einen.', null]]],
  kv1: ['vogt', 'Die Witwe Frey bezeugt es? Dann misst mein Schreiber heute noch nach. Zehn Gulden Strafe. Und der Knecht, der davongelaufen ist?', [['Der hat es als Einziger gesagt. Er will bloß seinen Lohn.', '@kv2']]],
  kv2: ['vogt', 'Bei gerechter Klage steht das Amt auch einem Knecht bei. So steht es geschrieben. Es kommt nur selten einer und liest es mir vor.', [['Ich dank Euch, Herr Vogt.', null, { fertig: 'knecht', ruf: 'kn_ende_vogt' }]]],
  sh1: ['simon', 'Zwei Laib hab ich, und keinen Hunger. Das zweite ist gelogen. Nimm sie.', [['Das vergess ich dir nicht.', null, { gib: { brot: 2 }, ruf: 'kn_brot' }]]]
});
NEBEN.QUESTS.knecht = { wer: 'mueller', t: 'Der verschwundene Knecht', frage: 'Wo ist denn Euer Knecht?', start: '@kn1', ziel: 'kn_nie', lohn: [], ort: K => K.KNECHT.ort(),
  schritte: (g, s) => { const k = kn(s), S = st(s), h = ['weiss', 'freyin', 'anna'].filter(i => s.f['kn_'+i]).length;
    if (S === 1) return k.flucht ? 'Simon ist geflohen. Folg der neuen Spur, und geh langsam.' : k.spur ? 'Folg den nackten Fußspuren und dem Mehlstaub. Geh langsam, sonst läuft er weg.' : `Frag nach Simon: im Waspenhof, bei Barbara Frey und bei Anna (${h}/3). Oder such am Mühlbach nach Spuren.`;
    if (S === 2) return 'Rede mit Simon und entscheide, was mit ihm geschieht.';
    if (S === 3) return k.wohin === 'urban' ? 'Bring Simon zu Urban am Köhlerplatz. Geh dem Schöll aus dem Weg.' : 'Bring Simon zurück zur Bachmühle.';
    if (S === 4) return 'Hol die große Metze hinter dem Mehlfass in der Bachmühle. Schleich, der Müller hört gut.';
    if (S === 5) return s.f.kn_freyin ? 'Bring die Metze dem Amtsvogt in Mainhardt. Oder rede mit dem Müller.' : 'Such jemanden, dem der Müller zu wenig gegeben hat, und geh dann zum Amtsvogt. Oder rede mit dem Müller.';
    return 'Sag dem Bachmüller, dass du Simon nicht gefunden hast.'; } };
const da = s => s.q.knecht === 1;
NEBEN.EXTRA.push(['weiss', 'War der Simon von der Mühle hier?', '@kn_w', (h, hat, s) => da(s) && st(s) === 1 && !s.f.kn_weiss],
  ['frey', 'Habt Ihr den Simon von der Mühle gesehen?', '@kn_f', (h, hat, s) => da(s) && (st(s) === 1 || st(s) === 5 || st(s) === 4) && !s.f.kn_freyin],
  ['anna', 'Hast du den Simon von der Mühle gesehen?', '@kn_a', (h, hat, s) => da(s) && st(s) === 1 && !s.f.kn_anna],
  ['simon', 'Ich will nur hören, was war.', '@sk2', (h, hat, s) => da(s) && st(s) === 1],
  ['simon', 'Ich hab nachgedacht.', '@sk3', (h, hat, s) => da(s) && (st(s) === 2 || st(s) === 4)],
  ['urban', 'Der hier sucht Arbeit, bei der keiner fragt.', '@ku1', (h, hat, s) => da(s) && st(s) === 3 && kn(s).wohin === 'urban' && h.simonDa()],
  ['mueller', 'Da ist Euer Knecht.', '@km_a', (h, hat, s) => da(s) && st(s) === 3 && kn(s).wohin === 'heim' && h.simonDa()],
  ['mueller', 'Ich hab Euren Knecht nicht gefunden.', '@km_b', (h, hat, s) => da(s) && st(s) === 6],
  ['mueller', 'Ich hab Eure große Metze.', '@km_c', (h, hat, s) => da(s) && st(s) === 5],
  ['vogt', 'Das ist die Metze vom Bachmüller.', '@kv0', (h, hat, s) => da(s) && st(s) === 5 && !s.f.kn_freyin],
  ['vogt', 'Das ist die Metze vom Bachmüller.', '@kv1', (h, hat, s) => da(s) && st(s) === 5 && !!s.f.kn_freyin],
  ['simon', 'In Geißelhardt haben sie kein Brot mehr.', '@sh1', (h, hat, s) => h.haupt() === 'hunger' && !s.f.kn_brot && (s.f.kn_urban || s.f.kn_frey)]);
STORY.HISTORY.push(['Knecht und Metze', 'H2', 'Der Müller nahm keinen Lohn in Geld, er behielt einen Teil vom Korn. Die württembergische Mühl- und Müllerordnung von 1729 verbot ihm bei hoher Strafe, diesen Teil selbst zu erhöhen, und beschäftigt sich ausführlich mit Betrügereien. Knechte dingte man meist auf ein Jahr. Eine ältere Ordnung aus der Region bestimmt, dass ein Knecht, der davonläuft, seinen Lohn verliert, und dass vier Gulden zahlt, wer ihn aufnimmt. Bei gerechter Klage sollte aber auch dem Gesinde geholfen werden. Wie das Amt Mainhardt es hielt, ist nachempfunden, Simon ist erfunden.']);
STORY.SOURCES.push(['Liebler: Mühl- und Müllerordnung von 1729', 'https://agd-markgroeningen.de/wp-content/uploads/2016/04/liebler_mueh_und_muehlordnung_stadtbrille_5.pdf'], ['Zeitschrift des Historischen Vereins für das Württembergische Franken, Gesindebestimmungen', 'https://journals.wlb-stuttgart.de/index.php/zhvwf/article/download/4966/4911/9240']);
const R = NEBEN.RUFE; R.simon = ['Lass mich! Ich geh nicht zurück!', 'Da kommt der Schöll! Ich bin fort!']; R.mueller = [...(R.mueller || []), 'He! Wer schleicht da an meinem Mehl herum?']; R.schoell.push('Halt! Ist das nicht der Knecht vom Bachmüller?');
})();
