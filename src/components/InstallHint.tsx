import { useEffect, useState } from 'react'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  )
}

function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

export function InstallHint() {
  const [deferred, setDeferred] = useState<InstallPromptEvent | null>(null)
  const [hidden, setHidden] = useState(() => localStorage.getItem('norte-install-hide') === '1')
  const [standalone] = useState(() => isStandalone())

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setDeferred(event as InstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  if (standalone || hidden) return null

  return (
    <aside className="install">
      <div>
        <strong>Instálala en el teléfono</strong>
        <p>
          {isIos()
            ? 'En Safari toca Compartir y luego Agregar a pantalla de inicio.'
            : 'Queda como app, se abre sin la computadora y funciona aunque no haya red después de la primera visita.'}
        </p>
      </div>
      <div className="install-actions">
        {deferred && (
          <button
            className="primary"
            onClick={async () => {
              await deferred.prompt()
              setDeferred(null)
            }}
          >
            Instalar
          </button>
        )}
        <button
          className="ghost"
          onClick={() => {
            localStorage.setItem('norte-install-hide', '1')
            setHidden(true)
          }}
        >
          Ahora no
        </button>
      </div>
    </aside>
  )
}
