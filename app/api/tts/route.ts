import { type NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const text = req.nextUrl.searchParams.get('text')
  if (!text || text.trim().length === 0) {
    return NextResponse.json({ error: 'missing text' }, { status: 400 })
  }
  if (text.length > 1000) {
    return NextResponse.json({ error: 'text too long' }, { status: 400 })
  }

  const apiKey = process.env.ELEVENLABS_API_KEY
  const lang = req.nextUrl.searchParams.get('lang') === 'es' ? 'es' : 'en'
  const enVoiceId = process.env.ELEVENLABS_VOICE_ID ?? 'nPczCjzI2devNBz1zQrb'
  const esVoiceId = process.env.ELEVENLABS_VOICE_ID_ES ?? enVoiceId
  const voiceId = lang === 'es' ? esVoiceId : enVoiceId

  if (!apiKey) {
    return NextResponse.json({ error: 'tts not configured' }, { status: 503 })
  }

  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_turbo_v2_5',
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    }),
  })

  if (!res.ok) {
    const body = await res.text()
    console.error(`ElevenLabs ${res.status}:`, body)
    return NextResponse.json({ error: 'tts failed', detail: body }, { status: 502 })
  }

  const audio = await res.arrayBuffer()
  return new Response(audio, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  })
}
