import { useMemo } from 'react'

const leafShapes = [
  { left: '5%', delay: '0s', duration: '10s', size: 20, rotate: '35deg' },
  { left: '13%', delay: '3s', duration: '12s', size: 14, rotate: '-25deg' },
  { left: '24%', delay: '6s', duration: '11s', size: 18, rotate: '70deg' },
  { left: '37%', delay: '1.5s', duration: '13s', size: 13, rotate: '-60deg' },
  { left: '48%', delay: '8s', duration: '10.5s', size: 17, rotate: '20deg' },
  { left: '61%', delay: '4s', duration: '12.5s', size: 15, rotate: '-35deg' },
  { left: '73%', delay: '0.5s', duration: '11.5s', size: 21, rotate: '55deg' },
  { left: '84%', delay: '5.5s', duration: '13s', size: 14, rotate: '-15deg' },
  { left: '94%', delay: '2s', duration: '10s', size: 19, rotate: '80deg' },
]

export default function FallingLeaves() {
  const leaves = useMemo(() => leafShapes, [])

  return (
    <div className="falling-leaves" aria-hidden="true">
      {leaves.map((leaf, i) => (
        <svg
          key={i}
          className="falling-leaf"
          style={{
            left: leaf.left,
            width: `${leaf.size}px`,
            height: `${leaf.size}px`,
            animationDelay: leaf.delay,
            animationDuration: leaf.duration,
            '--leaf-rotate': leaf.rotate,
          }}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M20.9 3.1C12.5 2.7 5.6 4.4 3.2 9.2c-1.8 3.6.4 7.6 4.1 8.2 3.6.6 7-2.3 8.4-5.5-2.4 1.9-5 2.8-7.4 2.6 2.6-1.1 5.1-3.1 6.8-5.8-1.1 3.9-3.5 7.2-7.1 9.9 3.8 1.3 8.6-.6 10.6-5.1 1.3-3 1.8-6.4 2.3-10.4Z" />
        </svg>
      ))}
    </div>
  )
}
