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

  /**
   * Aviso de una sola vía: informa algo que ya pasó y sólo se puede aceptar.
   * `rejectProps: null` es lo que le saca el segundo botón al componente.
   *
   * Existe para que las páginas no repitan la misma configuración: el día que
   * cambie el texto del botón o el ícono, se cambia acá y no en veinte lugares.
   */
  function avisar({ header, message, severity = 'warn', boton = 'Entendido', onHide } = {}) {
    confirm.require({
      group: 'app-confirm',
      header,
      message,
      severity,
      acceptProps: { label: boton, severity: 'secondary' },
      rejectProps: null,
      onHide,
    })
  }

  /**
   * El caso más repetido: algo falló al guardar. Toma el error de axios y saca
   * el mensaje que mandó el backend, que ya viene redactado para quien usa la
   * app; `respaldo` cubre el caso en que no hubo respuesta (sin conexión).
   */
  function avisarError(e, respaldo) {
    avisar({
      header: 'No se pudo completar',
      message: e?.response?.data?.message ?? respaldo,
      severity: 'danger',
    })
  }

  return { ask, avisar, avisarError, close: confirm.close }
}
