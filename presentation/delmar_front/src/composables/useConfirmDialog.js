import { useConfirm } from 'primevue/useconfirm'

export function useAppConfirm() {
  const confirm = useConfirm()

  /**
   * `confirmar` y `cancelar` son los textos de los botones. Conviene que digan
   * qué pasa al tocarlos ("Sí, eliminar el insumo" / "No, mantenerlo") en vez
   * de "Confirmar" y "Cancelar": frente a un diálogo destructivo, un botón
   * genérico obliga a releer el mensaje para saber cuál es cuál.
   */
  function ask({ group = 'app-confirm', header = 'Confirmación', message, icon, severity, confirmar, cancelar, acceptProps, rejectProps, accept, reject, position, onShow, onHide }) {
    confirm.require({
      group,
      header,
      message,
      icon,
      // 'danger' pinta el ícono en rojo y lo cambia por un triángulo.
      severity,
      acceptProps: { ...(confirmar && { label: confirmar }), ...acceptProps },
      rejectProps: { ...(cancelar && { label: cancelar }), ...rejectProps },
      accept,
      reject,
      position,
      onShow,
      onHide,
    })
  }

  return { ask, close: confirm.close }
}
