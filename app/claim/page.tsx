import { ClaimTicket } from './claim-ticket'

export const metadata = { title: 'Signing you in · Civics Study', robots: { index: false } }

// Landing spot after a pay-first purchase: signs the buyer in with the
// one-time ticket from /billing/complete, then sends them to /welcome.
export default function ClaimPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-5 text-center">
      <ClaimTicket />
    </main>
  )
}
