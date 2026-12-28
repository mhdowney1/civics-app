import type { Metadata } from 'next'
import { VocabularyPage, vocabularyMetadata } from '@/components/vocabulary-page'

export const metadata: Metadata = vocabularyMetadata('writing', 'en')

export default function WritingVocabularyPage() {
  return <VocabularyPage test="writing" lang="en" />
}
