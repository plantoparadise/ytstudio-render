// Written by tools/lab_night.py: only finished formats are listed, so a half-made one can never break the other videos.
import type { LabFormat } from './Lab';
import * as companies from './companies/Film';
import * as evolution from './evolution/Film';
import * as dinosaurs from './dinosaurs/Film';
import * as codes from './codes/Film';
import * as map from './map/Film';
import * as monster from './monster/Film';
import * as training from './training/Film';
import * as dragon from './dragon/Film';
import * as ocean from './ocean/Film';
import * as hundred from './hundred/Film';
export const FORMATS: Record<string, LabFormat> = {
  companies: { Shot: companies.Shot, Thumb: companies.Thumb },
  evolution: { Shot: evolution.Shot, Thumb: evolution.Thumb },
  dinosaurs: { Shot: dinosaurs.Shot, Thumb: dinosaurs.Thumb },
  codes: { Shot: codes.Shot, Thumb: codes.Thumb },
  map: { Shot: map.Shot, Thumb: map.Thumb },
  monster: { Shot: monster.Shot, Thumb: monster.Thumb },
  training: { Shot: training.Shot, Thumb: training.Thumb },
  dragon: { Shot: dragon.Shot, Thumb: dragon.Thumb },
  ocean: { Shot: ocean.Shot, Thumb: ocean.Thumb },
  hundred: { Shot: hundred.Shot, Thumb: hundred.Thumb },
};
