import re,sys,json,math
# Gera src/lib/signature.json: python3 scripts/gen-signature.py src/lib/signature EMSAllure.svg
# (EMSAllure.svg vem do pacote npm hersheytext, pasta svg_fonts). Ajuste os pontos de cada letra em glyph().
src=open(sys.argv[2] if len(sys.argv)>2 else 'EMSAllure.svg').read(); out=sys.argv[1]
G={}
for m in re.finditer(r'<glyph unicode="([^"]+)"[^>]*?horiz-adv-x="([\d.]+)"(?:[^>]*?d="([^"]*)")?',src):
    sps=[]
    for sp in (m.group(3) or '').split('M'):
        n=[float(x) for x in re.findall(r'-?[\d.]+',sp)]
        if len(n)>=2: sps.append([(n[i],n[i+1]) for i in range(0,len(n),2)])
    G[m.group(1)]=(float(m.group(2)),sps)
def glyph(c,nxt):
    adv,sps=G[c]
    if c=='a': pts=sps[0][::-1]
    elif c=='t': pts=sps[0]
    elif c=='b':
        p=sps[0]; i=p.index((37.8,53.6))
        pts=p[:i+1]+[(135,18.9),(200,45),(287,120),(330,190),(360,255),(350,300),(320,325),(285,318),(295,295),(350,290),(420,300)]
    elif c=='s':
        # s fechado: sobe até a ponta, desce pela barriga e sai pela base
        pts=[(-31.5,183),(10,220),(45,265),(80,320),(105,350),(110,330),(120,290),(165,230),(195,165),(190,105),(155,50),(95,12),(35,5),(5,25),(15,45),(60,40),(130,50),(230,110),(300,175)]
    elif c=='o':
        pts=[(195,337),(142,365),(66,315),(-6,233),(-40,161),(-56,75),(12,9),(101,41),(183,110),(230,208),(239,262),(222,305),(198,322),(190,300),(225,270),(290,240),(359,205)]
    else: pts=[p for sp in sps for p in sp]
    return adv,pts
word="Mteusbarbosa"
line=[];x=0;tx=None
for k,c in enumerate(word):
    adv,pts=glyph(c,word[k+1] if k+1<len(word) else None)
    if c=='t': tx=x
    line+=[(x+px,py) for px,py in pts]
    x+=adv*1.06
ex,ey=line[-1]
# floreio: desce num arco largo por baixo da palavra, volta e corta o t
line+=[(ex+60,ey+20),(ex+110,ey-20),(ex+90,ey-130),(ex-60,ey-230),(x*0.6,-245),(tx+520,-235),(tx+200,-215),(tx+70,-160),(tx+20,-60),(tx-10,80),(tx-35,240),(tx-45,320),(tx-10,350),(tx+120,360),(tx+260,366),(tx+340,368)]
def chaikin(p,it):
    for _ in range(it):
        q=[p[0]]
        for a,b in zip(p,p[1:]):
            q+=[(0.75*a[0]+0.25*b[0],0.75*a[1]+0.25*b[1]),(0.25*a[0]+0.75*b[0],0.25*a[1]+0.75*b[1])]
        q.append(p[-1]); p=q
    return p
P=chaikin([(px,-py) for px,py in line],2)
# reduz pontos colineares
def rdp(pts,eps):
    if len(pts)<3: return pts
    (ax,ay),(bx,by)=pts[0],pts[-1]; dx,dy=bx-ax,by-ay; L=math.hypot(dx,dy) or 1
    md,idx=0,0
    for i in range(1,len(pts)-1):
        d=abs(dy*pts[i][0]-dx*pts[i][1]+bx*ay-by*ax)/L
        if d>md: md,idx=d,i
    if md>eps: return rdp(pts[:idx+1],eps)[:-1]+rdp(pts[idx:],eps)
    return [pts[0],pts[-1]]
P=rdp(P,1.2)
def cr(p):
    d=f"M{p[0][0]:.1f} {p[0][1]:.1f}"
    for i in range(len(p)-1):
        p0=p[i-1] if i>0 else p[i]; p1=p[i]; p2=p[i+1]; p3=p[i+2] if i+2<len(p) else p2
        c1=(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6); c2=(p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6)
        d+=f"C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    return d
xs=[p[0] for p in P]; ys=[p[1] for p in P]; pad=40
vb=f"{min(xs)-pad:.0f} {min(ys)-pad:.0f} {max(xs)-min(xs)+2*pad:.0f} {max(ys)-min(ys)+2*pad:.0f}"
d=cr(P)
json.dump({"viewBox":vb,"d":d},open(out+'.json','w'))
open(out+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="1900"><rect x="{min(xs)-pad}" y="{min(ys)-pad}" width="{max(xs)-min(xs)+2*pad}" height="{max(ys)-min(ys)+2*pad}" fill="#2a2c30"/><path d="{d}" fill="none" stroke="#f3efe9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>')
print(len(P))
