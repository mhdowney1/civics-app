import type { Metadata } from 'next'
import { WhichTestPage, whichTestMetadata } from '@/components/which-test-page'

export const metadata: Metadata = whichTestMetadata('en')

export default function WhichCivicsTestPage() {
  return <WhichTestPage lang="en" />
}
