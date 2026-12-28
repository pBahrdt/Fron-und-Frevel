/* FRON & FREVEL – Akt V: Das letzte Urteil (März bis September 1773, Nachspiel 1787). Personen, Gespräche und Belege; den Ablauf steuert haupt5.js.
   Belegt: Hinrichtungen am 9. März 1773 in Pfedelbach und am 17. September 1773 in Maienfels; in Maienfels starben Martin Haas, Jacob Wieland, Christoph Koch, Caspar Wieland,
   Friedrich Ruf und Adam Eichel sowie ein siebter; Schoch, der Lange Weber, starb in Pfedelbach; bei der ersten Hinrichtung wurde eine Stand-Rede gehalten und gedruckt; 1773 suchte man noch 26 Männer;
   Heinrich Weiß starb am 21. März 1787. Die Hinrichtungen selbst zeigt das Spiel nicht. Alles, was Jakob tut und hört, ist erfunden. */
(() => {
Object.assign(STORY.PEOPLE, {
  konrad:   { name: 'Konrad Rösch', klasse: 'F', rolle: 'Taglöhner aus Geißelhardt', akte: 'Erfundene Figur, Bruder der Eva Rösch. Sein Verfahren ist erfunden.' },
  prediger: { name: 'Der Prediger', klasse: 'F', rolle: 'Geistlicher in Pfedelbach', akte: 'Dass bei der ersten Hinrichtung eine Stand-Rede gehalten und gedruckt wurde, ist belegt. Wer sie hielt, wissen wir hier nicht. Der Wortlaut im Spiel ist erfunden.' },
  kilian:   { name: 'Ein junger Bursch', klasse: 'F', rolle: 'vom Gögelhof', akte: 'Erfundene Figur.' }
});
const still = (t, a) => ({ entry: [['', 'a']], a: [t, [[a, null]]] });
Object.assign(STORY.DIALOG, { konrad: still('Ich steh lieber draußen. Drinnen war ich lang genug.', 'Das versteh ich.'), prediger: still('Friede sei mit dir.', 'Und mit Euch.'), kilian: still('Ich such nur den Wirt.', 'Schon gut.') });
for (const k of ['konrad', 'prediger', 'kilian']) STORY.DAY2[k] = [['', STORY.DIALOG[k].a[0]]];
/* Wer im Kerker sitzt, grüßt anders */
STORY.DAY2.haas.unshift(['h_geleit', 'Bist du das? Komm näher, das Licht ist schlecht.']); STORY.DAY2.eichel.unshift(['h_geleit', 'Na, wer schleicht denn da?']); STORY.DAY2.lorenz.unshift(['h_maerz', 'Leise!']); STORY.DAY2.weber.unshift(['h_zeugen', 'Wer ist da?']);
const w = { do: ['cmd.h_weiter'] }, W = (...e) => ({ do: [...e, 'cmd.h_weiter'] }), DO = (...e) => ({ do: e });
Object.assign(NEBEN.KNOTEN, {
/* ---- Das Holz ---- */
  x_vo1: ['vogt', 'Fron, Jakob. Jeder Hof stellt einen Mann mit Brettern nach Pfedelbach. Frag mich nicht, wofür. Du weißt es, und ich will es nicht sagen müssen.', [['Ich trag die Bretter.', '@x_vo2'], ['Ich zahl zwei Gulden, dann geht ein anderer.', '@x_vo3', { ...DO('fl-2', '+holz_zahlt'), wenn: (h, s) => s.fl >= 2 }], ['Dafür rühr ich kein Brett an.', '@x_vo4', DO('+holz_nein', 'rel.obrigkeit-1', 'rel.bauern+1')]]],
  x_vo2: ['vogt', 'Der Meister Kübler ist schon dort. Er hat seit gestern kein Wort geredet.', [['Ich geh hin.', null, W('+holz_tun')]]],
  x_vo3: ['vogt', 'Dann trägt es der Nachbar für dich. Leichter wird es davon nicht, aber es steht ordentlich im Buch.', [['Guten Tag, Herr Vogt.', null, w]]],
  x_vo4: ['vogt', 'Ich schreib auf, du warst krank. Das ist das dritte Mal in dieser Woche, dass ich das schreibe.', [['Danke, Herr Vogt.', null, w]]],
  x_ku1: ['kuebler', 'Drei Bretter fehlen noch. Hol sie vom Stapel und nagel sie hin. Und red nicht mit mir.', [['Gut.', null, w]]],
  x_ku2: ['kuebler', 'Mein Lebtag hab ich Häuser gebaut. Da zimmert man und denkt, hier wird einer geboren. Ich weiß nicht, was man bei so etwas denken soll.', [['Man denkt an die Nägel.', '@x_ku3'], ['Ich hab an die Leute gedacht.', '@x_ku3', DO('rel.familie+1')]]],
  x_ku3: ['kuebler', 'Hier ist dein Geld. Ich hab meins in den Opferstock getan. Mach damit, was du willst.', [['Behüt Euch Gott, Meister.', null, W('+holz_fertig')]]],
/* ---- Einer, der nichts getan hat ---- */
  x_ro1: ['roesch', 'Am neunten fällen sie die Urteile, und mein Bruder ist dabei. Der Konrad! Der hat nicht einmal als Kind einen Apfel gestohlen, er hat sich nicht getraut.', [['Was werfen sie ihm vor?', '@x_ro2']]],
  x_ro2: ['roesch', 'In Bubenorbis ist eine Truhe aufgebrochen worden, in der Nacht auf den dritten November einundsiebzig. Man hat ihn am Fenster gesehen, heißt es. Dann hatte er zwölf Gulden im Sack. Und einen eisernen Haken.', [['Wo war er in der Nacht?', '@x_ro3']]],
  x_ro3: ['roesch', 'Auf einer Taufe in Mainhardt! Das steht beim Pfarrer im Buch. Das Geld war sein Lohn vom Bauern Wüst in Frohnfalls. Und der Haken gehört an unseren Brunnen, da drüben. Aber mir hört ja keiner zu.', [['Mir vielleicht. Ich hol die Beweise.', null, w]]],
  x_ma1: ['matthias', 'Das Taufbuch vom November einundsiebzig? Hier. Such selbst, meine Augen lassen nach. Und schau genau hin, ich hab in dem Jahr viel getauft.', [['Ich schau genau hin.', null, DO('cmd.h_taufbuch')]]],
  x_wu1: ['wuestb', 'Zwölf Gulden, ja. Er hat mir den Stall gedeckt, drei Wochen lang, bei jedem Wetter. Ich hab es aufgeschrieben, weil mein Vater immer gesagt hat: Schreib auf, was du zahlst.', [['Gebt Ihr mir den Zettel mit?', '@x_wu2']]],
  x_wu2: ['wuestb', 'Nimm ihn. Und sag dem Amtmann, wenn er mir nicht glaubt, dann soll er aufs Dach steigen und nachzählen.', [['Vergelt es Euch Gott.', null, DO('+bw_lohn', 'cmd.h_beweis')]]],
  x_re1: ['reichenbach', 'Konrad Rösch. Vier Punkte sprechen gegen ihn. Ich lese sie dir vor, und du legst mir zu jedem etwas auf den Tisch. Kein Gerede. Nur Dinge.', [['Ich bin so weit.', null, DO('cmd.h_anklage')], ['Ich muss noch etwas holen.', null]]],
  x_re2: ['reichenbach', 'Vier Punkte, und keiner hält. Ich habe elf Monate gebraucht, um diese Akte zu schreiben, und du einen Vormittag, um sie zu zerreißen. Er kann gehen. Durch die Hintertür, bitte.', [['Danke, Herr Amtmann.', null, W('+konrad_frei', 'rel.bauern+3')]]],
  x_re3: ['reichenbach', 'Das reicht nicht für einen Freispruch. Es reicht dafür, dass er am neunten nicht dabei ist. Zehn Jahre Zuchthaus. Mehr kann ich nicht tun.', [['Zehn Jahre für einen Brunnenhaken.', null, W('+konrad_haus', 'rel.bauern+1')]]],
/* ---- Der neunte März ---- */
  x_we1: ['weber', 'Jakob? Eine Viertelstunde Luft haben sie mir gegeben. Der dort mit der Laterne zählt mit.', [['Hast du Angst?', '@x_we2'], ['Kann ich etwas für dich tun?', '@x_we3']]],
  x_we2: ['weber', 'Ja. Aber es ist anders, als ich gedacht hab. Es ist wie kurz vor dem Abschneiden, wenn das Tuch fertig ist. Man kann nichts mehr verbessern.', [['Kann ich etwas für dich tun?', '@x_we3']]],
  x_we3: ['weber', 'Mein Schiffchen. Das haben sie mir gelassen, weil sie nicht wussten, was es ist. Bring es heim und leg es an die Hütte. Ein Webstuhl ohne Schiffchen, das ist kein schöner Anblick.', [['Ich bring es heim.', '@x_we4']]],
  x_we4: ['weber', 'Und stell dich morgen nicht nach vorne. Ich will kein Gesicht sehen, das ich kenn. Aber hinten, wo ich es nicht sehen muss, da darfst du stehen.', [['Ich steh hinten, Schoch.', null, W('e+schiffchen')]]],
  x_an1: ['anna', 'Der halbe Wald ist da. Schau sie dir an. Vor vier Jahren haben sie von denen das billige Mehl gekauft.', [['Du musst nicht hierbleiben.', '@x_an2'], ['Ich steh neben dir.', '@x_an3']]],
  x_an2: ['anna', 'Doch. Einer muss danach sagen können, dass sie Namen gehabt haben.', [['Dann bleiben wir.', null, w]]],
  x_an3: ['anna', 'Gut. Und wenn die Trommel kommt, dann schauen wir zum Kirchturm. Beide.', [['Zum Kirchturm.', null, W('rel.familie+1')]]],
/* ---- Der Sechsundzwanzigste ---- */
  x_lo1: ['lorenz', 'Schrei nicht. Sie suchen noch sechsundzwanzig, es hängt an jeder Kirchentür. Und unten auf dem Zettel steh ich. Der Sechsundzwanzigste.', [['Du hast doch nur einen Hut gekauft.', '@x_lo2']]],
  x_lo2: ['lorenz', 'Sag das dem Zettel. Hinter Heilbronn kenn ich einen Schiffer, der fragt nicht. Aber auf der Straße nach Westen gehen zwei mit Laternen auf und ab, und ich seh im Dunkeln nichts.', [['Ich bring dich hin. Heute Nacht, hinter Neuhütten.', null, w]]],
  x_lo3: ['lorenz', 'Da bist du. Ich geh hinter dir, und wenn du dich duckst, dann duck ich mich. Bleibst du stehen, bleib ich auch stehen. Mehr kann ich mir nicht merken.', [['Das reicht. Komm.', null, w]]],
  x_lo4: ['lorenz', 'Ist das schon der Neckar? Nein? Gut, dann geh ich von hier allein. Da vorn seh ich ein Licht, und es bewegt sich nicht. Ich hab nichts, was ich dir geben kann. Nur den Hut.', [['Behalt ihn. Er hat dich genug gekostet.', '@x_lo5'], ['Den nehm ich.', '@x_lo5', DO('+hut_lorenz')]]],
  x_lo5: ['lorenz', 'Weißt du, was das Schlimmste ist? Er hat mir nie gepasst.', [['Leb wohl, Lorenz.', null, W('+lorenz_fort', 'rel.bauern+2')]]],
/* ---- Der letzte Besuch ---- */
  x_af1: ['anna', 'Morgen ist es in Maienfels so weit. Sieben. Der Kerkermeister hat jemanden geschickt. Der Martin lässt fragen, ob der Gockel hier noch kräht.', [['Jeden Morgen.', '@x_af2']]],
  x_af2: ['anna', 'Dann bring ihm etwas davon mit. Am Hühnerhaus liegt immer eine Feder. Und geh heute noch, Jakob.', [['Ich geh.', null, w]]],
  x_bu1: ['buettel', 'Heute frag ich nicht nach Brot. Geh hinein. Einer von euch soll noch einmal lachen da drin, ich halt die Stille nicht aus.', [['Danke.', null, w]]],
  x_ei1: ['eichel', 'Sieben Jahre lang hab ich gesagt, mich fängt keiner. Und weißt du, was hier in der Zelle ist? Mäuse. Die lachen sich tot über mich.', [['Hast du eine gefangen?', '@x_ei2']]],
  x_ei2: ['eichel', 'Eine. Ich hab sie wieder laufen lassen. Das erzählst du aber keinem in Neuhütten.', [['Keinem Einzigen.', null, DO('+eichel_maus')]]],
  x_ha1: ['haas', 'Jakob. Du bist dicker geworden. Oder ich dünner, das kann auch sein.', [['Ich hab dir etwas mitgebracht.', '@x_ha2']]],
  x_ha2: ['haas', 'Eine Feder! Die ist vom Roten, stimmt es? Der hat mich drei Jahre lang jeden Morgen geweckt, und ich hab jeden Morgen einen Schuh nach ihm geworfen.', [['Er vermisst die Schuhe.', '@x_ha3']]],
  x_ha3: ['haas', 'Ich hab alle gesagt, Jakob. Den Schoch auch. Er hat mir durch die Wand gesagt, dass es ihm nichts ausmacht. Er war immer ein schlechter Lügner.', [['Du warst zwei Wochen allein mit denen. Keiner hätte das ausgehalten.', '@x_ha4', DO('+haas_trost')], ['Du hast gesagt, was du gesagt hast.', '@x_ha4']]],
  x_ha4: ['haas', 'Steh morgen so, dass ich dich seh. Und heb die andere Feder hoch, die du noch in der Weste hast. Ich seh sie doch. Dann weiß ich, wo ich hinschauen muss.', [['Ich heb sie hoch.', '@x_ha5']]],
  x_ha5: ['haas', 'Und danach gehst du irgendwohin, wo dich keiner nach mir fragt. Oder du bleibst und erzählst es richtig. Nur eins von beiden, Jakob. Beides geht nicht.', [['Schlaf gut, Göckelbub.', null, W('+feder_da')]]],
/* ---- Die Wahl ---- */
  x_w1: ['anna', 'Ich hab gepackt. Es ist weniger, als ich gedacht hab. Hinter dem Wald fährt morgen früh ein Wagen nach Heilbronn, und danach kommt nur noch Fluss.', [['Wir gehen. Heute Nacht.', '@x_w1b'], ['Lass mich noch nachdenken.', null]]],
  x_w1b: ['anna', 'Dann ist es das letzte Mal, dass wir hier stehen. Deine Mutter schläft. Sie hat gesagt, sie schläft heute besonders fest.', [['Komm.', null, W('+e_fort')], ['Warte noch.', null]]],
  x_w2: ['matthias', 'Jetzt kommen die Rechnungen. Die Familien sollen zahlen: den Kerker, das Holz, sogar das Brot. Wer nicht zahlt, dessen Haus kommt unter den Hammer. Zwölf Häuser, Jakob.', [['Und wenn einer für alle bürgt?', '@x_w2b'], ['Ich muss noch nachdenken.', null]]],
  x_w2b: ['matthias', 'Dann haftet der mit allem, was er hat und jemals haben wird. Ich hab den Bogen hier. Ich hab gehofft, dass keiner danach fragt.', [['Gebt mir die Feder zum Schreiben.', null, W('+e_schutz', 'rel.bauern+4')], ['Ich kann das nicht.', null]]],
  x_w3: ['reichenbach', 'Morgen sind es sieben, und danach habe ich noch eine Liste mit sechsundzwanzig. Du bist sicher nicht den ganzen Weg gekommen, um mir eine gute Nacht zu wünschen.', [['Ich weiß, wo sie sind. Ich sag es Euch.', '@x_w3b'], ['Ich war dabei. Schreibt mich dazu.', '@x_w4b'], ['Gute Nacht, Herr Amtmann.', null]]],
  x_w3b: ['reichenbach', 'Alle? Dann setz dich. Dafür gibt es ein Haus an der Straße, Holz und Salz auf Lebenszeit und einen Rock mit Knöpfen. Du weißt, dass du in keinem Wirtshaus mehr sitzen wirst.', [['Schreibt.', null, W('+e_verrat', 'rel.obrigkeit+4', 'rel.raeuber-4', 'rel.bauern-3')], ['Nein. Ich hab nichts gesagt.', null]]],
  x_w4b: ['reichenbach', 'Weißt du, was du da sagst? Morgen ist alles vorbei, und keiner hätte mehr nach dir gefragt. Ich könnte das Fenster aufmachen und so tun, als hätte ich den Wind gehört.', [['Macht das Fenster zu und schreibt.', null, W('+e_stell')], ['Dann war es der Wind.', null]]],
  x_w5: ['weiss', 'Ein gutes Zeugnis haben sie mir ausgestellt. Mit Siegel. Setz dich, Jakob. Ich werd alt, und die Leute kommen immer noch zu mir. Sie brauchen einen, der sagt, was geht und was nicht geht.', [['Und Ihr braucht einen, der zuhört.', '@x_w5b', { wenn: (h, s) => !s.f.buch_amt }], ['Und Ihr braucht einen, der zuhört.', '@x_w5c', { wenn: (h, s) => s.f.buch_amt }], ['Ohne mich.', null]]],
  x_w5b: ['weiss', 'Siehst du, das hast du schneller begriffen als alle anderen. Die Bande ist tot. Ein Wirtshaus stirbt nicht. Du bekommst die Schürze, die Schlüssel und in zehn Jahren meinen Stuhl im Gericht.', [['Gebt mir die Schlüssel.', null, W('+e_wirt', 'rel.raeuber+2', 'rel.obrigkeit+1')], ['Nein. Das kenn ich schon.', null]]],
  x_w5c: ['weiss', 'So einen hab ich gehabt. Und dann lagen meine Striche beim Amtmann auf dem Tisch. Trink aus, Jakob. Such dir einen anderen Herrn.', [['Ich geh schon.', null]]],
/* ---- Der siebzehnte September ---- */
  x_mu1: ['anna', 'Hörst du? Das ist Maienfels. Von hier klingt es wie eine ganz gewöhnliche Glocke.', [['Wart einen Augenblick.', null, w]]],
/* ---- Nachspiel ---- */
  x_z1: ['anna', 'Der Brunnen ist kleiner geworden. Oder ich hab ihn größer im Kopf gehabt. Vorhin hat mich eine Frau gefragt, ob wir uns verlaufen haben.', [['Was hast du gesagt?', '@x_z1b']]],
  x_z1b: ['anna', 'Dass wir Fremde sind. Es war nicht einmal gelogen. Komm, Jakob. Das Schiff wartet nicht, und hier kennt uns nur noch der Hahn.', [['Gehen wir heim.', null, w]]],
  x_z2: ['roesch', 'Du sollst nicht in der Kälte sitzen, Jakob. Zwölf Häuser stehen noch, und in jedem ist ein Bett für dich. Such dir endlich eins aus.', [['Ich hab schon eins gehabt.', '@x_z2b']]],
  x_z2b: ['roesch', 'Ich weiß. Deshalb frag ich ja. Meine Kleine will wissen, warum du bei allen isst und nirgends wohnst. Was soll ich ihr sagen?', [['Dass ich gern Besuch bin.', null, w]]],
  x_z3: ['schoell', 'Dein Holz ist da, Herr Aufseher. Soll ich es selber abladen? Von den Leuten wollte keiner mit.', [['Stell es an die Wand.', '@x_z3b']]],
  x_z3b: ['schoell', 'Vierzehn Jahre bist du jetzt im Amt. Weißt du noch, wie du damals mit der Truhe an mir vorbei wolltest? Damals hab ich dich ganz gut leiden können.', [['Geh, Schöll.', null, w]]],
  x_z4: ['anna', 'Vierzehn Jahre. Ich hab mir jedes Jahr überlegt, was ich zu dir sag, wenn du herauskommst. Und jetzt ist es weg.', [['Du hättest nicht warten müssen.', '@x_z4b']]],
  x_z4b: ['anna', 'Hab ich nicht. Ich hab gelebt. Ich hab nur jeden März hierher geschaut. Hast du Hunger?', [['Ja. Großen.', null, w]]],
  x_z5: ['kilian', 'Ihr habt nach mir geschickt? Ich bin vom Gögelhof. Der Bauer sagt, Ihr zahlt gut.', [['Setz dich. Hörst du gut?', '@x_z5b']]],
  x_z5b: ['kilian', 'Ich glaub schon. Warum? Was muss ich denn tun?', [['Nur zuhören, wer morgen fährt.', null, W('+kreis_zu')], ['Nichts. Geh heim, Bub. Und komm nie wieder.', null, W('+kreis_auf')]]],
/* ---- Nebenquests ---- */
  zw1: ['strickerin', '', []],
  mb1: ['matthias', 'Im Totenbuch steht bei den Sechzehn nur eine Zahl. Ich will die Namen hineinschreiben, mit guter Tinte und auf gutem Papier. Beides ist mir ausgegangen.', [['Ich bring Euch Papier.', null, { quest: 'totenbuch' }], ['Ein andermal.', null]]],
  mb2: ['matthias', 'So. Schoch, Johann Georg, Weber. Kein Wort über das andere. Wer es wissen will, der soll fragen, und wer fragt, dem erzähl ich es.', [['Schreibt sie alle auf.', null, { fertig: 'totenbuch' }]]],
  wb1: ['roesch', 'In Neuhütten sind jetzt sieben Frauen allein mit den Kindern, und die Vorratskammern sind leer. Sie sagen es nur keinem. Fünf Laib Brot, und sie kämen bis zum ersten Kraut.', [['Fünf Laib. Ich bring sie.', null, { quest: 'witwen' }], ['Ich hab selber wenig.', null]]],
  wb2: ['roesch', 'Ich leg sie nachts vor die Türen. Dann muss sich keine bedanken. Das Bedanken ist das Schwerste.', [['Kein Wort von mir.', null, { fertig: 'witwen' }]]]
});
delete NEBEN.KNOTEN.zw1;
Object.assign(NEBEN.QUESTS, {
  totenbuch: { wer: 'matthias', an: 'h_maerz', t: 'Die Namen im Totenbuch', frage: 'Fehlt Euch etwas, Herr Pfarrer?', start: '@mb1', abgabe: 'Hier ist Papier für das Totenbuch.', ende: '@mb2', braucht: { papier: 2 }, lohn: ['rel.raeuber+1', 'rel.bauern+1'], schritte: g => g('papier') >= 2 ? 'Bring Pfarrer Matthias in Mainhardt das Papier.' : `Besorg zwei Lagen Papier (${g('papier')}/2) beim Buchbinder.` },
  witwen: { wer: 'roesch', an: 'h_maerz', t: 'Brot vor den Türen', frage: 'Wie geht es den Familien?', start: '@wb1', abgabe: 'Hier sind fünf Laib Brot.', ende: '@wb2', braucht: { brot: 5 }, lohn: ['rel.bauern+3'], schritte: g => g('brot') >= 5 ? 'Bring Eva Rösch in Geißelhardt das Brot.' : `Besorg fünf Laib Brot (${g('brot')}/5). Der Bäcker verkauft es, die Mühle mahlt das Mehl dafür.` }
});
/* Das Taufbuch: nur ein Eintrag passt zur Nacht auf den 3. November 1771 */
STORY.TAUFBUCH = [
  ['Den 2. November 1770.', 'Johann Michael, Kind des Peter Ellinger. Pate: Konrad Rösch, Taglöhner. Man blieb beim Kindsvater bis Mitternacht.', 0, 'Das ist das falsche Jahr.'],
  ['Den 2. November 1771.', 'Anna Barbara, Kind des Georg Hofmann. Pate: Konrad Rösch, Taglöhner. Man blieb beim Kindsvater bis nach Mitternacht.', 1, ''],
  ['Den 3. November 1771.', 'Eva Catharina, Kind des Jakob Weller. Pate: Michael Rösch, Bauer. Man ging nach der Suppe heim.', 0, 'Das ist ein anderer Rösch.'],
  ['Den 12. November 1771.', 'Georg Adam, Kind des Hans Laidig. Pate: Konrad Rösch, Taglöhner. Man blieb beim Kindsvater bis zum Morgen.', 0, 'Das war neun Tage zu spät.'] ];
/* Die vier Anklagepunkte und das Stück, das sie widerlegt */
STORY.ANKLAGE = [
  ['liste', 'Erstens. Johann Martin Haas hat ihn genannt.', 'Neben dem Namen steht nur „der Lange aus Geißelhardt“. So einen Eintrag habe ich bei keinem gern gesehen.'],
  ['taufe', 'Zweitens. Man hat ihn in der Nacht auf den dritten November am Fenster gesehen.', 'Pate in Mainhardt, bis nach Mitternacht. Dann hat der Zeuge einen anderen gesehen oder gar keinen.'],
  ['lohn', 'Drittens. Er hatte zwölf Gulden bei sich, und kein Taglöhner hat zwölf Gulden.', 'Drei Wochen auf dem Dach, sauber aufgeschrieben. Der Bauer Wüst ist kein Mann, der etwas verschenkt.'],
  ['haken', 'Viertens. In seinem Haus lag ein eiserner Haken.', 'Der ist ja vom Seil ganz blank gerieben. Damit hebt man Eimer und keine Truhen.'] ];
STORY.BEWEIS = { liste: ['Die Liste des Göckelbub', 'Du hast sie gesehen. Du weißt, wie er am Ende geraten hat.'], taufe: ['Die Abschrift aus dem Taufbuch', ''], lohn: ['Der Lohnzettel vom Bauern Wüst', 'Zwölf Gulden für drei Wochen Dachdecken.'], haken: ['Der Haken vom Brunnen', 'Blank gescheuert vom Seil.'], wort: ['Dein Wort', 'Du kennst ihn. Er war es nicht.'] };
const R = STORY.HRUF, plus = (k, ...l) => { const n = (R[k] || []).length; R[k] = [...(R[k] || []), ...l]; return n; };
STORY.ABSPANN = ['Geblieben sind ein paar gedruckte Seiten in einem Archiv, ein paar Spitznamen und drei Figuren aus Holz am Ortsrand von Mainhardt.', 'Für alle, nach denen damals keiner gefragt hat.'];
STORY.RUF5 = { reichenbach: plus('reichenbach', ...STORY.ANKLAGE.map(a => a[1]), ...STORY.ANKLAGE.map(a => a[2]), 'Das hat mit dem Punkt nichts zu tun.', 'Ein Wort ist kein Ding. Leg es wieder weg.', 'Dieser Eintrag passt nicht zu der Nacht. Das hättest du merken müssen.'),
  prediger: plus('prediger', 'Ihr steht hier und schaut auf diese Männer. Schaut nicht zu lange. Schaut danach auf euch.', 'Not hat sie auf den Weg gebracht. Aber gegangen sind sie ihn selbst, und auch das ist wahr.', 'Und wer bei ihnen gekauft hat und geschwiegen, der gehe heute heim und schweige nicht länger.'),
  korporal: plus('korporal', 'Wer ist da im Gebüsch? Heraus mit dir!', 'Hut ab!'), lorenz: plus('lorenz', 'Wart, ich komm nicht nach!', 'Da ist ein Licht. Duck dich!'), eichel: plus('eichel', 'He, Jakob! Sag den Mäusen einen Gruß!'), anna: plus('anna', 'Zum Kirchturm, Jakob.', 'Schau nicht um. Sonst bleiben wir.'), weiss: plus('weiss', 'Auf dein Wohl. Du wirst es brauchen.'),
  schluss: plus('erzaehler', STORY.ABSPANN[0]), erzaehler: plus('erzaehler', 'Einundzwanzigster März siebzehnhundertsiebenundachtzig. In Mainhardt läutet die Glocke. Der Wirt Heinrich Weiß ist tot. Er ist einundsiebzig Jahre alt geworden, und man nennt ihn immer noch den Herrn Richter.') };
STORY.ENDEN = {
  fort: ['Der Überlebende', 'Du bist entkommen. Am Neckar fragt keiner, woher einer kommt. Deine Mutter starb im Winter danach, und den Brief darüber hast du im Sommer bekommen.', 'Wer du hier einmal warst, hat keiner aufgeschrieben. Genau so wolltest du es.'],
  schutz: ['Der Beschützer', 'Du hast für alle gebürgt und alles verloren: das Häuslein, das Feld, den Gaul. Zwölf Familien sind geblieben.', 'Dein eigenes Bett hast du nie wieder gehabt. Hungrig warst du auch nie wieder.'],
  verrat: ['Der Verräter', 'Du hast geredet, und jedes Wort war wahr. Dafür gab es ein Haus an der Straße und einen Rock mit Knöpfen.', 'Wenn du in Mainhardt durch die Kirchentür gehst, dann hört man deine Schritte. Es ist sonst so still.'],
  stell: ['Der Verurteilte', 'Du hast deinen Namen selbst auf das Blatt gesetzt. Vierzehn Jahre Zuchthaus.', 'Du bist der Einzige aus dem ganzen Wald, der sagen kann, dass er bezahlt hat. Gefragt hat dich danach keiner.'],
  wirt: ['Der Aufsteiger', 'Du hast zuerst die Schürze bekommen, dann die Schlüssel und am Ende den Stuhl im Gericht.', 'Die Leute grüßen dich, bevor du sie grüßt. Du weißt genau, seit wann.'] };
Object.assign(STORY.EVIDENCE, {
  schiffchen: { t: 'Das Schiffchen des Langen Webers', x: 'Aus Buchsbaum, glatt wie ein Kiesel. An einer Seite sind vier kleine Kerben. Vielleicht für jedes Tuch eine.', q: 'Johann Georg Schoch, Turm in Pfedelbach' },
  feder: { t: 'Eine rote Hahnenfeder', x: 'Vom Gockel auf dem Gögelhof. Eine hat er bekommen, eine hast du behalten.', q: 'Hühnerhaus auf dem Gögelhof' }
});
Object.assign(STORY.HO, { x_vogt: 'Ihr habt nach mir gerufen.', x_kueb: 'Ich bring die Bretter.', x_kueb2: 'Sie liegen fest.', x_roe: 'Ihr habt mir eine Nachricht geschickt.', x_matt: 'Ich brauch das Taufbuch vom November 1771.', x_wuest: 'Habt Ihr dem Konrad Rösch Lohn gezahlt?', x_rei: 'Ich komm wegen Konrad Rösch.', x_rei2: 'Das ist alles, was ich hab.', x_web: 'Schoch? Ich bin es.', x_anna: 'Anna.', x_lor: 'Lorenz? Was machst du hier?', x_lor2: 'Ich bin da.', x_lor3: 'Hier ist der Wald zu Ende.', x_af: 'Was ist?', x_bue: 'Darf ich zu ihm?', x_eich: 'Eichel.', x_haas: 'Göckelbub.', x_w1: 'Du hast gepackt.', x_w2: 'Was wird aus den Familien?', x_w3: 'Ich muss mit Euch reden.', x_w5: 'Ihr seid wieder da.', x_mu: 'Hier bleiben wir kurz stehen.', x_z1: 'Kennst du es noch?', x_z2: 'Mir ist nicht kalt.', x_z3: 'Was gibt es?', x_z4: 'Du bist gekommen.', x_z5: 'Komm her.' });
STORY.HISTORY.push(['H1', 'Der 9. März 1773', 'In Pfedelbach wurden an diesem Tag die ersten Urteile vollstreckt, mit dem Schwert. Zu den Toten gehört Johann Georg Schoch, der Lange Weber. Dabei wurde eine Stand-Rede gehalten. Die Regierung ließ sie zusammen mit den Urteilen und einer Liste der Bande drucken, 44 Seiten stark.'],
  ['H1', 'Der 17. September 1773', 'In Maienfels starben sieben Männer. Ein gedrucktes Heft mit ihren Geständnissen und Urteilen liegt im Hohenlohe-Zentralarchiv. Der Archivkatalog nennt Martin Haas vom Göckelhof, Jacob Wieland vom Storchsnest, Christoph Koch, Caspar Wieland und Friedrich Ruf aus Neuhütten und Adam Eichel, den Mausfänger. Den siebten Namen konnten wir nicht nachlesen.'],
  ['H2', 'Wie viele waren es?', 'Die Angaben passen nicht zusammen. Manche nennen 16 Hinrichtungen in Pfedelbach und sieben in Maienfels, also 23. Andere nennen für beide Orte zusammen 19. Sicher sind die sieben aus Maienfels, denn sie stehen auf dem Titel des alten Drucks.'],
  ['H1', 'Sechsundzwanzig auf der Flucht', 'Noch 1773 wurde nach 26 mutmaßlichen Mitgliedern gesucht. Was aus ihnen wurde, wissen wir nicht.'],
  ['H1', 'Der Tod des Wirts', 'Heinrich Weiß starb am 21. März 1787 in Mainhardt, vierzehn Jahre nach den Hinrichtungen. Er war freigesprochen und wieder Richter.'],
  ['F', 'Akt V', 'Konrad Rösch und sein Verfahren, die Fronbretter, die Hahnenfeder, die Flucht des Lorenz, die Bürgschaft für zwölf Häuser und alle fünf Enden sind erfunden. Auch die letzten Worte von Haas, Eichel und Schoch sind erfunden. Wo die Gerüste standen, ist hier nicht belegt, ihre Plätze im Spiel sind angenommen.']);
STORY.SOURCES.push(['Hohenlohe-Zentralarchiv Neuenstein, GA 97 Nr. 800 und 801: Urgichten und Urteile, 1773', 'https://www2.landesarchiv-bw.de/ofs21/olf/struktur.php?bestand=23153&anzeigeKlassi=006'], ['Genealogie Mainhardt: Die Räuber vom Mainhardter Wald', 'https://genealogie-mainhardt.de/raeuber'], ['Gemeinde Mainhardt: Die Räuber', 'https://www.mainhardt.de/gemeinde-mainhardt-gewerbe/geschichte/die-raeuber'], ['Wikipedia: Räuber vom Mainhardter Wald', 'https://de.wikipedia.org/wiki/R%C3%A4uber_vom_Mainhardter_Wald']);
})();

