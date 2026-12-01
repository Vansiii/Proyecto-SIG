import * as T from '@radix-ui/react-tabs'

export function Tabs({ tabs, ...props }) {
  return (
    <T.Root {...props}>
      <T.List className="bg-surface-2 flex gap-1 rounded-md p-1">
        {tabs.map(({ value, label }) => (
          <T.Trigger
            key={value}
            value={value}
            className="text-text-muted data-[state=active]:bg-surface data-[state=active]:text-text data-[state=active]:shadow-1 min-h-9 flex-1 rounded-sm px-3 text-sm font-medium transition duration-150"
          >
            {label}
          </T.Trigger>
        ))}
      </T.List>
      {tabs.map(({ value, content }) => (
        <T.Content key={value} value={value} className="pt-3">
          {content}
        </T.Content>
      ))}
    </T.Root>
  )
}
