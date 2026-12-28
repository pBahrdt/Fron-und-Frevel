/* FRON & FREVEL – Akt I: Der Wald hat Augen (Herbst und Winter 1768). Personen, Gespräche und Belege; den Ablauf steuert haupt.js.
   H1 sind Weiß, Haas, Eisenmann, Eichel, Wieland, die drei Rotten und der Ablauf des Überfalls an der Cröffelbacher Steige. Jedes Wort und jeder Auftrag ist erfunden. */
(() => {
Object.assign(STORY.PEOPLE, {
  eichel:  { name: 'Johann Adam Eichel, „Mausfänger“', klasse: 'H1', rolle: 'Mäusefänger aus Kreuzle bei Neuhütten', akte: 'Fing Mäuse und Ratten auf den Höfen. 1772 verhaftet, 1773 in Maienfels mit dem Schwert hingerichtet. Was er im Spiel sagt und tut, ist erfunden.' },
  strobele:{ name: 'Conrad Wieland, „Gögelstrobele“', klasse: 'H1', rolle: 'Kopf der Gögelhöfer Rotte', akte: 'Eine neuere Darstellung nennt ihn als Anführer der Rotte um den Gögelhof, eines Familienverbands. Sein Auftreten im Spiel ist erfunden.' },
  lena:    { name: 'Lena vom Fuchsschwanz', klasse: 'F', rolle: 'Witwe eines Salzträgers', akte: 'Erfundene Figur. Die Fuchsschwänzer Rotte ist belegt, ebenso die Salzträger aus dem Wald. Frauen nennen die Listen kaum, dabei gewesen sein werden sie.' },
  lenz:    { name: 'Herr Lenz', klasse: 'F', rolle: 'Tuchhändler aus Nürnberg', akte: 'Reist mit der Post und redet, wenn er trinkt.' },
  joerg:   { name: 'Jörg, der Fuhrmann', klasse: 'F', rolle: 'Annas Onkel', akte: 'Fährt Salz von Hall nach Westen, seit er ein Pferd halten kann.' },
  stoffel: { name: 'Stoffel', klasse: 'F', rolle: 'Knecht vom Schollenhof', akte: 'Erfundene Figur. Dass Räuber im Turm saßen und schwiegen, ist belegt, wenn auch erst 1772.' },
  reichenbach: { name: 'Friedrich von Reichenbach', klasse: 'F', rolle: 'Amtmann in Pfedelbach', akte: 'Erfundene Figur. Will Ordnung, nicht Rache. Schreibt alles selbst auf, weil er seinen Schreibern nicht traut.' },
  salztr:  { name: 'Ein Salzträger', klasse: 'F', rolle: 'aus Weihenbronn', akte: 'Dass ein zufällig vorbeikommender Salzträger aus Weihenbronn beim Überfall mithelfen musste, ist überliefert. Sein Name nicht.' },
  stecher: { name: 'Johann Stecher', klasse: 'H1', rolle: 'Postillon', akte: 'Fuhr die Kutsche, die an der Cröffelbacher Steige überfallen wurde. Er wehrte sich nicht. Seine Worte im Spiel sind erfunden.' },
  roesch:  { name: 'Eva Rösch', klasse: 'F', rolle: 'Bäuerin in Geißelhardt', akte: 'Drei Kinder, ein kranker Mann und eine Kuh.' },
  hannes:  { name: 'Der alte Hannes', klasse: 'F', rolle: 'Trinker am Neuwirtshaus', akte: 'War einmal Soldat. Sagt er.' }
});
const still = (t, a) => ({ entry: [['', 'a']], a: [t, [[a || 'Weiter.', null]]] });
Object.assign(STORY.DIALOG, {
  eichel: still('Leise. Unter der Diele sitzt eine und hört uns zu.', 'Ich geh schon.'), strobele: still('Auf dem Gögelhof grüßt man zuerst.', 'Grüß Gott.'), lena: still('Wenn du nichts zu tun hast, trag Wasser.', 'Ein andermal.'),
  lenz: still('Schönes Tuch hab ich dabei. Leider nicht für deinen Beutel.', 'Schon gut.'), joerg: still('Mir tut jeder Knochen weh, und die Suppe ist auch dünn.', 'Gute Besserung.'), stoffel: still('Red leiser.', 'Ich bin schon weg.'),
  reichenbach: still('Ich habe Zeit. Du vermutlich nicht.', 'Guten Abend.'), salztr: still('Ich trag nur Salz.', 'Geh weiter.'), stecher: still('Ich hab Frau und Kinder.', 'Bleib ruhig.'),
  roesch: still('Drei Mäuler und eine Kuh. Rechne selber.', 'Behüt Euch Gott.'), hannes: still('Bei Roßbach bin ich gelaufen. Alle sind gelaufen.', 'Glaub ich dir.')
});
for (const k of ['eichel','strobele','lena','lenz','joerg','stoffel','reichenbach','salztr','stecher','roesch','hannes']) STORY.DAY2[k] = [['', STORY.DIALOG[k].a[0]]];

const K = NEBEN.KNOTEN, w = { do: ['cmd.h_weiter'] }, W = (...e) => ({ do: [...e, 'cmd.h_weiter'] });
Object.assign(K, {
/* ---- Der Krug des Wirts ---- */
  h_spitz1: ['vogt', 'Fünf Gulden hast du bekommen, und gefunden haben wir im Moos drei Strohsäcke und einen Hinkenden. Das Amt will mehr für sein Geld.', [['Was denn noch?', '@h_spitz2']]],
  h_spitz2: ['vogt', 'Der Wirt vom Waspenhof hört alles. Ich will wissen, was er damit macht. Geh zu ihm, tu ihm einen Gefallen, und danach erzählst du mir davon.', [['Ich geh zu ihm.', null, W('+spitzel', 'rel.obrigkeit+1')], ['Und wenn ich nicht will?', '@h_spitz3']]],
  h_spitz3: ['vogt', 'Dann erfährt der Wald, wer geredet hat. Vom Amt, mit Siegel.', [['Ich hab verstanden.', null, W('+spitzel')]]],
  h_krug1: ['weiss', 'Du hast den Mund gehalten, als es darauf ankam. Setz dich her. Ich hab eine Arbeit für dich, bei der man sitzt.', [['Was für eine Arbeit?', '@h_krug2']]],
  h_krug1b: ['weiss', 'Einer hat dem Amt das Lager verraten. Alle sagen, du warst es. Ich sag: Zeig mir das Gegenteil.', [['Und wie?', '@h_krug2']]],
  h_krug2: ['weiss', 'Um fünf hält in Mainhardt die Post aus Hall. Ein Tuchhändler steigt aus, Lenz heißt er. Er trinkt gern, und dann redet er gern.', [['Und ich soll zuhören.', '@h_krug3'], ['Warum fragt Ihr ihn nicht selbst?', '@h_krug4']]],
  h_krug4: ['weiss', 'Weil mich jeder kennt. Dich sieht keiner an. Das ist mehr wert als Geld.', [['Also hör ich zu.', '@h_krug3']]],
  h_krug3: ['weiss', 'Bleib in seiner Nähe und rühr dich nicht. Ich will wissen, wann er weiterfährt und was er bei sich hat.', [['Ich geh hin.', null, w]]],
  h_lenz1: ['lenz', 'Kennen wir uns?', [['Fahrt nicht vor der Post. Fahrt mit ihr.', '@h_lenz2', { do: ['+lenz_gewarnt', 'rel.haendler+1'] }], ['Nein. Verzeihung.', null]]],
  h_lenz2: ['lenz', 'Und woher weißt du das? Nein, sag es nicht. Vergelt es dir Gott, Bub.', [['Gute Reise.', null]]],
  h_ber1: ['weiss', 'Und? Was erzählt man sich in Mainhardt?', [['Dreihundert Gulden. Am Donnerstag, noch vor der Post.', '@h_ber2', { do: ['+lenz_verraten', 'rel.raeuber+2'] }], ['Der hat nichts. Alles auf Borg gekauft.', '@h_ber3', { do: ['+lenz_gelogen'] }]]],
  h_ber2: ['weiss', 'Siehst du, so einfach geht das. Hier, zwei Gulden. Du hast nichts gestohlen. Du hast nur zugehört.', [['Nur zugehört.', null, W('fl+2')]]],
  h_ber3: ['weiss', 'Auf Borg. So, so. In seinem Mantel hat es geklimpert, sagt meine Magd. Vielleicht hört sie schlecht.', [['Vielleicht.', null, W('rel.raeuber-1')]]],
  h_mel1: ['vogt', 'Und? Was treibt der Wirt?', [['Er horcht Reisende aus.', '@h_mel2', { do: ['+vogt_weiss', '-vogt_wartet', 'fl+1', 'rel.obrigkeit+2'] }], ['Er schenkt Bier aus.', '@h_mel3', { do: ['-vogt_wartet', 'rel.obrigkeit-1'] }]]],
  h_mel2: ['vogt', 'Das schreib ich auf. Noch nützt es mir nichts, ein Wirt darf neugierig sein. Bring mir einen Namen.', [['Ich hör mich um.', null]]],
  h_mel3: ['vogt', 'Bier. Dafür bezahlt dich das Amt nicht. Überleg dir das nächste Mal gut, was du siehst.', [['Jawohl.', null]]],
/* ---- Drei Rotten ---- */
  h_rot1: ['haas', 'Dem Lenz haben sie am Donnerstag die dreihundert Gulden abgenommen, sauber, ohne einen Schlag. Der Alte ist zufrieden mit dir.', [['Und der Lenz?', '@h_rot1d'], ['Was kommt jetzt?', '@h_rot2']]],
  h_rot1d: ['haas', 'Sitzt in Heilbronn und weint in sein Tuch. Komm, fang mir nicht so an.', [['Was kommt jetzt?', '@h_rot2']]],
  h_rot1b: ['haas', 'Der Lenz ist mit der Post gefahren, mit vier Mann drauf. Irgendwer muss ihm etwas gesagt haben. Du nicht, oder?', [['Ich nicht.', '@h_rot2'], ['Doch. Ich.', '@h_rot1e', { do: ['+haas_ehrlich'] }]]],
  h_rot1e: ['haas', 'Du bist nicht gescheit. Sag das nie wieder laut. Und schon gar nicht dem Weiß.', [['Was kommt jetzt?', '@h_rot2']]],
  h_rot1c: ['haas', 'Der Weiß sagt, du hörst schlecht. Er sagt es so, wie er sonst sagt, dass ein Hund beißt. Pass auf dich auf.', [['Was kommt jetzt?', '@h_rot2']]],
  h_rot2: ['haas', 'Jetzt lernst du die anderen kennen. Drei Rotten sind wir, und keine traut der anderen. Du trägst ihnen eine Nachricht.', [['Warum gerade ich?', '@h_rot3'], ['Wie heißt die Nachricht?', '@h_rot4']]],
  h_rot3: ['haas', 'Weil dich noch keiner kennt. Schickt man einen von uns, fragt jeder gleich, was dahintersteckt.', [['Und wie heißt die Nachricht?', '@h_rot4']]],
  h_rot4: ['haas', 'In der Nacht auf Martini, im Kohlwald hinter dem Fuchsschwanz. Sag es dem Gögelstrobele, dem Mausfänger in Neuhütten und der Lena. Und keine Namen, nie. Wir rufen uns nur mit dem, was hängen bleibt. Wie sollen sie dich rufen?', [['Den Stillen.', '@h_rot5', { do: ['+n_stille'] }], ['Den Häusler.', '@h_rot5', { do: ['+n_haeusler'] }], ['Den Raben.', '@h_rot5', { do: ['+n_rabe'] }]]],
  h_rot5: ['haas', 'Passt. Jetzt kannst du ihn nicht mehr ablegen. So ist das bei uns.', [['Ich geh.', null, w]]],
  h_str1: ['strobele', 'Wer schickt dich?', [['Der Göckelbub. In der Nacht auf Martini, im Kohlwald.', '@h_str2']]],
  h_str2: ['strobele', 'An Martini hat jeder Zins im Sack, der Bauer und der Amtmann. Sag ihm, wir kommen. Und sag ihm, für weniger als zwanzig Gulden steh ich nicht vom Ofen auf.', [['Ich sag es ihm.', '@h_str3']]],
  h_str3: ['strobele', 'Du bist der Bub von der Käthe. Dein Vater hat im Aufstand neben meinem gestanden. Genützt hat es keinem von beiden.', [['Das hat mir keiner erzählt.', null, { do: ['+rot_a', '+vater', 'cmd.h_pruef'] }]]],
  h_eich1: ['eichel', 'Bleib stehen, sonst läuft sie weg. So, jetzt ist sie weg. Eine Ratte, so groß wie ein Dachs. Was willst du?', [['In der Nacht auf Martini, im Kohlwald.', '@h_eich2']]],
  h_eich2: ['eichel', 'Martini also. Aber erst will ich sehen, was sie mir da schicken. Nimm deinen Stock und zeig mir, wie du stehst.', [['Dann komm her.', null, { do: ['cmd.h_probe'] }], ['Ich bin nicht zum Raufen da.', '@h_eich3']]],
  h_eich3: ['eichel', 'Zum Raufen ist keiner da. Und dann ist auf einmal Nacht, und einer steht vor dir. Also?', [['Dann komm her.', null, { do: ['cmd.h_probe'] }]]],
  h_eich4: ['eichel', 'Au! Ist gut, ist gut. Du stehst wie ein Zaunpfahl, und so schlägst du auch zu. Wir kommen an Martini.', [['Bis dahin.', null, { do: ['+rot_n', 'rel.raeuber+1', 'cmd.h_pruef'] }]]],
  h_eich5: ['eichel', 'Fallen kannst du schön. Aber du stehst wieder auf, und das ist die Hauptsache. Wir kommen an Martini.', [['Bis dahin.', null, { do: ['+rot_n', 'cmd.h_pruef'] }]]],
  h_len1: ['lena', 'Noch einer, der von Martini redet. Weißt du, was ich an Martini mach? Zins zahlen. Für ein Haus, in das es hineinregnet.', [['Kommt ihr in den Kohlwald?', '@h_len2'], ['Warum machst du da mit?', '@h_len3']]],
  h_len2: ['lena', 'Wir kommen. Einer muss ja aufpassen, dass ihr euch beim Teilen nicht erschlagt.', [['Ich richte es aus.', null, { do: ['+rot_f', 'cmd.h_pruef'] }]]],
  h_len3: ['lena', 'Mein Mann hat Salz getragen, bis er umgefallen ist. Von Hall bis an den Neckar, einen Zentner auf dem Buckel, für ein paar Kreuzer. Den Rest von seinem Lohn hol ich mir jetzt.', [['Kommt ihr in den Kohlwald?', '@h_len2']]],
  h_rot6: ['haas', 'Alle drei? An einem Tag? Und der Mausfänger hat dich verprügelt? Dann mag er dich. Mich hat er in den Bach geworfen.', [['Bis Martini also.', null, W('fl+1', 'rel.raeuber+1')]]],
/* ---- Das leere Fuhrwerk ---- */
  h_fuh1: ['anna', 'Jakob, mein Onkel ist weg. Er hat am Montag in Hall Salz geladen und ist nie in Mainhardt angekommen. Alle sagen, ihr wart es.', [['Wir?', '@h_fuh2'], ['Welcher Weg?', '@h_fuh3']]],
  h_fuh2: ['anna', 'Red nicht so. Ich trag die Nachrichten. Ich weiß, wer am Abend wohin geht.', [['Ich war es nicht. Und ich finde ihn.', '@h_fuh3']]],
  h_fuh3: ['anna', 'Frag am Schlagbaum bei Bubenorbis, ob er durchgekommen ist. Der Zöllner vergisst kein Rad, das ihm Geld gebracht hat.', [['Ich geh hin.', null, w]]],
  h_fuz1: ['zoller', 'Der Fuhrmann mit dem Schimmel? Montagabend, kurz bevor ich zugemacht hab. Und eine halbe Stunde später noch einer, zu Fuß und in Eile.', [['Wie hat der ausgesehen?', '@h_fuz2']]],
  h_fuz2: ['zoller', 'Stiefel hat er gehabt. Gute Stiefel, wie sie das Amt ausgibt. Mehr hab ich nicht gesehen, und mehr sag ich auch nicht.', [['Das reicht schon.', null, w]]],
  h_joe1: ['joerg', 'Nicht schlagen! Nimm das Salz und lass mir das Pferd!', [['Anna schickt mich.', '@h_joe2']]],
  h_joe2: ['joerg', 'Die Anna. Gott sei Dank. Der Bopp war es, der Amtsknecht. Er wollte mein Geld für den Kolb, wegen alter Schulden. Dann ist der Wagen gekippt, und er ist gerannt.', [['Der Kolb lässt das Amt für sich eintreiben?', '@h_joe3']]],
  h_joe3: ['joerg', 'Und ins Buch schreiben sie, es waren die Räuber. Wer fragt da schon nach?', [['Ich frag nach. Jetzt bring ich Euch heim.', null, W('e+a_joerg')]]],
  h_fue1: ['vogt', 'Ein Knopf vom Amtsrock. Und ein Fuhrmann, der Prügel bekommen hat. Du weißt, was du da sagst?', [['Ich weiß es.', '@h_fue2', { do: ['+bopp_angezeigt', 'rel.obrigkeit+1', 'rel.bauern+2'] }], ['Vergesst es.', null]]],
  h_fue2: ['vogt', 'Dann kommt der Bopp vor den Amtmann. Und du kommst mit, falls es nicht stimmt.', [['Es stimmt.', null, w]]],
  h_fuk1: ['kolb', 'Was willst du schon wieder?', [['Zehn Gulden, und ich hab diesen Knopf nie gefunden.', '@h_fuk2', { do: ['+kolb_erpresst', 'fl+6', 'rel.haendler-2'] }], ['Nichts.', null]]],
  h_fuk2: ['kolb', 'Sechs. Mehr hab ich nicht da. Und wenn du damit zum Amt gehst, dann kauf ich eben noch einen Amtsknecht.', [['Ich hab keinen Knopf gesehen.', null, w]]],
  h_fuw1: ['weiss', 'Zeig her. Schön blank. Den behältst du. Ein Amtsknecht, der etwas zu verlieren hat, der ist eines Tages Gold wert.', [['Dann warten wir.', null, W('+bopp_hand', 'rel.raeuber+1')], ['Das will ich mir noch überlegen.', null]]],
  h_fuh9: ['anna', 'Er liegt bei uns in der Kammer und schimpft über die Suppe. Also wird er wieder. Danke, Jakob. Ich hätte dich nicht so anschauen dürfen.', [['Doch. Schau ruhig genau hin.', null, W('+anna_nah', 'rel.bauern+1')], ['Schon vergessen.', null, W('rel.bauern+1')]]],
/* ---- Die Nacht an der Steige ---- */
  h_ste1: ['caspar', 'Setz dich her zum Feuer. Du willst wissen, wie man eine Post anhält? Dann hör zu. Es war im Mai, an der Cröffelbacher Steige.', [['Erzähl.', '@h_ste2']]],
  h_ste2: ['caspar', 'Einunddreißig Mann, von Michelfeld aus zu Fuß, die meisten barfuß. Um Mitternacht lagen wir im Graben. Mach die Augen zu, dann siehst du es.', [['Ich seh es.', null, { do: ['cmd.h_rueck'] }]]],
  h_sal1: ['salztr', 'Ich hab nichts gesehen. Ich trag nur Salz.', [['Dann trag jetzt das hier. Bis in den Wald.', '@h_sal2', { do: ['+steige_hart'] }], ['Halt das Licht. Mehr verlangt keiner von dir.', '@h_sal3', { do: ['+steige_mild'] }]]],
  h_sal2: ['salztr', 'Herr Jesus. Und wenn mich einer fragt?', [['Dann hast du nichts gesehen.', null, w]]],
  h_sal3: ['salztr', 'Meine Hand zittert. Schaut nicht hin, dann geht es.', [['Gleich ist es vorbei.', null, w]]],
  h_ste3: ['caspar', 'Mit einer Säge haben wir die Kästen aufgemacht, mit einer Pflugsäge. Dreihundertsiebzig Gulden. Für jeden blieben zwölf. Dafür gibt man den Hals nicht her, sollte man meinen.', [['Und warum tut ihr es trotzdem?', '@h_ste4']]],
  h_ste4: ['caspar', 'Weil zwölf Gulden ein Winter sind. Und weil es warm war im Bauch, eine Nacht lang. Dafür bin ich eigentlich zu alt.', [['Und was wird heute beschlossen?', '@h_ste5']]],
  h_ste5: ['caspar', 'Nichts. Die einen wollen größere Wagen, die anderen wollen leben. Und einer fehlt. Der Stoffel vom Schollenhof ist seit Allerheiligen nicht mehr gesehen worden. Red mit dem Göckelbub.', [['Das mach ich.', null, w]]],
/* ---- Der Turm von Pfedelbach ---- */
  h_tur1: ['haas', 'Der Stoffel ist mein Freund. Entweder liegt er irgendwo im Schnee, oder er sitzt. Wenn er sitzt, wird er gefragt. Und wenn er gefragt wird, redet er irgendwann.', [['Ich such ihn.', '@h_tur2']]],
  h_tur2: ['haas', 'Fang auf dem Schollenhof an, hinter Ammertsweiler. Er hat dort im Schuppen geschlafen. Und Jakob, wenn er sitzt, dann hol ihn heraus. Oder sorg dafür, dass er nicht reden muss. Nein. Vergiss das Letzte.', [['Ich hol ihn heraus.', null, w]]],
  h_sto1: ['stoffel', 'Wer ist da? Jakob? Sie haben nichts aus mir herausgebracht. Noch nicht.', [['Wer hat dich verraten?', '@h_sto2'], ['Ich mach dir auf.', '@h_sto3'], ['Ich kann dich nicht holen, Stoffel.', '@h_sto4']]],
  h_sto2: ['stoffel', 'Keiner. Ich hab mit einem Silberlöffel bezahlt, und da war ein Wappen drauf. So dumm bin ich.', [['Ich mach dir auf.', '@h_sto3'], ['Ich kann dich nicht holen, Stoffel.', '@h_sto4']]],
  h_sto3: ['stoffel', 'Der Riegel sitzt auf deiner Seite. Aber langsam, der schreit wie eine Sau.', [['Bleib hinter der Tür.', null, W('+stoffel_riegel')]]],
  h_sto4: ['stoffel', 'Dann sag meiner Mutter, ich bin nach Straßburg gegangen. Und dem Göckelbub sagst du, ich halt den Mund, so lang ich kann.', [['Das sag ich ihnen.', null, W('+stoffel_bleibt', 'rel.raeuber-1')]]],
  h_sto5: ['stoffel', 'Ich geh nicht zurück. Ich geh, bis keiner mehr so redet wie wir. Vergelt es dir Gott.', [['Lauf.', null, W('+stoffel_frei', 'rel.raeuber+2')]]],
  h_rei1: ['reichenbach', 'Guten Abend. Um diese Stunde kommt selten jemand freiwillig in dieses Schloss. Friedrich von Reichenbach, Amtmann. Und du bist der Jakob.', [['Woher wisst Ihr das?', '@h_rei2']]],
  h_rei2: ['reichenbach', 'Ich lese, was meine Knechte schreiben. Sie schreiben schlecht, aber sie schreiben viel. Ich weiß, dass du hier warst. Ich weiß nur noch nicht, für wen.', [['Für niemanden.', '@h_rei3', { do: ['+amt_schweigt'] }], ['Für seine Mutter.', '@h_rei3', { do: ['+amt_mutter', 'skill.reden+1'] }], ['Was wäre es Euch wert?', '@h_rei4', { do: ['+amt_offen', 'rel.obrigkeit+1'] }]]],
  h_rei3: ['reichenbach', 'Das ist eine gute Antwort. Ich glaube sie nicht, aber sie ist gut. Geh heim. Im Frühjahr sehen wir uns wieder, und dann weiß ich mehr als heute.', [['Gute Nacht, Herr Amtmann.', null, w]]],
  h_rei4: ['reichenbach', 'Mir? Eine ruhige Straße. Dir? Vielleicht den Kopf. Denk den Winter über nach. Im Frühjahr sehen wir uns wieder.', [['Gute Nacht, Herr Amtmann.', null, w]]],
/* ---- Nebenquest: Die letzte Kuh ---- */
  kuh1: ['roesch', 'Morgen holen sie die Kuh. Drei Gulden bin ich dem Amt schuldig, und die Kuh ist sieben wert. Die gibt es nicht zurück, was übrig bleibt.', [['Kann ich etwas tun?', '@kuh2'], ['Das tut mir leid.', null]]],
  kuh2: ['roesch', 'Red mit dem Vogt. Oder zahl. Oder mach, dass sie nicht da ist, wenn sie kommen. Mir ist alles recht, was nicht Hunger heißt.', [['Ich überleg mir etwas.', null, { quest: 'kuh' }]]],
  kuh3: ['vogt', 'Die Röschin. Drei Gulden sind drei Gulden. Wenn ich bei einer wegschaue, stehen morgen zwanzig da.', [['Hier sind die drei Gulden.', '@kuh4', { do: ['fl-3', '+kuh_bezahlt', '+kuh_los', 'rel.bauern+2', 'rel.obrigkeit+1'] }], ['Schreibt sie auf Martini im nächsten Jahr.', '@kuh5']]],
  kuh4: ['vogt', 'Von dir? Nun gut. Geld hat keinen Namen. Die Kuh bleibt im Stall.', [['Danke.', null]]],
  kuh5: ['vogt', 'Und warum sollte ich?', [['Weil eine Bäuerin mit Kuh nächstes Jahr zahlt und eine ohne nie mehr.', '@kuh6', { do: ['+kuh_redet', '+kuh_los', 'rel.bauern+2', 'skill.reden+1'], wenn: (hat, s) => s.skill.reden >= 2 }], ['Schon gut.', null]]],
  kuh6: ['vogt', 'Du rechnest besser als mein Schreiber. Ein Jahr. Aber dann bringst du mir das Geld, nicht sie.', [['Abgemacht.', null]]],
  kuh7: ['roesch', 'Sie steht noch da. Ich hab die ganze Nacht nicht geschlafen, und sie hat gekaut. Nimm den Krug Milch, Bub. Und einen Laib dazu.', [['Vergelt es Euch Gott.', null, { fertig: 'kuh', gib: { milch: 1, brot: 1 } }]]],
/* ---- Nebenquest: Ein Glas zu viel ---- */
  glas_1: ['hannes', 'Den Hauptmann? Den kenn ich. Persönlich! Aber mit trockenem Hals fällt mir der Name nicht ein.', [['Was trinkst du?', '@glas_2'], ['Dann eben nicht.', null]]],
  glas_2: ['hannes', 'Wein. Kein Bier, Bier hab ich selber. Einen Krug Wein, und du hörst Sachen, da legst du die Ohren an.', [['Ich bring dir einen.', null, { quest: 'krug' }], ['Trink Wasser.', null]]],
  glas_3: ['hannes', 'Ah. Also, der Hauptmann ist sieben Fuß groß, hat ein Auge und reitet auf einem Bock. Nein, warte, das war ein anderer. Der Hauptmann schenkt aus. Verstehst du? Er schenkt aus und schreibt nichts auf.', [['Wer hat dir das erzählt?', '@glas_4']]],
  glas_4: ['hannes', 'Der Schöll fragt mich das auch immer. Jeden Samstag, und jeden Samstag krieg ich vier Kreuzer. Ich sag ihm jedes Mal einen anderen.', [['Sag ihm weiter jedes Mal einen anderen. Hier, ein Gulden.', null, { fertig: 'krug', do: ['fl-1', '+hannes_still', 'rel.raeuber+2'] }], ['Sag ihm die Wahrheit.', null, { fertig: 'krug', do: ['+hannes_redet', 'rel.obrigkeit+2', 'rel.raeuber-1'] }], ['Schlaf dich aus, Hannes.', null, { fertig: 'krug' }]]]
});
Object.assign(NEBEN.QUESTS, {
  kuh: { wer: 'roesch', t: 'Die letzte Kuh', frage: 'Was ist mit der Kuh?', start: '@kuh1', abgabe: 'Die Kuh bleibt bei Euch.', ende: '@kuh7', ziel: 'kuh_los', lohn: ['rel.bauern+1'], schritte: (g, s) => s.f.kuh_los ? 'Sag Eva Rösch in Geißelhardt, dass die Kuh bleibt.' : 'Rede mit dem Amtsvogt in Mainhardt über die Schulden der Röschin. Drei Gulden oder gute Worte.' },
  krug: { wer: 'hannes', t: 'Ein Glas zu viel', frage: 'Man sagt, du kennst den Hauptmann.', start: '@glas_1', abgabe: 'Hier ist dein Wein.', ende: '@glas_3', braucht: { wein: 1 }, lohn: ['skill.reden+1'], schritte: g => g('wein') ? 'Bring dem alten Hannes am Neuwirtshaus den Wein.' : 'Kauf einen Krug Wein, am billigsten in Öhringen.' }
});
NEBEN.EXTRA.push(['vogt', 'Es geht um die Kuh der Röschin.', '@kuh3', (h, hat, s) => s.q.kuh === 1 && !s.f.kuh_los]);
/* Kurze Rufe und Sätze ohne Gespräch */
const RUF = STORY.HRUF = {
  lenz: ['Noch einen Krug, Frau Wirtin. Auf die Straße, die mich nicht umgebracht hat!', 'Am Donnerstag muss ich in Heilbronn sein. Dreihundert Gulden, und kein Amtmann gibt mir einen Mann mit.', 'Also fahr ich früh, noch vor der Post. So zeitig steht kein Räuber auf.', 'Was starrst du mich so an, Bursche?'],
  stecher: ['Halt! Um Gottes willen, ich hab nur Briefe!', 'Nehmt es. Nehmt alles. Ich hab euch nicht gesehen.'],
  strobele: ['Runter vom Pferd, Schwager. Und die Hände zeigen.'], haas: ['Still. Ich hör die Räder.', 'Jetzt!'], eichel: ['Die Säge her. Hinten, der Kasten.'],
  wache: ['Halt! Wer da?', 'Da ist doch einer. Lichter her!'], joerg: ['Ist da wer? Ich hab ein Messer!'], lena: ['Kommt her, sonst fängt der Alte ohne euch an.']
};
Object.assign(STORY.EVIDENCE, {
  salzsack: { t: 'Ein aufgerissener Salzsack', x: 'Er liegt zwanzig Schritt neben der Straße. Wer rauben will, nimmt das Salz mit. Hier wollte einer nur, dass es nach Raub aussieht.', q: 'Fund im Wald bei Bubenorbis' },
  knopf:   { t: 'Ein Knopf vom Amtsrock', x: 'Blank geputzt, mit abgerissenem Faden. Solche Knöpfe tragen nur die Knechte des Amts.', q: 'Fund im Wald bei Bubenorbis' },
  a_joerg: { t: 'Aussage des Fuhrmanns', x: '„Der Bopp war es. Er wollte mein Geld für den Kolb.“', q: 'Jörg, Fuhrmann' },
  ladung:  { t: 'Eine Vorladung', x: '„… hat sich zu Allerheiligen vor dem Amt in Pfedelbach einzufinden.“ Darunter ein Kreuz statt eines Namens.', q: 'Schuppen auf dem Schollenhof' },
  steige:  { t: 'Die Nacht an der Steige', x: '15. Mai 1768: 31 Männer, der Postillon Johann Stecher, mit einer Säge geöffnete Postkästen, rund 370 Gulden Beute.', q: 'Erzählung des Wiedecaspar' }
});
Object.assign(STORY.DEDUCTIONS, { amtsraub: { a: 'knopf', b: 'a_joerg', st: 'Gestützt', t: 'Das Amt raubt mit', x: 'Knopf und Aussage passen zusammen. Bopp treibt für Kolb Schulden ein und schiebt es auf die Räuber.' }, schein: { a: 'salzsack', b: 'knopf', st: 'Widerspruch', t: 'Kein Raub', x: 'Das Salz blieb liegen, der Fuhrmann ist weg. Räuber hätten es umgekehrt gemacht.' } });
STORY.HISTORY.push(['H1', 'Drei Rotten und ihre Spitznamen', 'Die Räuber riefen sich untereinander nur mit Spitznamen. Überliefert sind unter anderem Mausfänger, Göckelbub und Gögelstrobele. Ihre Überfälle machten sie meist weit weg von daheim, in der „Fuchsmanier“.'],
  ['H1', 'Wie der Überfall ablief', 'An der Cröffelbacher Steige überwältigten drei Männer um Mitternacht den Postillon Johann Stecher. Die Kutsche kam in den Wald, die Postkästen öffnete man mit einer Pflugsäge. Ein Salzträger aus Weihenbronn, der zufällig vorbeikam, musste helfen. Die Angaben zur Beute gehen auseinander, meist sind es 370 bis 400 Gulden.'],
  ['F', 'Akt I', 'Lenz, Jörg, Lena, Stoffel, der Amtmann von Reichenbach, Eva Rösch und Hannes sind erfunden. Ebenso alle Aufträge, das Treffen im Kohlwald und der Gefangene im Turm von Pfedelbach.']);
STORY.SOURCES.push(['Beschreibung des Oberamts Weinsberg (1861), Mainhardt', 'https://de.wikisource.org/wiki/Beschreibung_des_Oberamts_Weinsberg/Kapitel_B_19'], ['Beschreibung des Oberamts Weinsberg (1861), Ammertsweiler', 'https://de.wikisource.org/wiki/Beschreibung_des_Oberamts_Weinsberg/Kapitel_B_3'], ['Naturscheck Frühling 2013: Die Räuber vom Mainhardter Wald', 'http://kompassmedia.de/naturscheckmagazin_raeuber_mainhardter_wald.pdf'], ['Wikipedia: Räuber vom Mainhardter Wald', 'https://de.wikipedia.org/wiki/R%C3%A4uber_vom_Mainhardter_Wald'], ['W.-G. Fleck: Das Schloß Pfedelbach', 'https://journals.wlb-stuttgart.de/index.php/wfr/article/download/7467/7353/13850']);
/* Was Jakob sagt, um ein Gespräch zu beginnen */
const HO = STORY.HO = { ruf: 'Ihr habt mich rufen lassen.', wirt: 'Ihr wolltet mich sprechen?', gehoert: 'Ich hab ihm zugehört.', warnen: 'Ein Wort, Herr.', vogt: 'Ich hab etwas über den Wirt.', haas1: 'Der Alte schickt mich zu dir.', bote: 'Ich hab eine Nachricht.', zurueck: 'Sie wissen Bescheid. Alle drei.', anna1: 'Du siehst blass aus, Anna.', zoll: 'Ist hier ein Fuhrmann durchgekommen?', joerg: 'Bist du der Jörg?', knopf: 'Schaut Euch diesen Knopf an.', heim: 'Wie geht es deinem Onkel?', caspar: 'Ist hier noch Platz?', salz: 'Bleib stehen.', caspar2: 'Und dann?', stoffel: 'Der Caspar sagt, der Stoffel ist fort.' };
/* Frohnfalls und Amtsstube */
Object.assign(STORY.PEOPLE, { wuestb: { name: 'Bauer Wüst', klasse: 'F', rolle: 'Hofbauer in Frohnfalls', akte: 'Der Hof der Familie Wüst in Frohnfalls steht nach Angabe aus dem Kirchenbuch seit 1584. Die Menschen im Spiel sind erfunden.' }, wuestf: { name: 'Bäuerin Wüst', klasse: 'F', rolle: 'auf dem Hof in Frohnfalls', akte: 'Erfundene Figur.' }, ahn: { name: 'Der alte Wüst', klasse: 'F', rolle: 'sitzt auf der Ofenbank', akte: 'Erfundene Figur.' }, schreiber: { name: 'Der Amtsschreiber', klasse: 'F', rolle: 'Amtsstube im Schlössle', akte: 'Erfundene Figur. Mainhardt wurde seit 1728 von einem Amtmann verwaltet, der im Schlössle wohnte.' } });
Object.assign(STORY.DIALOG, {
  wuestb: { entry: [['', 'a']], a: ['Grüß Gott. Du bist von drüben, vom Gögelhof. Was treibt dich bis nach Frohnfalls?', [['Wie lange sitzt ihr schon hier?', 'b'], ['Darf ich vom Obst nehmen?', 'c'], ['Nur der Weg.', null]]], b: ['Unser Name steht seit 1584 im Kirchenbuch. Älter ist hier bloß die Quelle. Die läuft auch im trockensten Sommer.', [['Darf ich vom Obst nehmen?', 'c'], ['Behüt Euch Gott.', null]]], c: ['Was am Boden liegt, gehört dem, der sich bückt. Nur die Leiter lässt du stehen, und die Zwetschgen hinterm Garten lässt du der Bäuerin.', [['Vergelt es Euch Gott.', null, { do: ['+obst_erlaubt'] }]]] },
  wuestf: { entry: [['', 'a']], a: ['Schuhe abputzen, ich hab eben gekehrt. Und mach die Tür zu, die Wärme kostet Holz.', [['Wie viele wohnen hier?', 'b'], ['Ich bin gleich wieder weg.', null]]], b: ['Neun, mit dem Ahn und dem Knecht. Unten das Vieh, in der Mitte wir, obendrauf das Heu. So hält einer den anderen warm.', [['Das merk ich mir.', null]]] },
  ahn: { entry: [['', 'a']], a: ['Setz dich, Bub. Der Ofen ist warm, und ich hör gern jemand anderem zu als mir selber.', [['Erzählt mir etwas von früher.', 'b'], ['Ein andermal.', null]]], b: ['Nach dem langen Krieg standen im ganzen Wald die Höfe leer, hat mein Großvater erzählt. Wer geblieben ist, hat sich das Dach selber wieder gedeckt. Auf die Herrschaft zu warten hat keiner angefangen.', [['Und heute?', 'c'], ['Danke, Ahn.', null]]], c: ['Heute warten alle. Auf den Zinstag die einen, auf die Nacht die anderen.', [['Danke, Ahn.', null]]] },
  schreiber: { entry: [['', 'a']], a: ['Der Herr Amtsvogt ist im Hof. Ich schreibe hier nur, und du stehst mir im Licht.', [['Was schreibt Ihr?', 'b'], ['Schon weg.', null]]], b: ['Wer Holz geholt hat, wer Zins schuldet und wer beides bestreitet. Bei dir zu Hause sind es zwei Zeilen.', [['Zwei zu viel.', null]]] }
});
for (const k of ['wuestb', 'wuestf', 'ahn', 'schreiber']) STORY.DAY2[k] = STORY.DAY2[k] || [];
Object.assign(NEBEN.KNOTEN, { most1: ['wuestb', 'Die Äpfel müssen unter die Presse, bevor der Frost kommt. Lies mir zwölf Stück auf. Dafür gibt es einen Laib Brot und zwölf Kreuzer.', [['Mach ich.', null, { quest: 'most', do: ['+obst_erlaubt'] }], ['Heute nicht.', null]]], most2: ['wuestb', 'Schöne Ware, kaum Wurmstiche. Hier, dein Brot. Und wenn du einen Winter lang Arbeit suchst, dann weißt du, wo wir wohnen.', [['Vergelt es Euch Gott.', null, { fertig: 'most', gib: { brot: 1 }, kr: 12 }]]] });
NEBEN.QUESTS.most = { wer: 'wuestb', t: 'Äpfel für die Presse', frage: 'Habt Ihr Arbeit für mich?', start: '@most1', abgabe: 'Hier sind Eure Äpfel.', ende: '@most2', braucht: { apfel: 12 }, lohn: ['rel.bauern+1'], schritte: (g, s, hof) => g('apfel') >= 12 ? 'Bring Bauer Wüst in Frohnfalls die Äpfel.' : hof && hof.heute && (hof.heute().doy < 255 || hof.heute().doy > 316) ? `Die Äpfel in Frohnfalls fallen von Mitte September bis Mitte November (${g('apfel')}/12).` : `Lies in Frohnfalls Äpfel unter den Bäumen auf (${g('apfel')}/12).` };
STORY.HISTORY.push(['H1', 'Frohnfalls', 'Weiler eine halbe Stunde nordwestlich von Geißelhardt, an einem leicht geneigten Südhang zur Lohklinge. 1416 kam er mit der Herrschaft Gleichen an Hohenlohe, im 19. Jahrhundert zählte er zu den besseren Orten der Gegend.'], ['H2', 'Hof Wüst', 'Die Familie Wüst sitzt nach Angabe aus dem Kirchenbuch seit 1584 in Frohnfalls. Lage der Gebäude und Aussehen sind nach Beschreibung und nach Bauernhäusern im Hohenloher Freilandmuseum gestaltet, nicht nach Aufmaß.'], ['H1', 'Wohnen über dem Vieh', 'Typisch für Hohenlohe sind zweistöckige Wohnstallhäuser: unten gemauert für Pferde, Rinder und Schweine, darüber Stube, Küche und Kammern, unter dem steilen Satteldach Heu und Korn.'], ['H1', 'Das Mainhardter Schlössle', 'Um 1600 als Amtshaus mit Ross- und Viehstall genannt, 1644 als Schloss, 1652 als Schlösslin. Torhaus und Nebengebäude kamen in den Jahren danach dazu. Die Kapelle entstand erst 1781 oder 1782 und fehlt deshalb. Räume und Möbel im Spiel sind rekonstruiert.']);
STORY.SOURCES.push(['Beschreibung des Oberamts Öhringen (1865), Geißelhardt', 'https://de.wikisource.org/wiki/Beschreibung_des_Oberamts_Oehringen/Kapitel_B_13'], ['LEO-BW: Frohnfalls', 'https://www.leo-bw.de/web/guest/detail-gis/-/Detail/details/ORT/labw_ortslexikon/3026/Frohnfalls++Gei%C3%9Felhardt+Mainhardt+SHA'], ['Wikipedia: Pfarrer-Mayer-Haus', 'https://de.wikipedia.org/wiki/Pfarrer-Mayer-Haus'], ['Wikipedia: Jagdschloss Mainhardt', 'https://de.wikipedia.org/wiki/Jagdschloss_Mainhardt'], ['Gemeinde Mainhardt: Schlössle', 'https://www.mainhardt.de/index.php?id=130']);
STORY.hZeilen = () => [...Object.values(HO).map(t => ['jakob', t])].concat( Object.entries(RUF).flatMap(([k, l]) => l.map(t => [k, t])));
})();
if (typeof module !== 'undefined') module.exports = STORY;
