// One Clerk appearance for every Clerk surface (provider, sign-in, sign-up,
// user menu), so they all follow the Union & Parchment palette in globals.css.
export const clerkAppearance = {
  variables: {
    colorPrimary: '#16233F',
    colorPrimaryForeground: '#FBF8F2',
    colorBackground: '#FBF8F2',
    colorForeground: '#16233F',
    colorMutedForeground: '#4B5468',
    colorNeutral: '#16233F',
    colorInput: '#FFFFFF',
    colorInputForeground: '#16233F',
    colorDanger: '#B23B3B',
    borderRadius: '0.75rem',
    fontFamily: 'var(--font-public-sans), ui-sans-serif, system-ui, sans-serif',
  },
  elements: {
    card: 'border border-border shadow-xl',
    // Clerk's own styles win over a utility class, so set the font directly.
    headerTitle: {
      fontFamily: 'var(--font-newsreader), Georgia, serif',
      fontSize: '1.75rem',
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    userButtonAvatarBox: 'h-8 w-8',
  },
}
