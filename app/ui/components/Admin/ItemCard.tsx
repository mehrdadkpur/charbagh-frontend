export function ItemCard({
    icon,
    label,
    value,
    onClick,
  }: {
    icon: React.ReactNode
    label: string
    value: any
    onClick: () => void
  }) {
    return (
      <div
        onClick={onClick}
        className="cursor-pointer bg-surface-raised border border-border-default rounded-xl shadow-sm hover:shadow-md transition p-4 flex items-center gap-4"
      >
        <div className="text-elf dark:text-elf-400">
          {icon}
        </div>
  
        <div className="flex-1">
          <p className="text-sm text-content-muted">{label}</p>
          <div className="text-base font-medium text-content-primary dark:text-content-primary">
            {value}
          </div>
        </div>
      </div>
    )
  }
  