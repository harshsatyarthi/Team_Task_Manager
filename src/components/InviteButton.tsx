'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Copy, Check, Plus } from 'lucide-react'

export function InviteButton({ projectId }: { projectId: string }) {
  const [copied, setCopied] = useState(false)

  const copyToClipboard = () => {
    navigator.clipboard.writeText(projectId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button 
      onClick={copyToClipboard}
      className="w-10 h-10 rounded-full bg-indigo-600 border-2 border-[#020617] flex items-center justify-center text-white shadow-xl hover:bg-indigo-500 transition-all active:scale-90 p-0"
    >
      {copied ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
    </Button>
  )
}