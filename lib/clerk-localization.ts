import { esMX } from '@clerk/localizations'

// Clerk's sign-in and sign-up text, following the app language, with our own
// headings in place of Clerk's generic "Create your account / Welcome! Please
// fill in the details to get started."
const headings = {
  en: {
    signUp: { title: 'Save your progress', subtitle: 'Free account. Takes 30 seconds.' },
    signIn: { title: 'Welcome back', subtitle: 'Sign in to keep practicing.' },
  },
  es: {
    signUp: { title: 'Guarda tu progreso', subtitle: 'Cuenta gratis. Toma 30 segundos.' },
    signIn: { title: 'Bienvenido de nuevo', subtitle: 'Inicia sesión para seguir practicando.' },
  },
}

export function getClerkLocalization(locale: string) {
  const lang = locale === 'es' ? 'es' : 'en'
  // Latin American Spanish suits most of our Spanish-speaking users.
  const base = lang === 'es' ? esMX : {}
  const h = headings[lang]
  return {
    ...base,
    signUp: {
      ...base.signUp,
      start: { ...base.signUp?.start, title: h.signUp.title, subtitle: h.signUp.subtitle },
    },
    signIn: {
      ...base.signIn,
      start: { ...base.signIn?.start, title: h.signIn.title, subtitle: h.signIn.subtitle },
    },
  }
}
