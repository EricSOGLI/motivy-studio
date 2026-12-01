"""Planche contact numérotée d'une vidéo (repérer les appuis dans un enregistrement d'écran).
Usage : python publisher/videos/planche.py <video> <debut> <fin> <pas_s> <largeur_vignette> <colonnes> <sortie.jpg>"""
import sys,subprocess,os
from PIL import Image,ImageDraw,ImageFont
src,t0,t1,step,w,cols,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]),sys.argv[7]
ims=[];t=t0;fn=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',22)
while t<=t1:
    p=out+f'.{t:.1f}.png'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.2f}','-i',src,'-frames:v','1','-vf',f'scale={w}:-2',p])
    if os.path.exists(p):
        im=Image.open(p).convert('RGB');ImageDraw.Draw(im).text((4,4),f'{t:.1f}',fill='red',font=fn,stroke_width=2,stroke_fill='white');ims.append(im);os.remove(p)
    t+=step
h=ims[0].height;rows=(len(ims)+cols-1)//cols;c=Image.new('RGB',(cols*w,rows*h),'white')
for i,im in enumerate(ims):c.paste(im,((i%cols)*w,(i//cols)*h))
c.save(out)
