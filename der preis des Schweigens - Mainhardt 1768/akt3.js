/* FRON & FREVEL – Akt III: Der Faden (Frühjahr 1771 bis Januar 1772). Personen, Gespräche und Belege; den Ablauf steuert haupt3.js.
   Belegt sind der Überfall auf einen Mann am Übrigshäuser Landturm 1771, die Hungerjahre, der Lange Weber Johann Georg Schoch und dass Martin Haas 1772 in Haft kam.
   Der Bote, die Briefe, die Zuträgerin, das Gericht im Wald, die Streife und Reichenbachs Akten sind erfunden. */
(() => {
Object.assign(STORY.PEOPLE, {
  weber:   { name: 'Johann Georg Schoch, „Langer Weber“', klasse: 'H1', rolle: 'Weber und Salzträger vom Nüßlenshof', akte: 'Weber und Salzträger. 1772 verhaftet, 1773 in Pfedelbach mit dem Schwert hingerichtet. Was er im Spiel sagt und tut, ist erfunden.' },
  turmw:   { name: 'Der Turmwächter', klasse: 'F', rolle: 'Landturm bei Übrigshausen', akte: 'Erfundene Figur. An den Türmen der Haller Landheg wurden die Straßen überwacht und Zoll erhoben.' },
  bote:    { name: 'Der Zollbote', klasse: 'F', rolle: 'unterwegs nach Hall', akte: 'Dass 1771 am Übrigshäuser Landturm ein Mann überfallen wurde, ist überliefert. Wer er war und was er trug, wissen wir nicht. Im Spiel ist er ein Bote.' },
  korporal: { name: 'Der Korporal', klasse: 'F', rolle: 'führt die Streife', akte: 'Erfundene Figur.' }
});
const still = (t, a) => ({ entry: [['', 'a']], a: [t, [[a, null]]] });
Object.assign(STORY.DIALOG, { weber: still('Ich hab einen Webstuhl und kein Garn. Das ist wie ein Maul ohne Brot.', 'Es wird schon wieder.'), turmw: still('Durchgehen, nicht stehen bleiben. Das Stehen kostet mich Nerven.', 'Schon gut.'), bote: still('Lass mich durch.', 'Geh nur.'), korporal: still('Weitergehen.', 'Jawohl.') });
for (const k of ['weber', 'turmw', 'bote', 'korporal']) STORY.DAY2[k] = [['', STORY.DIALOG[k].a[0]]];
const w = { do: ['cmd.h_weiter'] }, W = (...e) => ({ do: [...e, 'cmd.h_weiter'] }), DO = (...e) => ({ do: e }), kann = (...b) => (h, s) => b.some(k => (s.h.beruf[k] || 0) > 0);
Object.assign(NEBEN.KNOTEN, {
/* ---- Das teure Brot ---- */
  z_hu1: ['anna', 'In Geißelhardt haben sie gestern das zweite Kind begraben. Und beim Kolb liegt die Scheuer voll Korn. Er wartet, bis es noch teurer wird.', [['Was kann ich tun?', '@z_hu2'], ['Dann holen wir es uns.', '@z_hu3']]],
  z_hu2: ['anna', 'Back Brot, kauf welches, oder red mit dem Kolb. Die Eva Rösch nimmt alles, was man essen kann. Nur beeil dich.', [['Ich geh gleich.', null, w]]],
  z_hu3: ['anna', 'Du sagst das, als ob es ein Spiel wäre. Aber gut. Seine Scheuer steht in Mainhardt, ganz im Osten. Ich hab nichts gesagt.', [['Ich hab nichts gehört.', null, w]]],
  z_ko1: ['kolb', 'Mir. Mit Siegel und Quittung. Im Herbst hat es keiner haben wollen, und jetzt starren alle auf mein Tor.', [['Ein satter Bauer kauft im Herbst wieder bei Euch. Ein toter nicht.', '@z_ko2', { ...DO('+kolb_korn', 'rel.bauern+1'), wenn: (h, s) => s.skill.reden >= 3 }], ['Ihr habt noch eine alte Rechnung bei mir.', '@z_ko3', { ...DO('+kolb_korn', 'rel.haendler-1'), wenn: (h, s) => s.f.kolb_erpresst || s.f.bopp_hand || s.f.bopp_angezeigt }], ['Behaltet es.', null]]],
  z_ko2: ['kolb', 'Du redest wie ein Pfarrer und rechnest wie ein Krämer. Einen Sack kannst du haben. Und du erzählst jedem, dass der Kolb ein Herz hat.', [['Das erzähl ich.', null]]],
  z_ko3: ['kolb', 'Du vergisst wohl nie etwas. Einen Sack. Und danach kennen wir uns nicht mehr.', [['Abgemacht.', null]]],
  z_ro1: ['roesch', 'Brot. Die Kleinen schlafen schon, ich weck sie. Nein. Ich leg es ihnen hin, dann ist es da, wenn sie aufwachen.', [['Behüt Euch Gott.', null, W('rel.bauern+3')]]],
  z_ro2: ['roesch', 'Ein ganzer Sack? Dann frag ich nicht, woher. Heute Nacht wird in ganz Geißelhardt gebacken.', [['Behüt Euch Gott.', null, W('rel.bauern+3', '+korn_gebracht')]]],
/* ---- Der Mann am Landturm ---- */
  z_lt1: ['weiss', 'Dreißig Mann hat der Strobele für den Landturm gewollt. Es gehen vier. Mehr bring ich nicht mehr satt.', [['Und was ist dort zu holen?', '@z_lt2']]],
  z_lt2: ['weiss', 'Ein Mann. Er trägt das Zollgeld nach Hall, immer am Abend und immer allein. Geh hin und schau dir den Turm bei Tag an. Der Lange Weber wartet dort auf dich.', [['Warum gerade ich?', '@z_lt3'], ['Ich geh.', null, w]]],
  z_lt3: ['weiss', 'Weil du nicht zuschlägst, wenn du nicht musst. Davon hab ich nicht mehr viele.', [['Ich geh.', null, w]]],
  z_we1: ['weber', 'Schoch heiß ich. Weber, wenn einer Garn hat, und Salzträger, wenn einer Salz hat. Im Moment bin ich gar nichts.', [['Was wissen wir über den Turm?', '@z_we2']]],
  z_we2: ['weber', 'Einer wacht, und oben hängt eine Glocke. Geh hin und schwätz mit ihm. Mich kennt er. Ich hab ihm einmal den Zoll nicht bezahlt.', [['Ich schau, was er erzählt.', null, w]]],
  z_tw1: ['turmw', 'Zu Fuß nichts, mit dem Karren zwei Kreuzer. Und mit frechem Maul vier.', [['Einsam habt Ihr es hier.', '@z_tw2'], ['Euer Schlagbaum hängt schief. Ich kann ihn richten.', '@z_tw3', { wenn: kann('zimmer', 'wagner', 'schmied', 'saegm') }]]],
  z_tw2: ['turmw', 'Seit die Räuber umgehen, schlaf ich mit dem Glockenstrick in der Hand. Einmal ziehen, und in Übrigshausen stehen alle auf.', [['Eine gute Wacht.', null, W('+kennt_glocke')]]],
  z_tw3: ['turmw', 'Das sagt mir meine Frau seit drei Jahren. Wenn du es kannst, dann mach. Ich halt so lang den Mund.', [['Gebt mir den Hammer.', null, DO('cmd.h_baum')]]],
  z_tw4: ['turmw', 'Sauber. Der Strick da drüben? Der geht zur Glocke. Einmal ziehen, und ganz Übrigshausen steht auf.', [['Der ist morsch. Den mach ich Euch auch noch neu.', null, W('+glocke_ab', '+kennt_glocke')], ['Eine gute Wacht.', null, W('+kennt_glocke')]]],
  z_bo1: ['bote', 'Ich trag es nur! Es gehört mir gar nicht. Ich hab vier Kinder daheim.', [['Den Beutel. Dann geht Ihr heim.', '@z_bo2', DO('+bote_mild')], ['Lauft. Ich hab Euch nicht erwischt.', '@z_bo3', DO('+bote_frei', 'rel.raeuber-1')]]],
  z_bo2: ['bote', 'Nehmt ihn. Da sind auch Briefe drin, für den Rat. Die nützen euch doch nichts.', [['Geht jetzt. Und dreht Euch nicht um.', null, w]]],
  z_bo3: ['bote', 'Den Beutel lass ich da. Sonst fragen sie mich, warum ihr mich habt laufen lassen. Vergelt es dir Gott.', [['Lauft!', null, w]]],
  z_wb1: ['weber', 'Siebenunddreißig Gulden für vier Mann. Und Briefe. Was steht denn drin? Ich kann nur meinen Namen.', [['Ich les sie daheim.', null, W('fl+7', 'e+briefe')]]],
/* ---- Zwei Geschichten ---- */
  z_mi1: ['haas', 'Den Michel, den Besenbinder. Der war in Gailsbach gar nicht dabei! Der Weiß hat ihm trotzdem einen Teil gegeben, weil seine Frau krank war.', [['Er hat vom Flicken auf dem Sack erzählt.', '@z_mi2']]],
  z_mi2: ['haas', 'Dann hat er den Sack am Feuer gesehen. Er lügt nicht, und trotzdem hängt er sich mit jedem Wort weiter auf. Steht sonst noch etwas drin?', [['Eine Person aus Baad redet auch.', '@z_mi3', DO('+haas_weiss_baad')], ['Nein. Sonst nichts.', '@z_mi4']]],
  z_mi3: ['haas', 'In Baad kenn ich nur die Raus. Jakob, sag das keinem. Und schon gar nicht dem Strobele.', [['Ich sag es keinem.', null, w]]],
  z_mi4: ['haas', 'Du schaust auf den Boden, wenn du das sagst. Aber gut. Ich frag dich nicht.', [['Danke.', null, w]]],
  z_bw1: ['weiss', 'Aus Baad. Da muss man nicht lang überlegen. Oder doch. Geh du hin und sieh nach, dir machen sie die Tür auf.', [['Und wenn es stimmt?', '@z_bw2'], ['Ich geh hin.', null, W('+briefe_weiss', 'rel.raeuber+1')]]],
  z_bw2: ['weiss', 'Dann sagst du es mir. Nicht dem Strobele. Mir.', [['Ich geh hin.', null, W('+briefe_weiss', 'rel.raeuber+1')]]],
  z_bm1: ['matthias', 'Verlorene Briefe. So etwas findet man manchmal am Wegrand, nicht wahr? Nur ist das Siegel gebrochen.', [['Jetzt nicht mehr. Ich hab es sauber geschlossen.', '@z_bm2', { ...DO('+siegel_heil'), wenn: kann('buchb') }], ['Ja. Am Wegrand.', null, W('+briefe_zurueck', 'rel.obrigkeit+1')]]],
  z_bm2: ['matthias', 'Tatsächlich. Man sieht nichts. Ein ehrliches Handwerk, das Buchbinden, wenn man es ehrlich betreibt.', [['Behüt Euch Gott, Herr Pfarrer.', null, W('+briefe_zurueck', 'rel.obrigkeit+2')]]],
/* ---- Wer redet ---- */
  z_sp1: ['rauin', 'Er hat den Georg. Für jeden Brief darf ich ihn einmal sehen, durch ein Gitter. Was hättest du an meiner Stelle getan?', [['Steht mein Name auch darin?', '@z_sp2'], ['Hört auf damit. Sie finden es heraus.', '@z_sp3']]],
  z_sp1b: ['rauin', 'Mein Mann ist fort, und mein Hof ist fort. Das Einzige, was ich noch habe, ist das, was ich weiß.', [['Steht mein Name auch darin?', '@z_sp2'], ['Hört auf damit. Sie finden es heraus.', '@z_sp3']]],
  z_sp1c: ['rauin', 'Ihr habt überall erzählt, ihr wart es. Also schreib ich auf, dass ihr es wart. Der Georg isst davon nicht, aber er schläft.', [['Steht mein Name auch darin?', '@z_sp2'], ['Hört auf damit. Sie finden es heraus.', '@z_sp3']]],
  z_sp2: ['rauin', 'Deinen hab ich weggelassen. Bis jetzt.', [['Hört auf damit. Sie finden es heraus.', '@z_sp3']]],
  z_sp2b: ['rauin', 'Deiner steht ganz oben.', [['Hört auf damit. Sie finden es heraus.', '@z_sp3']]],
  z_sp3: ['rauin', 'Und dann? Was wollen sie mir noch nehmen?', [['Geht fort, heute noch. Nach Hall, ins Spital.', '@z_sp4', DO('+raus_fort', 'rel.raeuber-1')], ['Schreibt weiter. Aber lasst den Besenbinder heraus.', '@z_sp5', DO('+raus_schreiben')], ['Dann muss ich es dem Weiß sagen.', '@z_sp6', DO('+raus_drohen')]]],
  z_sp4: ['rauin', 'Schon wieder ein Haus weniger. Die Liese packt das Brot ein. Geh jetzt, sonst sieht dich noch einer.', [['Behüt Euch Gott.', null, w]]],
  z_sp5: ['rauin', 'Der Michel hat mir im Winter einen Besen geschenkt. Ich schreib, dass er daheim war. Aber die anderen schreib ich auch.', [['Behüt Euch Gott.', null, w]]],
  z_sp6: ['rauin', 'Dann sag es ihm. Und sag ihm auch gleich, wer uns die Kiste ausgeräumt hat.', [['Behüt Euch Gott.', null, w]]],
/* ---- Das Gericht im Kohlwald ---- */
  z_ge1: ['weiss', 'Der Michel sitzt, und Hall zahlt jetzt für jeden Namen. Einer von uns redet, oder einer neben uns. Du warst in Baad. Also, Jakob. Wer ist es?', [['Keiner. Der Amtmann rät nur.', '@z_ge2', { ...DO('+g_keiner'), wenn: (h, s) => s.skill.reden >= 3 }], ['Keiner. Der Amtmann rät.', '@z_ge2b', { ...DO('+g_keiner', '+rennt'), wenn: (h, s) => s.skill.reden < 3 }], ['Die Frau vom Rau.', '@z_ge3', DO('+g_rau')], ['Der alte Hannes. Der redet, wenn er trinkt.', '@z_ge4', DO('+g_hannes')], ['Ich.', '@z_ge5', { ...DO('+g_ich'), wenn: (h, s) => s.f.zeuge }]]],
  z_ge2: ['weiss', 'Er rät gut, für einen, der nur rät. Aber du hast mich noch nie dumm angelogen. Strobele, setz dich. Setz dich, hab ich gesagt.', [['Gute Nacht.', null, W('rel.raeuber+1')]]],
  z_ge2b: ['weiss', 'Das glaub ich dir nicht, und der Strobele auch nicht. Schau, er ist schon weg. Nach Baad.', [['Keiner rührt sie an!', null, w]]],
  z_ge3: ['weiss', 'Also doch. Dann geht heute Nacht einer hin. Nicht du, du hast genug getan.', [['Keiner rührt sie an!', null, W('+rennt')], ['Wie Ihr meint.', null, W('+g_stumm', 'rel.raeuber+1')]]],
  z_ge4: ['weiss', 'Der Hannes. Schade um ihn, er hat immer bezahlt. Morgen früh sitzt er nicht mehr vor dem Wirtshaus.', [['Was macht ihr mit ihm?', '@z_ge7'], ['Gute Nacht.', null, w]]],
  z_ge5: ['weiss', 'Und das sagst du mir ins Gesicht, hier, vor allen. Dann bist du verloren, oder du bist der Einzige, den ich noch brauchen kann.', [['Ich sag dem Amtmann nur noch, was Ihr wollt.', '@z_ge8', DO('+doppelt')], ['Macht, was ihr müsst.', null, DO('cmd.h_strob4')]]],
  z_ge7: ['weiss', 'Nichts, was man sieht. Geh heim.', [['Gute Nacht.', null, w]]],
  z_ge8: ['weiss', 'Dann sag ihm, wir sind nur noch zu fünft. Er soll sich freuen. Wer sich freut, der schläft gut.', [['Gute Nacht.', null, w]]],
/* ---- Die Streife ---- */
  z_ra1: ['mutter', 'Soldaten. Beim Noller sind sie schon im Stall, und danach kommen sie zu uns. Jakob, ist etwas im Haus, das sie nicht finden dürfen?', [['Ja.', '@z_ra2'], ['Nein, Mutter.', '@z_ra3']]],
  z_ra2: ['mutter', 'Dann schnell. Ins Stroh stechen sie, und das Holz werfen sie um. Im Mist wühlt keiner gern, und an die Ziege traut sich auch nicht jeder.', [['Halt sie auf, so lang du kannst.', null, w]]],
  z_ra3: ['mutter', 'Ich hab dich gewickelt, du musst mich nicht anlügen. Ins Stroh stechen sie, und das Holz werfen sie um. Im Mist wühlt keiner gern.', [['Halt sie auf, so lang du kannst.', null, w]]],
  z_kp1: ['korporal', 'Im Namen der Herrschaft! Keiner rührt sich, bis wir fertig sind.', [['Wir haben nichts.', null, DO('cmd.h_suche')]]],
  z_kp2: ['korporal', 'Nichts. Aber du schwitzt, Bursche, und es ist Herbst. Der Herr Amtmann will dich sehen. In Mainhardt.', [['Ich komme.', null, w]]],
  z_kp3: ['korporal', 'Und was ist das? Das hat wohl die Ziege heimgebracht. Mitkommen.', [['Das gehört mir. Die Mutter weiß von nichts.', null, W('+gefasst', '+mutter_geschont', 'rel.familie+2')], ['Das hat einer hier liegen lassen.', null, W('+gefasst', 'rel.obrigkeit-1')]]],
  z_am7: ['reichenbach', 'Elf habe ich jetzt. Einer hat Besen gebunden, einer war betrunken, und neun schweigen. Ich glaube keinem ganz, auch mir selber nicht. Und du?', [['Lasst den Michel gehen. Er war daheim.', '@z_am8', DO('+michel_frei', 'rel.bauern+2')], ['Sie sind nur noch zu fünft.', '@z_am10', { ...DO('+luege_amt'), wenn: (h, s) => s.f.doppelt }], ['Ich sag alles, was ich weiß.', '@z_am11', DO('+zeuge', '+zeuge_voll', 'rel.obrigkeit+3')], ['Ich hab nichts zu sagen.', '@z_am9', DO('+amt_nein')]]],
  z_am8: ['reichenbach', 'Zwei Geschichten, und beide sind wahr. Er hat den Sack gesehen, aber nicht das Haus. Das hat mein Schreiber übersehen. Gut, er geht heim. Und du bist mir jetzt etwas schuldig.', [['Ich weiß, Herr Amtmann.', null, w]]],
  z_am9: ['reichenbach', 'Dann schweigen jetzt zehn. Weißt du, was das Merkwürdige ist? Irgendwann redet einer. Es ist nie der, von dem man es denkt.', [['Guten Tag, Herr Amtmann.', null, w]]],
  z_am10: ['reichenbach', 'Fünf. Das ist eine schöne Zahl. Der Letzte, der mir eine schöne Zahl gebracht hat, sitzt jetzt unten.', [['Es stimmt aber.', null, w]]],
  z_am11: ['reichenbach', 'Dann setz dich. Das dauert bis zum Morgen. Und trink etwas, du wirst heiser werden.', [['Wo soll ich anfangen?', null, w]]],
/* ---- Der erste Faden ---- */
  z_fa1: ['caspar', 'Im Turm, im Grab oder über der Grenze. Such es dir aus. An der Steige sind wir einunddreißig gewesen.', [['Und Ihr?', '@z_fa2']]],
  z_fa2: ['caspar', 'Ich bin zu alt zum Laufen. Red mit dem Göckelbub. Der will allein losgehen, und wer allein geht, den fangen sie.', [['Ich red mit ihm.', null, w]]],
  z_fa3: ['haas', 'Einmal noch. Ein Haus und ein Fenster, und dann hab ich genug bis zum Sommer. Kommst du mit?', [['Nein. Und du bleibst auch da.', '@z_fa4', DO('+haas_gehalten')], ['Nimm drei Gulden und bleib daheim.', '@z_fa5', { ...DO('fl-3', '+haas_geld'), wenn: (h, s) => s.fl >= 3 }], ['Dann geh.', '@z_fa6', DO('+haas_gelassen')]]],
  z_fa4: ['haas', 'Jetzt redest du schon wie der Alte. Gut. Ich überleg es mir. Bis Sonntag.', [['Bis Sonntag.', null, w]]],
  z_fa5: ['haas', 'Mir hat noch nie einer Geld gegeben, damit ich nichts tue. Gut. Bis Sonntag bleib ich da.', [['Bis Sonntag.', null, w]]],
  z_fa6: ['haas', 'Dann geh ich. Und wenn ich am Sonntag nicht da bin, dann hast du mich nie gekannt.', [['Bis Sonntag.', null, w]]],
  z_fa7: ['anna', 'Sie haben den Martin. Mit fremdem Zeug im Sack haben sie ihn erwischt, und jetzt sitzt er im Turm. Jakob, der hält das nicht aus. Das hält keiner aus.', [['Dann weiß er unsere Namen.', '@z_fa8']]],
  z_fa8: ['anna', 'Er weiß alle Namen. Auch meinen.', [['Geh heim, Anna. Und mach die Tür zu.', null, w]]],
/* ---- Nebenquests ---- */
  li1: ['matthias', 'Achtzehn Namen seit Neujahr, und in der Kirche brennt keine Kerze mehr. Ich begrabe sie im Dunkeln.', [['Ich bring Euch Wachs.', null, { quest: 'lichter' }], ['Das ist traurig.', null]]],
  li2: ['matthias', 'Zwei Scheiben. Das reicht für achtzehn kleine Lichter. Für jeden eines. Bleib noch, wenn du magst, und zünd das erste an.', [['Für wen ist es?', '@li3']]],
  li3: ['matthias', 'Für die Jüngste. Vier Tage alt, und einen Namen hatte sie schon.', [['Gott hab sie selig.', null, { fertig: 'lichter' }]]],
  gr1: ['weber', 'Drei Strang Garn, und ich könnte wieder weben. Dann müsste ich nachts nicht mehr aus dem Haus. Lach nicht.', [['Ich lach nicht. Ich bring dir Garn.', null, { quest: 'garn' }], ['Garn ist teuer.', null]]],
  gr2: ['weber', 'Leinen, und gleichmäßig gesponnen. Weißt du, wie lang ich nichts mehr angefangen hab, was am Ende fertig wird?', [['Dann fang an.', null, { fertig: 'garn', do: ['+weber_webt'] }]]]
});
Object.assign(NEBEN.QUESTS, {
  lichter: { wer: 'matthias', an: 'h_hunger', t: 'Achtzehn Lichter', frage: 'Es ist so dunkel in der Kirche.', start: '@li1', abgabe: 'Hier ist das Wachs.', ende: '@li2', braucht: { wachs: 2 }, lohn: ['rel.bauern+2'], schritte: g => g('wachs') >= 2 ? 'Bring Pfarrer Matthias in Mainhardt das Wachs.' : `Besorg zwei Scheiben Wachs (${g('wachs')}/2), beim Imker oder aus eigenen Körben.` },
  garn: { wer: 'weber', an: 'h_landturm', bis: 'h_verhaftet', t: 'Drei Strang Garn', frage: 'Was macht dein Webstuhl?', start: '@gr1', abgabe: 'Hier ist dein Garn.', ende: '@gr2', braucht: { garn: 3 }, lohn: ['rel.raeuber+1', 'skill.reden+1'], schritte: g => g('garn') >= 3 ? 'Bring dem Langen Weber in Hohenstraßen das Garn.' : `Besorg drei Strang Garn (${g('garn')}/3), bei der Spinnerin oder selbst gesponnen.` }
});
const R = STORY.HRUF, plus = (k, ...l) => { const n = (R[k] || []).length; R[k] = [...(R[k] || []), ...l]; return n; };
/* Merkt sich, wo die neuen Rufe anfangen */
STORY.RUF3 = { strobele: plus('strobele', 'Jetzt!', 'Ich hab ihn. Her mit dem Beutel.', 'Aus dem Weg, Bub.'), liese: plus('liese', 'Das ist von der Mutter. Für den Herrn in Pfedelbach.', 'Ist da jemand?', 'Geh weg, sonst schrei ich!'), matthias: plus('matthias', 'Ich geb es weiter. Und du warst heute nur zum Beten da.'), bote: plus('bote', 'Wer ist da? Hilfe!', 'Wächter! Die Glocke!'), turmw: plus('turmw', 'Räuber! Räuber am Turm!'), korporal: plus('korporal', 'Ihr zwei ins Stroh. Und du schaust hinter das Holz.', 'Da ist etwas!', 'Weiter. Hier ist nichts.'), weber: plus('weber', 'Da kommt er. Runter mit dir.'), mutter: plus('mutter', 'Kommt nur herein, die Herren. Aber putzt euch die Stiefel ab.') };
Object.assign(STORY.EVIDENCE, {
  briefe: { t: 'Briefe an den Rat zu Hall', x: 'Abschriften von fünf Aussagen, dazu ein Satz: „Eine Person aus Baad teilt mit, man treffe sich im Kohlwald, westlich vom Fuchsschwanz.“', q: 'Aus dem Beutel des Zollboten' },
  michel: { t: 'Der Widerspruch des Besenbinders', x: 'Michel war in jener Nacht daheim und weiß trotzdem vom Flicken auf dem Sack. Beides ist wahr: Er hat seinen Anteil bekommen, ohne dabei gewesen zu sein.', q: 'Vergleich der Aussagen' }
});
STORY.DEDUCTIONS.zutraeger = { a: 'briefe', b: 'michel', st: 'Gestützt', t: 'Zwei Quellen', x: 'Michel kennt den Sack, aber nicht den Treffpunkt beim Namen. Der Satz aus Baad kommt also von jemand anderem.' };
/* Fünf Aussagen; zwei davon passen nicht zusammen */
STORY.AUSSAGEN = [['Der Nachtwächter von Gailsbach', '„Sie sind alle nach Osten in den Wald gerannt.“'], ['Michel, Besenbinder, am ersten Tag', '„In der Nacht war ich daheim in Neuhütten und hab Besen gebunden. Ich hab nie etwas davon gesehen.“'], ['Der Heiligenpfleger Georg Rau', '„Den Sack hat meine Frau genäht. Unten sitzt ein Flicken aus blauem Tuch.“'], ['Der Amtsknecht Schöll', '„Der Wirt vom Waspenhof hat an dem Abend Bier ausgeschenkt. Zwölf Gäste können es bezeugen.“'], ['Michel, Besenbinder, am dritten Tag', '„Ich weiß nur von einem Leinensack mit einem blauen Flicken. Sonst weiß ich nichts.“']];
Object.assign(STORY.HO, { z_anna: 'Du weinst ja, Anna.', z_kolb: 'Wem gehört das Korn in der Scheuer?', z_brot: 'Hier ist Brot. Für die Kinder.', z_sack: 'Ein Sack Korn. Für alle.', z_weiss: 'Was gibt es, Wirt?', z_weber: 'Bist du der Weber?', z_turm: 'Was kostet der Weg?', z_zeig: 'Hier ist der Beutel.', z_haas: 'Sie haben einen von uns.', z_briefw: 'Das stand in den Briefen.', z_briefm: 'Könnt Ihr das dem Amtmann bringen lassen?', z_rau: 'Ihr schreibt dem Amtmann.', z_da: 'Ihr wolltet mich hören.', z_mutter: 'Was ist, Mutter?', z_amt: 'Da bin ich, Herr Amtmann.', z_caspar: 'Wo sind die anderen?', z_allein: 'Du willst allein losgehen?', z_sonntag: 'Wo ist der Göckelbub?' });
STORY.HISTORY.push(['H1', 'Der Überfall am Landturm', 'Für 1771 ist ein Überfall auf einen Mann am Landturm bei Übrigshausen überliefert. Wer er war, was er bei sich trug und wer beteiligt war, geben die zugänglichen Darstellungen nicht an.'],
  ['H1', 'Die Haller Landheg', 'Die Reichsstadt Hall umgab ihr Land mit Gräben, Wällen und dichtem Gebüsch. An den großen Straßen standen Türme, an kleineren Wegen Riegel und Fallen. Der Turm im Spiel ist eine Rekonstruktion.'],
  ['H1', 'Der Lange Weber', 'Johann Georg Schoch vom Nüßlenshof war Weber und Salzträger. Er wurde 1772 verhaftet und 1773 in Pfedelbach hingerichtet.'],
  ['H1', 'Wie die Bande aufflog', '1772 kam Martin Haas vom Gögelhof in Haft. Unter der Folter nannte er die Namen der anderen. Nach Angaben der Gemeinde Mainhardt war die Festnahme ein Zufall. Mindestens 68 Menschen wurden angeklagt.'],
  ['H2', 'War Weiß der Hauptmann?', 'Viele Angeklagte nannten den Wirt als Kopf der Bande. Heinrich Weiß wurde 1772 in Möckmühl verhaftet und danach freigesprochen. Ob er wirklich der Hauptmann war, ist nicht bewiesen.'],
  ['F', 'Akt III', 'Der Zollbote, die Briefe, Michel der Besenbinder, die Zuträgerin aus Baad, das Gericht im Kohlwald und die Streife auf dem Gögelhof sind erfunden. Wo und wie Martin Haas gefasst wurde, lässt das Spiel offen.']);
STORY.SOURCES.push(['Gemeinde Mainhardt: Die Räuber', 'https://www.mainhardt.de/index.php?id=72&type=98'], ['Wikipedia: Heinrich Weiß (Räuber)', 'https://de.wikipedia.org/wiki/Heinrich_Wei%C3%9F_(R%C3%A4uber)'], ['Back to the Roots: Mausfanger, Langer Weber, Göckelbua', 'http://hankertsmill.blogspot.com/2016/04/mausfanger-langer-weber-gockelbua.html'], ['Karl Schumm: Die hällische Landheg', 'https://journals.wlb-stuttgart.de/index.php/wfr/article/download/14549/14572/28130'], ['Haller Landhege: Jahrhundertfenster Mainhardt', 'http://www.haller-landhege.de/index.php?id=306']);
})();
