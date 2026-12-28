from rollen import *
O='/home/claude/bau/kitten/aus/';os.makedirs(O,exist_ok=True);Z=json.load(open('/home/claude/bau/stimme/texte.json'))
for w in sys.argv[1:]:
    b=b'';I={};Y=[]
    for v,t in Z:
        if v!=w or t in I or not re.search(r'\w',nur(w,t)):continue
        y=fein(sprich(w,nur(w,t)));m=mp3(y);I[t]=[len(b),len(m),round(len(y)/R,2)];b+=m;Y.append(y)
    open(O+f'st_{w}.mp3','wb').write(b);json.dump(I,open(O+w+'.json','w'),ensure_ascii=False)
    a=np.concatenate(Y)[:R*25];F,_=f0(a.astype(float),hi=520);v=F[F>0];n=sum(len(re.sub(r'\W','',k)) for k in I);d=sum(x[2] for x in I.values());print(w,len(I),'%.0fs F0 %.0f sd %.1f Z/s %.1f %dKB'%(d,np.median(v),np.std(12*np.log2(v/np.median(v))),n/d,len(b)//1024),flush=True)
