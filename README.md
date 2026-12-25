# Hear the Difference

A small web page that plays 30 everyday sounds for 3 ears, good hearing, a hearing loss, and the same ear with hearing aids. It belongs to a data visualisation on hearing loss made in Tableau.

Open it at https://arausi450.github.io/hear-the-difference/

## What it does

- 8 hearing levels, or the 6 numbers of any hearing test. The numbers stay in the browser, nothing is saved or sent.
- 6 places, from a quiet room to the metro. The noise is a crowd of voices, set to the signal-to-noise ratio usually measured there.
- Everything is computed in the browser in `hear.js`. The sound is split into 24 pitches, each pitch is compared with the hearing level and with the noise, and the hearing aid adds the boost of the NAL-R rule.
- `player.html` is the small player used inside the visualisation. It reads the sound `s`, the 6 hearing levels `h` and the signal-to-noise ratio `n` from its address.

It is a model for people with good hearing who want to understand. It is not a hearing test.

## Sources

- Loudness of the sounds, 3M Noise Navigator
- Hearing levels, [Bisgaard and others 2010](https://doi.org/10.1177/1084713810379609)
- Hearing aid boost, [Byrne and Dillon 1986](https://doi.org/10.1097/00003446-198608000-00007)
- Noise of the places, [Billings and Madsen 2018](https://doi.org/10.1016/j.heares.2018.03.024)
- Softest sounds a typical ear can hear, ISO 226 and ISO 389-7

## Credits

The clips were shortened and set to the same volume. Most come from Freesound through the [ESC-50 collection](https://github.com/karolpiczak/ESC-50).

| Sound | Recording | By | Licence |
| --- | --- | --- | --- |
| Breathing | [man_breathing_asleep.wav](https://freesound.org/people/harleto/sounds/207116/) | harleto | CC0 |
| A fly | [flys-I.wav](https://freesound.org/people/galeku/sounds/46938/) | galeku | CC0 |
| A clock | [TicTac of a wall clock](https://freesound.org/people/felix.blume/sounds/170377/) | felix.blume | CC0 |
| Car, 30 m away | [Car Engine Idling.wav](https://freesound.org/people/jpkweli/sounds/154758/) | jpkweli | CC0 |
| Dripping tap | [Water droplets](https://freesound.org/people/l3ardoc/sounds/212604/) | l3ardoc | CC0 |
| Crow | [crows.wav](https://freesound.org/people/inchadney/sounds/127890/) | inchadney | CC BY 3.0 |
| Wind in trees | [Wind in small Forrest_01.wav](https://freesound.org/people/TheSoundcatcher/sounds/136608/) | TheSoundcatcher | CC BY 3.0 |
| Voice, 15 m away | [TIMIT corpus sample, sentence sa1](https://catalog.ldc.upenn.edu/LDC93S1) | Linguistic Data Consortium, 1993 | CC BY-NC-SA |
| Birdsong | [binaural-birds-06-05-2013.flac](https://freesound.org/people/dwareing/sounds/187769/) | dwareing | CC0 |
| Rain | [Light rain](https://freesound.org/people/Zepp2010/sounds/163264/) | Zepp2010 | CC0 |
| Crickets | [Evening_crickets.wav](https://freesound.org/people/adneonlux/sounds/195707/) | adneonlux | CC0 |
| Campfire | [FireBurning.wav](https://freesound.org/people/pcaeldries/sounds/28314/) | pcaeldries | CC BY 3.0 |
| Voice, 1 m away | [TIMIT corpus sample, sentence sa1](https://catalog.ldc.upenn.edu/LDC93S1) | Linguistic Data Consortium, 1993 | CC BY-NC-SA |
| Brushing teeth | [Brushing teeth.wav](https://freesound.org/people/Ohrwurm/sounds/96904/) | Ohrwurm | CC0 |
| Church bells | [Church bells.wav](https://freesound.org/people/genghis%20attenborough/sounds/40154/) | genghis attenborough | CC BY 3.0 |
| Running water | [pouring_water_4.wav](https://freesound.org/people/vibe_crc/sounds/51433/) | vibe_crc | CC0 |
| Waves | [Sea tide Waves At Robin Hoods Bay 24/07/2013](https://freesound.org/people/m.newlove/sounds/195497/) | m.newlove | CC BY 3.0 |
| Crying baby | [long baby cry 7 minutes.wav](https://freesound.org/people/klankbeeld/sounds/198411/) | klankbeeld | CC BY 3.0 |
| Vacuum cleaner | [Vacuum Cleaner in use.aif](https://freesound.org/people/DJ%20Burnham/sounds/141681/) | DJ Burnham | CC0 |
| Washing machine | [Operate a  washing machine](https://freesound.org/people/edhutschek/sounds/218199/) | edhutschek | CC0 |
| Toilet | [ToiletFlush.wav](https://freesound.org/people/Hotlavaman/sounds/108677/) | Hotlavaman | CC0 |
| Alarm clock | [Analog Alarm Clock](https://freesound.org/people/bone666138/sounds/198841/) | bone666138 | CC BY 3.0 |
| Train | [train_passing_by_fast.wav](https://freesound.org/people/aesqe/sounds/138212/) | aesqe | CC BY 3.0 |
| Headphones | [Dance of the Sugar Plum Fairy (P. I. Tchaikovsky)](https://incompetech.com) | Kevin MacLeod | CC BY 3.0 |
| Dog | [Dog barking outside](https://freesound.org/people/magnus589/sounds/184575/) | magnus589 | CC0 |
| Helicopter | [Helicopter Flyover](https://freesound.org/people/doctor567/sounds/161579/) | doctor567 | CC0 |
| Fireworks | [Fireworks - explode and fizz.wav](https://freesound.org/people/soundmary/sounds/117615/) | soundmary | CC0 |
| Police siren | [police2.wav](https://freesound.org/people/guitarguy1985/sounds/70938/) | guitarguy1985 | CC0 |
| Car horn | [120213_01 car horn (3).wav](https://freesound.org/people/toiletrolltube/sounds/175846/) | toiletrolltube | CC0 |
| Thunder | [2011julius1903.wav](https://freesound.org/people/csengeri/sounds/125072/) | csengeri | CC BY 3.0 |
| Crowd | Mix of voices from the TIMIT corpus sample | Linguistic Data Consortium, 1993 | CC BY-NC-SA |

3D heads made from the [MakeHuman](https://github.com/makehumancommunity/makehuman) base mesh (CC0). Icons from [Phosphor](https://phosphoricons.com) (MIT), [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0) and [game-icons.net](https://game-icons.net) (CC BY 3.0).
