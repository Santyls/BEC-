// Light theme: derived from the same brand hues as `dark`, recalibrated for
// a white/near-white background (deeper accent, dark navy text instead of
// light text, etc.) instead of reusing the dark-mode values verbatim.
export const light = {
  background: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#E7ECF6',
  primary: '#3A506B',
  primaryDark: '#28374A',
  accent: '#2E9C9A',
  text: '#0B132B',
  textSecondary: '#4B5875',
  textOnPrimary: '#FFFFFF',
  border: '#DCE3EE',
  divider: '#E6EAF2',
  success: '#2E8F63',
  danger: '#D64550',
  warning: '#B36B1F',
  disabled: '#B7C0CC',
  overlay: 'rgba(11, 19, 43, 0.45)',
  icon: '#0B132B',
};

export const dark = {
  background: '#0B132B',
  surface: '#1C2541',
  surfaceAlt: '#243154',
  primary: '#3A506B',
  primaryDark: '#28374A',
  accent: '#5BC0BE',
  text: '#E2F0F9',
  textSecondary: '#9FB3C8',
  textOnPrimary: '#FFFFFF',
  border: '#2D3A5C',
  divider: '#263258',
  success: '#4CB782',
  danger: '#E5636B',
  warning: '#F2B84B',
  disabled: '#44507A',
  overlay: 'rgba(5, 9, 22, 0.7)',
  icon: '#E2F0F9',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };

// Poppins weights loaded via @expo-google-fonts/poppins in App.js.
export const typography = {
  h1: { fontFamily: 'Poppins_700Bold', fontSize: 26 },
  h2: { fontFamily: 'Poppins_700Bold', fontSize: 20 },
  h3: { fontFamily: 'Poppins_700Bold', fontSize: 17 },
  button: { fontFamily: 'Poppins_500Medium', fontSize: 15 },
  body: { fontFamily: 'Poppins_400Regular', fontSize: 15 },
  small: { fontFamily: 'Poppins_400Regular', fontSize: 13 },
  tiny: { fontFamily: 'Poppins_300Light', fontSize: 11 },
};
