import type { Metadata } from 'next'
import { VocabularyPage, vocabularyMetadata } from '@/components/vocabulary-page'

export const metadata: Metadata = vocabularyMetadata('reading', 'es')

export default function VocabularioLecturaPage() {
  return <VocabularyPage test="reading" lang="es" />
}
