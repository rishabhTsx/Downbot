"""Downbot • 28 s • stereo Foley edit and score"""
from pathlib import Path
import wave
import numpy as np
sr=48000
def read(seconds):
    with wave.open(str(next(Path("assets").glob("music-%ds-*.wav"%seconds)))) as w:
        assert w.getnchannels()==2 and w.getsampwidth()==2 and w.getframerate()==sr
        return np.frombuffer(w.readframes(w.getnframes()),'<i2').astype('float64').reshape(-1,2)/32768
bed,fx,whoosh,whoop=map(read,(28,12,4,2))
clock=np.arange(28*sr)/sr
amp=np.interp(clock,[0,.03,2.22,2.35,4.45,5,6.3,6.4,7.9,8.5,21.3,21.65,23.2,24,25.1,25.7,26.5,27.85,28],[.0,.57,.56,.36,.39,.5,.49,.32,.33,.53,.57,.4,.43,.51,.5,.44,.43,0,0])
score=bed*amp[:,None]
sound=np.zeros_like(score)
def place(a,start,peak,rate=1,pan=0,attack=.004,release=.04,sweep=0):
    x=np.arange(0,len(a)-1,rate)
    k=x.astype(int)
    b=a[k]*(1-(x-k)[:,None])+a[k+1]*(x-k)[:,None]
    dt=np.arange(len(b))/sr
    fade=np.clip(np.minimum(dt/attack,(dt[-1]-dt)/release),0,1)
    b*=fade[:,None]
    b*=peak/np.max(abs(b))
    pans=pan+sweep*np.sin(np.linspace(-1.55,1.55,len(b)))
    b[:,0]*=np.sqrt(1-pans)
    b[:,1]*=np.sqrt(1+pans)
    j=round(sr*start);sound[max(0,j):min(len(sound),j+len(b))]+=b[max(0,-j):min(len(b),len(sound)-j)]
def hit(at,key,peak,rate=1,pan=0):
    a=fx[int((key-.012)*sr):int((key+.071)*sr)]
    place(a,at-.012/rate,peak,rate,pan,release=.018)
def click(at,pan):
    hit(at,1.077,.74,.96,pan)
    hit(at+.059,.758,.51,1.13,pan)
def typing(start,end,n,pan):
    keys=[3.634,3.766,3.896,4.26,4.376,4.515,5.332,5.481,7.248,10.248]
    rng=np.random.default_rng(int(start*100))
    for i in range(n):
        d=i/(n-1)
        hit(start+(end-start)*d+rng.uniform(-.014,.014),rng.choice(keys),rng.uniform(.29,.51),rng.uniform(.76,1.17),pan+.11*d)
def sw(at,rate,peak,side=1):
    place(whoosh[:int(sr*2.6)],at-1.12/rate,peak,rate,attack=.25/rate,release=.7/rate,sweep=.72*side)
def up(at,rate,peak,pan=0):
    place(whoop[:sr],at,peak,rate,pan)
def bubble(at,rate,peak):
    hit(at,7.377,peak,rate,.14)
sw(.43,2.7,.21)
bubble(.19,.81,.36)
sw(1.62,2.65,.26,-1)
click(2.30,0)
up(2.34,.92,.37)
sw(2.64,2.7,.18)
click(3.24,-.13)
bubble(3.34,1.19,.5)
typing(3.59,4.13,7,-.26)
click(4.46,-.13)
sw(4.79,2.2,.24,-1)
click(5.43,.45)
sw(5.68,3,.17)
sw(6.07,1.91,.19)
typing(6.38,7.79,24,-.32)
click(8.14,.42)
sw(8.52,2.17,.3,-1)
for j,v in enumerate([8.16,12.35,16.85]):
    if j:sw(v+.37,2.04+j*.21,.25,1)
    bubble(v+.43,1.17-j*.1,.41)
    up(v+.53,[1.65,1.91,1.43][j],.144,.14)
    for i,d in enumerate([[.99,1.29,1.48],[1,1.33],[1.16,1.58]][j]):
        hit(v+d,[3.634,4.376,5.332][i],.19,.87+i*.125,.16)
sw(21.64,1.66,.31,-1)
click(22.83,-.31)
sw(23.17,2.47,.23)
bubble(23.4,.85,.33)
sw(25.4,1.71,.3)
up(25.48,.76,.24)
bubble(26.05,.68,.37)
output=score+sound
peak=np.max(abs(output))
output*=.86/peak
print('Peak before trim',peak,'RMS after trim',20*np.log10(np.mean(output**2)**.5))
with wave.open('mix.wav','wb') as w:
    w.setparams((2,2,sr,0,'NONE','NONE'))
    w.writeframes((output*32767).round().astype('<i2').tobytes())
