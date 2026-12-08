import { loadFont as inter } from '@remotion/google-fonts/Inter';
import { loadFont as archivo } from '@remotion/google-fonts/Archivo';
import { loadFont as dmSerif } from '@remotion/google-fonts/DMSerifDisplay';
import { loadFont as grotesk } from '@remotion/google-fonts/SpaceGrotesk';
import { loadFont as mono } from '@remotion/google-fonts/JetBrainsMono';

const fInter = inter('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin'] }).fontFamily;
const fArchivo = archivo('normal', { weights: ['600', '700', '800'], subsets: ['latin'] }).fontFamily;
const fSerif = dmSerif('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;
const fGrotesk = grotesk('normal', { weights: ['400', '500', '700'], subsets: ['latin'] }).fontFamily;
export const fMono = mono('normal', { weights: ['400', '700'], subsets: ['latin'] }).fontFamily;

export type Theme = {
  id: string;
  name: string;      // channel name, shown small in the corner
  accent: string;    // ONE accent colour
  alt: string;       // secondary (negative values, "danger")
  head: string;      // headline font
  headWeight: number;
  body: string;
  bg: string;
};

export const THEMES: Record<string, Theme> = {
  money: { id: 'money', name: 'MONEY, EXPLAINED', accent: '#3ccf8a', alt: '#ff5d5d', head: fArchivo, headWeight: 800, body: fInter, bg: '#06090a' },
  business: { id: 'business', name: 'CASE FILES', accent: '#e7b350', alt: '#ff6a4d', head: fSerif, headWeight: 400, body: fInter, bg: '#090807' },
  cyber: { id: 'cyber', name: 'BREACH', accent: '#4fd8ff', alt: '#ff4d6a', head: fGrotesk, headWeight: 700, body: fGrotesk, bg: '#05070b' },
};

export const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
