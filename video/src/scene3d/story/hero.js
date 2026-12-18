// THE Hussly main character (matches the channel logo). Every video's hero uses this exact spec:
//   const hero = avatarKit.createAvatar(HUSSLY_HERO, { name: 'hussly' });
// Black hoodie with red accent, messy black hair, black face mask with red HUSSLY. Only the eyes show,
// so acting is in the eyes/brows (setFace) and the body. Never change his look.
export const HUSSLY_HERO = { skin: '#f2c9a0', shirt: '#0d0d10', shirtStyle: 'hoodie', longSleeve: true, accent: '#e11d2a', hair: 'messy', hairColor: '#0a0a0c', pants: '#111114', shoe: '#e5e7eb', mask: { color: '#0b0b0d', text: 'HUSSLY', textColor: '#e11d2a' }, height: 0.94 };
