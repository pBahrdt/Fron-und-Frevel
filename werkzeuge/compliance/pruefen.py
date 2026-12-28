#!/usr/bin/env python3
"""Lizenzprüfung des ausgelieferten Spiels.
  python3 werkzeuge/compliance/pruefen.py              prüft, Fehler = Rückgabewert 1
  python3 werkzeuge/compliance/pruefen.py --schreiben  erneuert Inventar, Stückliste und Werkverzeichnis
"""
import sys,os,re,csv,json,hashlib,fnmatch,uuid,subprocess
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);from herkunft import W,REGELN
R=os.path.dirname(os.path.dirname(H));ORDNER='der preis des Schweigens - Mainhardt 1768';S=os.path.join(R,ORDNER);C=os.path.join(R,'compliance')
ERLAUBT={'CC0-1.0','MIT','Apache-2.0','OFL-1.1'};EIGEN='GPL-3.0-only';F=[];N=0
def soll(ok,t):
    global N;N+=1
    if not ok:F.append(t)
def sha(p):return hashlib.sha256(open(p,'rb').read()).hexdigest()
alle=sorted(os.path.relpath(os.path.join(d,f),S).replace(os.sep,'/') for d,_,fs in os.walk(S) for f in fs);inv=[];benutzt=set();regel=set()
for f in alle:
    t=next((i for i,(m,_,_) in enumerate(REGELN) if fnmatch.fnmatchcase(f,m)),None);soll(t is not None,'Datei ohne Herkunft: '+f)
    if t is None:continue
    m,q,b=REGELN[t];regel.add(t);benutzt|=set(q);L=sorted({W[k][2] for k in q});soll(set(L)<=ERLAUBT,f'Lizenz nicht erlaubt: {f} {L}')
    p=os.path.join(S,f);inv.append(dict(datei=ORDNER+'/'+f,bytes=os.path.getsize(p),sha256=sha(p),art='fremd' if m[:4] in('lib/','schr') else 'bearbeitet' if q and q!=['kitten'] else 'erzeugt mit KI-Modell' if q else 'eigen',werke=' '.join(q),lizenz=' AND '.join(L) or EIGEN,bearbeitung=b))
for i,(m,_,_) in enumerate(REGELN):soll(i in regel,'Regel ohne Datei: '+m)
for k in W:soll(k in benutzt,'Werk im Verzeichnis, aber nicht benutzt: '+k)
# Hinweise im Spiel
liz=open(S+'/lizenzen.txt',encoding='utf-8').read()
for k in sorted(benutzt):
    n=W[k][0].split(' (')[0]
    if k[:3]in('ph:','og:','acg'):soll(n in liz and W[k][3] in liz,'Fehlt in lizenzen.txt: '+n)
for t in('Copyright © 2010-2026 three.js authors','Copyright (c) 2020 Microsoft','WITHOUT WARRANTY OF ANY KIND','Apache License'):soll(t in liz,'Pflichthinweis fehlt: '+t)
ofl=open(S+'/schrift/OFL.txt',encoding='utf-8').read();soll('SIL OPEN FONT LICENSE Version 1.1' in ofl and 'Grenze Gotisch Project Authors' in ofl,'OFL-Wortlaut fehlt')
for f in('Apache-2.0.txt','MIT-Rocketbox.txt','MIT-three.js.txt','CC0-1.0.txt','OFL-1.1-Grenze.txt'):soll(os.path.getsize(os.path.join(C,'LICENSES',f))>900,'Lizenztext fehlt: '+f)
gpl=[open(p,'rb').read() for p in(R+'/LICENSE',S+'/LICENSE.txt',C+'/LICENSES/GPL-3.0.txt')];soll(len(set(gpl))==1 and b'Version 3, 29 June 2007' in gpl[0] and len(gpl[0])>35000,'Wortlaut der GPL 3.0 fehlt oder weicht ab');soll('GPL-3.0-only' in liz and 'Copyright (C) 2026 Patrick Bahrdt' in liz,'Eigener Lizenzhinweis fehlt in lizenzen.txt')
# Fremdserver, Geheimnisse, Pfade
RE=re.compile(r'''(?:fetch\(|import\(|from\s+|src\s*=\s*|url\(|\.load\()\s*["'`]?https?://''');G=re.compile(r'ghp_[A-Za-z0-9]{20}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{24}|BEGIN [A-Z ]*PRIVATE KEY')
for f in alle:
    if f.endswith(('.js','.html','.txt')):
        t=open(os.path.join(S,f),encoding='utf-8').read();soll(not RE.search(t) or f.startswith('lib/'),'Lädt von fremdem Server: '+f);soll(not G.search(t),'Geheimnis: '+f);soll('/home/' not in t,'Entwicklerpfad: '+f)
        if not f.startswith('lib/'):soll(not re.search(r'sendBeacon|WebSocket|document\.cookie|XMLHttpRequest|\beval\(|new Function',t),'Unerwartete Netz- oder Codefunktion: '+f)
for w in os.walk(R):
    if '.git' in w[0].split(os.sep):continue
    for f in w[2]:soll(not f.lower().endswith(('.onnx','.npz','.ttf','.otf','.fbx','.max','.exe','.so','.dll','.zip')),'Unerwartete Datei: '+os.path.join(w[0],f))
print(len(alle),'Dateien,',len(benutzt),'fremde Werke,',N,'Prüfungen,',len(F),'Fehler');[print('FEHL',x) for x in F]
if '--schreiben' in sys.argv:
    with open(C+'/inventar.csv','w',newline='',encoding='utf-8') as o:w=csv.DictWriter(o,inv[0]);w.writeheader();w.writerows(inv)
    ko=[]
    for k in sorted(benutzt):
        t,wer,l,u,ueb,st=W[k];c={'type':'library' if k=='three' else 'machine-learning-model' if k=='kitten' else 'data','bom-ref':k,'name':t,'version':st,'author':wer,'licenses':[{'license':{'id':l}}],'scope':'excluded' if k=='kitten' else 'required','externalReferences':[{'type':'website','url':u}],'properties':[{'name':'bezogen-ueber','value':ueb}]}
        if k=='three':c['purl']='pkg:npm/three@0.188.0';c['hashes']=[{'alg':'SHA-256','content':sha(S+'/lib/three.module.js')}]
        ko.append(c)
    for v in inv:ko.append({'type':'file','name':v['datei'],'hashes':[{'alg':'SHA-256','content':v['sha256']}],'licenses':[{'expression':v['lizenz']}],'properties':[{'name':'werke','value':v['werke']},{'name':'bearbeitung','value':v['bearbeitung']}]})
    n=uuid.uuid5(uuid.NAMESPACE_URL,''.join(v['sha256'] for v in inv));json.dump({'bomFormat':'CycloneDX','specVersion':'1.6','serialNumber':'urn:uuid:'+str(n),'version':1,'metadata':{'component':{'type':'application','bom-ref':'spiel','name':'Fron & Frevel: Der Preis des Schweigens','version':'r188'}},'components':ko,'dependencies':[{'ref':'spiel','dependsOn':[k for k in sorted(benutzt) if k!='kitten']}]},open(C+'/sbom.cdx.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    print('geschrieben: inventar.csv, sbom.cdx.json')
sys.exit(bool(F))
