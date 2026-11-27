"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

interface DitherGradientProps {
  className?: string
  colorFrom?: string
  colorTo?: string
  colorMid?: string
  intensity?: number
  angle?: number
  /** Size of one dither dot in CSS pixels. */
  pixelSize?: number
}

const bayerMatrix = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return { r: 0, g: 0, b: 0 }
  return {
    r: parseInt(result[1]!, 16),
    g: parseInt(result[2]!, 16),
    b: parseInt(result[3]!, 16),
  }
}

const smoothstep = (t: number) => t * t * (3 - 2 * t)

// Drawn once per size change rather than every frame: a static texture costs nothing after load.
export function DitherGradient({
  className,
  colorFrom = "#4f46e5",
  colorTo = "#ec4899",
  colorMid = "#a855f7",
  intensity = 0.15,
  angle = 45,
  pixelSize = 2,
}: DitherGradientProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const from = hexToRgb(colorFrom)
    const mid = hexToRgb(colorMid)
    const to = hexToRgb(colorTo)
    const rad = (angle * Math.PI) / 180

    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      const width = Math.max(1, Math.ceil(rect.width / pixelSize))
      const height = Math.max(1, Math.ceil(rect.height / pixelSize))
      if (canvas.width === width && canvas.height === height) return
      canvas.width = width
      canvas.height = height

      const imageData = ctx.createImageData(width, height)
      const data = imageData.data

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const pos = Math.max(
            0,
            Math.min(1, (x / width) * Math.cos(rad) + (y / height) * Math.sin(rad)),
          )

          let r: number, g: number, b: number
          if (pos < 0.5) {
            const t = smoothstep(pos * 2)
            r = from.r + (mid.r - from.r) * t
            g = from.g + (mid.g - from.g) * t
            b = from.b + (mid.b - from.b) * t
          } else {
            const t = smoothstep((pos - 0.5) * 2)
            r = mid.r + (to.r - mid.r) * t
            g = mid.g + (to.g - mid.g) * t
            b = mid.b + (to.b - mid.b) * t
          }

          const threshold = (bayerMatrix[y % 4]![x % 4]! / 16 - 0.5) * intensity * 180
          const noise = (Math.random() - 0.5) * intensity * 60

          const idx = (y * width + x) * 4
          data[idx] = Math.min(255, Math.max(0, r + threshold + noise))
          data[idx + 1] = Math.min(255, Math.max(0, g + threshold + noise))
          data[idx + 2] = Math.min(255, Math.max(0, b + threshold + noise))
          data[idx + 3] = 255
        }
      }

      ctx.putImageData(imageData, 0, 0)
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [colorFrom, colorTo, colorMid, intensity, angle, pixelSize])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 h-full w-full [image-rendering:pixelated]", className)}
    />
  )
}
