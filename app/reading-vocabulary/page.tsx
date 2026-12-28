import type { Metadata } from 'next'
import { VocabularyPage, vocabularyMetadata } from '@/components/vocabulary-page'

export const metadata: Metadata = vocabularyMetadata('reading', 'en')

export default function ReadingVocabularyPage() {
  return <VocabularyPage test="reading" lang="en" />
}
