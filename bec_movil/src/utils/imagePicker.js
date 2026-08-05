import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

// Normaliza el resultado de expo-image-picker a lo que espera FormData.append('archivo', ...):
// en nativo es un objeto {uri, name, type} especial que entiende el fetch de RN; en web hace
// falta un Blob/File real, así que se descarga la blob: URL que entrega el picker.
async function aArchivoSubible(asset) {
  const nombre = asset.fileName || `foto-perfil.${(asset.mimeType || 'image/jpeg').split('/')[1] || 'jpg'}`;
  const tipo = asset.mimeType || 'image/jpeg';

  if (Platform.OS === 'web') {
    const respuesta = await fetch(asset.uri);
    const blob = await respuesta.blob();
    return new File([blob], nombre, { type: tipo });
  }

  return { uri: asset.uri, name: nombre, type: tipo };
}

async function lanzar(fromCamera) {
  const opciones = { mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [1, 1] };

  if (fromCamera) {
    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) {
      return { canceled: true, error: 'Necesitas dar permiso de cámara para tomar una foto.' };
    }
    return ImagePicker.launchCameraAsync(opciones);
  }

  const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permiso.granted) {
    return { canceled: true, error: 'Necesitas dar permiso para acceder a tus fotos.' };
  }
  return ImagePicker.launchImageLibraryAsync(opciones);
}

// fromCamera=true abre la cámara, false abre la galería. Devuelve { archivo, previewUri } o
// null si el usuario canceló; lanza si algo salió mal (permiso negado, etc.).
export async function pickImage({ fromCamera }) {
  const resultado = await lanzar(fromCamera);
  if (resultado.error) throw new Error(resultado.error);
  if (resultado.canceled || !resultado.assets?.length) return null;

  const asset = resultado.assets[0];
  const archivo = await aArchivoSubible(asset);
  return { archivo, previewUri: asset.uri };
}
