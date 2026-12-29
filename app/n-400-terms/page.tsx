import type { Metadata } from 'next'
import { N400TermsPage, n400TermsMetadata } from '@/components/n400-terms-page'

export const metadata: Metadata = n400TermsMetadata('en')

export default function N400TermsEnPage() {
  return <N400TermsPage lang="en" />
}
