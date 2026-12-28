# Outtakes: heitere Zupfmusik, 24 s; dazu leises Gelaechter hinter der Kamera am Ende
src=open('szenen.py').read();exec(src[:src.index("if '")] if "if '" in src else src)
s=25;L=int(s*R);x=np.zeros(L);q=.30
W=[('D4',1),('F4',1),('A4',1),('F4',1),('G4',1),('E4',1),('C4',1),('E4',1),('F4',1),('A4',1),('D5',1),('A4',1),('G4',.5),('F4',.5),('E4',1),('D4',2)]
t=.4
for r in range(5):
    for n,d in W:
        if t<s-3.2: leg(x,t+rng.uniform(-.008,.012),zupf(f(n),.42*(1+(d>1)),.8),.34)
        if t<s-3.2 and r%2: leg(x,t+.012,zupf(f(n)/2,.35,.5),.16)
        t+=d*q
t=.4
for i in range(int((s-3.6)/(q*2))):
    b=['D3','A2','C3','G3','F3','D3','C3','A2'][(i//2)%8] if i%2==0 else None
    if b: leg(x,t,zupf(f(b),.5,.25),.40)
    else: leg(x,t,zupf(f('A3'),.22,.6),.14);leg(x,t,zupf(f('D4'),.22,.6),.12)
    t+=q*2
w=np.zeros(L);leg(w,17.4,lachen(6,165,5.6),.30);leg(w,17.9,lachen(5,215,6.1,AE),.22);leg(w,18.5,lachen(7,140,5.1),.24)
w=lp(w,3400,1);schreib('sz_gag.mp3',np.stack([x*.62+w,x*.62+w*.8])+raum(x*.5+w*.6,.8,5200)*.16,.5,2)
