import * as S from '@radix-ui/react-switch'
import { useId } from 'react'

export default function Switch({ label, ...props }) {
  const id = useId()
  return (
    <div className="flex min-h-11 items-center gap-3">
      <S.Root
        id={id}
        className="bg-niebla-400 data-[state=checked]:bg-primary h-6 w-11 shrink-0 rounded-full transition duration-150"
        {...props}
      >
        <S.Thumb className="shadow-1 block size-5 translate-x-0.5 rounded-full bg-white transition-transform duration-150 data-[state=checked]:translate-x-[22px]" />
      </S.Root>
      <label htmlFor={id} className="text-sm">
        {label}
      </label>
    </div>
  )
}
