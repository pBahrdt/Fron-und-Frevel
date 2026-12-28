/* FRON & FREVEL – Akt II: Unter Wölfen (Frühjahr 1769 bis Herbst 1770). Personen, Gespräche und Belege; den Ablauf steuert haupt2.js.
   Für diese beiden Jahre nennen die Quellen kaum eine einzelne Tat. Der Schwur, Gailsbach, die Familie Rau und der Tote im Schnee sind erfunden.
   Belegt sind die Schwurgemeinschaft, die Arbeitsteilung, das Teilen auch mit Unbeteiligten, Heiligenpfleger, Gant und die Missernte von 1770. */
(() => {
Object.assign(STORY.PEOPLE, {
  rau:     { name: 'Georg Rau', klasse: 'F', rolle: 'Bauer und Heiligenpfleger in Gailsbach', akte: 'Erfundene Figur. Heiligenpfleger verwalteten das Vermögen der Dorfkirche und legten jedes Jahr Rechnung ab.' },
  rauin:   { name: 'Barbara Rau', klasse: 'F', rolle: 'Bäuerin in Gailsbach', akte: 'Erfundene Figur.' },
  liese:   { name: 'Liese Rau', klasse: 'F', rolle: 'Tochter von Georg und Barbara', akte: 'Erfundene Figur.' },
  nwaechter: { name: 'Der Nachtwächter', klasse: 'F', rolle: 'in Gailsbach', akte: 'Erfundene Figur. Dass Dörfer in diesen Jahren Posten aufstellten, ist überliefert.' },
  matthias: { name: 'Pfarrer Matthias', klasse: 'F', rolle: 'Pfarrer in Mainhardt', akte: 'Erfundene Figur. Führt das Totenbuch und fragt weniger, als er weiß.' },
  toter:   { name: 'Der Tote im Schnee', klasse: 'F', rolle: 'Schreiber des Händlers Kolb', akte: 'Erfundene Figur.' }
});
Object.assign(STORY.DIALOG, {
  rau: { entry: [['h_gant', 'b'], ['', 'a']], a: ['Wenn du Arbeit suchst, frag meine Frau. Ich hab es mit den Zahlen.', [['Behüt Euch Gott.', null]]], b: ['Lass mich.', [['Ich bin schon weg.', null]]] },
  rauin: { entry: [['h_schnee', 'd'], ['h_gant', 'b'], ['', 'a']], a: ['Tritt nicht in die Beete.', [['Ich pass auf.', null]]], b: ['Es ist trocken, und es ist still. Mehr verlang ich im Moment nicht.', [['Behüt Euch Gott.', null]]], d: ['Der Winter ist herum. Das haben nicht alle geschafft.', [['Behüt Euch Gott.', null]]] },
  liese: { entry: [['h_gant', 'b'], ['', 'a']], a: ['Der Hund tut nichts. Außer nachts.', [['Gut zu wissen.', null]]], b: ['Früher hatten wir einen Brunnen vor der Tür. Jetzt hab ich starke Arme.', [['Das glaub ich dir.', null]]] },
  nwaechter: { entry: [['', 'a']], a: ['Bei Tag schlaf ich. Was willst du?', [['Nichts.', null]]] },
  matthias: { entry: [['', 'a']], a: ['Gott zum Gruß. Am Sonntag um neun wäre mir lieber, aber komm nur.', [['Gott zum Gruß, Herr Pfarrer.', null]]] },
  toter: { entry: [['', 'a']], a: ['…', [['…', null]]] }
});
for (const k of ['rau', 'rauin', 'liese', 'nwaechter', 'matthias', 'toter']) STORY.DAY2[k] = [['', STORY.DIALOG[k].a[0]]];

const w = { do: ['cmd.h_weiter'] }, W = (...e) => ({ do: [...e, 'cmd.h_weiter'] }), DO = (...e) => ({ do: e });
Object.assign(NEBEN.KNOTEN, {
/* ---- Der Schwur ---- */
  y_sch1: ['weiss', 'Der Winter ist herum, und du hast kein Wort verloren. Jetzt ist es genug mit dem Zuhören. Heute Nacht im Kohlwald gehörst du dazu, oder du gehst heim und vergisst unsere Gesichter.', [['Was muss ich tun?', '@y_sch2'], ['Und wenn ich heimgeh?', '@y_sch3']]],
  y_sch1b: ['weiss', 'Im Herbst hat einer geredet. Ich hab den ganzen Winter überlegt, wer. Heute Nacht im Kohlwald schaust du uns allen ins Gesicht, und dann schwörst du.', [['Was muss ich schwören?', '@y_sch2'], ['Und wenn ich heimgeh?', '@y_sch3']]],
  y_sch1c: ['weiss', 'Der Tuchhändler ist mir durch die Finger gegangen. Das passiert einmal. Heute Nacht im Kohlwald gehörst du dazu, oder du gehst heim und vergisst unsere Gesichter.', [['Was muss ich tun?', '@y_sch2'], ['Und wenn ich heimgeh?', '@y_sch3']]],
  y_sch2: ['weiss', 'Schwören. Vor allen, mit der Hand in der Luft. Was du danach siehst, das hast du nie gesehen.', [['Ich komme.', null, w]]],
  y_sch3: ['weiss', 'Dann trägst du Holz, bis du umfällst, wie der Mann von der Lena. Keiner hält dich auf. Aber es fragt dich dann auch keiner mehr, ob du Hunger hast.', [['Ich komme.', null, w]]],
  y_eid1: ['weiss', 'Gebt Ruhe. Der hier will zu uns. Hat einer etwas gegen ihn, dann sagt er es jetzt.', [['Fragt sie ruhig.', '@y_eid2']]],
  y_eid2: ['weiss', 'Keiner. Dann hör zu. Kein Name, auch nicht auf der Folter. Kein Griff in den Anteil eines anderen. Keiner geht, und keiner wird zurückgelassen. Und jetzt du.', [['Ich schwör es bei meiner Mutter.', null, W('+schwur_mutter', 'rel.raeuber+2')], ['Ich schwör es.', null, W('+schwur_kurz', 'rel.raeuber+1')], ['Ich schwör es. [und dabei an den Amtsvogt denken]', null, { ...W('+schwur_falsch', 'rel.raeuber+1'), wenn: (h, s) => s.f.spitzel }]]],
  y_st1: ['weiss', 'Du hast geschworen, also darfst du reden. Der Caspar will kleine Sachen, weit weg von daheim. Der Strobele will einen großen Kasten, und dann ein Jahr Ruhe. Und du?', [['Klein und weit weg. So leben alle noch.', '@y_st2', DO('+leise')], ['Einmal groß, und dann Schluss.', '@y_st3', DO('+gross')], ['Das entscheidet Ihr.', '@y_st4', DO('+weiss_seite')]]],
  y_st2: ['weiss', 'Der Caspar nickt. Der Strobele merkt es sich. So ist das, wenn man den Mund aufmacht.', [['Und was wird jetzt?', '@y_st5']]],
  y_st3: ['weiss', 'Einmal, und dann Schluss. Das sagt jeder, und jeder kommt wieder. Aber dem Strobele gefällst du jetzt.', [['Und was wird jetzt?', '@y_st5']]],
  y_st4: ['weiss', 'Ein kluger Bub. Oder ein feiger. Das sehen wir noch.', [['Und was wird jetzt?', '@y_st5']]],
  y_st5: ['weiss', 'Beim Rau in Gailsbach steht eine Kiste unter dem Bett. Was du dafür tust, erklärt dir morgen der Göckelbub.', [['Gailsbach? Das ist vor der Haustür.', '@y_st6'], ['Ist recht.', null, w]]],
  y_st6: ['weiss', 'Eben. Wer sucht den Fuchs schon neben seinem eigenen Bau? Geh schlafen.', [['Gute Nacht.', null, w]]],
/* ---- Ein ehrliches Handwerk ---- */
  y_hk1: ['haas', 'Der Rau hat drei Kühe, eine Tochter und eine Kiste. Zwei Sachen fehlen uns. Ein Haken für den Fensterladen, und einer, der sich das Haus bei Tag anschaut.', [['Und beides bin ich?', '@y_hk2']]],
  y_hk2: ['haas', 'Dich kennt dort keiner. Den Haken macht dir der Schmied, oder du machst ihn selber, wenn du es kannst. Und ins Haus kommst du mit ehrlicher Arbeit. Frag die Bäuerin, was zu tun ist.', [['Rauben wir jetzt unsere Nachbarn aus?', '@y_hk3'], ['Ich kümmere mich darum.', null, w]]],
  y_hk3: ['haas', 'Frag nicht mich. Ich hätte es nicht getan. Aber ich hab geschworen, und du seit gestern auch.', [['Ich kümmere mich darum.', null, w]]],
  y_sm1: ['schmied', 'Vorne flach und zwei Spannen lang. Das ist kein Haken für einen Kessel.', [['Doch. Für einen großen Kessel.', '@y_sm2'], ['Schon gut.', null]]],
  y_sm2: ['schmied', 'Vierzig Kreuzer. Und wenn einer fragt, dann war es für einen Kessel. Einmal sag ich das so. Beim zweiten Mal nicht mehr.', [['Hier. Er ist für einen Kessel.', null, DO('cmd.h_haken')], ['Das überleg ich mir noch.', null]]],
  y_ra1: ['rauin', 'Arbeit gäbe es genug. Geld weniger. Was kannst du denn?', [
    ['Ich flechte Stühle.', null, { ...DO('cmd.h_werk_stuhlf'), wenn: (h, s) => (s.h.beruf.stuhlf || 0) > 0 }], ['Ich streiche Lehm in die Wand.', null, { ...DO('cmd.h_werk_lehmer'), wenn: (h, s) => (s.h.beruf.lehmer || 0) > 0 }], ['Ich richte Türen und Balken.', null, { ...DO('cmd.h_werk_zimmer'), wenn: (h, s) => (s.h.beruf.zimmer || 0) > 0 }],
    ['Ich flicke Schuhe.', null, { ...DO('cmd.h_werk_schuster'), wenn: (h, s) => (s.h.beruf.schuster || 0) > 0 }], ['Ich flechte Körbe.', null, { ...DO('cmd.h_werk_korber'), wenn: (h, s) => (s.h.beruf.korber || 0) > 0 }], ['Holz hacken.', null, DO('cmd.h_werk_holz')], ['Ein andermal.', null]]],
  y_ra2: ['rauin', 'Das hält jetzt wieder zwanzig Jahre. Komm herein und iss einen Teller Suppe. Liese, hol Brot!', [['Eine schwere Kiste habt Ihr da.', '@y_ra4', DO('+kennt_kasse')], ['Vergelt es Euch Gott.', '@y_ra5']]],
  y_ra3: ['rauin', 'Fleißig bist du. Hier, ein Stück Brot und drei Kreuzer. Mehr hab ich nicht im Haus, auch wenn die Leute etwas anderes erzählen.', [['Was erzählen sie denn?', '@y_ra6', DO('+kennt_kasse')], ['Vergelt es Euch Gott.', null, DO('+rau_gesehen', 'cmd.h_pruef2')]]],
  y_ra4: ['rauin', 'Rühr sie nicht an. Die gehört nicht uns, die gehört der Kirche. Mein Georg ist der Heiligenpfleger. Hundertsechzig Gulden, und er schläft keine Nacht ruhig.', [['Der Kirche also.', '@y_ra5']]],
  y_ra5: ['rauin', 'Der Hund heißt Sultan. Wenn du ihn beim Namen rufst, frisst er dir aus der Hand. Komm wieder, wenn du Arbeit suchst.', [['Behüt Euch Gott.', null, DO('+rau_gesehen', '+kennt_hund', 'cmd.h_pruef2')]]],
  y_ra6: ['rauin', 'Dass wir eine Kiste voll Geld haben. Haben wir auch. Aber es ist das Geld der Kirche, und keinen Kreuzer davon hab ich je angefasst.', [['Behüt Euch Gott.', null, DO('+rau_gesehen', 'cmd.h_pruef2')]]],
  y_hk4: ['haas', 'Gut. Dann also in der Nacht, am Waldrand hinter Gailsbach.', [['Das Geld gehört der Kirche.', '@y_hk5', { ...DO('+haas_weiss'), wenn: (h, s) => s.f.kennt_kasse }], ['Und was mach ich dabei?', '@y_hk6']]],
  y_hk5: ['haas', 'Der Weiß hat gesagt, es gehört dem Rau. Red nicht weiter. Sonst hab ich es auch gewusst.', [['Und was mach ich dabei?', '@y_hk6']]],
  y_hk6: ['haas', 'Du gehst von hinten an das Haus und machst den Laden auf. Der Mausfänger behält den Wächter im Auge, und der Strobele bleibt im Hof, falls einer aufwacht. Mir wäre lieber, er bliebe daheim.', [['In der Nacht also.', null, w]]],
/* ---- Die Kiste unter dem Bett ---- */
  y_wa1: ['rauin', 'Was sagst du da? Heute Nacht? Und woher weißt du das?', [['Fragt nicht. Schafft die Kiste weg.', '@y_wa2', DO('+rau_gewarnt')], ['Ich hab nichts gesagt.', null]]],
  y_wa2: ['rauin', 'Der Georg gibt sie nicht her, nicht einmal für eine Nacht. Er sagt, ein Pfleger läuft nicht weg. Aber ich sag es ihm. Und dich hab ich nie gesehen.', [['Behüt Euch Gott.', null]]],
  y_na1: ['haas', 'Der Wächter geht um den Hof, immer gleich herum. Bleib geduckt und hinter seinem Rücken, und komm von der Waldseite an das Haus.', [['Und wenn er mich sieht?', '@y_na2'], ['Ich geh.', null, w]]],
  y_na1b: ['haas', 'Der Bopp war gesprächig, wegen deinem Knopf. Der Wächter bleibt an jeder Ecke lang stehen, weil ihm das Knie wehtut. Komm von der Waldseite an das Haus, und geh geduckt.', [['Und wenn er mich sieht?', '@y_na2'], ['Ich geh.', null, w]]],
  y_na2: ['haas', 'Dann rennst du hierher zurück, und wir fangen von vorn an. Er ist alt, und die Nacht ist lang.', [['Ich geh.', null, w]]],
  y_sl1: ['strobele', 'Der hat uns gesehen. Halt ihn fest, Bub, dann geht es schneller.', [['Lass ihn. Er kennt keinen von uns.', '@y_sl2', DO('+rau_geschont', 'skill.reden+1')], ['Rühr ihn an, und du hast es mit mir zu tun.', null, DO('+rau_geschuetzt', 'cmd.h_strob1')], ['Ich schau nicht hin.', '@y_sl3', DO('+rau_geschlagen')]]],
  y_sl2: ['strobele', 'So? Dich hat er auf seinem Hof arbeiten sehen. Aber gut. Wenn er redet, dann redet er von dir und nicht von mir.', [['Komm jetzt.', null, w]]],
  y_sl3: ['strobele', 'Wegschauen kann jeder. So, der steht heute nicht mehr auf.', [['Komm jetzt.', null, w]]],
  y_te1: ['weiss', 'Hundertvierundsechzig Gulden. Das sind acht für jeden, auch für die, die heute im Bett lagen. Meinen Teil legt ihr zu dem von der Lena.', [['Das war Geld der Kirche.', '@y_te4'], ['Acht Gulden.', null, W('fl+8', '+anteil')]]],
  y_te1b: ['weiss', 'Zweiundachtzig. Der Rau hat mehr gehabt, das weiß ich von ihm selber.', [['Mehr war nicht da.', '@y_te2', DO('+weiss_belogen')], ['Den Rest hab ich liegen lassen.', '@y_te3', DO('+halb_ehrlich')]]],
  y_te2: ['weiss', 'Dann hat er schon wieder etwas ausgeliehen, der brave Mann. Vier Gulden für jeden. Nimm.', [['Ich nehm sie.', null, W('fl+4', '+anteil')], ['Ich will sie nicht.', null, W('+anteil_weg', 'rel.raeuber-1')]]],
  y_te3: ['weiss', 'Liegen lassen. Du hast ein Herz, Bub. Das ist beim Rauben wie ein Stein im Schuh. Vier Gulden für jeden. Nimm.', [['Ich nehm sie.', null, W('fl+4', '+anteil', 'rel.raeuber-1')], ['Ich will sie nicht.', null, W('+anteil_weg', 'rel.raeuber-1')]]],
  y_te4: ['weiss', 'Geld ist Geld. Einem Häusler hat der Herrgott noch keine Kuh bezahlt.', [['Ihr habt es gewusst.', '@y_te5'], ['Gebt her.', null, W('fl+8', '+anteil')]]],
  y_te5: ['weiss', 'Ich weiß fast immer alles. Das ist meine Arbeit. Deine war das Fenster. Nimm deine acht Gulden.', [['Ich nehm sie.', null, W('fl+8', '+anteil')], ['Ich will sie nicht.', null, W('+anteil_weg', 'rel.raeuber-1')]]],
/* ---- Unter dem Hammer ---- */
  y_ga1: ['anna', 'In Gailsbach versteigern sie heute den Hof vom Rau. Das Geld in der Kiste hat der Kirche gehört, und jetzt muss er es ersetzen. Hundertsechzig Gulden hat im ganzen Dorf keiner.', [['Das hab ich nicht gewusst.', '@y_ga2', { wenn: (h, s) => !s.f.kennt_kasse }], ['Das hab ich gewusst.', '@y_ga3', { ...DO('+anna_weiss'), wenn: (h, s) => s.f.kennt_kasse }], ['Kann man ihnen helfen?', '@y_ga4']]],
  y_ga2: ['anna', 'Dann weißt du es jetzt. Geh hin und schau es dir an.', [['Ich geh hin.', null, w]]],
  y_ga3: ['anna', 'Und du bist trotzdem gegangen? Dann weiß ich nicht mehr, was ich mit dir reden soll. Geh hin. Schau ihnen ins Gesicht.', [['Ich geh hin.', null, w]]],
  y_ga4: ['anna', 'Womit denn? Aber geh hin und schau es dir an. Das ist das Wenigste.', [['Ich geh hin.', null, w]]],
  y_gv1: ['vogt', 'Kuh, Pflug und Bettzeug. Danach der Hof. Wer bietet, der zahlt auch gleich. Für dich ist vermutlich nichts dabei.', [['Ich biete mit.', null, DO('cmd.h_gant')], ['Ich schau nur zu.', null, DO('cmd.h_gantzu')]]],
  y_gb1: ['rauin', 'Dich kenn ich. Du hast bei uns gearbeitet. Warum tust du das?', [['Weil es sonst keiner tut.', '@y_gb3'], ['Weil ich dabei war, in der Nacht.', '@y_gb4', DO('+gestanden')]]],
  y_gb2: ['rauin', 'Dich kenn ich. Du hast bei uns gearbeitet, und kurz darauf war die Kiste leer.', [['Ich war es nicht.', '@y_gb5', DO('+geleugnet', 'rel.bauern-1')], ['Ich war dabei.', '@y_gb4', DO('+gestanden')]]],
  y_gb6: ['rauin', 'Du hast uns gewarnt. Genützt hat es nichts, aber ich hab es keinem gesagt. Und ich frag dich auch nicht, woher du es gewusst hast.', [['Es tut mir leid.', '@y_gb3'], ['Weil ich dabei war.', '@y_gb4', DO('+gestanden')]]],
  y_gb3: ['rauin', 'Wir gehen nach Baad, in die leere Hütte am Weg. Dort regnet es herein, aber sie gehört wenigstens keinem.', [['Behüt Euch Gott.', null, w]]],
  y_gb4: ['rauin', 'Geh mir aus den Augen. Nein. Bleib stehen. Schau dir an, wie ein Haus leer wird. Heute Abend schlafen wir in Baad, in der Hütte am Weg.', [['Ich schau hin.', null, w]]],
  y_gb5: ['rauin', 'Dann schwör es mir. Nein, lass es. Ihr schwört so leicht. Heute Abend schlafen wir in Baad, in der Hütte am Weg.', [['Behüt Euch Gott.', null, w]]],
/* ---- Was man zurückgibt ---- */
  y_rg1: ['haas', 'Ich weiß. Ich hab meinen Teil noch, ich bring es nicht über mich, ihn auszugeben. Nimm du ihn und bring ihn hin.', [['Und die anderen?', '@y_rg2'], ['Behalt ihn. Das ist vorbei.', null, W('+nichts_zurueck')]]],
  y_rg2: ['haas', 'Der Alte gibt dir seinen, wenn du ihn fragst. Die Lena vielleicht. Den Strobele fragst du am besten mit dem Stock in der Hand.', [['Ich frag sie alle.', null, W('+sammelt', '+r_haas')]]],
  y_rc1: ['caspar', 'Ich hab ihn mir in den Schuh gesteckt, und seitdem hink ich. Da, nimm.', [['Danke, Caspar.', '@y_rc2']]],
  y_rc2: ['caspar', 'Dank mir nicht. Ich hab gewusst, dass es schiefgeht, und bin trotzdem am Feuer sitzen geblieben.', [['Ich bring es ihnen.', null, DO('+r_caspar', 'cmd.h_samml')]]],
  y_rl1: ['lena', 'Ich hab den Zins davon gezahlt. Ein paar Gulden sind noch da. Und schämen tu ich mich nicht.', [['Gib mir, was du hast.', null, DO('+r_lena', 'cmd.h_samml')], ['Behalt es, Lena.', null, DO('+r_lena0', 'rel.raeuber+1', 'cmd.h_samml')]]],
  y_rs1: ['strobele', 'Zurückgeben? Bist du Räuber oder Pfarrer?', [['Gib ihn her, Strobele.', '@y_rs2'], ['Dann eben nicht.', null, DO('+r_strob0', 'cmd.h_samml')]]],
  y_rs2: ['strobele', 'Hol ihn dir.', [['Wie du willst.', null, DO('cmd.h_strob2')], ['Lass gut sein.', null, DO('+r_strob0', 'cmd.h_samml')]]],
  y_rb1: ['rauin', 'Geld? Von wem?', [['Von denen, die es genommen haben.', '@y_rb2', DO('+offen_zurueck')], ['Von der Kirche.', '@y_rb3']]],
  y_rb2: ['rauin', 'Dann weißt du auch, wie sie heißen. Ich frag dich nicht danach. Noch nicht.', [['Kann ich sonst etwas tun?', '@y_rb4'], ['Behüt Euch Gott.', null, w]]],
  y_rb3: ['rauin', 'Die Kirche hat uns den Hof genommen. Du lügst schlecht, Bub. Aber ich nehm es.', [['Kann ich sonst etwas tun?', '@y_rb4'], ['Behüt Euch Gott.', null, w]]],
  y_rb4: ['rauin', 'Das Dach. Es regnet der Liese ins Bett.', [['Ich richte es.', null, DO('cmd.h_dach')], ['Das kann ich nicht.', null, w]]],
  y_rb5: ['rauin', 'So. Jetzt ist es trocken. Der Georg redet nicht mehr mit uns. Er sitzt vor dem Haus und schleift die Axt, jeden Abend, und Holz haben wir gar keins.', [['Behüt Euch Gott.', null, w]]],
/* ---- Spuren im Schnee ---- */
  y_sn1: ['haas', 'Im Wald bei Baad liegt einer im Schnee, der Schreiber vom Kolb. Alle sagen, wir waren es. Der Strobele sagt, er war es nicht, und zum ersten Mal glaub ich ihm.', [['Ich schau mir das an.', null, w]]],
  y_ru1: ['rau', 'Er hat jeden Löffel aufgeschrieben, den wir hatten. Und dann kommt er den Weg herauf und grüßt mich. Er grüßt mich!', [['Und dann?', '@y_ru2'], ['Gebt mir die Axt.', '@y_ru3']]],
  y_ru2: ['rau', 'Dann hab ich die Axt in der Hand gehabt. Mehr weiß ich nicht. Es war so still danach.', [['Gebt mir die Axt.', '@y_ru3']]],
  y_ru3: ['rau', 'Mit der Kiste habt ihr angefangen, du und die anderen. Und was macht ihr jetzt mit mir?', [['Ich bring Euch zum Amt. Dort erzählt Ihr alles.', '@y_ru4', DO('+rau_amt')], ['Geht nach Westen, bis Euch keiner mehr kennt.', '@y_ru5', DO('+rau_fort')], ['Dann waren es eben die Räuber.', '@y_ru6', DO('+rau_gedeckt')]]],
  y_ru4: ['rau', 'Dann fragt mich der Amtmann auch nach der Kiste.', [['Das weiß ich.', null, W('rel.obrigkeit+1')]]],
  y_ru5: ['rau', 'Und die Barbara? Und die Liese?', [['Ich schau nach ihnen.', null, W('rel.bauern+1')]]],
  y_ru6: ['rau', 'Dafür hängen sie euch.', [['Das tun sie sowieso.', null, W('rel.raeuber-1')]]],
  y_sv1: ['vogt', 'Der Rau? Der Heiligenpfleger? Und wer hat dem die Kiste ausgeräumt?', [['Das hat er mir nicht gesagt.', '@y_sv2'], ['Die Räuber.', '@y_sv2']]],
  y_sv2: ['vogt', 'Dann fragt ihn der Herr von Reichenbach. Der fragt langsam, und er schreibt alles auf.', [['Jawohl.', null, W('rel.obrigkeit+2')]]],
  y_sb1: ['rauin', 'Ich weiß es. Er hat die Axt gewaschen, bevor er gegangen ist. Wer wäscht denn eine Axt?', [['Er lebt.', '@y_sb2']]],
  y_sb2: ['rauin', 'Dann lebt er. Das ist mehr, als die Kiste wert war. Geh jetzt.', [['Behüt Euch Gott.', null, w]]],
  y_sh1: ['haas', 'Bist du verrückt? Für einen Toten, den wir nicht gemacht haben?', [['Den haben wir gemacht. Nur nicht mit der Hand.', '@y_sh2']]],
  y_sh2: ['haas', 'Dann sag das dem Strobele. Der freut sich noch. Vor Mördern haben die Leute mehr Angst als vor Dieben.', [['Ich weiß.', null, w]]],
/* ---- Unter Wölfen ---- */
  y_am1: ['reichenbach', 'Wir wollten uns im Frühjahr wiedersehen. Es sind zwei Jahre geworden. Ich habe die Zeit zum Lesen gebraucht.', [['Und was steht da?', null, DO('cmd.h_akte')]]],
  y_am2: ['reichenbach', 'Wenig, ich gebe es zu. Ein Bub, der immer in der Nähe ist, wenn etwas fehlt. Das ist nicht verboten. Ich will auch gar nicht dich. Ich will den, der nie dabei ist und immer seinen Teil kennt. Einen Namen.', [['Heinrich Weiß.', '@y_am4', DO('+zeuge', 'rel.obrigkeit+3')], ['Ich kenn keinen.', '@y_am5', DO('+amt_nein', 'rel.obrigkeit-1')], ['Gebt mir Zeit bis zum Frühjahr.', '@y_am6', DO('+amt_frist')]]],
  y_am3: ['reichenbach', 'Einzeln ist das alles nichts. Nebeneinander ist es ein Strick. Aber ich will nicht dich. Ich will den, der nie dabei ist und immer seinen Teil kennt. Einen Namen, und dieses Blatt verschwindet.', [['Heinrich Weiß.', '@y_am4', DO('+zeuge', 'rel.obrigkeit+3')], ['Ich kenn keinen.', '@y_am5', DO('+amt_nein', 'rel.obrigkeit-1')], ['Gebt mir Zeit bis zum Frühjahr.', '@y_am6', DO('+amt_frist')]]],
  y_am4: ['reichenbach', 'Das habe ich geahnt. Jetzt habe ich es von dir. Geh heim und lass dir nichts anmerken. Ich rufe dich, wenn ich dich brauche.', [['Jawohl, Herr Amtmann.', null, w]]],
  y_am5: ['reichenbach', 'Du lügst für Leute, die es für dich nicht tun würden. Ich schreibe auf, dass ich gefragt habe.', [['Guten Tag, Herr Amtmann.', null, w]]],
  y_am6: ['reichenbach', 'Zeit ist das Einzige, was ich verschenken kann. Viel ist es nicht mehr. In Hall und in Öhringen lesen sie jetzt dieselben Bücher wie ich.', [['Guten Tag, Herr Amtmann.', null, w]]],
  y_wo1: ['strobele', 'Das wird ein schlimmer Winter. Ich will den Landturm bei Übrigshausen, mit der Zollkasse. Dreißig Mann, und die Flinten nehmen wir mit.', [['Und wer stirbt dabei?', '@y_wo2'], ['Ich bin dabei.', '@y_wo3', DO('+strob_seite')], ['Dann geht ohne mich.', '@y_wo4', DO('+strob_gegen')]]],
  y_wo2: ['strobele', 'Der, der im Weg steht. So war es immer. Und du?', [['Ich bin dabei.', '@y_wo3', DO('+strob_seite')], ['Dann geht ohne mich.', '@y_wo4', DO('+strob_gegen')]]],
  y_wo3: ['strobele', 'Hast du gehört, Alter? Der Bub hat mehr Mumm als du.', [['Lass den Caspar in Ruhe.', null, W('rel.raeuber+1')]]],
  y_wo4: ['strobele', 'Keiner geht. Das hast du geschworen. Nimm deinen Stock.', [['Komm her.', null, DO('cmd.h_strob3')], ['Schon gut. Ich bin dabei.', '@y_wo3', DO('-strob_gegen', '+strob_seite')]]],
  y_we1: ['weiss', 'Ich hab zugehört, wie immer. Einer von euch hat heute mit dem Amtmann geredet. Ich frag nicht, wer. Ich schau nur, wer jetzt ins Feuer schaut.', [['Ich war es.', '@y_we2', DO('+weiss_ehrlich')], ['Vielleicht war es keiner.', '@y_we3', DO('+weiss_luege')]]],
  y_we2: ['weiss', 'Das ist entweder sehr dumm oder sehr klug. Setz dich neben mich. Von heute an sitzt du immer neben mir.', [['Jawohl.', null, w]]],
  y_we3: ['weiss', 'Vielleicht. Bei den Wölfen ist es einfach, die fressen den, der hinkt. Bei uns muss man erst lange hinsehen.', [['Dann seht lange hin.', null, w]]],
/* ---- Nebenquest: Die Namen der Toten ---- */
  pm1: ['matthias', 'Ich schreibe die Toten auf. Vor einiger Zeit hab ich einen Metzgerknecht begraben, den hier keiner gekannt hat. Auf seinem Kreuz steht: ein Mann.', [['Soll ich fragen, wie er hieß?', '@pm2'], ['Gott sei seiner Seele gnädig.', null]]],
  pm2: ['matthias', 'Wer ihn umgebracht hat, das frag ich dich nicht. Dafür ist die Beichte da. Ich will nur den Namen.', [['Ich hör mich um.', null, { quest: 'namen' }]]],
  pm3: ['strobele', 'Frag mich nach lebendigen Metzgern. Die toten zahlen nichts.', [['Schon gut.', null]]],
  pm4: ['lena', 'Melchior. Er hat es selber gesagt, dreimal, als ob es ihm helfen würde. Und jetzt frag mich nicht, woher ich das weiß.', [['Danke, Lena.', null, DO('+n_veit')]]],
  pm5: ['matthias', 'Melchior. Jetzt kann ich es hinschreiben. Du glaubst nicht, wie schwer ein Blatt ohne Namen ist.', [['Gute Nacht, Herr Pfarrer.', null, { fertig: 'namen' }]]],
/* ---- Nebenquest: Vier Laibe ---- */
  br1: ['liese', 'Brei ohne Milch. Die Mutter sagt, wir betteln nicht. Ich sag auch nichts. Aber vier Laibe Brot, das wäre eine Woche.', [['Ich bring euch Brot.', null, { quest: 'laibe' }], ['Ich hab selber nichts.', null]]],
  br2: ['liese', 'Vier! Der ist noch warm, oder bild ich mir das ein? Ich sag der Mutter, der Pfarrer hat sie geschickt.', [['Sag das.', null, { fertig: 'laibe' }]]]
});
Object.assign(NEBEN.QUESTS, {
  namen: { wer: 'matthias', t: 'Die Namen der Toten', frage: 'Was schreibt Ihr da, Herr Pfarrer?', start: '@pm1', abgabe: 'Er hat Melchior geheißen.', ende: '@pm5', ziel: 'n_veit', lohn: ['rel.bauern+2', 'skill.reden+1'], schritte: (g, s) => s.f.n_veit ? 'Sag Pfarrer Matthias in Mainhardt den Namen.' : 'Frag in den Rotten nach dem toten Metzgerknecht: den Gögelstrobele in Ammertsweiler oder Lena in Hohenstraßen.' },
  laibe: { wer: 'liese', an: 'h_gant', t: 'Vier Laibe', frage: 'Habt ihr genug zu essen?', start: '@br1', abgabe: 'Hier ist Brot.', ende: '@br2', braucht: { brot: 4 }, lohn: ['rel.bauern+2'], schritte: g => g('brot') >= 4 ? 'Bring Liese in Baad die vier Laibe.' : `Besorg vier Laibe Brot (${g('brot')}/4), beim Bäcker oder selbst gebacken.` }
});
NEBEN.EXTRA.push(['strobele', 'Der Metzgerknecht bei Hohenbrach. Wie hieß der?', '@pm3', (h, hat, s) => s.q.namen === 1 && !s.f.n_veit], ['lena', 'Der Metzgerknecht bei Hohenbrach. Wie hieß der?', '@pm4', (h, hat, s) => s.q.namen === 1 && !s.f.n_veit]);

const R = STORY.HRUF, plus = (k, ...l) => { R[k] = [...(R[k] || []), ...l]; };
/* Reihenfolge zählt: strobele 1–5, haas 2–3, eichel 1, lena 1; caspar, weiss, rau, rauin, nwaechter, vogt, kolb ab 0 */
plus('strobele', 'Zwölf Gulden für einen Hals! Dafür steh ich nicht mehr auf.', 'Her mit dem Sack, und dann in den Wald!', 'Da steht einer im Hof.', 'Ein Laib Brot kostet doppelt so viel wie im Frühjahr. Wovon wollt ihr leben, vom Zuhören?', 'Au! Ist ja gut. Nimm es.');
plus('haas', 'Rennt! Zum Waldrand!', 'Geschafft. Alle da? Gut.'); plus('eichel', 'Der Alte kommt. Duck dich.'); plus('lena', 'Teilen wir jetzt, oder erschlagt ihr euch erst?');
plus('caspar', 'Wer große Sachen macht, dem machen sie eine große Leiter.', 'Dann gehörst du jetzt dazu. Gott steh dir bei.'); plus('weiss', 'Die Hand hoch, dass es alle sehen.');
plus('rau', 'Wer ist da? Lasst die Kiste stehen!', 'Zwanzig Jahre. Und dann ein Strich in einem Buch.', 'Bleib stehen! Keinen Schritt weiter.'); plus('nwaechter', 'Halt! Wer schleicht da herum?', 'Diebe! Diebe im Dorf!', 'Sultan, was hast du denn?');
plus('vogt', 'Zum Ersten, zum Zweiten, und zum Dritten. Verkauft.', 'Der Hof geht an den Händler Kolb.'); plus('kolb', 'Ich biete mehr.', 'Behalt es. So viel ist es nicht wert.');
Object.assign(STORY.EVIDENCE, {
  heft:    { t: 'Rechnung der Heiligenpflege', x: '„Gailsbach, von Martini 1767 bis Martini 1768. Verbleiben in der Kiste: 164 Gulden 20 Kreuzer. Georg Rau, Heiligenpfleger.“', q: 'Aus der Kiste in Gailsbach' },
  s_wunde: { t: 'Ein einziger Hieb', x: 'Von vorn und mit einer Axt. Räuber nehmen den Stock, und sie schlagen öfter zu als einmal.', q: 'Der Tote bei Baad' },
  s_beutel: { t: 'Der volle Geldbeutel', x: 'Elf Gulden, unberührt. Daneben ein Verzeichnis: „Kuh, Pflug, Bettzeug, acht Löffel, eine Wiege.“', q: 'Der Tote bei Baad' },
  s_spur:  { t: 'Stiefelspuren im Schnee', x: 'Einer ist hergekommen und langsam wieder weggegangen, nach Osten auf Baad zu. Einmal hat er sich hingesetzt.', q: 'Der Tote bei Baad' },
  s_sohle: { t: 'Eine geflickte Sohle', x: 'Links fehlen zwei Nägel, und die Naht ist von Hand nachgezogen. So flickt keiner, der stiehlt. So flickt einer, der spart.', q: 'Mit dem Blick des Schusters' }
});
Object.assign(STORY.DEDUCTIONS, { keinraub: { a: 's_wunde', b: 's_beutel', st: 'Widerspruch', t: 'Kein Raubmord', x: 'Ein Hieb, und das Geld ist noch da. Hier wollte keiner reich werden.' }, bauer: { a: 's_beutel', b: 's_spur', st: 'Gestützt', t: 'Einer aus Baad', x: 'Das Verzeichnis nennt den Hausrat der Raus, und die Spuren gehen dorthin, wo sie jetzt wohnen.' } });
const HO = STORY.HO; Object.assign(HO, { y_weiss: 'Ihr habt nach mir geschickt.', y_eid: 'Da bin ich.', y_reden: 'Darf ich etwas sagen?', y_haken: 'Der Weiß sagt, du erklärst es mir.', y_schmied: 'Ich brauch einen langen Haken.', y_arbeit: 'Habt Ihr Arbeit für einen Tag?', y_bereit: 'Ich hab den Haken, und ich war im Haus.', y_warn: 'Ein Wort, Bäuerin. Es geht um heute Nacht.', y_da: 'Ich bin so weit.', y_sack: 'Hier ist der Sack.', y_anna: 'Was ist los, Anna?', y_gant: 'Was wird hier verkauft?', y_euch: 'Das hier gehört Euch.', y_frau: 'Frau Rau.', y_baad: 'Die Raus sitzen in Baad und haben nichts.', y_teil: 'Ich will den Anteil zurück. Für die Raus.', y_geld: 'Das ist für Euch.', y_auf: 'Warum rennen alle in den Wald?', y_rau: 'Ihr seid der Rau.', y_weissich: 'Ich weiß, wer den Schreiber erschlagen hat.', y_georg: 'Der Georg kommt nicht heim.', y_wir: 'Sag allen, wir waren es.', y_amt: 'Ihr habt mich rufen lassen.', y_strob: 'Was willst du, Strobele?', y_ihr: 'Und Ihr? Was sagt Ihr?', y_wart: 'Sultan. Ruhig, Sultan.', y_teil2: 'Das ist für Euch. Und mein Teil ist auch dabei.', y_warte: 'Warte.', y_les: 'Ich hab es gelesen.' });
STORY.HISTORY.push(['H1', 'Eine Schwurgemeinschaft', 'Die neuere Forschung beschreibt die Bande als Gemeinschaft mit klarer Ordnung und dem Wirt Weiß an der Spitze. Die Beute soll oft anständig geteilt worden sein, auch mit Leuten, die nicht dabei waren. Weiß habe manchmal auf seinen Teil verzichtet. Was am Feuer geschworen wird, ist im Spiel erfunden.'],
  ['H1', 'Heiligenpfleger und Gant', 'Der Heiligenpfleger verwaltete das Vermögen der Dorfkirche. Seine Jahresrechnungen liefen meist von Martini bis Martini, viele liegen noch heute in den Archiven. Gant hieß die Zwangsversteigerung.'],
  ['H1', 'Die Missernten von 1770 und 1771', 'Nässe und Kälte verdarben in weiten Teilen Deutschlands zwei Ernten hintereinander. Es folgte die schwerste Hungerkrise des Jahrhunderts.'],
  ['H2', 'Was 1769 und 1770 geschah', 'Für diese beiden Jahre sind kaum einzelne Taten datiert, und die Angaben gehen auseinander: Den Mord an zwei Metzgern setzen manche Darstellungen ins Jahr 1768, andere ins Jahr 1769. Das Spiel legt sich nicht fest.'],
  ['F', 'Akt II', 'Die Familie Rau, der Einbruch in Gailsbach, die Gant, der Tote im Schnee, Pfarrer Matthias und der Name Melchior sind erfunden. Den Überfall auf den Landturm bei Übrigshausen gab es, aber erst 1771.']);
STORY.SOURCES.push(['Genealogie Mainhardt: Räuber', 'https://genealogie-mainhardt.de/raeuber'], ['Württembergisch Franken: Aufsatz zu den Räubern im Mainhardter Wald', 'https://journals.wlb-stuttgart.de/index.php/wfr/article/download/5431/5367'], ['Stuttgarter Zeitung: Die Räuber vom Mainhardter Wald', 'https://www.stuttgarter-zeitung.de/inhalt.spektakulaere-ueberfaelle-vor-250-jahren-die-raeuber-vom-mainhardter-wald.586e0e12-db8b-4804-9d7c-613655efecd9.html'], ['Hohenlohe-Zentralarchiv: Eschelbacher Heiligenrechnung 1747/48', 'https://www.archivportal-d.de/item/SQCBM2RFMGZGEYB5HEF7B2JZCL7SW55K'], ['Deutsches Historisches Museum: Brot und Hungerprotest', 'https://www.dhm.de/archiv/ausstellungen/streik/html/brot1.html']);
})();
