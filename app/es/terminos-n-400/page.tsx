import type { Metadata } from 'next'
import { N400TermsPage, n400TermsMetadata } from '@/components/n400-terms-page'

export const metadata: Metadata = n400TermsMetadata('es')

export default function N400TermsEsPage() {
  return <N400TermsPage lang="es" />
}
