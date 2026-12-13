'use client'

import { useEffect, useState } from 'react'
import { getStoredLocation, setStoredLocation, type LocationData } from '@/lib/location'

// Questions whose answer depends on where the user lives.
export const LOCATION_QUESTION_IDS = new Set([23, 29, 61, 62])

export function getPersonalizedAnswers(questionId: number, location: LocationData): string[] | null {
  if (questionId === 23) return location.senators.length ? location.senators : null
  if (questionId === 29) return location.representative ? [location.representative] : null
  if (questionId === 61) return location.governor ? [location.governor] : null
  if (questionId === 62) return location.stateCapital ? [location.stateCapital] : null
  return null
}

export interface OfficialsResponse {
  senators: string[]
  representative: string
  representatives?: { name: string; district: string; state: string; vacant?: boolean }[]
  multipleDistricts?: boolean
  governor: string
  stateCapital: string
  state: string
}

export type LookupResult =
  | { ok: true; officials: OfficialsResponse }
  | { ok: false; reason: 'not_found' | 'failed' }

export async function lookupOfficials(zip: string): Promise<LookupResult> {
  try {
    const res = await fetch(`/api/officials?zip=${zip}`)
    if (res.status === 404) return { ok: false, reason: 'not_found' }
    if (!res.ok) return { ok: false, reason: 'failed' }
    return { ok: true, officials: (await res.json()) as OfficialsResponse }
  } catch {
    return { ok: false, reason: 'failed' }
  }
}

// Saves the location on this device and, for signed-in users, on the account
// (so it follows them to other devices). Signed-out users just get the 401.
export async function saveLocation(zip: string, officials: OfficialsResponse, representative?: string) {
  const location: LocationData = {
    zip,
    state: officials.state,
    senators: officials.senators,
    representative: representative ?? officials.representative,
    governor: officials.governor,
    stateCapital: officials.stateCapital,
  }
  setStoredLocation(location)
  await fetch('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ zip }),
  }).catch(() => {})
  return location
}

// The device's saved location, filled in from the account's ZIP when this
// device doesn't have one yet (for example after onboarding on another phone).
export function useStoredLocation(serverZip: string | null): LocationData | null {
  const [location, setLocation] = useState<LocationData | null>(null)

  useEffect(() => {
    let cancelled = false
    const stored = getStoredLocation()
    if (stored && (!serverZip || stored.zip === serverZip)) {
      // Read after mount: localStorage isn't available during server render.
      queueMicrotask(() => !cancelled && setLocation(stored))
      return () => {
        cancelled = true
      }
    }
    if (!serverZip) return
    void lookupOfficials(serverZip).then((result) => {
      if (cancelled || !result.ok) return
      const next: LocationData = { zip: serverZip, ...result.officials }
      setStoredLocation(next)
      setLocation(next)
    })
    return () => {
      cancelled = true
    }
  }, [serverZip])

  return location
}
