import type { Metadata } from 'next'
import { auth } from '@clerk/nextjs/server'
import { QUESTIONS } from '@/lib/questions'
import { OfflineStudy } from './offline-study'

// The service worker downloads this page when the app is installed and shows
// it whenever a page can't load. Everything after that first download runs in
// the browser, from the questions embedded in the page.
export const metadata: Metadata = {
  title: 'Study offline · Civics Study',
  robots: { index: false, follow: false },
}

export default async function OfflinePage() {
  const { userId } = await auth()
  return <OfflineStudy questions={QUESTIONS} isSignedIn={Boolean(userId)} />
}
