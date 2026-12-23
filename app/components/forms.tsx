'use client'

import { createContext, useContext, useState, useEffect, useRef  } from 'react'
import type { ReactNode } from 'react'
import { Pre } from 'nextra/components'

type Fields = Record<string, string>

const FormContext = createContext<{
  values: Fields
  setValue: (name: string, value: string) => void
} | null>(null)

export function DynamicForm({
  children,
  defaults = {}
}: {
  children: ReactNode
  defaults?: Fields
}) {
  const [values, setValues] = useState<Fields>(defaults)

  function setValue(name: string, value: string) {
    setValues(previous => ({
      ...previous,
      [name]: value
    }))
  }

  return (
    <FormContext.Provider value={{ values, setValue }}>
      {children}
    </FormContext.Provider>
  )
}

export function Field({
  name,
  label,
  placeholder,
  pattern
}: {
  name: string
  label: string
  placeholder?: string
  pattern?: string
}) {
  const context = useContext(FormContext)!

  return (
    <label className="x:flex x:flex-col x:gap-1 x:my-3">
      <span>{label}</span>
      <input
        type="text"
        value={context.values[name] ?? ''}
        placeholder={placeholder}
        pattern={pattern}
        onChange={e => context.setValue(name, e.target.value)}
        className="x:border x:rounded-md x:p-2"
      />
    </label>
  )
}

export function Command({ children }: { children: ReactNode }) {
  const { values } = useContext(FormContext)!
  const ref = useRef<HTMLDivElement>(null)
  const originals = useRef(new Map<Text, string>())

  useEffect(() => {
    if (!ref.current) return

    const walker = document.createTreeWalker(
      ref.current,
      NodeFilter.SHOW_TEXT
    )

    let node: Text | null

    while ((node = walker.nextNode() as Text | null)) {
      if (!originals.current.has(node)) {
        originals.current.set(node, node.data)
      }

      node.data = originals.current.get(node)!.replace(
        /PLACEHOLDER_(\w+)/g,
        (_, key) => values[key.toLowerCase()] || key.toLowerCase()
      )
    }
  }, [values])

  return <div ref={ref}>{children}</div>
}