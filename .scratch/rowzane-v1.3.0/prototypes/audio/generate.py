"""Render the three completion chimes with standard-library modal synthesis."""

import math
import random
import struct
import wave
from pathlib import Path

RATE = 24_000
DURATION = 2.56
LENGTH = round(RATE * DURATION)
FOLDER = Path(__file__).resolve().parent


def mode(signal, frequency, level, decay, attack=.002, phase=0, beating=0):
    """A lightly struck resonance with optional paired vibration modes."""
    for index in range(LENGTH):
        time = index / RATE
        envelope = -math.expm1(-time / attack) * math.exp(-time / decay)
        angle = math.tau * frequency * time + phase
        tremor = .82 + .18 * math.cos(math.tau * beating * time) if beating else 1
        signal[index] += level * envelope * tremor * math.sin(angle)


def pulse(signal, level, duration, seed):
    """A felt hammer's contact, filtered to keep the strike rounded."""
    randomizer = random.Random(seed)
    smoothed = 0
    for index in range(round(RATE * duration * 6)):
        time = index / RATE
        smoothed += .24 * (randomizer.uniform(-1, 1) - smoothed)
        signal[index] += level * smoothed * (1 - math.exp(-time / .0005)) * math.exp(-time / duration)


def bronze():
    signal = [0.0] * LENGTH
    for frequency, level, decay, beating in (
        (417, .94, .45, 1.3),
        (625, .35, .42, 2.2),
        (1026, .18, .24, 3.9),
        (1468, .17, .15, 5.2),
        (2089, .09, .10, 0),
        (2890, .04, .048, 0),
    ):
        mode(signal, frequency, level, decay, beating=beating)
    pulse(signal, .052, .007, 4)
    return signal


def string_course(signal, fundamental, level, decay):
    for offset, weight, phase in ((-1.45, .29, .06), (0, .43, .22), (1.18, .28, -.17)):
        for harmonic, partial in enumerate((.61, .57, .28, .054, .091, .032), start=1):
            stiffening = 1 + .00035 * harmonic * harmonic
            mode(
                signal, (fundamental + offset) * harmonic * stiffening,
                level * weight * partial, decay / harmonic ** .59,
                .0018, phase * harmonic,
            )


def santur():
    signal = [0.0] * LENGTH
    string_course(signal, 493.883, 1.08, .60)
    string_course(signal, 739.989, .24, .40)
    pulse(signal, .066, .004, 12)
    return signal


def dawn():
    signal = [0.0] * LENGTH
    for frequency, level, decay, attack, beating in (
        (348.8, .61, .73, .005, 1.9),
        (523.2, .39, .91, .019, 1.2),
        (697.6, .24, .59, .013, 2.4),
        (1046.4, .13, .5, .012, 2.5),
        (1294, .13, .17, .003, 4.3),
        (1754, .09, .14, .003, 0),
    ):
        mode(signal, frequency, level, decay, attack, beating=beating)
    string_course(signal, 523.251, .3, .48)
    pulse(signal, .035, .006, 21)
    return signal


def room(dry):
    """Diffuse a weak, low-passed reflection behind the direct strike."""
    diffuse = [0.0] * LENGTH
    for delay, gain in ((.019, .15), (.037, -.11), (.061, .083), (.089, -.062)):
        samples = round(delay * RATE)
        for index in range(samples, LENGTH):
            diffuse[index] += dry[index - samples] * gain
    for delay in (.013, .027, .043):
        samples = round(delay * RATE)
        output = [0.0] * LENGTH
        for index, current in enumerate(diffuse):
            tail = diffuse[index - samples] + .55 * output[index - samples] if index >= samples else 0
            output[index] = tail - .55 * current
        diffuse = output
    softened = 0
    output = []
    for direct, reflection in zip(dry, diffuse):
        softened += .27 * (reflection - softened)
        output.append(direct + .54 * softened)
    return output


def write(name, dry, gain):
    samples = []
    for index, value in enumerate(room(dry)):
        remaining = (LENGTH - 1 - index) / RATE
        fade = .5 - .5 * math.cos(math.pi * min(remaining / .19, 1))
        samples.append(round(value * fade * gain * 32767))
    with wave.open(str(FOLDER / f'{name}.wav'), 'wb') as file:
        file.setparams((1, 2, RATE, LENGTH, 'NONE', 'not compressed'))
        file.writeframes(struct.pack(f'<{LENGTH}h', *samples))


if __name__ == '__main__':
    # Per-chime gains measured against -23.1 LUFS (EBU R128).
    write('bronze', bronze(), .383)
    write('santur', santur(), .499)
    write('dawn', dawn(), .46)
