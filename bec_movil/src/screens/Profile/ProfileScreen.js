import { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { User, UserCog, ShieldCheck, Save } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail, isEmpty } from '../../utils/validators';
import { mexicoStates } from '../../data/mexicoStates';
import ScreenContainer from '../../components/common/ScreenContainer';
import Card from '../../components/common/Card';
import TextField from '../../components/common/TextField';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';

export default function ProfileScreen() {
  const { colors, spacing, typography } = useAppTheme();
  const { user, updatePersonalData, updateAddress } = useAuth();

  const [personal, setPersonal] = useState({
    nombre: user.nombre,
    apellidoPaterno: user.apellidoPaterno,
    apellidoMaterno: user.apellidoMaterno,
    correo: user.correo,
    telefono: user.telefono,
    edad: user.edad,
  });
  const [personalErrors, setPersonalErrors] = useState({});

  const [passwordForm, setPasswordForm] = useState({
    actual: '',
    nueva: '',
    repetir: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});

  const [address, setAddress] = useState({ ...user.direccion });
  const [addressErrors, setAddressErrors] = useState({});

  const setPersonalField = (field) => (value) => setPersonal((prev) => ({ ...prev, [field]: value }));
  const setPasswordField = (field) => (value) => setPasswordForm((prev) => ({ ...prev, [field]: value }));
  const setAddressField = (field) => (value) => setAddress((prev) => ({ ...prev, [field]: value }));

  const handleSavePersonal = () => {
    const errors = {};
    ['nombre', 'apellidoPaterno', 'apellidoMaterno', 'telefono', 'edad'].forEach((field) => {
      if (isEmpty(personal[field])) errors[field] = 'Campo obligatorio.';
    });
    if (isEmpty(personal.correo)) errors.correo = 'El correo es obligatorio.';
    else if (!isValidEmail(personal.correo)) errors.correo = 'Ingresa un correo electrónico válido.';

    setPersonalErrors(errors);
    if (Object.keys(errors).length > 0) return;

    updatePersonalData(personal);
    Alert.alert('Perfil actualizado', 'Tus datos personales se guardaron correctamente.');
  };

  const handleUpdatePassword = () => {
    const errors = {};
    if (isEmpty(passwordForm.actual)) errors.actual = 'Ingresa tu contraseña actual.';
    if (isEmpty(passwordForm.nueva)) errors.nueva = 'Ingresa una nueva contraseña.';
    else if (passwordForm.nueva.length < 6) errors.nueva = 'Mínimo 6 caracteres.';
    if (isEmpty(passwordForm.repetir)) errors.repetir = 'Repite la nueva contraseña.';
    else if (passwordForm.nueva !== passwordForm.repetir) errors.repetir = 'Las contraseñas no coinciden.';

    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setPasswordForm({ actual: '', nueva: '', repetir: '' });
    Alert.alert('Contraseña actualizada', 'Tu contraseña se cambió correctamente.');
  };

  const handleSaveAddress = () => {
    const errors = {};
    ['estado', 'municipio', 'colonia', 'calle', 'numExterior'].forEach((field) => {
      if (isEmpty(address[field])) errors[field] = 'Campo obligatorio.';
    });

    setAddressErrors(errors);
    if (Object.keys(errors).length > 0) return;

    updateAddress(address);
    Alert.alert('Dirección actualizada', 'Tu dirección se guardó correctamente.');
  };

  return (
    <ScreenContainer
      title="Mi perfil"
      headerRight={
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <ShieldCheck size={16} color={colors.success} />
          <Text style={[typography.small, { color: colors.success, marginLeft: 4 }]}>
            Ciudadano verificado
          </Text>
        </View>
      }
    >
      <Card style={{ marginBottom: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
          <User size={18} color={colors.text} />
          <Text style={[typography.h2, { color: colors.text, marginLeft: spacing.xs }]}>Datos personales</Text>
        </View>
        <TextField label="Nombre" value={personal.nombre} onChangeText={setPersonalField('nombre')} error={personalErrors.nombre} />
        <TextField
          label="Apellido paterno"
          value={personal.apellidoPaterno}
          onChangeText={setPersonalField('apellidoPaterno')}
          error={personalErrors.apellidoPaterno}
        />
        <TextField
          label="Apellido materno"
          value={personal.apellidoMaterno}
          onChangeText={setPersonalField('apellidoMaterno')}
          error={personalErrors.apellidoMaterno}
        />
        <TextField
          label="Correo electrónico"
          value={personal.correo}
          onChangeText={setPersonalField('correo')}
          error={personalErrors.correo}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextField
          label="Teléfono"
          value={personal.telefono}
          onChangeText={setPersonalField('telefono')}
          error={personalErrors.telefono}
          keyboardType="phone-pad"
        />
        <TextField
          label="Edad"
          value={String(personal.edad)}
          onChangeText={setPersonalField('edad')}
          error={personalErrors.edad}
          keyboardType="number-pad"
        />
        <Button title="Realizar cambios" icon={Save} onPress={handleSavePersonal} />
      </Card>

      <Card style={{ marginBottom: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
          <UserCog size={18} color={colors.text} />
          <Text style={[typography.h2, { color: colors.text, marginLeft: spacing.xs }]}>Cuenta y acceso</Text>
        </View>
        <TextField
          label="Contraseña actual"
          value={passwordForm.actual}
          onChangeText={setPasswordField('actual')}
          error={passwordErrors.actual}
          secureTextEntry
        />
        <TextField
          label="Nueva contraseña"
          value={passwordForm.nueva}
          onChangeText={setPasswordField('nueva')}
          error={passwordErrors.nueva}
          secureTextEntry
        />
        <TextField
          label="Repetir contraseña"
          value={passwordForm.repetir}
          onChangeText={setPasswordField('repetir')}
          error={passwordErrors.repetir}
          secureTextEntry
        />
        <Button title="Actualizar contraseña" icon={Save} onPress={handleUpdatePassword} />
      </Card>

      <Card>
        <Text style={[typography.h2, { color: colors.text, marginBottom: spacing.md }]}>Datos de dirección</Text>
        <Select
          label="Estado"
          value={address.estado}
          onSelect={setAddressField('estado')}
          options={mexicoStates}
          error={addressErrors.estado}
        />
        <TextField
          label="Municipio"
          value={address.municipio}
          onChangeText={setAddressField('municipio')}
          error={addressErrors.municipio}
        />
        <TextField
          label="Colonia"
          value={address.colonia}
          onChangeText={setAddressField('colonia')}
          error={addressErrors.colonia}
        />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 2 }}>
            <TextField
              label="Calle"
              value={address.calle}
              onChangeText={setAddressField('calle')}
              error={addressErrors.calle}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextField
              label="Núm. exterior"
              value={address.numExterior}
              onChangeText={setAddressField('numExterior')}
              error={addressErrors.numExterior}
              keyboardType="number-pad"
            />
          </View>
        </View>
        <Button title="Guardar dirección" icon={Save} onPress={handleSaveAddress} />
      </Card>
    </ScreenContainer>
  );
}
