import { useEffect, useRef } from 'react'
import { Map as MapLibreMap, AttributionControl, setWorkerUrl } from 'maplibre-gl'
import mapLibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { Move3d } from 'lucide-react'

setWorkerUrl(mapLibreWorkerUrl)

const MAP_STYLE = 'https://demotiles.maplibre.org/style.json'

export default function GlobeSection() {
  const containerRef = useRef(null)
  const mapRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined

    const map = new MapLibreMap({
      container: containerRef.current,
      style: MAP_STYLE,
      center: [118, -2],
      zoom: 1.15,
      minZoom: 0.8,
      maxZoom: 5,
      projection: 'globe',
      attributionControl: false,
      dragPan: false,
      dragRotate: false,
      touchPitch: false,
      pitch: 0,
      bearing: 0,
      cooperativeGestures: false,
    })

    map.once('load', () => {
      map.setProjection({ type: 'globe' })
      map.resize()
    })

    const container = containerRef.current
    let dragStart = null

    const handlePointerDown = (event) => {
      if (event.button !== 0) return
      dragStart = {
        x: event.clientX,
        y: event.clientY,
        center: map.getCenter(),
      }
      container.setPointerCapture(event.pointerId)
      container.classList.add('is-dragging')
      event.preventDefault()
    }

    const handlePointerMove = (event) => {
      if (!dragStart) return
      const width = container.clientWidth || 1
      const height = container.clientHeight || 1
      const longitude = dragStart.center.lng - ((event.clientX - dragStart.x) / width) * 360
      const latitude = Math.max(-85, Math.min(85,
        dragStart.center.lat + ((event.clientY - dragStart.y) / height) * 180,
      ))
      map.setCenter([longitude, latitude])
      event.preventDefault()
    }

    const handlePointerUp = (event) => {
      if (!dragStart) return
      dragStart = null
      container.classList.remove('is-dragging')
      if (container.hasPointerCapture(event.pointerId)) container.releasePointerCapture(event.pointerId)
    }

    container.addEventListener('pointerdown', handlePointerDown)
    container.addEventListener('pointermove', handlePointerMove)
    container.addEventListener('pointerup', handlePointerUp)
    container.addEventListener('pointercancel', handlePointerUp)

    map.addControl(new AttributionControl({ compact: true }), 'bottom-right')
    mapRef.current = map

    return () => {
      container.removeEventListener('pointerdown', handlePointerDown)
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerup', handlePointerUp)
      container.removeEventListener('pointercancel', handlePointerUp)
      map.remove()
      mapRef.current = null
    }
  }, [])

  return (
    <section className="globe-section">
      <div className="globe-section__inner">
        <div className="globe-section__copy">
          <span className="globe-section__eyebrow">Satu planet, satu masa depan</span>
          <h2>Energi bersih untuk bumi yang lebih berkelanjutan.</h2>
          <p>
            Setiap komunitas berhak mendapat energi yang terjangkau, andal, dan ramah lingkungan.
            Dengan mendukung SDG 7, kita ikut menjaga bumi sekaligus membuka peluang hidup yang lebih
            baik untuk semua.
          </p>
          <div className="globe-section__hint">
            <Move3d size={17} aria-hidden="true" />
            Putar dengan menyeret · zoom dengan scroll
          </div>
        </div>

        <div className="globe-map-frame">
          <div
            ref={containerRef}
            className="globe-map"
            role="region"
            aria-label="Globe interaktif MapLibre. Seret untuk memutar dan gunakan scroll untuk memperbesar atau memperkecil."
          />
          <span className="globe-map__badge" aria-hidden="true">SDG 7 · Energi untuk semua</span>
        </div>
      </div>
    </section>
  )
}

