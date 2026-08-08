import { useState } from 'react'

export default function StarRating({ value = 0, onChange, readonly = false, size = 'lg' }) {
  const [hover, setHover] = useState(0)
  const display = hover || value
  const sz = size === 'sm' ? 'text-lg' : size === 'md' ? 'text-2xl' : 'text-3xl'

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <button
          key={s}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange?.(s)}
          onMouseEnter={() => !readonly && setHover(s)}
          onMouseLeave={() => !readonly && setHover(0)}
          className={`${sz} transition-transform ${!readonly ? 'hover:scale-110 cursor-pointer' : 'cursor-default'} ${
            s <= display ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'
          }`}
        >
          ★
        </button>
      ))}
    </div>
  )
}
