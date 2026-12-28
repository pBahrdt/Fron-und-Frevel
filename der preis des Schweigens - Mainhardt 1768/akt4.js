/* FRON & FREVEL – Akt IV: Der Verrat (April bis Dezember 1772). Personen, Gespräche und Belege; den Ablauf steuert haupt4.js.
   Belegt: Haas saß in Maienfels und nannte dort rund 60 Namen; 39 Menschen kamen in Maienfels und Pfedelbach in den Kerker; ab dem 27. April 1772 ist eine peinliche Befragung verzeichnet;
   sieben überlebten die Vernehmungen nicht; Weiß wurde in Möckmühl verhaftet und später freigesprochen. Alles, was Jakob dabei tut und hört, ist erfunden. */
(() => {
Object.assign(STORY.PEOPLE, {
  buettel: { name: 'Der Kerkermeister', klasse: 'F', rolle: 'Burg Maienfels', akte: 'Erfundene Figur. Dass Räuber in Maienfels eingekerkert waren, ist belegt.' },
  michel:  { name: 'Michel, der Besenbinder', klasse: 'F', rolle: 'aus Neuhütten', akte: 'Erfundene Figur. War in Gailsbach nie dabei.' },
  lorenz:  { name: 'Lorenz', klasse: 'F', rolle: 'Knecht aus Finsterrot', akte: 'Erfundene Figur. Haas nannte rund 60 Personen, die angeblich zur Bande gehörten. Ob jeder Name stimmte, wissen wir nicht.' }
});
const still = (t, a) => ({ entry: [['', 'a']], a: [t, [[a, null]]] });
Object.assign(STORY.DIALOG, { buettel: still('Hier wird nicht herumgestanden. Dafür gibt es drinnen Platz.', 'Ich geh schon.'), michel: still('Ich bind nur Besen.', 'Ich weiß.'), lorenz: still('Ich kenn hier keinen.', 'Schon gut.') });
for (const k of ['buettel', 'michel', 'lorenz']) STORY.DAY2[k] = [['', STORY.DIALOG[k].a[0]]];
const w = { do: ['cmd.h_weiter'] }, W = (...e) => ({ do: [...e, 'cmd.h_weiter'] }), DO = (...e) => ({ do: e }), kann = (...b) => (h, s) => b.some(k => (s.h.beruf[k] || 0) > 0);
Object.assign(NEBEN.KNOTEN, {
/* ---- Sechzig Namen ---- */
  v_mt1: ['matthias', 'Sie haben den Göckelbub nach Maienfels gebracht, in den Kerker. Ich darf zu ihm, aber der Weg ist weit, und ich bin alt. Einer muss ihm Brot bringen.', [['Ich geh.', '@v_mt2']]],
  v_mt2: ['matthias', 'Der Kerkermeister lässt keinen hinein, der mit leeren Händen kommt. Und Jakob, erschrick nicht. Er ist noch der Gleiche. Man sieht es nur nicht sofort.', [['Behüt Euch Gott.', null, w]]],
  v_bu1: ['buettel', 'Kein Besuch, sagt das Amt. Das Amt sagt aber auch, ich soll das Dach selber bezahlen.', [['Das Brot ist vom Pfarrer. Ein Laib ist für Euch.', '@v_bu2', { nimm: { brot: 1 }, wenn: h => h('brot') >= 1 }], ['Euer Schloss klemmt. Ich bring es in Ordnung.', '@v_bu3', { ...DO('+burg_schloss'), wenn: kann('schmied') }], ['Eure Stiefel haben ein Loch. Ich flick sie.', '@v_bu3', { ...DO('+burg_schuh'), wenn: kann('schuster') }], ['Hier ist ein Gulden.', '@v_bu2', { ...DO('fl-1'), wenn: (h, s) => s.fl >= 1 }], ['Ich komm wieder.', null]]],
  v_bu2: ['buettel', 'Eine Viertelstunde. Und durch das Gitter geht nichts, was ich nicht gesehen habe.', [['Gut.', null, w]]],
  v_bu3: ['buettel', 'Einer, der etwas kann. So einen hab ich hier selten, und wenn, dann hinter dem Gitter. Geh hinein. Ich hab dich nicht gesehen.', [['Gut.', null, W('+burg_freund')]]],
  v_ha1: ['haas', 'Schau nicht mich an. Schau an die Wand, dann geht es.', [['Was haben sie mit dir gemacht?', '@v_ha2'], ['Ich bin da, Martin.', '@v_ha2']]],
  v_ha2: ['haas', 'Gefragt. Zuerst mit Worten. Danach hab ich einen Namen gesagt, damit es aufhört. Und jedes Mal, wenn es aufgehört hat, wollten sie noch einen.', [['Wie viele?', '@v_ha3']]],
  v_ha3: ['haas', 'Sechzig. Jakob, ich kenn gar keine sechzig! Am Ende hab ich Leute gesagt, die ich einmal auf dem Markt gesehen hab.', [['Meinen auch?', '@v_ha4', { wenn: (h, s) => !s.f.auf_liste }], ['Meinen auch?', '@v_ha4b', { wenn: (h, s) => s.f.auf_liste }], ['Das hätte jeder getan.', '@v_ha5']]],
  v_ha4: ['haas', 'Nein. Den hab ich jedes Mal wieder hinuntergeschluckt. Einer muss ja draußen sein.', [['Und was geschieht jetzt?', '@v_ha5']]],
  v_ha4b: ['haas', 'Ja. Am zweiten Tag. Vergib es mir oder vergib es mir nicht, das ist mir jetzt gleich.', [['Ich vergeb es dir.', '@v_ha5', DO('+haas_vergeben')], ['Und was geschieht jetzt?', '@v_ha5']]],
  v_ha5: ['haas', 'Oben schreibt der Schreiber alles sauber ab. Morgen früh reitet einer damit nach Pfedelbach, und dann holen sie alle am selben Tag.', [['Dann bleibt uns eine Nacht.', '@v_ha6']]],
  v_ha6: ['haas', 'Geh. Und Jakob, wenn du die anderen siehst, sag ihnen nicht, dass es mir leidtut. Sag ihnen, sie sollen rennen.', [['Ich sag es ihnen.', null, w]]],
/* ---- Eine Nacht ---- */
  v_wa1: ['eichel', 'Sechzig? Dann hat er mich zweimal gesagt. Ich geh nicht weg. Wer fängt denn sonst die Mäuse?', [['Die Mäuse sind dir wichtiger als dein Hals?', '@v_wa1b']]],
  v_wa1b: ['eichel', 'Bei den Mäusen weiß ich wenigstens, was ich tun muss. Lauf weiter, Bub. Du verlierst Zeit.', [['Viel Glück.', null, DO('+w_eichel', 'cmd.h_gewarnt')]]],
  v_wa2: ['strobele', 'Der Göckelbub also. Und du rennst durch die Nacht und warnst einen, der dich verprügelt hätte. Warum?', [['Weil keiner in so ein Loch gehört.', '@v_wa2b']]],
  v_wa2b: ['strobele', 'Dann hast du deine Schuldigkeit getan. Ich bleib am Ofen. Wenn sie kommen, dann ist es wenigstens warm.', [['Wie du willst.', null, DO('+w_strobele', 'cmd.h_gewarnt')]]],
  v_wa3: ['caspar', 'Ich bin über siebzig. Bis die mit mir fertig gefragt haben, bin ich tot. Nimm meine Decke mit, die ist noch gut.', [['Kommt mit mir.', '@v_wa3b']]],
  v_wa3b: ['caspar', 'Wohin denn? Jeder Baum hier kennt mich beim Namen. Geh zur Lena. Die kann noch laufen.', [['Behüt Euch Gott, Caspar.', null, DO('+w_caspar', 'cmd.h_gewarnt')]]],
  v_wa4: ['weber', 'Weglaufen kostet Geld. Ich hab nicht einmal Garn. Aber dass einer kommt und es mir sagt, das ist etwas wert.', [['Versuch es trotzdem.', null, DO('+w_weber', 'cmd.h_gewarnt')]]],
  v_wa4b: ['weber', 'Ausgerechnet jetzt. Das Tuch ist halb fertig, das erste seit drei Jahren. Ich web es zu Ende. Dann können sie kommen.', [['Dann web schnell.', null, DO('+w_weber', 'cmd.h_gewarnt')]]],
  v_wa5: ['lena', 'Dann pack ich. Viel ist es ja nicht. Weißt du, wo man hingeht, wenn man nirgends hingehört?', [['Über den Neckar. Dort fragt keiner.', '@v_wa5b'], ['Nach Hall, ins Spital.', '@v_wa5b']]],
  v_wa5b: ['lena', 'Gut. Und wenn sie fragen, dann hast du mich nie gesehen. Das kannst du doch so gut.', [['Lauf, Lena.', null, DO('+w_lena', '+lena_fort', 'cmd.h_gewarnt')]]],
  v_wa6: ['anna', 'Ich? Auf der Liste? Ich hab doch nur Nachrichten getragen.', [['Genau deshalb. Geh zu den Wüsts nach Frohnfalls.', '@v_wa6b']]],
  v_wa6b: ['anna', 'Und du? Nein, sag nichts. Wenn du es mir sagst, dann weiß ich es, und wenn ich es weiß, dann können sie mich danach fragen.', [['Geh jetzt.', null, DO('+w_anna', 'cmd.h_gewarnt')]]],
  v_wa7: ['weiss', 'Setz dich. Du bist außer Atem, und das sieht nicht gut aus. Ich weiß es seit gestern.', [['Und Ihr bleibt?', '@v_wa7b']]],
  v_wa7b: ['weiss', 'Ich bin württembergischer Zoller und sitze im Gericht von Böhringsweiler. Mich holt keiner bei Nacht. Andere schon.', [['Gute Nacht.', null, DO('+w_weiss', 'cmd.h_gewarnt')]]],
/* ---- Der Karren ---- */
  v_vo1: ['vogt', 'Die einen nach Maienfels, die anderen nach Pfedelbach. Neununddreißig sollen es am Ende werden. So viele Betten hab ich nicht, und so viele Schuldige auch nicht.', [['Dann lasst doch welche laufen.', '@v_vo2']]],
  v_vo2: ['vogt', 'Das darf ich nicht. Ich darf nur sagen, dass der Wagen heute Nacht an der Straße nach Pfedelbach hält, unten bei der Brettach. Und jetzt hab ich nichts gesagt.', [['Ich hab nichts gehört.', null, w]]],
  v_ei1: ['eichel', 'Nimm die anderen. Mich kennt hier jeder Hund, ich komm keine Meile weit. Mach schnell, der Dicke dreht gleich um.', [['Verzeih mir.', null]]],
  v_mi1: ['michel', 'Aber ich war doch gar nicht dabei! Ich hab nur Besen gebunden!', [['Ich weiß. Lauf, Michel.', null, DO('cmd.h_frei_michel')]]],
  v_lo1: ['lorenz', 'Ich kenn hier keinen Einzigen. Ich hab auf dem Markt in Öhringen einmal einen Hut gekauft, und der daneben hat Haas geheißen.', [['Lauf, und dreh dich nicht um.', null, DO('cmd.h_frei_lorenz')]]],
  v_le0: ['lena', 'Du hättest früher kommen können. Aber besser jetzt als gar nicht.', [['Lauf, Lena.', null, DO('cmd.h_frei_lena')]]],
/* ---- Das Verhör ---- */
  v_kv1: ['korporal', 'Jakob vom Gögelhof. Der Herr Amtmann hat Fragen, und diesmal hat er Zeit.', [['Ich komme.', null, w]]],
  v_vh0: ['reichenbach', 'Setz dich. Ich habe zweihundert Seiten gelesen, und dein Name steht auf jeder zehnten. Ich frage dich fünf Dinge. Überleg dir, was du sagst, denn ich vergleiche.', [['Fragt.', null, DO('cmd.h_verhoer')]]],
  v_vf1: ['reichenbach', 'Ich glaube dir etwa die Hälfte. Das ist mehr als bei allen anderen. Geh heim, Jakob.', [['Danke, Herr Amtmann.', null, w]]],
  v_vf2: ['reichenbach', 'Das passt hinten und vorne nicht. Du bleibst hier, unten, bis mir eine bessere Geschichte einfällt oder dir die Wahrheit.', [['Dann bleib ich.', null, w]]],
  v_vf3: ['reichenbach', 'So etwas hat mir hier noch keiner gesagt, ohne dass ich zweimal fragen musste. Ich muss dich trotzdem dabehalten. Das verstehst du.', [['Ja.', null, w]]],
  v_ze1: ['weber', 'Bist du wach? Ich hab angefangen, im Kopf zu weben. Kette, Schuss, Kette, Schuss. Bis zum Morgen hab ich zwei Ellen.', [['Wie viele sind noch hier?', '@v_ze2']]],
  v_ze2: ['weber', 'Im Juni waren wir neun in diesem Gang. Jetzt sind es sechs. Keiner hat sie heimgehen sehen.', [['Web weiter, Schoch.', null, w]]],
  v_vh9: ['reichenbach', 'Zwei Wochen habe ich deine Antworten neben die der anderen gelegt. Sie passen so schlecht zusammen, dass sie fast schon wieder ehrlich klingen. Geh heim. Aber geh nicht fort.', [['Jawohl, Herr Amtmann.', null, w]]],
/* ---- Der Wirt geht ---- */
  v_wi1: ['weiss', 'Ich hab in Möckmühl zu tun. Ein Viehhandel. Und wenn einer fragt, dann ist es ein Viehhandel.', [['Kommt Ihr wieder?', '@v_wi2']]],
  v_wi2: ['weiss', 'Ich komm immer wieder. Und du tust mir einen letzten Gefallen. Unter der Theke liegt ein Buch. Das soll nicht mehr da sein, wenn es einer sucht.', [['Was steht darin?', '@v_wi3'], ['Ich kümmere mich darum.', null, w]]],
  v_wi3: ['weiss', 'Striche. Wer lesen kann, der sieht nur Striche. Wer rechnen kann, der sieht mehr.', [['Ich kümmere mich darum.', null, w]]],
  v_bk1: ['reichenbach', 'Zweiundsiebzig Seiten Striche. Weißt du, was ein Gericht dazu sagt? Ein Wirt darf anschreiben.', [['Und was sagt Ihr?', '@v_bk2']]],
  v_bk2: ['reichenbach', 'Ich sage, dass er sehr klug ist. Das ist leider nicht verboten. Aber ich danke dir. Das habe ich in diesem Jahr noch zu keinem gesagt.', [['Guten Tag, Herr Amtmann.', null, W('+buch_amt', 'rel.obrigkeit+2')]]],
  v_bk3: ['matthias', 'Das leg ich zum Totenbuch. Dort sucht keiner, der noch etwas will.', [['Danke, Herr Pfarrer.', null, W('+buch_pfarrer')]]],
  v_ne1: ['vogt', 'In Möckmühl haben sie ihn verhaftet. Und jetzt soll er in Böhringsweiler vor Gericht. Dort sitzt er sonst selber auf der Richterbank.', [['Und was wird daraus?', '@v_ne2']]],
  v_ne2: ['vogt', 'Die Kleinen haben gestanden, und der Große hat ein gutes Zeugnis. Rechne es dir aus. Du kannst ja rechnen.', [['Ja. Das kann ich.', null, w]]],
/* ---- Leere Häuser ---- */
  v_le1: ['anna', 'Einer muss ja kommen. Im März fällen sie die Urteile, sagt der Vogt. In Pfedelbach haben sie Holz bestellt. Viel Holz.', [['Was machen wir?', '@v_le2']]],
  v_le2: ['anna', 'Wir. Das hast du noch nie gesagt. Also sag du es, Jakob. Was machen wir?', [['Wir gehen fort, bevor sie mich noch einmal holen.', '@v_le3', DO('+plan_fort')], ['Ich bleib. Einer muss für die reden, die nichts getan haben.', '@v_le4', DO('+plan_schutz')], ['Ich sag vor Gericht, was ich weiß.', '@v_le5', DO('+plan_zeuge')], ['Ich stell mich.', '@v_le6', DO('+plan_stell')], ['Der Wald braucht wieder einen, der zuhört.', '@v_le7', { ...DO('+plan_wirt'), wenn: (h, s) => s.rel.raeuber >= 4 }]]],
  v_le3: ['anna', 'Und deine Mutter? Und das Feld? Ich sag nicht Nein. Ich sag nur, dass man das alles mitnimmt, auch wenn man es daliegen lässt.', [['Im Frühjahr also.', null, w]]],
  v_le4: ['anna', 'Dann hören sie dir zu, und danach schauen sie dich an. Aber gut. Ich komm mit und setz mich in die erste Reihe.', [['Im Frühjahr also.', null, w]]],
  v_le5: ['anna', 'Das kostet welche den Kopf. Das weißt du. Ich frag nur, damit du es einmal laut gehört hast.', [['Im Frühjahr also.', null, w]]],
  v_le6: ['anna', 'Du bist verrückt. Bleib da stehen. Ich bin nicht fertig mit dir. Bis zum Frühjahr überlegst du es dir.', [['Im Frühjahr also.', null, w]]],
  v_le7: ['anna', 'So fängt es wieder an. Weißt du, wie du gerade geredet hast? Wie er.', [['Im Frühjahr also.', null, w]]],
/* ---- Nebenquests ---- */
  hs1: ['matthias', 'Dem Göckelbub ist das Hemd an den Rücken geklebt. Ein sauberes Hemd und eine gute Salbe, und er könnte wieder schlafen.', [['Ich besorg beides.', null, { quest: 'hemd' }], ['Der Arme.', null]]],
  hs2: ['matthias', 'Kleine Stiche, und die Salbe riecht nach Schafgarbe. Ich bring es ihm morgen. Er wird fragen, von wem.', [['Sagt, von keinem.', null, { fertig: 'hemd' }]]],
  bf1: ['roesch', 'Aus unserem Dorf sitzen zwei in Pfedelbach, und ihre Frauen können nicht schreiben. Ich kann es ein bisschen. Aber ich hab kein Papier.', [['Ich bring dir Papier.', null, { quest: 'papier' }], ['Papier ist teuer.', null]]],
  bf2: ['roesch', 'So viel! Dann schreib ich ihnen von der Kuh, vom Wetter und dass die Kinder wachsen. Das andere wissen sie ja.', [['Schreib groß.', null, { fertig: 'papier' }]]]
});
Object.assign(NEBEN.QUESTS, {
  hemd: { wer: 'matthias', an: 'h_namen60', t: 'Ein Hemd für den Göckelbub', frage: 'Wie geht es ihm in Maienfels?', start: '@hs1', abgabe: 'Hier sind Hemd und Salbe.', ende: '@hs2', braucht: { hemd: 1, salbe: 1 }, lohn: ['rel.raeuber+1', 'rel.bauern+1'], schritte: g => g('hemd') && g('salbe') ? 'Bring Pfarrer Matthias in Mainhardt Hemd und Salbe.' : `Besorg ein Leinenhemd (${g('hemd') ? 1 : 0}/1) bei der Näherin und einen Tiegel Salbe (${g('salbe') ? 1 : 0}/1) bei der Kräuterfrau, oder fertige beides selbst.` },
  papier: { wer: 'roesch', an: 'h_karren', t: 'Briefe in den Turm', frage: 'Habt Ihr Nachricht von den Gefangenen?', start: '@bf1', abgabe: 'Hier ist Papier.', ende: '@bf2', braucht: { papier: 2 }, lohn: ['rel.bauern+2'], schritte: g => g('papier') >= 2 ? 'Bring Eva Rösch in Geißelhardt das Papier.' : `Besorg zwei Lagen Papier (${g('papier')}/2) beim Buchbinder.` }
});
/* Das Verhör: Frage, dann drei Antworten. pr(s) liefert 1 glaubhaft, 0 offen, -1 widerlegt; nenn = Folge */
const ja = (s, ...k) => k.some(q => s.f[q]);
STORY.VERHOER = [
  { q: 'Wo warst du in der Nacht, als in Gailsbach die Kiste verschwand?', a: [['Daheim bei meiner Mutter.', s => ja(s, 'waechter_sah', 'waechter_liegt', 'name_oben') ? -1 : 1, 'daheim'], ['Im Kohlwald, am Feuer.', s => 1, 'wald'], ['In Gailsbach. Ich hab das Fenster aufgemacht.', s => 1, 'dabei']] },
  { q: 'Es gibt einen Haken, so lang wie ein Arm. Woher kommt der?', a: [['Den hat der Schmied gemacht, für einen Kessel.', s => ja(s, 'zeuge_schmied') ? 1 : -1, 'schmied'], ['Den hab ich selber gemacht.', s => ja(s, 'haken_selbst') ? 1 : -1, 'selbst'], ['Ich weiß von keinem Haken.', s => ja(s, 'zeuge_schmied') ? -1 : 0, '']] },
  { q: 'Man habe sich im Kohlwald getroffen, sagt der Haas. Kennst du den Platz?', a: [['Nein.', (s, v) => -1, 'nein'], ['Den kennt jeder. Dort brennen die Köhler ihre Meiler.', (s, v) => 1, ''], ['Ja. Und ich kenn alle, die dort gesessen sind.', (s, v) => 1, 'verraten']] },
  { q: 'Am Landturm hat ein Bote einen jungen Kerl gesehen. Warst du das?', a: [['Es war Nacht. Was will er da gesehen haben?', s => ja(s, 'bote_frei', 'bote_mild') ? 1 : -1, ''], ['Ich war krank. Fragt meine Mutter.', s => ja(s, 'mutter_geschont') || s.rel.familie >= 2 ? 1 : -1, 'mutter'], ['Ja, das war ich.', s => 1, 'dabei']] },
  { q: 'Und der Wirt vom Waspenhof? Ist er der Hauptmann?', a: [['Er schenkt Bier aus.', (s, v) => v.verraten ? -1 : 0, ''], ['Ja.', s => 1, 'wirt'], ['Das müsst Ihr ihn selber fragen.', s => 1, '']] }
];
STORY.VERHOER_NEIN = [['daheim', 'wald', 0]];
const R = STORY.HRUF, plus = (k, ...l) => { const n = (R[k] || []).length; R[k] = [...(R[k] || []), ...l]; return n; };
STORY.RUF4 = { reichenbach: plus('reichenbach', ...STORY.VERHOER.map(v => v.q), 'Das passt.', 'Das passt nicht. Hier steht es anders.', 'Das schreibe ich auf.'), buettel: plus('buettel', 'Ist da jemand auf der Treppe?', 'Halt! Was suchst du da oben?'), korporal: plus('korporal', 'Platz da! Zurücktreten, alle miteinander!', 'Halt! Wer ist da am Wagen?', 'Einer fehlt! Lichter her!'), schoell: plus('schoell', 'Heute wird nicht gegafft. Geht an eure Arbeit.'), lena: plus('lena', 'Vergelt es dir Gott.'), weiss: plus('weiss', 'Man sieht sich, Jakob. Man sieht sich immer.') };
Object.assign(STORY.EVIDENCE, {
  liste60: { t: 'Die Liste des Göckelbub', x: '„Verzeichnis derjenigen, so Johann Martin Haas im Kerker zu Maienfels angegeben.“ Es sind rund sechzig Namen. Bei manchen steht nur ein Hut dabei oder ein Dorf.', q: 'Amtsstube auf Burg Maienfels' },
  wirtbuch: { t: 'Das Buch des Wirts', x: 'Zweiundsiebzig Seiten Striche, in Gruppen zu fünf. Kein Name, kein Ort. Neben manchen Gruppen ist ein Hahn gezeichnet, eine Maus oder ein Webschiffchen.', q: 'Unter der Theke im Waspenhof' }
});
STORY.DEDUCTIONS.striche = { a: 'wirtbuch', b: 'liste60', st: 'Gestützt', t: 'Hahn, Maus und Webschiffchen', x: 'Die Zeichen passen zu Göckelbub, Mausfänger und Langem Weber. Beweisen lässt sich damit nichts. Ein Wirt darf anschreiben, wie er will.' };
Object.assign(STORY.HO, { v_matt: 'Ihr habt mich holen lassen.', v_buett: 'Ich will zu Johann Martin Haas.', v_haas: 'Martin.', v_warn: 'Der Göckelbub hat geredet. Sie kommen morgen.', v_vogt: 'Wohin bringt Ihr sie?', v_still: 'Still. Ich schneid euch los.', v_korp: 'Was wollt ihr von mir?', v_frag: 'Da bin ich.', v_urteil: 'Ist das alles?', v_zelle: 'Schoch? Bist du das?', v_heim: 'Darf ich heim?', v_wirt: 'Ihr packt?', v_buchamt: 'Das hat dem Wirt gehört.', v_buchpf: 'Könnt Ihr das für mich aufheben?', v_neu: 'Was hört man vom Wirt?', v_anna: 'Du bist gekommen.' });
STORY.HISTORY.push(['H1', 'Sechzig Namen', 'Johann Martin Haas, der Göckelbub, kam in den Kerker von Maienfels. Dort gestand er weitere Diebstähle und nannte rund 60 Personen, die angeblich zur Bande gehörten. Verzeichnet ist eine peinliche Befragung ab dem 27. April 1772. So hieß die Folter in der Sprache der Gerichte.'],
  ['H1', 'Warum man folterte', 'Nach der Halsgerichtsordnung Karls V. von 1532 brauchte ein Todesurteil in der Regel ein Geständnis oder zwei Augenzeugen. Die Folter galt als erlaubtes Mittel, um ein Geständnis zu bekommen. Wie wenig solche Aussagen wert sind, wusste man schon damals.'],
  ['H1', 'Kerker in zwei Burgen', 'Bis 1773 saßen 39 Menschen in Maienfels und Pfedelbach ein. Sieben überlebten die Vernehmungen nicht. Der Kerker im Spiel ist eine Rekonstruktion, die Lage der Räume ist nicht überliefert.'],
  ['H1', 'Der Freispruch', 'Heinrich Weiß wurde 1772 in Möckmühl verhaftet und kam in Böhringsweiler vor Gericht. Er wurde freigesprochen, erhielt ein gutes Zeugnis und kam wieder in sein Richteramt. Warum die Beweise nicht reichten, erzählt das Spiel mit einem erfundenen Buch.'],
  ['F', 'Akt IV', 'Der Kerkermeister, Lorenz, das Blatt aus der Liste, die Warnungen in der Nacht, der Halt an der Brettach, Jakobs Verhör und das Buch des Wirts sind erfunden. Was Eichel, Schoch, Wieland, Eisenmann, Haas und Weiß hier sagen, ist nicht überliefert.']);
STORY.SOURCES.push(['Stuttgarter Zeitung: Die Räuber vom Mainhardter Wald (Forschung von Heike Krause)', 'https://www.stuttgarter-zeitung.de/inhalt.spektakulaere-ueberfaelle-vor-250-jahren-die-raeuber-vom-mainhardter-wald.586e0e12-db8b-4804-9d7c-613655efecd9.html'], ['Deutsches Historisches Museum: Verhöre und Carolina', 'https://www.dhm.de/archiv/ausstellungen/hexenwahn/katalog/verhoere.htm'], ['Wikipedia: Mainhardter Wald', 'https://de.wikipedia.org/wiki/Mainhardter_Wald']);
const alt = STORY.hZeilen; STORY.hZeilen = () => [...alt(), ...STORY.VERHOER.flatMap(v => v.a.map(a => ['jakob', a[0]]))];
})();
