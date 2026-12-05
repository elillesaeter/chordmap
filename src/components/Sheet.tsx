/** A dialog that is a bottom sheet on phones and a popover (variant "pop") or centred card on desktop */
import { useEffect, type ReactNode } from 'react'
import { useT } from '../i18n'

interface Props { title: string; onClose: () => void; children: ReactNode; variant?: 'pop' | 'card' }

export function Sheet({ title, onClose, children, variant = 'card' }: Props) {
  const t = useT()
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <>
      <div className={'scrim ' + variant} onClick={onClose} />
      <div className={'sheet ' + variant} role="dialog" aria-label={title}>
        <span className="handle" />
        <div className="sheethead">
          <h2>{title}</h2>
          <button className="iconbtn" onClick={onClose} aria-label={t.explorer.close}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {children}
      </div>
    </>
  )
}
