import type { Metadata } from 'next'
import { VocabularyPage, vocabularyMetadata } from '@/components/vocabulary-page'

export const metadata: Metadata = vocabularyMetadata('writing', 'es')

export default function VocabularioEscrituraPage() {
  return <VocabularyPage test="writing" lang="es" />
}