/* ---------- Zwischenszenen: [Sekunde, Stimme, Satz]. Belegtes steht in „Was ist wahr?“ ---------- */
(() => { const S = STORY, E = 'erzaehler', V = (f, ...q) => q.find(([w]) => w(f))[1];
S.SZENEN = {
  heimweg: [[1.4, E, 'Er zählt beim Gehen die Säcke, die nicht mehr da sind.']],
  rau: [[1.6, E, 'Am Abend geht die Kuh zu Kolb. Die Raus gehen nach Baad.'], [9.4, E, 'Keiner dreht sich um. Nur Liese.']],
  baad: [[1.4, E, f => f.raus_fort ? 'Sie sind schon im Wald, als er kommt.' : 'Hinten hinaus und in den Wald. Mehr Zeit war nicht.'], [10.2, E, f => f.raus_fort ? 'Die Hütte ist leer, und der Boden ist gekehrt.' : 'Er findet nur noch die Hütte.']],
  turm: [[1.6, E, 'Drei Nächte im Turm. Man hört die Glocke von innen.']],
  haas: [[1.6, E, 'Samstagnacht, auf dem Weg nach Mainhardt.'], [6.4, 'korporal', 'Halt! Was trägst du da so spät durch den Wald?'], [13.6, E, 'Sie haben ihn nicht gesucht. Es war ein Zufall.']],
  folter: [[1.8, E, 'Ende April 1772. Der Keller unter dem Amtshaus von Maienfels.'], [15.4, 'reichenbach', 'Weiter. Den nächsten Namen.'], [28.0, E, 'In den Akten heißt es die peinliche Befragung.']],
  verhaftung: [[1.4, E, 'Am Morgen kommen sie überall zugleich.'], [5.4, 'korporal', 'Johann Georg Schoch? Steh auf und komm mit.'], [13.6, E, 'Im Webstuhl hängt noch das Tuch.']],
  karren: [[2.0, E, 'Die Leute am Weg kennen jeden auf dem Strick.'], [10.0, E, 'Keiner grüßt.']],
  abgeholt: [[1.6, E, 'Die Mutter winkt, als ginge er zur Arbeit.'], [10.4, E, 'Bis Maienfels sagt keiner ein Wort.']],
  haft: [[1.6, E, 'Vierzehn Tage. Jeden Tag ein Strich.']],
  weiss: [[1.6, E, 'Der Wirt schließt seine Tür selber ab.'], [8.0, E, 'Er geht wie einer, der morgen wiederkommt.']],
  moeck: [[1.4, E, 'Möckmühl, beim Viehhandel.'], [7.4, 'korporal', 'Heinrich Weiß? Ihr seid verhaftet.'], [11.6, E, 'Er nickt, als hätte er darauf gewartet.']],
  konrad: [[1.4, E, f => f.konrad_frei ? 'Durch die Hintertür kommt einer heraus.' : 'Zehn Jahre. Sie darf ihn noch einmal sehen.'], [8.6, E, f => f.konrad_frei ? 'Seine Schwester hat seit dem Morgen gewartet.' : 'Er hebt die Hände, so weit der Strick reicht.']],
  maerz: [[2.0, E, 'Am Nachmittag ist der Platz leer. Jemand hat Sand gestreut.'], [9.6, E, 'Die Bretter werden wieder gebraucht.']],
  lorenz: [[1.6, E, 'Am letzten Pfosten vor der Grenze hängt sein Name.'], [10.4, E, 'Er liest ihn, und dann nimmt er ihn mit.']],
  september: [[1.6, E, 'Der siebzehnte September 1773.'], [9.4, E, 'Dann ist es still. Irgendwo kräht ein Hahn.']]
};
const alt = S.hZeilen; S.hZeilen = () => [...alt(), ...Object.values(S.SZENEN).flat().flatMap(([, w, t]) => (typeof t === 'function' ? [t({ raus_fort: 1, konrad_frei: 1 }), t({})] : [t]).map(x => [w, x]))];
S.HISTORY.push(['H1', 'Womit man „peinlich“ befragte', 'Belegt sind im deutschen Raum vor allem Daumenschrauben, Beinschrauben, die man spanische Stiefel nannte, und das Aufziehen an den gebundenen Händen. Ein Schreiber führte dabei Protokoll. Was im Keller von Maienfels wirklich stand, ist nicht überliefert. Die Kammer im Spiel ist nach solchen Geräten nachgebaut (H2). Eine „Eiserne Jungfrau“ fehlt mit Absicht, sie ist eine Legende aus späterer Zeit.']);
S.SOURCES.push(['Historisches Lexikon der Schweiz: Folter', 'https://hls-dhs-dss.ch/articles/009598/2015-03-05/'], ['Städtische Museen Freiburg: Spanischer Stiefel, 16. bis 18. Jahrhundert', 'https://onlinesammlung.freiburg.de/en/object/Instrument-de-torture%20-%20Bottes-espagnoles/3440329F486FC883B359A98BDB0F246A'], ['Landesbildungsserver Baden-Württemberg: Grade der Folter', 'https://www.schule-bw.de/faecher-und-schularten/gesellschaftswissenschaftliche-und-philosophische-faecher/landeskunde-landesgeschichte/module/epochen/neuzeit/krisen/hexen_schwgmnd/t4.pdf']); })();
