import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

/** QR code sebagai SVG (tajam saat dicetak). `teks` = isi yang akan dibaca saat di-scan. */
export default function QrKode({ teks, className = 'size-24' }) {
  const [svg, setSvg] = useState('')

  useEffect(() => {
    let aktif = true
    QRCode.toString(teks, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' })
      .then((hasil) => aktif && setSvg(hasil))
      .catch(() => aktif && setSvg(''))
    return () => {
      aktif = false
    }
  }, [teks])

  return (
    <div
      role="img"
      aria-label={`QR code ${teks}`}
      className={`shrink-0 bg-white [&>svg]:size-full ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
