import * as T from '@radix-ui/react-tooltip'

export default function Tooltip({ label, children }) {
  return (
    <T.Provider delayDuration={300}>
      <T.Root>
        <T.Trigger asChild>{children}</T.Trigger>
        <T.Portal>
          <T.Content
            sideOffset={6}
            className="bg-azul-950 shadow-2 z-[1400] rounded-sm px-2 py-1 text-xs font-medium text-white"
          >
            {label}
          </T.Content>
        </T.Portal>
      </T.Root>
    </T.Provider>
  )
}
