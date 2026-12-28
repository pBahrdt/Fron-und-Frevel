from rollen import *
S='/home/claude/spiel/ton/';Z=json.load(open('/home/claude/bau/stimme/texte.json'));A=json.load(open(S+'stimmen.json'))
print(list(A)[:3],type(A[list(A)[0]]).__name__)
for w in dict.fromkeys(v for v,_ in Z):
    f=S+f'st_{w}.mp3';I=A.setdefault(w,{});b=open(f,'rb').read() if os.path.exists(f) else b'';n=0;z=0
    for v,t in Z:
        if v!=w or t in I or not re.search(r'\w',nur(w,t)) or w not in D:continue
        y=fein(sprich(w,nur(w,t)));m=mp3(y);I[t]=[len(b),len(m),round(len(y)/R,2)];b+=m;n+=1;z+=len(y)/R
    if n:open(f,'wb').write(b);print(w,n,'%.0fs'%z,flush=True)
json.dump(A,open(S+'stimmen.json','w'),ensure_ascii=False,separators=(',',':'))
