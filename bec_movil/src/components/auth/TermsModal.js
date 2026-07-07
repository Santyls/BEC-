import { useState } from 'react';
import { View, Text } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import FloatingModal from '../common/FloatingModal';
import Checkbox from '../common/Checkbox';
import Button from '../common/Button';

const TERMS_TEXT = `1. Aceptación de los términos
Al registrarte en Blue Earth Coders "BEC" aceptas utilizar la plataforma únicamente para fines relacionados con la gestión de donaciones y voluntariados dentro de la comunidad.

2. Uso de la información
Los datos personales proporcionados serán utilizados para gestionar tu cuenta, tus donaciones y tu participación en programas de voluntariado, y se resguardarán conforme a nuestro aviso de privacidad.

3. Responsabilidad del usuario
El usuario ciudadano se compromete a proporcionar información verídica y actualizada, así como a respetar los lineamientos de conducta dentro de los albergues y campañas en las que participe.

4. Donaciones y voluntariados
BEC no garantiza la disponibilidad inmediata de cupos en programas de voluntariado, y las donaciones registradas quedarán sujetas a validación por parte del personal del albergue receptor.

5. Modificaciones
BEC podrá actualizar estos términos y condiciones en cualquier momento, notificando a los usuarios los cambios relevantes a través de la aplicación.`;

export default function TermsModal({ visible, onClose, onAccept }) {
  const { colors, spacing, typography } = useAppTheme();
  const [checked, setChecked] = useState(false);

  return (
    <FloatingModal visible={visible} onClose={onClose} title="Términos y Condiciones">
      <Text style={[typography.body, { color: colors.text, marginBottom: spacing.md, lineHeight: 21 }]}>
        {TERMS_TEXT}
      </Text>
      <View style={{ marginBottom: spacing.md }}>
        <Checkbox checked={checked} onToggle={() => setChecked((prev) => !prev)}>
          He leído y acepto los términos y condiciones
        </Checkbox>
      </View>
      <Button
        title="Aceptar"
        disabled={!checked}
        onPress={() => {
          onAccept();
          onClose();
        }}
      />
    </FloatingModal>
  );
}
