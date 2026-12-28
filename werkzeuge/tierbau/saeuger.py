import sys;sys.path.insert(0,'/home/claude/bau/tierbau');from tierbau import *
rgb=lambda *v:np.array(v)/255.
mix=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def vier(S):
    """Vierbeiner: L Rumpf (Schulter bis Huefte), h Rueckenhoehe der Achse, rb (Breite,Hoehe) Rumpf, ..."""
    t=Tier();L,h=S['L'],S['h'];bw,bh=S['rb'];ku=S.get('kurve',0.);zf,zb=L/2,-L/2;k=bh*.35;hz=S.get('hinten',1.);T=S.get('kopf',{});be=S.get('bein',.16)*h;pl=S.get('platt',0)
    t.bein('brust','w',(0,h,0));t.bein('hals','brust',(0,h+bh*.25,zf*.92));na,nl=S.get('hals',(.6,.5*L));nk=R(0,h+bh*.25+np.sin(na)*nl,zf*.92+np.cos(na)*nl);t.bein('kopf','hals',nk)
    # Rumpf
    t.ell((0,h,zf*.62),(bw*S.get('schulter',1.),bh*S.get('schulter',1.)*1.02,L*.33),'brust',k=k);t.ell((0,h-bh*.06+ku,0),(bw*.98,bh*.96,L*.40),'brust',k=k);t.ell((0,h+ku*.6,zb*.62),(bw*hz,bh*hz,L*.33),'w',k=k)
    # Hals
    r0,r1=S.get('rhals',(bw*.75,bw*.55));t.kap((0,h+bh*.1,zf*.75),nk,r0,r1,'hals',k=k)
    if 'maehne' in S:t.ell((0,(h+nk[1])/2-bh*.1,(zf+nk[2])/2),S['maehne'],'hals',(-na*.7,0,0),k)
    # Kopf: Schaedel, Schnauze, Backen
    kl,kw,kh=T['l'],T['w'],T['h'];sl=T.get('schnauze',.5)*kl;nei=T.get('neig',.25);v=R(0,-np.sin(nei),np.cos(nei));c=nk+v*kl*.18;t.ell(c,(kw,kh,kl*.36),'kopf',(nei,0,0),kh*.35);e=c+v*(kl*.30+sl);s0,s1=T.get('rs',(kw*.62,kw*.36));t.kap(c+v*kl*.18-R(0,kh*.18,0),e-R(0,kh*.22,0),s0,s1,'kopf',kh*.35)
    if T.get('backe'):t.ell(c+R(kw*.62,-kh*.25,kl*.08),(kw*.5,kh*.52,kl*.2),'kopf',k=kh*.25,sp=True)
    t.nase=e-R(0,kh*.16,0)+v*s1;t.ell(e-R(0,kh*.12,0)+v*s1*.75,(s1*.62,s1*.5,s1*.5),'kopf',k=s1*.2,f=t.f(T.get('nase',rgb(40,30,28))))
    # Ohren
    o=T.get('ohr');
    if o:
        ol,ob,ow,oz=o;p=c+R(kw*T.get('ox',.62),kh*.72,-kl*oz);t.ell(p+R(np.sin(ow)*ol*.45,np.cos(ow)*ol*.45,-ol*.06),(ob,ol*.62,ob*.42),'kopf',(-.15,.45,-ow),kh*.12,sp=True);t.ohr=(p,ol)
    # Vorderbein und Hinterbein
    w=bw*S.get('spur',.62);sb=S.get('spreiz',0.)
    A=[R(w,h*.86,zf*.80),R(w*1.05+sb*.5,h*.47,zf*.80-.10*h),R(w+sb,h*.16,zf*.80+.01*h),R(w+sb*1.1,be*.22,zf*.80+(.12+.10*pl)*h)]
    H=[R(w,h*.90,zb*.80),R(w*1.12+sb*.5,h*.50,zb*.80+.17*h),R(w+sb,h*(.27-.15*pl),zb*.80-.15*h),R(w+sb*1.1,be*.22,zb*.80+(.03+.10*pl)*h)]
    for n,Q,d in(('v',A,1.),('h',H,S.get('keule',1.25))):
        t.paar(n+'1','brust' if n=='v' else 'w',Q[0]);t.paar(n+'2',n+'1',Q[1]);t.paar(n+'3',n+'2',Q[2]);t.kap(Q[0],Q[1],be*1.25*d,be*.72*d,n+'1',be*.5,sp=True);t.kap(Q[1],Q[2],be*.66*d,be*.38,n+'2',be*.3,sp=True);t.kap(Q[2],Q[3],be*.38,be*.36*S.get('pfote',1.),n+'3',be*.25,sp=True)
        if S.get('pfote',1.)>.8:t.ell(Q[3]+R(0,.02*h,.02*h),(be*.42*S.get('pfote',1.),be*.27*S.get('pfote',1.),be*.62*S.get('pfote',1.)),n+'3',k=be*.15,sp=True)
    # Schwanz
    sl,r0,r1,sw,sk=S.get('schwanz',(.2*L,.02,.01,-.6,0.));p=R(0,h+bh*.45,zb*.98-bh*.10);m=4;t.sn=[]
    for i in range(m):
        q=p+R(0,np.sin(sw),-np.cos(sw))*sl/m;n=f's{i}';t.bein(n,f's{i-1}' if i else 'w',p);a,b=(np.interp(j/m,[0,.35,.8,1],[r0*.7,r0,(r0+r1)/2,r1]) if S.get('busch') else r0+(r1-r0)*j/m for j in(i,i+1));t.kap(p,q,a,b,n,min(a,b)*.6+.001,q=S.get('sflach',1.));p=q;sw+=sk/m;t.sn.append(n)
    t.S=S;t.A=A;t.Hb=H;t.c=c;t.v=v;t.nk=nk;return t
