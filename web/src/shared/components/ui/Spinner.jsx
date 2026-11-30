import { Loader2 } from 'lucide-react'

export default function Spinner({ className = 'size-5' }) {
  return <Loader2 aria-hidden className={`${className} animate-spin`} />
}
