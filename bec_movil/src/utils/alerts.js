import { Alert, Platform } from 'react-native';

// Alert.alert no funciona en `expo start --web` (RNF06/RNF04 exigen que la app corra en
// distintos dispositivos, y el equipo también la usa vía web preview) — sin este helper
// los mensajes de éxito/error se pierden en silencio ahí.
export function mostrarMensaje(titulo, mensaje, onDismiss) {
  if (Platform.OS === 'web') {
    window.alert(`${titulo}\n${mensaje}`);
    onDismiss?.();
  } else {
    Alert.alert(titulo, mensaje, onDismiss ? [{ text: 'OK', onPress: onDismiss }] : undefined);
  }
}

// `destructivo` controla el color del botón de acción: en iOS/Android el estilo
// 'destructive' lo pinta de rojo. Solo debe usarse cuando la acción de verdad
// quita algo (cancelar una inscripción); para acciones positivas como
// inscribirse, el rojo confunde y parece que se va a borrar algo.
export function confirmar(titulo, mensaje, onConfirmar, textoConfirmar = 'Confirmar', destructivo = false) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${titulo}\n${mensaje}`)) onConfirmar();
  } else {
    Alert.alert(titulo, mensaje, [
      { text: 'Cancelar', style: 'cancel' },
      { text: textoConfirmar, style: destructivo ? 'destructive' : 'default', onPress: onConfirmar },
    ]);
  }
}
