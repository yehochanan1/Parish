import numpy as np
from scipy.io.wavfile import write
from scipy.signal import fftconvolve
R=32000
b=.48
a=np.zeros(int(R*36))
def note(start,m,n,k,v):
 t=np.arange(int(n*b*R))/R
 f=440*2**((m-69)/12)
 p=6.283185*f*t
 if k=='pluck':
  y=sum(np.sin(p*i)*np.exp(-t*(2+i)) / i**1.5 for i in range(1,8))*np.minimum(1,t*240)
 elif k=='pipe':
  p+=.12*np.sin(32*t)
  y=(np.sin(p)+.18*np.sin(2*p)+.06*np.sin(3*p))*np.minimum(1,t*23)
 else:
  p+=.14*np.sin(34*t+m)
  y=sum(np.sin(p*i)*(.7*np.exp(-((f*i-780)/230)**2)+.35*np.exp(-((f*i-1200)/200)**2)+.25/i) for i in range(1,11))*np.minimum(1,t*5)
 y*=np.clip((n*b-t)*13,0,1)
 j=int(start*b*R)
 a[j:j+len(y)]+=v*y
C=[48,55,60,64,67];G=[43,50,59,62,67];F=[41,48,57,60,65];A=[45,52,57,60,64]
for j,c in enumerate([C,G,C,F,C,G,A,F,G,C,F,C,F,G,A,G,C]):
 s=4*j
 for i,h in enumerate([0,2,3,4,1,3,2,3]):note(s+i/2,c[h],2,'pluck',.22 if i else .4)
 for m in c[2:]:note(s,m-12,4.12,'choir',.07)
for j,line in enumerate([[64,64,67,69,67,65,64,60],[65,65,69,72,71,69,67],[69,69,72,74,72,69,67,65],[67,65,64,62,60,64,60],[72,72,72,69,67,64,67,72],[69,69,72,69,67,65,62],[64,67,69,72,71,69,67,65],[64,65,67,62,60,64,60]]):
 for i,m in enumerate(line):
  s=2+j*8+i
  l=.94 if i<len(line)-1 else 8-i-.18
  note(s,m+12,l,'pipe',.17)
  note(s,m,l,'choir',.16)
rng=np.random.default_rng(7)
t=np.arange(R*2)/R
a+=fftconvolve(a,.004*rng.normal(size=len(t))*np.exp(-4*t))[:len(a)]
write('song.wav',R,(a[:R*34]*28500/max(abs(a))).astype('int16'))
