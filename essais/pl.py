import sys
from PIL import Image
o,c,*L=sys.argv[1:]; c=int(c); a=[Image.open(x) for x in L]; w=max(i.size[0] for i in a); h=max(i.size[1] for i in a); r=(len(a)+c-1)//c; O=Image.new('RGB',(w*c,h*r),'#888')
for i,x in enumerate(a): O.paste(x,((i%c)*w,(i//c)*h))
O.save(o)