def gang(t,friss=None,wach=.25,A=.42,lauf=.75,extra=None):
    o={};S=t.S
    for i in range(4):
        q={};ph=i/4*2*np.pi
        for n,f in(('h1',0),('v1',.25),('h1_',.5),('v1_',.75)):
            a=ph+f*2*np.pi;sw=np.sin(a)*A;be=max(0,np.cos(a))*.75;h=n[0]=='h';u='_' if n.endswith('_') else '';q[n]=(-sw,0,0);q[n[0]+'2'+u]=(be*(1 if h else -.9) if not h else be*.8,0,0);q[n[0]+'3'+u]=(be*(-.6 if h else .9),0,0)
        for j,s in enumerate(t.sn):q[s]=(0,.10*np.sin(ph-j*.8),0)
        q['hals']=(.05*np.sin(ph*1),0,0);o[f'g{i}']=t.pose(q)
    for i,(v,h,b,y) in enumerate(((-.9,.8,-.20,.05),(-.2,-.1,-.05,.12),(.75,-.95,.22,.04),(.2,.2,.05,0.))):
        q={'brust':(b,0,0,0,y*S['h'],0),'w':(-b*.6,0,0,0,y*S['h'],0),'hals':(-b*.7,0,0)}
        for u in('','_'):e=.12*(1 if u else -1);q['v1'+u]=(v*lauf+e,0,0);q['h1'+u]=(h*lauf-e,0,0);q['v2'+u]=(-max(0,v)*.0-(.9 if i in(2,3) else .1),0,0) if 0 else ((.8 if i==2 else .15),0,0);q['h2'+u]=((.9 if i==3 else .1),0,0)
        o[f'r{i}']=t.pose(q)
    fw=friss if friss is not None else .9;d={'hals':(fw,0,0),'kopf':(-fw*.25,0,0)};o['friss']=t.pose(d);o['wach']=t.pose({'hals':(-wach,0,0),'kopf':(wach*.8,0,0)});l={}
    for n in('v1','v1_','h1','h1_'):l[n]=(.35 if n[0]=='v' else -.35,0,0)
    l['hals']=(.25,.3,0);o['liegt']=t.pose(l)
    if extra:o.update({k:t.pose(v) for k,v in extra.items()})
    return o
def bauch(P,N,h,bh):return st(.05,-.75,N[:,1])*st(h+bh*.2,h-bh*.6,P[:,1])
def fell(P,a,s,am=.18):return (1-am/2+am*rau(P+3,9/s))[:,None]*(1-am/3+am*.66*rau(P*[1,1,.35]+7,55/s))[:,None]*a
OUT=Lager();B={}
def fertig(n,S,malen,auge,h=None,ziel=2000,nachher=None,**g):
    t=vier(S);nachher and nachher[0](t);gr=S['L']+S['kopf']['l'];t.netz(h or gr/105,ziel);t.male(lambda P,N:np.clip(malen(t,P,N),0,1))
    P=t.P;fuss=1-.30*st(S['h']*.18,0,P[:,1]);t.Q*=fuss[:,None]
    c=t.c+R(t.S['kopf']['w']*auge[0],t.S['kopf']['h']*auge[1],t.S['kopf']['l']*auge[2]);t.auge(c,t.S['kopf']['h']*auge[3],iris=auge[4] if len(auge)>4 else None)
    len(nachher or [])>1 and nachher[1](t);p=gang(t,**g);OUT.tier(n,t,p,fell=1);B[n]=(t,p)
