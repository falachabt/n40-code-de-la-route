from plan import *; from PIL import Image, ImageDraw
def dessin(x0,y0,x1,y1,W,f):
    k=W/(x1-x0); im=Image.new('RGB',(W,int((y1-y0)*k)),'#9ab36a'); d=ImageDraw.Draw(im); T=lambda p:[((a[0]-x0)*k,(y1-a[1])*k) for a in p]
    def pol_(g,c):
        for q in getattr(g,'geoms',[g]):
            if q.is_empty: continue
            d.polygon(T(q.exterior.coords),fill=c)
            for h in q.interiors: pass
    G=[(CH_E,'#555'),(CH_I,'#555'),(RCAMP,'#666')]
    for g,c in G:
        m=Image.new('L',im.size,0); dm=ImageDraw.Draw(m)
        for q in getattr(g,'geoms',[g]):
            dm.polygon(T(q.exterior.coords),fill=255); [dm.polygon(T(h.coords),fill=0) for h in q.interiors]
        im.paste(Image.new('RGB',im.size,c),mask=m)
    for g,c in ((TROT,'#c9c3b5'),(Rv,'#606060')):
        m=Image.new('L',im.size,0); dm=ImageDraw.Draw(m)
        for q in getattr(g,'geoms',[g]):
            dm.polygon(T(q.exterior.coords),fill=255); [dm.polygon(T(h.coords),fill=0) for h in q.interiors]
        im.paste(Image.new('RGB',im.size,c),mask=m)
    d=ImageDraw.Draw(im)
    for q,c in MAR: d.polygon(T(q),fill='white')
    for v in VOIES: d.line(T(v['P']),fill='#1f9bff')
    for l in LIENS: d.line(T(l['P']),fill='#ff5050')
    for p in PAN: x,y=T([(p['x'],p['y'])])[0]; d.ellipse([x-2,y-2,x+2,y+2],fill='yellow'); d.line([x,y,x+7*math.cos(p['a']),y-7*math.sin(p['a'])],fill='yellow')
    for p in FEUX: x,y=T([(p['x'],p['y'])])[0]; d.ellipse([x-3,y-3,x+3,y+3],fill='red'); d.line([x,y,x+9*math.cos(p['a']),y-9*math.sin(p['a'])],fill='red')
    im.save(f)
if __name__=='__main__':
    dessin(-215,-165,215,165,1600,'/tmp/ville.png'); dessin(170,-330,670,330,900,'/tmp/est.png'); dessin(-85,-30,85,30,1700,'/tmp/zoom.png'); print(len(VOIES),len(LIENS),len(CONF),len(MAR),len(PAN),len(FEUX),len(ILOTS),[round(p.area) for p in ILOTS])
