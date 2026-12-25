# python3 caption.py in.png out.png "words"   Dark pill with a brick icon, low in the frame but clear of the app buttons.
import sys, textwrap
from PIL import Image, ImageDraw, ImageFont
i,o,t=sys.argv[1:4]; im=Image.open(i).convert('RGB'); k=im.width/1080; q=4
L=textwrap.wrap(t,24); W,H=int(im.width*q),int(im.height*q); f=ImageFont.truetype(__file__.rsplit('/',1)[0]+'/Fredoka.ttf' if '/' in __file__ else 'Fredoka.ttf',int(58*k*q)); f.set_variation_by_axes([600,100] if f.get_variation_axes()[0]['name'] in (b'Weight','Weight') else [100,600])
s=k*q; tw=max(f.getlength(x) for x in L); lh=70*s; w=tw+190*s; h=lh*len(L)+44*s; x=(W-w)/2; y=1590*s-h/2
a=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(a); d.rounded_rectangle((x,y,x+w,y+h),46*s,fill=(27,32,40,225))
bx,by=x+38*s,y+h/2-20*s
for j in (10,42): d.rounded_rectangle((bx+j*s,by-10*s,bx+(j+20)*s,by+6*s),4*s,fill='#f2cd37')
d.rounded_rectangle((bx,by,bx+72*s,by+44*s),7*s,fill='#f2cd37')
for n,l in enumerate(L): d.text((x+134*s,y+22*s+lh*(n+.5)),l,font=f,fill='white',anchor='lm')
im.paste(a.resize(im.size,Image.LANCZOS),(0,0),a.resize(im.size,Image.LANCZOS)); im.save(o,quality=94)
