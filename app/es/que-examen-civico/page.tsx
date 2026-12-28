import type { Metadata } from 'next'
import { WhichTestPage, whichTestMetadata } from '@/components/which-test-page'

export const metadata: Metadata = whichTestMetadata('es')

export default function QueExamenCivicoPage() {
  return <WhichTestPage lang="es" />
}
