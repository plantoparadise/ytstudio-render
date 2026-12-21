// The cast that comes back in the stories, plus random people for crowds.
import type { Fit } from './Toon';
export const PEOPLE: Record<string, Fit> = {
  mom: { hair: 'long', hairC: '#7a3b22', body: 'shirt', top: '#2fae9b', pants: '#4a4f7a' },
  sister: { hair: 'buns', hairC: '#7a3b22', body: 'dress', top: '#ff7eb6', pants: '#f3d7e4' },
  friend: { hair: 'curly', hairC: '#c9762b', top: '#36b35a', pants: '#39406b', glasses: true },
  bully: { hair: 'spiky', hairC: '#e0b13a', body: 'shirt', top: '#f08a24', pants: '#3a3f4d' },
  teacher: { hair: 'bun', hairC: '#9aa0b4', body: 'suit', top: '#7b4fb5', pants: '#4b3a72', glasses: true },
  mayor: { hair: 'bald', hairC: '#dfe3ee', body: 'suit', top: '#38445f', pants: '#2a3350', shoes: '#4d2c18' },
  grandma: { hair: 'curly', hairC: '#e7e9f2', body: 'dress', top: '#8f7ae0', pants: '#cfc6f2', glasses: true },
  cop: { hair: 'short', hairC: '#3a2a22', hat: 'police', hatC: '#26386e', body: 'shirt', top: '#3b63c4', pants: '#26305a', shoes: '#33343f' },
  shopkeeper: { hair: 'none', hairC: '#6b3c20', beard: true, hat: 'cap', hatC: '#e23b3b', body: 'shirt', top: '#e9e4d4', pants: '#6a5140' },
  doctor: { hair: 'short', hairC: '#3a2a22', body: 'suit', top: '#f4f7fa', pants: '#5fa8a0', glasses: true },
  driver: { hair: 'short', hairC: '#3a2a22', hat: 'cap', hatC: '#3b63c4', body: 'shirt', top: '#8fb7d6' },
  girl: { hair: 'pony', hairC: '#c23b2c', top: '#ffd23f', pants: '#3f659c' },
};
const TOPS = ['#3d9be0', '#f0705c', '#36b35a', '#ffb43d', '#8f7ae0', '#2fae9b', '#e05a9c', '#7d8798'], HAIR: Fit['hair'][] = ['short', 'curly', 'long', 'bun', 'spiky', 'pony', 'bald', 'short'], HC = ['#3a2a22', '#7a3b22', '#c9762b', '#e0b13a', '#9aa0b4', '#c23b2c'];
export const random = (i: number): Fit => ({ top: TOPS[(i * 5 + 1) % 8], hair: HAIR[(i * 3 + 2) % 8], hairC: HC[(i * 7 + 1) % 6], pants: ['#39406b', '#4a4f5f', '#5b4636'][i % 3], body: i % 3 === 1 ? 'shirt' : 'hoodie', ...(i % 4 === 3 ? { hat: i % 8 === 3 ? 'cap' : 'beanie', hatC: TOPS[(i * 3) % 8], hair: 'short' } as Fit : {}) });
