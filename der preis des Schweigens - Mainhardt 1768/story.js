/* FRON & FREVEL – Inhalts- und Regelschicht.
   Reine Daten plus seiteneffektfreie Regeln: kein DOM, kein WebGL.
   Bedingungen und Effekte sind Zeichenketten und damit als JSON nach Unreal exportierbar.

   Bedingungen:  "x" Flag gesetzt · "!x" nicht gesetzt · "e.x" Spur · "d.x" Schluss ·
                 "i.x" Gegenstand · "fl>=4" · "skill.reden>=2" · "rel.raeuber>=1" · "nacht"
                 ("!" davor verneint immer)
   Effekte:      "+x" "-x" Flag · "e+x" Spur · "i+x" "i-x" Gegenstand · "fl+6" ·
                 "rel.raeuber+1" · "skill.reden+1" · "akte:Text" Eintrag beim Amt · "cmd.x" Befehl an die Engine */
const STORY = (() => {

/* ---------- Personen. klasse: H1 belegt · H2 rekonstruiert · F Fiktion ---------- */
const PEOPLE = {
  anna:   { name: 'Anna', klasse: 'F', rolle: 'Botin zwischen den Dörfern', akte: 'Tochter einer verarmten Familie. Trägt Nachrichten von Hof zu Hof und weiß darum mehr, als ihr lieb ist.' },
  mutter: { name: 'Deine Mutter', klasse: 'F', rolle: 'Taglöhnerin', akte: 'Lebt mit Jakobs jüngerer Schwester Käthe im Häuslein hinter dem Gögelhof. Schuldet dem Amt 4 Gulden bis Martini.' },
  noller: { name: 'Andreas Noller, „Gögelmännle“', klasse: 'H1', rolle: 'Bauer auf dem Gögelhof', akte: 'Getauft am 10. Februar 1718. Bauer, Morbach und Gögelhof. Stiefvater des Göckelbuben. Was er im Spiel sagt, ist erfunden.' },
  haas:   { name: 'Johann Martin Haas, „Göckelbub“', klasse: 'H1', rolle: 'Knecht vom Gögelhof', akte: 'Getauft am 10. Januar 1750 in Rutzenweiler, lediger Knecht, einer der jüngsten der Bande. Im Oktober 1768 also 18 Jahre alt. Die Freundschaft mit Jakob ist erfunden.' },
  weiss:  { name: 'Johann Heinrich Weiß', klasse: 'H1', rolle: 'Wirt und Zoller', akte: 'Getauft am 28. April 1715 in Pfedelbach. Wirt, Zoller und Richter in Böhringsweiler. Er gab weiter, was er von seinen Gästen über lohnende Überfälle hörte. 1772 verhaftet, in Böhringsweiler vor Gericht gestellt und freigesprochen; gestorben 1787. Ob er wirklich der Hauptmann war, gilt als offen. Ihm gehörten das Neuwirtshaus und der halbe Waspenhof. Sein Verhalten in dieser Quest ist erfunden.' },
  caspar: { name: 'Georg Caspar Eisenmann, „Wiedecaspar“', klasse: 'H1', rolle: 'Söldner vom Wiedhof', akte: 'Getauft am 22. Januar 1697, 1768 also bereits 71. „Söldner“ heißt hier Kleinbauer mit einer Sölde, nicht Soldat. Sein Eingreifen im Lager ist erfunden.' },
  veltin: { name: 'Veltin Rauh', klasse: 'F', rolle: 'Räuber', akte: 'Erfundene Figur. Die Tat dieser Quest wird bewusst keinem der historischen Räuber zugeschrieben.' },
  kolb:   { name: 'Veit Kolb', klasse: 'F', rolle: 'Händler', akte: 'Fährt Korn, Salz und Tuch über den Wald. Verkauft auf Borg, und zwar teuer.' },
  frey:   { name: 'Barbara Frey', klasse: 'F', rolle: 'Weberin, Witwe', akte: 'Webt in der Kate am Rain. Ihre Leinwand ging in Kommission mit Kolbs Wagen.' },
  urban:  { name: 'Urban', klasse: 'F', rolle: 'Köhler', akte: 'Schläft am Meiler und sieht nachts, wer durch den Wald geht.' },
  vogt:   { name: 'Der Amtsvogt', klasse: 'F', rolle: 'Verwalter im Schlössle', akte: 'Führt in Mainhardt das Amt für den Fürsten von Hohenlohe-Bartenstein und hält das Jagdschlössle in Ordnung.' },
  knecht: { name: 'Michel', klasse: 'F', rolle: 'Knecht ohne Dienst', akte: 'Steht in Mainhardt am Brunnen und wartet auf einen Bauern, der ihn nimmt.' },
  sieder: { name: 'Der Salzsieder', klasse: 'F', rolle: 'Sieder am Haal', akte: 'Siedet in Hall Salz, seit er einen Eimer heben kann.' },
  kraemer:{ name: 'Der Tuchhändler', klasse: 'F', rolle: 'Krämer in Öhringen', akte: 'Verkauft unter den Augen des Schlosses. Kennt jeden Preis und jede Ausrede.' },
  markt:  { name: 'Die Marktfrau', klasse: 'F', rolle: 'Krämerin in Hall', akte: 'Steht jeden Tag unter der Treppe von St. Michael.' },
  feucht: { name: 'Leonhard Feucht', klasse: 'F', rolle: 'Viehhändler aus Künzelsau', akte: 'Kauft Mastochsen in Hohenlohe und lässt sie nach Westen treiben. Händler aus Künzelsau und Kupferzell sind für dieses Geschäft belegt, Feucht selbst ist erfunden.' },
  zoller: { name: 'Der Zöllner', klasse: 'F', rolle: 'Schlagbaum bei Bubenorbis', akte: 'Steht dort, wo ein Herr aufhört und der nächste anfängt. Davon lebt er.' },
  rhaupt: { name: 'Der mit dem Tuch', klasse: 'F', rolle: 'Mann aus dem Wald', akte: 'Will Ochsen, keine Namen.' },
  rzwei:  { name: 'Der Lange', klasse: 'F', rolle: 'Mann aus dem Wald', akte: 'Redet nicht.' },
  rdrei:  { name: 'Der Dritte', klasse: 'F', rolle: 'Mann aus dem Wald', akte: 'Schaut immer zur Straße.' },
  bauer:  { name: 'Der Holzhändler', klasse: 'F', rolle: 'Händler in Mainhardt', akte: 'Kauft Holz aus dem Wald und fragt selten, aus wessen Wald.' },
  schmied:{ name: 'Der Schmied', klasse: 'F', rolle: 'Huf- und Waffenschmied', akte: 'Arbeitet an der Straße vor dem Waspenhof. Beschlägt alles, was vier Beine hat, und fragt nicht, wohin es geht.' },
  meister:{ name: 'Der Hüttenmeister', klasse: 'F', rolle: 'Glasmacher', akte: 'Führt die Glashütte im Wald. Zahlt der Herrschaft Pacht in Gulden und in Fensterscheiben.' },
  endres: { name: 'Endres', klasse: 'F', rolle: 'Aschenknecht', akte: 'Siedet Pottasche neben der Glashütte. Ohne ihn schmilzt dort kein Sand.' },
  blaeser:{ name: 'Der Glasbläser', klasse: 'F', rolle: 'Geselle', akte: 'Redet wenig. Die Pfeife braucht den Atem.' },
  mueller:{ name: 'Der Bachmüller', klasse: 'F', rolle: 'Müller', akte: 'Mahlt für alle Höfe am Bach und behält den sechzehnten Teil. Man sagt, seine Metze sei etwas größer als die der anderen.' },
  schoell:{ name: 'Amtsknecht Schöll', klasse: 'F', rolle: 'Diener der Obrigkeit', akte: 'Geht die Straße ab und schreibt auf, was er sieht. Er vergisst nichts davon.' },
  bopp:   { name: 'Amtsknecht Bopp', klasse: 'F', rolle: 'Diener der Obrigkeit', akte: 'Schölls Gehilfe. Kennt jeden Weg zwischen Hohlweg und Kate.' }
};

/* ---------- Spuren und Aussagen ---------- */
const EVIDENCE = {
  stamm:  { t: 'Die angesägte Fichte', x: 'Der Stamm quer im Hohlweg ist nicht gefallen. Er wurde angesägt, das Harz ist zwei Tage alt. Jemand wusste, wann der Wagen kommt.', q: 'Fund im Hohlweg' },
  buch:   { t: 'Kolbs Schuldbuch', x: 'Dinkel zu fast dem Doppelten des Marktpreises, auf Borg, mit Aufschlag für jede Woche. Zwölf Höfe stehen darin. Auch deine Mutter.', q: 'Fund im Hohlweg' },
  zettel: { t: 'Webzettel „B. Frey“', x: '„3 Ballen Leinwand, 1 Truhe, in Commission. Barbara Frey, am Rain.“ Der Zettel hing an einem Strick, von dem die Last abgeschnitten wurde.', q: 'Fund im Hohlweg' },
  tritt:  { t: 'Schleppspur nach Westen', x: 'Drei Paar Schuhe, eines zieht den linken Fuß nach. Die Spur führt über den Köhlerweg in den tiefen Wald.', q: 'Fund im Hohlweg' },
  a_kolb: { t: 'Aussage des Händlers', x: '„Ein Dutzend Kerle mit Flinten. Und alles auf dem Wagen war mein, jeder Faden.“', q: 'Veit Kolb, Waspenhof' },
  a_urban:{ t: 'Aussage des Köhlers', x: '„Drei waren es. Einer hat gehinkt. Geschossen hat keiner, sonst hätt ich’s gehört.“', q: 'Urban, Köhlerplatz' },
  a_frey: { t: 'Aussage der Weberin', x: '„Die Truhe ist meine. Vierzehn Gulden Weblohn und das Taufkleid von meinem Kleinen.“', q: 'Barbara Frey, Kate am Rain' },
  a_weiss:{ t: 'Ein Satz des Wirts', x: '„Der Kolb hat am Dienstag laut gesagt, wann er fährt. Hier in der Stube. Vor allen.“', q: 'Heinrich Weiß, Waspenhof' }
};

/* ---------- Schlüsse: zwei Quellen zusammenlegen ---------- */
const DEDUCTIONS = {
  frey:     { a: 'zettel', b: 'a_frey', st: 'Gestützt', t: 'Die Truhe gehört der Witwe', x: 'Zettel und Aussage passen zusammen. Ein Teil der Beute war nie Kolbs Eigentum. Damit lässt sich vor der Rotte argumentieren.' },
  zahl:     { a: 'a_kolb', b: 'a_urban', st: 'Widerspruch', t: 'Kolb übertreibt', x: 'Ein Dutzend mit Flinten oder drei ohne? Der Köhler hat keinen Grund zu lügen. Kolb will Schaden geltend machen, den er nicht hatte.' },
  luege:    { a: 'zettel', b: 'a_kolb', st: 'Widerspruch', t: 'Kolb verschweigt fremdes Gut', x: 'Er sagt, alles sei sein gewesen. Sein eigener Zettel sagt etwas anderes.' },
  hinweis:  { a: 'stamm', b: 'a_weiss', st: 'Gestützt', t: 'Der Hinweis kam aus der Wirtsstube', x: 'Der Baum war vorbereitet, die Abfahrt in der Stube bekannt. Wer es weitergesagt hat, bleibt offen.' },
  spur:     { a: 'tritt', b: 'a_urban', st: 'Gestützt', t: 'Drei Männer, einer hinkt', x: 'Spur und Aussage decken sich. Die Männer gingen am Meiler vorbei nach Westen.' }
};

const ITEMS = {
  brot:  { t: 'Laib Roggenbrot', x: 'Von der Mutter. Eigentlich für zwei Tage.' },
  truhe: { t: 'Truhe der Witwe Frey', x: 'Vierzehn Gulden und ein Taufkleid. Wer dich damit sieht, stellt Fragen.' },
  stock: { t: 'Eschenstock', x: 'Zum Gehen. Und wenn es sein muss, nicht nur dazu.' }
};

/* ---------- Dialoge ---------- */
/* entry: erste zutreffende Zeile gewinnt. Option: [Text, Ziel|null, {if, do, tag}] */
const DIALOG = {
vogt: { entry: [['', 'a']],
  a: ['Hier ist das Amt Mainhardt. Wer nichts will, steht im Weg.', [['Nur geschaut.', null]]] },
sieder: { entry: [['', 'a']],
  a: ['Bleib von der Pfanne weg. Kochende Sole vergisst die Haut nicht.', [['Nur geschaut.', null]]] },
kraemer: { entry: [['', 'a']],
  a: ['Schuhe abstreifen. Der Fürst schaut manchmal aus dem Fenster.', [['Nur geschaut.', null]]] },
markt: { entry: [['', 'a']],
  a: ['Aus dem Wald, gell? Man riecht den Rauch. Macht nichts, hier riecht jeder nach etwas.', [['Nur geschaut.', null]]] },
feucht: { entry: [['', 'a']],
  a: ['Leonhard Feucht, Viehhandel. Red schnell, die Ochsen stehen sich die Beine in den Bauch.', [['Nur geschaut.', null]]] },
zoller: { entry: [['', 'a']],
  a: ['Zwei Kreuzer für jeden Ochsen. Leute gehen umsonst durch, noch.', [['Gut zu wissen.', null]]] },
rhaupt: { entry: [['', 'a']],
  a: ['Schöne Tiere. Zu schöne für einen allein. Zwei davon bleiben hier, und du hast nie jemanden gesehen.', [['Nehmt sie. Ich will keinen Ärger.', null, { ruf: 'rbeute' }], ['Fragt den Göckelbub, wer ich bin.', null, { ruf: 'rname' }], ['Keinen einzigen.', null, { ruf: 'rkampf' }]]] },
rzwei: { entry: [['', 'a']], a: ['[Er sagt nichts.]', [['Weiter.', null]]] },
rdrei: { entry: [['', 'a']], a: ['[Er schaut an dir vorbei.]', [['Weiter.', null]]] },
bauer: { entry: [['', 'a']],
  a: ['Holz ist Holz. Woher es kommt, steht nicht drauf.', [['Nur geschaut.', null]]] },
schmied: { entry: [['', 'a']],
  a: ['Bleib, wo du bist, bis der Hammer liegt. Glühendes Eisen fragt nicht, wo es hinfliegt.', [['Nur geschaut.', null]]] },
meister: { entry: [['', 'a']],
  a: ['Nicht so nah an den Ofen. Der brennt Tag und Nacht, und ein Ärmel ist schnell weg.', [['Nur geschaut.', null]]] },
knecht: { entry: [['', 'a']],
  a: ['Zu Lichtmess haben sie mich heimgeschickt. Seitdem such ich einen Hof, der einen Knecht brauchen kann.', [['Viel Glück, Michel.', null]]] },
endres: { entry: [['', 'a']],
  a: ['Vorsicht mit der Lauge. Die frisst dir die Haut von den Händen.', [['Nur geschaut.', null]]] },
blaeser: { entry: [['', 'a']],
  a: ['Red mit dem Meister. Wenn ich die Pfeife absetz, wird das Glas kalt.', [['Nur geschaut.', null]]] },
mueller: { entry: [['', 'a']],
  a: ['Pass auf das Rad auf. Es wartet auf keinen. Was führt dich her?', [['Nur geschaut.', null]]] },
anna: { entry: [['tag2', 'n2'], ['!start', 'a1'], ['entschieden', 'z'], ['', 'h']],
  a1: ['Jakob. Gut, dass du da bist. Im Hohlweg haben sie den Kolb ausgeraubt, gestern in der Dämmerung. Er sitzt drüben im Waspenhof und schreit nach dem Amt.', [
    ['Der Kolb? Um den ist es nicht schad.', 'a2'], ['Ist er verletzt?', 'a3'], ['Warum erzählst du das mir?', 'a4']]],
  a2: ['Das sagen viele. Er nimmt für den Dinkel, was er will, und schreibt den Rest an. Trotzdem: Wenn das Amt kommt, fragt es nicht ihn. Es fragt uns.', [['Und was soll ich da tun?', 'a4']]],
  a3: ['Eine Beule und verletzter Stolz. Dass du danach fragst, gefällt mir.', [['Was soll ich tun?', 'a4', { do: ['rel.bauern+1'] }]]],
  a4: ['Du kennst den Wald und du bist keiner von denen. Schau dir den Wagen an, bevor Schöll und Bopp alles zertreten. Der Hohlweg liegt im Norden, immer dem Weg nach.', [
    ['Ich geh hin.', null, { do: ['+start'] }], ['Und wenn ich etwas finde?', 'a5']]],
  a5: ['Dann weißt du etwas. Was du damit machst, musst du selber wissen.', [['Ich geh hin.', null, { do: ['+start'] }]]],
  h: ['Hast du etwas gefunden?', [
    ['Auf dem Wagen lag auch Ware von Barbara Frey.', 'h1', { if: ['e.zettel'] }],
    ['In Kolbs Buch steht der halbe Wald.', 'h2', { if: ['e.buch'] }],
    ['Wo sitzt die Bande?', 'h3', { if: ['!lager'] }],
    ['Noch nicht.', null]]],
  h1: ['Von der Barbara? Sie hat seit dem Frühjahr an diesen Ballen gewebt. Geh zu ihr. Sie wohnt in der Kate am Rain, östlich vom Hohlweg.', [['Das mach ich.', 'h']]],
  h2: ['Deine Mutter auch, ich weiß. Darum halten manche den Überfall für gerecht. Frag dich nur, für wen.', [['…', 'h']]],
  h3: ['Das fragst du besser den Göckelbub. Er ist am Holzplatz, wenn der Alte nicht schaut.', [['Danke.', 'h']]],
  z: ['Du siehst aus, als hättest du etwas entschieden. Geh heim und schlaf. Morgen wissen es ohnehin alle.', [['Gute Nacht, Anna.', null]]],
  n2: ['', [['Ich muss weiter.', null]]] },

mutter: { entry: [['tag2', 'n2'], ['', 'a']],
  a: ['Da bist du ja. Die Käthe schläft. Der Schreiber war wieder da: vier Gulden bis Martini, sonst nehmen sie die Geiß.', [
    ['Ich treib das Geld auf.', 'b', { if: ['!zins'] }],
    ['Hier sind vier Gulden.', 'c', { if: ['fl>=4', '!zins'], do: ['fl-4', '+zins', 'rel.familie+2'] }],
    ['Hast du etwas zu essen für den Weg?', 'd', { if: ['!brotweg'], do: ['i+brot', '+brotweg'] }],
    ['Ich leg mich hin.', null, { do: ['cmd.rest'] }],
    ['Bis später.', null]]],
  b: ['Aber nicht so, dass sie dich holen. Lieber keine Geiß als keinen Sohn.', [['Ja, Mutter.', 'a']]],
  c: ['Vier Gulden. Jakob … woher? Nein. Sag’s nicht.', [
    ['Ehrlich verdient ist es nicht.', 'c2', { do: ['+gestanden', 'rel.familie+1'] }], ['Frag nicht.', 'a', { do: ['rel.familie-1'] }]]],
  c2: ['Dann weiß ich’s jetzt. Danke, dass du mich nicht anlügst.', [['…', 'a']]],
  d: ['Den Laib da. Es ist der letzte bis Samstag, also iss langsam.', [['Danke.', 'a']]],
  n2: ['', [['Ich leg mich noch einmal hin.', null, { do: ['cmd.rest'] }], ['Bis später.', null]]] },

noller: { entry: [['tag2', 'n2'], ['', 'a']],
  a: ['Das Holz spaltet sich nicht vom Reden, Jakob.', [
    ['Hast du gestern etwas aus dem Hohlweg gehört?', 'b'],
    ['Ich spalte dir eine Klafter Holz.', 'c', { if: ['!holz'], do: ['+holz', 'fl+1', 'skill.kampf+1', 'cmd.time90'] }],
    ['Ich geh schon.', null]]],
  b: ['Ich hab die Läden zugemacht und nichts gehört. Das rat ich dir auch.', [['Verstehe.', 'a']]],
  c: ['Anständig. Hier, ein Gulden. Mehr gibt’s im ganzen Amt keiner für eine Klafter.', [['Vergelt’s Gott.', 'a']]],
  n2: ['', [['Ich geh schon.', null]]] },

haas: { entry: [['tag2', 'n2'], ['!start', 'a0'], ['', 'a']],
  a0: ['He, Jakob. Hilf mir oder steh aus dem Licht.', [['Später.', null]]],
  a: ['Wenn der Alte fragt: Ich war die ganze Nacht im Stall.', [
    ['Und wo warst du wirklich?', 'b', { if: ['!losung'] }],
    ['Weißt du, wem die Truhe gehört, die ihr mitgenommen habt?', 'e', { if: ['d.frey', '!haas_weiss'] }],
    ['Wie war noch die Losung?', 'd', { if: ['losung'] }],
    ['Ich hab nichts gesehen.', null]]],
  b: ['Nicht im Hohlweg. Aber ich weiß, wer dort war. Warum willst du das wissen?', [
    ['Weil Schöll zuerst zum Gögelhof kommt. Also zu dir.', 'c', { do: ['skill.reden+1', '+losung'] }],
    ['Weil wir Freunde sind, Martin.', 'c', { do: ['+losung', '+freund'] }],
    ['Sag’s, oder ich sag dem Alten, dass du nicht im Stall warst.', 'c2', { do: ['+losung', '+druck', 'rel.raeuber-1'] }]]],
  c: ['… Gut. Am Köhler vorbei, dem Trampelpfad nach, ganz im Westen. Wenn einer fragt „Wer ruft im Moos?“, sagst du: „Die Schnepf.“ Sonst rennst du besser.', [['Die Schnepf. Danke.', null]]],
  c2: ['So einer bist du also. Am Köhler vorbei, nach Westen. „Wer ruft im Moos?“ – „Die Schnepf.“ Und jetzt geh.', [['Danke.', null]]],
  d: ['„Wer ruft im Moos?“ – „Die Schnepf.“ Ist doch nicht so schwer.', [['Gut.', 'a']]],
  e: ['Der Frey? Der Veltin hat gesagt, das sei alles vom Kolb … Sag das vor dem Wiedecaspar. Den Alten lügt keiner an.', [['Das merk ich mir.', 'a', { do: ['+haas_weiss'] }]]],
  n2: ['', [['Mach’s gut, Martin.', null]]] },

weiss: { entry: [['tag2', 'n2'], ['', 'a']],
  a: ['Grüß Gott. Wer sitzt, der trinkt. Wer steht, der fragt. Du stehst.', [
    ['Wer wusste, wann der Kolb fährt?', 'b', { if: ['start'] }],
    ['Was wird hier über den Überfall geredet?', 'c', { if: ['start'] }],
    ['Der Hinweis kam aus deiner Stube.', 'd', { if: ['d.hinweis', '!weiss_ged'] }],
    ['Ich geh wieder.', null]]],
  b: ['Alle. Der Kolb hat am Dienstag laut gesagt, wann er fährt. Hier in der Stube. Vor allen. Ein Wirt kann seinen Gästen nicht die Ohren zuhalten.', [['Nein. Das wohl nicht.', 'a', { do: ['e+a_weiss'] }]]],
  c: ['Dass es den Richtigen getroffen hat. Lauter sagen sie es erst nach dem dritten Krug.', [['Und du?', 'c2'], ['Verstehe.', 'a']]],
  c2: ['Ich bin Wirt, Zoller und Richter. Drei gute Gründe, keine Meinung zu haben.', [['…', 'a']]],
  d: ['Vorsicht. Das ist ein Satz, den man nur einmal sagt. … Du hast Augen im Kopf, Jakob. Solche Leute vergesse ich nicht.', [
    ['Ich sag es keinem.', 'a', { do: ['+weiss_ged', '+weiss_schweig', 'rel.raeuber+2', 'skill.reden+1'] }],
    ['Das kommt darauf an.', 'a', { do: ['+weiss_ged', 'rel.raeuber-1'] }]]],
  n2: ['', [['Bis dann.', null]]] },

kolb: { entry: [['tag2', 'n2'], ['!start', 'a0'], ['verrat', 'z'], ['', 'a']],
  a0: ['Lass mich. Mir brummt der Schädel.', [['Schon gut.', null]]],
  a: ['Bist du vom Amt? Nein? Dann bring mir Bier oder bring mir meine Ware.', [
    ['Was ist passiert?', 'b', { if: ['!e.a_kolb'] }],
    ['Drei Männer waren es. Ohne Flinten.', 'c', { if: ['d.zahl', '!kolb_zahl'] }],
    ['Und die Truhe der Witwe Frey?', 'd', { if: ['d.luege', '!kolb_frey'] }],
    ['Ich weiß, wo deine Ware liegt.', 'e', { if: ['lager'] }],
    ['Dein Schuldbuch hab ich gefunden.', 'f', { if: ['e.buch', '!buch_weg'] }],
    ['Nichts. Vergiss es.', null]]],
  b: ['Ein Dutzend Kerle mit Flinten! Aus dem Nichts! Und alles auf dem Wagen war mein, jeder Faden. Das schreibst du auf, falls du schreiben kannst.', [['Ich merk’s mir.', 'a', { do: ['e+a_kolb'] }]]],
  c: ['Drei, zwölf … im Dunkeln zählt man nicht. Wer schickt dich?', [['Niemand.', 'a', { do: ['+kolb_zahl', 'skill.reden+1', 'rel.haendler-1'] }]]],
  d: ['Kommissionsware. Verloren ist verloren, das weiß die Frey. Steht im Vertrag. Den sie nicht lesen kann.', [['Das hör ich mir nicht länger an.', 'a', { do: ['+kolb_frey', 'rel.haendler-1', 'rel.bauern+1'] }]]],
  e: ['Wo? Fünf Gulden, wenn der Schöll sie heute Nacht aushebt. Fünf! Das verdienst du im ganzen Winter nicht.', [
    ['Am Köhler vorbei, nach Westen. [Die Bande verraten]', 'e2', { if: ['!verrat'], do: ['+verrat', '+entschieden', 'fl+5', 'rel.haendler+3', 'rel.obrigkeit+2', 'rel.raeuber-4', 'akte:Hinweis des Jakob auf das Lager, über den Händler Kolb'], tag: 'Entscheidung' }],
    ['Ich hab mich versprochen.', 'a']]],
  e2: ['Guter Junge. Hier, zähl nach. Und von der Frey ihrem Zeug reden wir nicht, hörst du?', [['…', null]]],
  f: ['Gib her! … Ich mein: Das ist privat. Einen Gulden dafür.', [
    ['Einen Gulden. Hier.', 'a', { do: ['+buch_weg', '+buch_kolb', 'fl+1', 'rel.haendler+2', 'rel.bauern-1'] }],
    ['Es ist ins Feuer gefallen.', 'f2', { do: ['+buch_weg', '+buch_feuer', 'rel.haendler-2', 'rel.bauern+2'] }],
    ['Ich überleg’s mir.', 'a']]],
  f2: ['Du … Weißt du, was darin stand? Zwölf Höfe!', [['Eben.', null]]],
  z: ['Heute Nacht holen sie das Pack. Darauf trink ich.', [['Trink allein.', null]]],
  n2: ['', [['Leb wohl.', null]]] },

frey: { entry: [['i.truhe', 't'], ['tag2', 'n2'], ['truhe_zurueck', 'z'], ['!start', 'a0'], ['', 'a']],
  a0: ['Hast du den Kolb gesehen? Er müsste längst mit meinem Geld zurück sein.', [['Nein. Tut mir leid.', null]]],
  a: ['Sie sagen, der Wagen ist geplündert. Ist das wahr?', [
    ['Ja. Was war von dir darauf?', 'b', { if: ['!e.a_frey'] }],
    ['Kolb sagt, verloren ist verloren.', 'c', { if: ['kolb_frey'] }],
    ['Ich such noch.', null, { if: ['e.a_frey'] }],
    ['Ich weiß es nicht.', null, { if: ['!e.a_frey'] }]]],
  b: ['Drei Ballen, die sind verschmerzt. Aber die Truhe … Vierzehn Gulden Weblohn vom ganzen Jahr. Und das Taufkleid von meinem Kleinen. Mehr hab ich nicht von ihm.', [
    ['Ich schau, was ich tun kann.', 'a', { do: ['e+a_frey', 'rel.bauern+1'] }],
    ['Versprechen kann ich nichts.', 'a', { do: ['e+a_frey'] }]]],
  c: ['Dann muss ich im November vom Rain herunter. Du kannst nichts dafür. Aber einer kann etwas dafür.', [['Ja.', 'a']]],
  t: ['Das … das ist meine Truhe. Wo hast du die her?', [
    ['Sie gehört dir. Mehr musst du nicht wissen. [Truhe zurückgeben]', 't2', { do: ['i-truhe', '+truhe_zurueck', '+entschieden', 'rel.bauern+3', 'rel.familie+1'], tag: 'Entscheidung' }],
    ['Vier Gulden brauch ich davon. Für meine Mutter.', 't3', { if: ['!zins', 'fl<4'], do: ['i-truhe', '+truhe_zurueck', '+entschieden', '+abgezwackt', 'fl+4', 'rel.bauern+1'], tag: 'Entscheidung' }],
    ['[Nichts sagen und weitergehen]', null]]],
  t2: ['Vierzehn. Und das Kleid. Setz dich, bitte. Ich hab nichts da, aber setz dich.', [['Ein andermal.', null]]],
  t3: ['Vier … Ja. Nimm sie. Ohne dich hätt ich gar nichts. Aber ich merk’s mir, Jakob. Beides.', [['…', null]]],
  z: ['Ich hab das Kleid ans Fenster gehängt. Damit es Luft bekommt.', [['Pass darauf auf.', null]]],
  n2: ['', [['Behüt dich Gott.', null]]] },

urban: { entry: [['tag2', 'n2'], ['e.a_urban', 'z'], ['', 'a']],
  a: ['Bleib weg vom Meiler, wenn du deine Schuhe magst.', [
    ['Wer ist vorgestern Nacht hier vorbei?', 'b', { if: ['start'] }], ['Schon weg.', null]]],
  b: ['Rehe. Füchse. Und Leute, die fragen. Gegessen hab ich übrigens auch noch nichts.', [
    ['Nimm mein Brot.', 'c', { if: ['i.brot'], do: ['i-brot', 'e+a_urban', 'rel.bauern+1'] }],
    ['Schöll fragt dich das morgen auch. Mit Stock.', 'c2', { do: ['e+a_urban', 'skill.reden+1', 'rel.bauern-1'] }],
    ['Die Spur geht genau an deinem Meiler vorbei.', 'c', { if: ['e.tritt'], do: ['e+a_urban', 'skill.ueberleben+1'] }],
    ['Dann nicht.', null]]],
  c: ['Drei waren es. Einer hat gehinkt. Geschossen hat keiner, sonst hätt ich’s gehört. Nach Westen sind sie, dem Trampelpfad nach.', [['Ich war nie hier.', null]]],
  c2: ['Schon gut! Drei waren es. Einer hat gehinkt. Geschossen hat keiner, sonst hätt ich’s gehört. Nach Westen. Und du verschwindest auch.', [['Bin schon weg.', null]]],
  z: ['Ich hab gesagt, was ich weiß. Der Meiler braucht mich mehr als du.', [['Gut’s Feuer, Urban.', null]]],
  n2: ['', [['Gut’s Feuer.', null]]] },

caspar: { entry: [['tag2', 'n2'], ['!im_lager', 'x'], ['', 'a']],
  x: ['Wer ruft im Moos?', [
    ['Die Schnepf.', 'a', { if: ['losung'], do: ['+im_lager', '+lager'] }],
    ['Ich hab mich verlaufen.', 'x2', { do: ['+im_lager', '+lager', 'rel.raeuber-1'] }]]],
  x2: ['Einundsiebzig bin ich, nicht blind. Setz dich ans Feuer, wo ich dich seh. Der Veltin redet mit dir.', [['…', null]]],
  a: ['Setz dich her. In meinem Alter ist jeder Besuch ein guter, solang er keine Schelle trägt.', [
    ['Warum machst du das noch?', 'b'],
    ['Ein Teil der Beute gehört einer Witwe. Ich kann es zeigen.', 'c', { if: ['d.frey', '!caspar_hilft'], do: ['+caspar_hilft', 'skill.reden+1'] }],
    ['Ich red mit dem Veltin.', null]]],
  b: ['Vor zwanzig Jahren haben wir den Zins verweigert, der ganze Wald zusammen. Dann kam die Exekution. Manche haben danach gebetet. Andere sind nachts hinaus.', [['Und du?', 'b2']]],
  b2: ['Ich hab beides probiert.', [['…', 'a']]],
  c: ['Zeig. … Frey. Am Rain. Hm. Wir haben gesagt: keine Armen. Das war einmal der ganze Unterschied. Red mit ihm. Ich hör zu.', [['Danke, Alter.', null]]],
  n2: ['', [['Bis dann.', null]]] },

veltin: { entry: [['tag2', 'n2'], ['!im_lager', 'x'], ['veltin_besiegt', 'zb'], ['truhe_genommen', 'zt'], ['schweigegeld', 'zs'], ['', 'a']],
  x: ['Halt! Wer ruft im Moos?', [
    ['Die Schnepf.', 'a', { if: ['losung'], do: ['+im_lager', '+lager'] }],
    ['Niemand. Ich bin schon weg.', 'x2', { do: ['+im_lager', '+lager', 'rel.raeuber-1'] }]]],
  x2: ['Jetzt bist du da, jetzt bleibst du kurz. Der Jakob vom Gögelhof, schau an. Red.', [['Gut. Reden wir.', 'a']]],
  a: ['Der Kolb hat den halben Wald ausgesaugt. Was wir ihm genommen haben, ist bloß Zins zurück. Siehst du das anders?', [
    ['Das Geld kam von armen Leuten. Gebt es ihnen zurück.', 'b', { if: ['!gefragt'], do: ['+gefragt'] }],
    ['Die Truhe gehört der Witwe Frey. Das ist kein Zins, das ist Diebstahl. [Zur Rede stellen]', 'c', { if: ['d.frey', 'caspar_hilft'], do: ['+anklage', 'skill.reden+1'], tag: 'Entscheidung' }],
    ['Die Truhe gehört der Witwe Frey. Gib sie heraus.', 'c1', { if: ['e.a_frey', '!caspar_hilft', '!abgewiesen'], do: ['+abgewiesen'] }],
    ['Gib mir die Truhe, oder ich nehm sie mir. [Kampf]', 'k', { if: ['e.a_frey', '!kampf_verloren'], do: ['rel.raeuber-1'] }],
    ['Was ist euch mein Schweigen wert?', 's'],
    ['Ich hab nichts gesagt.', null]]],
  b: ['Und wem genau? Soll ich mit der Liste von Hof zu Hof gehen? Du bist noch jung.', [['…', 'a']]],
  c: ['Woher willst du … Caspar, der Bub lügt.', [['Frag ihn doch.', 'c2']]],
  c2: ['[Der Wiedecaspar legt den Zettel ins Licht. Keiner am Feuer sagt etwas.] … Nimm sie. Nimm das Ding und geh. Aber stell mich nie wieder vor den anderen bloß.', [
    ['Es ging nie um dich.', null, { do: ['i+truhe', '+truhe_genommen', '+offen', 'rel.raeuber+1'] }],
    ['Dann tu’s nie wieder.', null, { do: ['i+truhe', '+truhe_genommen', '+offen', 'rel.raeuber-1', 'skill.kampf+1'] }]]],
  c1: ['Sagt wer? Du? Bring mir einen Beweis, und bring mir einen, auf den hier jemand hört.', [['Das werd ich.', null], ['Dann anders.', 'a']]],
  k: ['Du? … Na schön. Stöcke, keine Messer. Der Caspar schaut zu.', [['Komm.', null, { do: ['cmd.fight'] }], ['Lass gut sein.', 'a']]],
  s: ['Endlich redet er vernünftig. Sechs Gulden. Du hast keinen Wagen gesehen, keine Truhe und uns schon gar nicht.', [
    ['Sechs Gulden. Abgemacht. [Schweigen]', 's2', { do: ['+schweigegeld', '+entschieden', 'fl+6', 'rel.raeuber+3', 'rel.bauern-1'], tag: 'Entscheidung' }],
    ['Nein.', 'a']]],
  s2: ['Willkommen im Wald, Jakob.', [['…', null]]],
  zb: ['Du schlägst zu wie ein Ochs. Geh jetzt. Bevor ich’s mir anders überlege.', [['Ich geh.', null]]],
  zt: ['Du hast, was du wolltest. Was stehst du noch da?', [['Nichts.', null]]],
  zs: ['Du hast dein Geld. Reden kostet extra.', [['…', null]]],
  n2: ['', [['Ich geh.', null]]] },

schoell: { entry: [['tag2', 'n2'], ['gefasst', 'g'], ['verrat', 'z'], ['', 'a']],
  a: ['Name? … Jakob, vom Gögelhof. Schon notiert. Hast du etwas zu melden?', [
    ['Ich weiß, wo die Bande sitzt.', 'b', { if: ['lager'] }],
    ['Der Kolb hat gelogen. Es waren drei, ohne Flinten.', 'c', { if: ['d.zahl', '!amt_zahl'], do: ['+amt_zahl', 'rel.obrigkeit+1', 'rel.haendler-1'] }],
    ['Nein, Herr.', null]]],
  b: ['So. Dann sprich. Der Amtmann zahlt fünf Gulden, und er fragt nicht, woher du es weißt. Noch nicht.', [
    ['Am Köhler vorbei, nach Westen. [Die Bande verraten]', 'b2', { do: ['+verrat', '+entschieden', 'fl+5', 'rel.obrigkeit+3', 'rel.raeuber-4', 'rel.haendler+1', 'akte:Hinweis des Jakob auf das Lager'], tag: 'Entscheidung' }],
    ['Ich hab mich geirrt.', null, { do: ['rel.obrigkeit-1', 'akte:Jakob weiß mehr, als er sagt'] }]]],
  b2: ['Gut. Heute Nacht gehen wir hinein. Sonst noch etwas?', [
    ['Eine Truhe dort gehört der Witwe Frey. Ich kann es belegen.', 'b3', { if: ['d.frey', '!truhe_genommen'], do: ['+amt_frey'] }],
    ['Nein.', null]]],
  b3: ['Wird aufgenommen. Sie bekommt sie zurück, abzüglich der Gebühr. So ist die Ordnung.', [['Die Ordnung. Ja.', null]]],
  c: ['Interessant. Dann hat der Herr Kolb wohl auch beim Schaden gerundet. Das steht jetzt hier.', [['Gut.', 'a']]],
  g: ['Stehen bleiben! Was trägst du da? Eine Truhe, die auf der Liste steht. Das erklärst du mir jetzt.', [
    ['Ich bring sie der Witwe Frey zurück. Hier, der Webzettel.', 'g1', { if: ['e.zettel'], do: ['-gefasst', '+amt_kennt', 'skill.reden+1', 'akte:Jakob mit der Truhe der Frey angetroffen, Zettel vorgelegt'] }],
    ['Zwei Gulden, und Ihr habt mich nicht gesehen.', 'g2', { if: ['fl>=2'], do: ['-gefasst', '+amt_kennt', 'fl-2', 'rel.obrigkeit-1', 'akte:(kein Eintrag. Schöll hat zwei Gulden mehr.)'] }],
    ['Nehmt sie. [Truhe abgeben]', 'g3', { do: ['-gefasst', 'i-truhe', '+truhe_amt', '+entschieden', 'rel.obrigkeit+1', 'akte:Truhe bei Jakob sichergestellt'] }]]],
  g1: ['Hm. Name stimmt. Dann trag sie hin. Aber dass du sie hattest, das steht jetzt im Buch, und das Buch vergisst nichts.', [['Ja, Herr.', null]]],
  g2: ['Es ist dunkel im Wald. Man sieht so vieles nicht.', [['So ist es.', null]]],
  g3: ['Vernünftig. Die geht nach Pfedelbach, als Beweisstück.', [['Und die Witwe?', 'g4'], ['…', null]]],
  g4: ['Die kann einen Antrag stellen.', [['…', null]]],
  z: ['Du bist noch hier? Geh heim. Heute Nacht soll keiner im Wald sein.', [['Ja, Herr.', null]]],
  n2: ['', [['Ja, Herr.', null]]] }
};
DIALOG.bopp = { ...DIALOG.schoell, a: ['Der Schöll schreibt, ich lauf. Willst du etwas melden?', DIALOG.schoell.a[1]] };

/* ---------- Tag 2: jede Figur kennt die Folgen. Erste zutreffende Zeile. ---------- */
const DAY2 = {
  anna: [['verrat', 'Heute Nacht haben sie das Lager ausgehoben. Alle fragen, wer geredet hat. Ich frag nicht, Jakob. Ich seh dich an und frag nicht.'], ['truhe_zurueck', 'Bei der Barbara raucht der Kamin. Ich hab nicht gefragt, wie. Aber ich bin froh, dass ich dich geschickt hab.'], ['schweigegeld', 'Die Barbara packt. Und du hast auf einmal Geld im Sack. Ich kann rechnen.'], ['', 'Die Truhe liegt jetzt in Pfedelbach. Wenigstens hast du es versucht.']],
  mutter: [['zins', 'Die Geiß bleibt. Heute Morgen hab ich zum ersten Mal seit Wochen gesungen, sagt die Käthe.'], ['', 'Noch dreieinhalb Wochen bis Martini. Wir finden etwas. Wir haben immer etwas gefunden.']],
  noller: [['verrat', 'Sie waren im Morgengrauen auch hier. Haben das Heu durchstochen. Wegen wem wohl?'], ['', 'Ruhige Nacht. So mag ich’s.']],
  haas: [['verrat', 'Den Veltin haben sie. Den Caspar hab ich grad noch aus dem Moos gezogen. Red nicht mit mir.'], ['offen', 'Du hast ihn vor allen drangekriegt! Der Caspar hat gelacht. Der Veltin nicht.'], ['schweigegeld', 'Jetzt gehörst du dazu. Komisch, ich hab gedacht, das freut mich mehr.'], ['', 'Der Veltin ist sauer. Halt dich eine Weile vom Moos weg.']],
  weiss: [['verrat', 'Ein Bier? Nein. Für dich ist der Krug heute zerbrochen. Für lange.'], ['weiss_schweig', 'Du kannst schweigen. Das ist selten. Komm im Winter wieder, dann reden wir.'], ['', 'Es wird viel erzählt heute. Ich schenke ein und höre zu.']],
  kolb: [['verrat', 'Meine Ware ist wieder da! Der Dinkel wird trotzdem teurer. Das Risiko, verstehst du?'], ['', 'Ich fahr nicht mehr über den Wald. Sollen sie ihr Salz doch selber holen.']],
  frey: [['truhe_zurueck', 'Das Kleid hängt am Fenster. Der Zins ist bezahlt. Ich bleib am Rain, Jakob.'], ['amt_frey', 'Einer vom Amt war da. In drei Wochen bekomm ich die Truhe, sagt er. Elf Gulden statt vierzehn. Aber das Kleid.'], ['', 'Bis Martini muss ich hier heraus. Eine Base in Öhringen nimmt mich vielleicht.']],
  urban: [['verrat', 'Vierzig Stiefel durch meine Glut heut Nacht. Der Meiler ist hin. Danke auch.'], ['', 'Der Meiler zieht gut. Mehr will ich vom Leben nicht.']],
  caspar: [['', 'Du schon wieder. Setz dich. Heut ist das Feuer warm.']],
  veltin: [['schweigegeld', 'Im November kommt der nächste Wagen. Du bist dabei.'], ['', 'Was willst du noch?']],
  schoell: [['verrat', 'Der Amtmann lässt grüßen. Er merkt sich nützliche Leute.'], ['amt_kennt', 'Der Jakob mit der Truhe. Ja, dich hab ich im Buch.'], ['', 'Der Fall Kolb bleibt offen. Bei mir bleibt alles offen, bis es zu ist.']],
  bopp: [['', 'Wieder Regen in den Schuhen. Geh weiter.']]
};

/* ---------- Regeln ---------- */
const SKILLS = { schleichen: 'Heimlichkeit', kampf: 'Kampf', ueberleben: 'Überleben', reden: 'Soziales' };
const RELS = { bauern: 'Bauern', raeuber: 'Räuber', haendler: 'Händler', obrigkeit: 'Obrigkeit', familie: 'Familie' };

function newState() {
  return { v: 1, f: {}, e: [], d: [], i: ['stock'], fl: 1, akte: [], tage: 1, min: 15 * 60 + 40,
    rel: { bauern: 0, raeuber: 0, haendler: 0, obrigkeit: 0, familie: 0 },
    skill: { schleichen: 1, kampf: 1, ueberleben: 1, reden: 1 }, met: [], seen: [], log: [] };
}
function test(s, c) {
  if (!c) return true;
  if (c[0] === '!') return !test(s, c.slice(1));
  let m;
  if (c === 'nacht') return s.min < 360 || s.min > 1140;
  if ((m = c.match(/^fl(>=|<)(\d+)$/))) return m[1] === '<' ? s.fl < +m[2] : s.fl >= +m[2];
  if ((m = c.match(/^(skill|rel)\.(\w+)>=(-?\d+)$/))) return s[m[1]][m[2]] >= +m[3];
  if ((m = c.match(/^([edi])\.(\w+)$/))) return s[m[1]].includes(m[2]);
  return !!s.f[c];
}
const all = (s, cs) => (cs || []).every(c => test(s, c));

/* Wendet Effekte an, gibt Engine-Befehle und Meldungen zurück. */
function apply(s, effects) {
  const out = { cmds: [], notes: [] };
  for (const x of effects || []) {
    let m;
    if (x.startsWith('cmd.')) out.cmds.push(x.slice(4));
    else if (x.startsWith('akte:')) s.akte.push({ tag: s.tage, min: Math.floor(s.min), x: x.slice(5) });
    else if ((m = x.match(/^e\+(\w+)$/))) { if (!s.e.includes(m[1])) { s.e.push(m[1]); out.notes.push('Neu im Archiv: ' + EVIDENCE[m[1]].t); } }
    else if ((m = x.match(/^i([+-])(\w+)$/))) {
      if (m[1] === '+') { if (!s.i.includes(m[2])) s.i.push(m[2]); out.notes.push('Erhalten: ' + ITEMS[m[2]].t); }
      else s.i = s.i.filter(k => k !== m[2]);
    }
    else if ((m = x.match(/^fl([+-]\d+)$/))) { s.fl += +m[1]; out.notes.push((+m[1] > 0 ? '+' : '−') + Math.abs(+m[1]) + ' Gulden'); }
    else if ((m = x.match(/^(rel|skill)\.(\w+)([+-]\d+)$/))) {
      s[m[1]][m[2]] += +m[3];
      if (m[1] === 'skill') out.notes.push(SKILLS[m[2]] + ' gestiegen');
      else if (Math.abs(+m[3]) > 1) { const ez = { obrigkeit: 'Das Amt', familie: 'Deine Familie' }[m[2]]; out.notes.push(ez ? ez + (+m[3] > 0 ? ' achtet dich mehr' : ' misstraut dir') : RELS[m[2]] + (+m[3] > 0 ? ' achten dich mehr' : ' misstrauen dir')); };
    }
    else if (x[0] === '+') s.f[x.slice(1)] = 1;
    else if (x[0] === '-') delete s.f[x.slice(1)];
    else throw new Error('Unbekannter Effekt: ' + x);
  }
  return out;
}
function entry(s, who) { return DIALOG[who].entry.find(([c]) => test(s, c))[1]; }
function node(s, who, id) {
  const n = DIALOG[who][id];
  const text = id === 'n2' ? DAY2[who].find(([c]) => test(s, c))[1] : n[0];
  return { text, opts: n[1].filter(o => all(s, o[2] && o[2].if)) };
}
function deduce(s, a, b) {
  for (const [id, d] of Object.entries(DEDUCTIONS))
    if ((d.a === a && d.b === b) || (d.a === b && d.b === a)) {
      if (s.d.includes(id)) return { known: true, id };
      s.d.push(id); return { id };
    }
  return null;
}
function objective(s) {
  const f = s.f, has = k => s.e.includes(k);
  if (f.tag2) return STORY.hText ? STORY.hText() : 'Ein neuer Morgen. Sieh, was deine Entscheidung bewirkt hat.';
  if (s.i.includes('truhe')) return 'Bring die Truhe zu Barbara Frey am Rain. Meide die Amtsknechte.';
  if (f.entschieden) return 'Geh heim zum Häuslein hinter dem Gögelhof und schlaf.';
  if (!f.start) return 'Sprich mit Anna am Brunnen des Gögelhofs.';
  const clues = ['stamm', 'buch', 'zettel', 'tritt'].filter(has).length;
  if (clues < 4) return `Untersuche den überfallenen Wagen im Hohlweg (${clues}/4 Spuren).`;
  if (f.im_lager && !has('a_frey')) return 'Entscheide dich am Feuer. Oder frag erst Barbara Frey am Rain.';
  if (!has('a_frey')) return 'Barbara Frey hatte Ware auf dem Wagen. Sprich mit ihr in der Kate am Rain.';
  if (!s.d.includes('frey')) return 'Leg im Archiv den Webzettel und die Aussage der Weberin zusammen.';
  if (!f.lager) return f.losung ? 'Folge dem Trampelpfad hinter dem Köhler nach Westen.' : 'Finde das Lager: Frag den Göckelbub oder folge der Spur nach Westen.';
  if (f.veltin_besiegt && !f.truhe_genommen) return 'Nimm die Truhe aus dem Lager.';
  if (!f.im_lager) return 'Hol die Truhe aus dem Lager: offen am Feuer oder heimlich bei Nacht.';
  return 'Stell Veltin zur Rede, nimm sein Geld, hol dir die Truhe oder geh zum Amt.';
}
/* Truhe im Lager nehmen: erlaubt, sobald sie als Beute erkannt ist */
const canTake = s => !s.i.includes('truhe') && !s.f.truhe_genommen && !s.f.tag2 && !!s.f.start;

/* ---------- Folgen nach der Nacht ---------- */
function outcome(s) {
  const f = s.f, r = [];
  const id = f.verrat ? 'verrat' : f.truhe_zurueck ? (f.offen ? 'anklage' : 'rueckgabe') : f.schweigegeld ? 'schweigen' : 'verloren';
  const title = { verrat: 'Fünf Gulden vom Amt', anklage: 'Ein Zettel am Feuer', rueckgabe: 'Ohne ein Wort', schweigen: 'Der Preis des Schweigens', verloren: 'Beweisstück Nummer sieben' }[id];
  if (f.verrat) r.push('In der Nacht hebt das Amt das Lager aus. Veltin wird in Eisen nach Pfedelbach geführt, die anderen entkommen ins Moos.');
  if (f.truhe_zurueck) r.push(f.abgezwackt ? 'Barbara Frey hat das Taufkleid und zehn Gulden. Die fehlenden vier hat sie nicht vergessen.' : 'Barbara Frey bleibt am Rain. Das Taufkleid hängt am Fenster.');
  else if (f.amt_frey) r.push('Barbara Frey bekommt ihre Truhe in drei Wochen zurück. Abzüglich drei Gulden Gebühr.');
  else r.push('Barbara Frey muss vor dem Winter aus der Kate. Wohin, weiß sie nicht.');
  if (f.zins) r.push('Der Zins deiner Mutter ist bezahlt.'); else r.push('Deine Mutter schuldet dem Amt noch immer vier Gulden.');
  if (f.buch_feuer) r.push('Zwölf Höfe schulden Kolb nichts mehr, was er beweisen könnte.');
  else if (f.buch_kolb) r.push('Kolb hat sein Schuldbuch wieder und fängt mit der ersten Seite an.');
  if (!f.verrat) r.push('Kolb meidet fortan den Wald. Salz und Korn werden auf den Höfen knapp.');
  if (f.weiss_schweig && !f.verrat) r.push('Heinrich Weiß hat sich deinen Namen gemerkt.');
  if (s.akte.length) r.push('Im Buch des Amtes steht dein Name.');
  return { id, title, lines: r };
}

const HISTORY = [
  ['H1', 'Ohrn und Brettach', 'Die Ohrn entspringt östlich von Bubenorbis, fließt an Öhringen vorbei und nach knapp 33 Kilometern in den Kocher. Auch Brettach und Bibers münden dort. Lauf und Entfernungen sind im Spiel stark verkürzt.'],
  ['H1', 'Kirchen von innen', 'St. Michael in Hall und die Stiftskirche in Öhringen sind gotische Hallenkirchen mit drei Schiffen. Raumform und Kunstwerke im Spiel sind vereinfacht. Wie die Mainhardter Kirche 1768 innen aussah, ist mir nicht bekannt.'],
  ['H2', 'Goldener Adler', 'Das Gasthaus am Haller Markt gibt es wirklich. Seine Lage in der Häuserzeile und die Einrichtung sind im Spiel frei gewählt, ebenso die übrigen Wirtshäuser. Neun Uhr als Schluss ist aus Kirchenvisitationen im benachbarten Baden bekannt und hier übernommen.'],
  ['H2', 'Land kaufen und abzahlen', 'Der Zins zu Martini und der Zehnt sind belegt. Dass ein Häuslerssohn 1768 so einfach Grund vom Amt kaufen konnte, ist eine Freiheit des Spiels.'],
  ['H1', 'Die Bande', 'Rund 50 Räuber sind namentlich überliefert. Der Göckelbub, das Gögelmännle, der Wiedecaspar und Heinrich Weiß haben gelebt.'],
  ['H1', 'Cröffelbacher Steige', 'Am 15. Mai 1768 überfiel die Bande dort die Postkutsche, fünf Monate vor dieser Quest.'],
  ['H1', 'Das Ende', '1772 wurde ein Räuber unter Folter befragt. 1773 folgten Hinrichtungen: am 9. März in Pfedelbach, am 17. September in Maienfels.'],
  ['H1', 'Der eine, der davonkam', 'Heinrich Weiß, Wirt und Richter, galt vielen Angeklagten als Hauptmann. 1772 wurde er verhaftet, dann freigesprochen. Er kehrte in sein Richteramt zurück und starb 1787.'],
  ['H1', 'Wild und Recht', 'Jagen durfte nur die Herrschaft. Bauern durften Hirsch und Sau vom Feld scheuchen, aber nicht schießen, und mussten bei der Jagd als Treiber dienen. Der Wolf war davon ausgenommen: Ihn durfte jeder töten.'],
  ['H1', 'Ochsen für Paris', 'Mastochsen aus Hohenlohe gingen im 18. Jahrhundert auf eigenen Beinen bis nach Straßburg und Paris. Den Handel betrieben Gesellschaften aus Künzelsau und Kupferzell. Der Weg über Mainhardt und der Schlagbaum im Spiel sind angenommen.'],
  ['H1', 'Der Gipspfarrer', 'Johann Friedrich Mayer, Pfarrer in Kupferzell, warb in diesen Jahren für Klee auf der Brache, Stallfütterung und Gips als Dünger.'],
  ['H2', 'Hund und Lappen', 'Knüppel am Hals der Bauernhunde und Tuchlappen, die das Wild vor die Schützen lenken, sind aus der Jagd der Zeit bekannt. Für Mainhardt ist beides hier angenommen.'],
  ['H2', 'Der Alltag', 'Fachwerk auf Steinsockel, Köhlerei, Heimweberei, Kauf auf Borg und Abgabendruck sind aus der Zeit rekonstruiert. Preise und Summen im Spiel sind Setzungen.'],
  ['F', 'Diese Quest', 'Der Überfall auf Kolb, die Truhe, Jakob, Anna, Veltin, Kolb, Barbara Frey, Urban und die Amtsknechte sind erfunden. Ebenso jedes Wort der historischen Figuren.'],
  ['H1', 'Die Karte', 'Richtung und Reihenfolge der Orte folgen der Beschreibung des Oberamts Weinsberg von 1861 und heutigen Koordinaten. Entfernungen sind stark verkürzt. Drei Abweichungen bleiben: Gögelhof und Waspenhof liegen im Spiel nebeneinander südlich von Mainhardt, in Wirklichkeit liegt der Gögelhof bei Ammertsweiler. Das Neuwirtshaus steht im Spiel zwischen Waspenhof und Mainhardt, in Wirklichkeit liegt der Ort dieses Namens an der Hauptstraße von Mainhardt nach Öhringen. Hall liegt im Spiel genau östlich, in Wirklichkeit etwas nördlicher.'],
  ['H1', 'Markt in Mainhardt', 'Das Marktrecht bekam Mainhardt erst 1784. Darum gibt es 1768 im Ort noch keinen Jahrmarkt.'],
  ['H1', 'Die Poststraße', 'Die Landstraße von Heilbronn über Ammertsweiler und Mainhardt nach Hall war Poststraße. Fahrplan, Preise, Farben und Halteplätze der Kutsche sind angenommen.'],
  ['H1', 'Pfedelbach und Maienfels', 'Schloss Pfedelbach stammt von 1572: vier Flügel, Ecktürme, Torturm. In beiden Orten wurden 1773 Räuber hingerichtet. Die Burg Maienfels ist im Spiel frei nachempfunden.'],
  ['H1', 'Hohenstraßen und der Fuchsschwanz', 'Die Bande bestand aus drei Rotten: der Ammertsweiler, der Neuhütter und der Fuchsschwänzer. Fuchsschwanz heißt der nördliche Teil von Hohenstraßen.']
];
const SOURCES = [['H. Clauss: Der Streit um das Kirchenbauwesen in Mainhardt', 'https://journals.wlb-stuttgart.de/index.php/wfr/article/download/5455/5391/10158'], ['Baugeschichte Goldener Adler, Schwäbisch Hall', 'https://cms.dextermedia.de/documents/05213469378/Baugeschichte_Goldener_Adler.pdf'], ['H. Bauer: Die Stiftskirche zu Öhringen', 'https://journals.wlb-stuttgart.de/index.php/zhvwf/article/download/3838/3825/7191'], ['Kirche St. Michael Schwäbisch Hall', 'https://www.hohenlohe.de/attraktion/kirche-st.-michael-schwaebisch-hall-3e8745591d'], ['Wikipedia: Heinrich Weiß (Räuber)', 'https://de.wikipedia.org/wiki/Heinrich_Wei%C3%9F_(R%C3%A4uber)'], ['G. Wunder: Rezension zu Egil Pastor, Die Räuber vom Mainhardter Wald (1986)', 'https://journals.wlb-stuttgart.de/index.php/wfr/article/download/8290/8172/15450'], ['Waldwissen: Von Hirschen und Menschen', 'https://www.waldwissen.net/de/lebensraum-wald/wald-und-wild/jagdpraxis/von-hirschen-und-menschen'], ['R. Wolf: Erinnerungen an die letzten Wölfe (Schwäbische Heimat 2000)', 'https://journals.wlb-stuttgart.de/index.php/sh/article/download/7086/6971/13147'], ['Merkmale der Viehwirtschaft in Hohenlohe (Landeskunde BW)', 'https://www.schule-bw.de/faecher-und-schularten/gesellschaftswissenschaftliche-und-philosophische-faecher/landeskunde-landesgeschichte/module/epochen/geowissenschaft/landwirtschaft/pfitzingen/d5.pdf'], ['Genealogie Mainhardt: Die Räuber', 'https://genealogie-mainhardt.de/raeuber']];

return { PEOPLE, EVIDENCE, DEDUCTIONS, ITEMS, DIALOG, DAY2, SKILLS, RELS, HISTORY, SOURCES, newState, test, all, apply, entry, node, deduce, objective, canTake, outcome };
})();
if (typeof module !== 'undefined') module.exports = STORY;
