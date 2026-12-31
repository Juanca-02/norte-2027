import { personalState } from '../lib/profile'
import { useStore } from '../store'

export function Onboarding() {
  const { setState } = useStore()

  return (
    <div className="onboard">
      <p className="eyebrow">Sistema Norte</p>
      <h1>JuanCa, el día empieza con una misión.</h1>
      <p className="lead">
        Trabajo, universidad, negocio, InDrive y gimnasio. El perfil ya viene cargado: horario, agua, gym de lunes a
        viernes, peso inicial y propósitos 2027.
      </p>
      <button className="primary" onClick={() => setState(() => personalState())}>
        Entrar al sistema
      </button>
    </div>
  )
}
