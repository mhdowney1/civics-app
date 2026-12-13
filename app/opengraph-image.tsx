import { ImageResponse } from 'next/og'

export const alt = 'Civics Study — Citizenship Test Prep'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#F3EDE1',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '80px 96px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '40px',
          }}
        >
          <div
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#B23B3B',
            }}
          />
          <span
            style={{
              color: '#4B5468',
              fontSize: '16px',
              fontWeight: 600,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
            }}
          >
            civicsstudy.com
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            color: '#16233F',
            fontSize: '72px',
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            marginBottom: '32px',
          }}
        >
          <span>US Citizenship</span>
          <span>Test Prep</span>
        </div>
        <div
          style={{
            color: '#4B5468',
            fontSize: '28px',
            fontWeight: 400,
            lineHeight: 1.4,
          }}
        >
          128 official questions · Mock tests · Progress tracking
        </div>
      </div>
    ),
    { ...size },
  )
}
