"""Original sound design for Legacy of Summoners. No source samples. CC0-1.0.
Run from the root with numpy and scipy. Mono PCM, 24 kHz. Times in seconds.
"""
import numpy as np
from scipy import signal
from scipy.io.wavfile import write
rate = 24000
rng = np.random.default_rng(27)
t = np.arange(rate*2)/rate

def noise(lo, hi, decay, rise=.002):
    sos = signal.butter(3, [lo, hi], btype='bandpass', fs=rate, output='sos')
    x = signal.sosfilt(sos, rng.normal(size=t.size))
    return x/x.std() * (1-np.exp(-t/rise))*np.exp(-t/decay)

def ring(freq, decay, bend=0, attack=.001):
    phase = freq*t + bend*(1-np.exp(-t/.038))*.038
    return np.sin(2*np.pi*phase)*(1-np.exp(-t/attack))*np.exp(-t/decay)

def shift(x, delay):
    return np.roll(x, int(rate*delay))*(t>=delay)

def bell(f, d):
    return sum(ring(f*r, d/(1+i*.7), attack=.004)*a
               for i,(r,a) in enumerate([(1,1),(2.004,.34),(2.73,.19),(4.13,.14),(5.4,.08)]))

def metal(f, d):
    return sum(ring(f*r, d/(1+i*.32), 14)*(.73**i) for i,r in enumerate([1,1.49,2.1,2.67,3.8,5.41])) + noise(1500,9500,.026)*1.5

def sparkle(f):
    return sum(shift(bell(f*r,.075),i*.052)/(i+1)**.45 for i,r in enumerate([1,1.5,2,2.5,3]))

def render(name, x, seconds, ambience=.12):
    ir = noise(125,5900,.084,.013)
    reflected = signal.fftconvolve(x,ir / np.linalg.norm(ir))[:len(t)]
    x = (x + ambience*shift(reflected,.021))[:round(seconds*rate)]
    x = np.tanh(x / np.max(abs(x))*1.65)
    x[-960:] *= np.linspace(1,0,960)
    x[:16] *= np.linspace(0,1,16)
    write('assets/pulse/'+name+'.wav',rate,np.rint(x*24500).astype('<i2'))

air = noise(280,1600,.042,.054)+noise(2300,8800,.04,.05)*.35
thud = ring(68,.082,141)+noise(90,460,.058)*.55+noise(500,3600,.014)*.64
render('blade',air*2+shift(thud+metal(825,.085)*.47,.05),.37)
render('heavy',noise(95,530,.09,.04)+shift(2*thud+metal(372,.095)*.51,.086)+shift(noise(140,650,.045),.129),.52)
render('quick',noise(1400,8000,.035,.01)+shift(noise(250,2200,.016)+ring(174,.034,188),.036),.21)
string = sum(ring(215*i,.068/i**.45,72*i)/i**.8 for i in range(1,13))
render('bow',string+noise(630,4300,.009)+shift(air,.033)+shift(.68*thud,.147),.41)
render('arcane',noise(340,1800,.13,.06)+ring(510,.107,-320,.025)+shift(sparkle(581)*.62+thud,.075),.56,.36)
render('dark',noise(130,760,.17,.03)*.74+ring(104,.175,183)+ring(155,.19,210)+shift(thud,.096)+noise(1900,7200,.075)*.24,.68,.44)
render('crit',thud+metal(1133,.122)*.55+shift(noise(920,9000,.031)+ring(89,.10,266),.026),.51,.27)
render('heal',sparkle(659)+shift(bell(987,.215),.143)+noise(4500,8400,.16,.12)*.17,.82,.4)
render('shield',bell(440,.19)+shift(bell(663,.16),.045)+ring(158,.13,-95)+noise(250,1850,.09,.06),.59,.32)
render('block',metal(586,.053)+thud*.8+shift(metal(1050,.062)*.43,.037),.31)
render('pet',air+shift(thud,.045)+shift(noise(200,850,.065,.01),.067)+shift(noise(650,3500,.024),.092),.36)
render('warn',bell(196,.22)+shift(bell(184,.21)+thud*.63,.167),.91,.39)
render('win',sum(shift(bell(f,.21),.106*i) for i,f in enumerate([392,493.88,587.33,784]))+shift(ring(196,.26),.31),1.08,.32)
render('loss',sum(shift(bell(f,.24),.176*i) for i,f in enumerate([293.66,220,146.83]))+shift(thud,.35),1.12,.48)
render('loot',sparkle(880)+shift(sparkle(1174.66),.145)+shift(bell(1760,.26),.27),.99,.38)
render('click',noise(540,3700,.008)+ring(350,.016,42),.11,.03)
