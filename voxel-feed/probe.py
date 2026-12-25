"""Median lit-body colour per mascot. usage: probe.py image..."""
import subprocess,statistics as st,sys
for f in sys.argv[1:]:
    d=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-vf','scale=540:-1:flags=neighbor','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    P=[d[i:i+3] for i in range(0,len(d),3)]
    o=[p for p in P if p[0]>150 and p[0]-p[2]>60 and p[0]-p[1]>45 and p[1]>p[2]-5]
    w=[p for p in P if min(p)>150 and max(p)-min(p)<22 and max(abs(p[0]-0xE7),abs(p[1]-0xE9),abs(p[2]-0xEA))>1]  # skip post text
    print(f.split('/')[-1],*['#%02X%02X%02X'%tuple(int(st.median(q[c] for q in s)) for c in range(3)) for s in(o,w) if s])
