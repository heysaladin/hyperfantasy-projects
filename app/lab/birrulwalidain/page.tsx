'use client'

import dynamic from 'next/dynamic'

const BirrulwalidainApp = dynamic(() => import('./BirrulwalidainApp'), { ssr: false })

export default function BirrulwalidainPage() {
  return <BirrulwalidainApp />
}
