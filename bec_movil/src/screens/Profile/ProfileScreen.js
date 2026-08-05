import { useEffect, useState } from 'react';
import { View, Text, Image, Pressable, ActivityIndicator } from 'react-native';
import { User, UserCog, ShieldCheck, Save, Camera, Image as ImageIcon, Search } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/env';
import { usuariosApi } from '../../api/usuariosApi';
import { catalogosApi } from '../../api/catalogosApi';
import { ApiError } from '../../api/httpClient';
import { pickImage } from '../../utils/imagePicker';
import { mostrarMensaje } from '../../utils/alerts';
import { isValidEmail, isEmpty } from '../../utils/validators';
import ScreenContainer from '../../components/common/ScreenContainer';
import Card from '../../components/common/Card';
import TextField from '../../components/common/TextField';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';

const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TELEFONO_REGEX = /^\d{10}$/;
const CODIGO_POSTAL_REGEX = /^\d{5}$/;
const EDAD_MINIMA = 5;
const EDAD_MAXIMA = 120;

function calcularEdad(fecha) {
  const hoy = new Date();
  let edad = hoy.getFullYear() - fecha.getFullYear();
  const aunNoCumple =
    hoy.getMonth() < fecha.getMonth() || (hoy.getMonth() === fecha.getMonth() && hoy.getDate() < fecha.getDate());
  if (aunNoCumple) edad -= 1;
  return edad;
}

function fechaValida(valor) {
  if (!FECHA_REGEX.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00`);
  if (Number.isNaN(fecha.getTime()) || fecha >= new Date()) return false;
  const edad = calcularEdad(fecha);
  return edad >= EDAD_MINIMA && edad <= EDAD_MAXIMA;
}

export default function ProfileScreen() {
  const { colors, spacing, typography } = useAppTheme();
  const { user, refreshUser } = useAuth();

  const [personal, setPersonal] = useState({
    nombre: user.nombre,
    apellidoPaterno: user.apellido_paterno,
    apellidoMaterno: user.apellido_materno,
    correo: user.correo || '',
    telefono: user.telefono || '',
    fechaNacimiento: user.fecha_nacimiento || '',
  });
  const [personalErrors, setPersonalErrors] = useState({});
  const [guardandoPersonal, setGuardandoPersonal] = useState(false);

  const [passwordForm, setPasswordForm] = useState({ actual: '', nueva: '', repetir: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordFormError, setPasswordFormError] = useState('');
  const [guardandoPassword, setGuardandoPassword] = useState(false);

  const [estados, setEstados] = useState([]);
  const [address, setAddress] = useState({
    estado: '',
    municipio: user.direccion?.municipio || '',
    colonia: user.direccion?.colonia || '',
    calle: user.direccion?.calle || '',
    numExterior: user.direccion?.numero_exterior || '',
    codigoPostal: user.direccion?.codigo_postal || '',
  });
  const [addressErrors, setAddressErrors] = useState({});
  const [guardandoAddress, setGuardandoAddress] = useState(false);
  const [buscandoCP, setBuscandoCP] = useState(false);
  // Cuando un CP tiene varias colonias posibles (lo normal), se ofrecen como lista en
  // vez de dejar el campo libre — evita errores de captura contra el catálogo SEPOMEX.
  const [opcionesColonia, setOpcionesColonia] = useState([]);

  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [previewFoto, setPreviewFoto] = useState(null);

  // Catálogo de estados: la dirección solo guarda estado_id, así que hay que resolver el
  // nombre que ya tiene el usuario (si tiene dirección) contra este catálogo.
  useEffect(() => {
    catalogosApi
      .estados()
      .then((lista) => {
        setEstados(lista);
        if (user.direccion?.estado_id) {
          const encontrado = lista.find((e) => e.id === user.direccion.estado_id);
          if (encontrado) setAddress((prev) => ({ ...prev, estado: encontrado.nombre }));
        }
      })
      .catch((e) => console.log('Error al cargar estados:', e));
  }, []);

  const setPersonalField = (field) => (value) => setPersonal((prev) => ({ ...prev, [field]: value }));
  const setPasswordField = (field) => (value) => setPasswordForm((prev) => ({ ...prev, [field]: value }));
  const setAddressField = (field) => (value) => setAddress((prev) => ({ ...prev, [field]: value }));

  const buscarPorCP = async () => {
    if (!CODIGO_POSTAL_REGEX.test(address.codigoPostal)) {
      setAddressErrors((prev) => ({ ...prev, codigoPostal: 'Ingresa un código postal válido de 5 dígitos.' }));
      return;
    }
    setAddressErrors((prev) => ({ ...prev, codigoPostal: undefined }));
    setBuscandoCP(true);
    try {
      const resultado = await catalogosApi.buscarCodigoPostal(address.codigoPostal);
      const primeraOpcion = resultado.opciones[0];
      setAddress((prev) => ({
        ...prev,
        estado: resultado.estado_nombre,
        municipio: primeraOpcion.municipio,
        colonia: primeraOpcion.colonia,
      }));
      // Solo se ofrece el selector cuando de verdad hay más de una colonia para elegir;
      // con una sola opción el campo de texto ya queda precargado y editable.
      setOpcionesColonia(resultado.opciones.length > 1 ? resultado.opciones : []);
    } catch (error) {
      setOpcionesColonia([]);
      mostrarMensaje(
        'Código postal no encontrado',
        error instanceof ApiError ? error.message : 'No fue posible buscar ese código postal.'
      );
    } finally {
      setBuscandoCP(false);
    }
  };

  const handleSavePersonal = async () => {
    const errors = {};
    if (isEmpty(personal.nombre)) errors.nombre = 'Campo obligatorio.';
    if (isEmpty(personal.apellidoPaterno)) errors.apellidoPaterno = 'Campo obligatorio.';
    if (isEmpty(personal.apellidoMaterno)) errors.apellidoMaterno = 'Campo obligatorio.';
    if (isEmpty(personal.correo)) errors.correo = 'El correo es obligatorio.';
    else if (!isValidEmail(personal.correo)) errors.correo = 'Ingresa un correo electrónico válido.';
    if (!isEmpty(personal.telefono) && !TELEFONO_REGEX.test(personal.telefono)) {
      errors.telefono = 'Deben ser 10 dígitos, sin espacios ni guiones.';
    }
    if (!isEmpty(personal.fechaNacimiento) && !fechaValida(personal.fechaNacimiento)) {
      errors.fechaNacimiento = `Usa el formato AAAA-MM-DD (ej. 2000-05-20) y una edad entre ${EDAD_MINIMA} y ${EDAD_MAXIMA} años.`;
    }

    setPersonalErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setGuardandoPersonal(true);
    try {
      await usuariosApi.actualizarPerfil({
        nombre: personal.nombre.trim(),
        apellido_paterno: personal.apellidoPaterno.trim(),
        apellido_materno: personal.apellidoMaterno.trim(),
        correo: personal.correo.trim(),
        telefono: isEmpty(personal.telefono) ? null : personal.telefono,
        fecha_nacimiento: isEmpty(personal.fechaNacimiento) ? null : personal.fechaNacimiento,
      });
      await refreshUser();
      mostrarMensaje('Perfil actualizado', 'Tus datos personales se guardaron correctamente.');
    } catch (error) {
      mostrarMensaje('No se pudo guardar', error instanceof ApiError ? error.message : 'Intenta de nuevo más tarde.');
    } finally {
      setGuardandoPersonal(false);
    }
  };

  const handleUpdatePassword = async () => {
    const errors = {};
    if (isEmpty(passwordForm.actual)) errors.actual = 'Ingresa tu contraseña actual.';
    if (isEmpty(passwordForm.nueva)) errors.nueva = 'Ingresa una nueva contraseña.';
    else if (passwordForm.nueva.length < 6) errors.nueva = 'Mínimo 6 caracteres.';
    if (isEmpty(passwordForm.repetir)) errors.repetir = 'Repite la nueva contraseña.';
    else if (passwordForm.nueva !== passwordForm.repetir) errors.repetir = 'Las contraseñas no coinciden.';

    setPasswordErrors(errors);
    setPasswordFormError('');
    if (Object.keys(errors).length > 0) return;

    setGuardandoPassword(true);
    try {
      await usuariosApi.actualizarPassword(passwordForm.actual, passwordForm.nueva);
      setPasswordForm({ actual: '', nueva: '', repetir: '' });
      mostrarMensaje('Contraseña actualizada', 'Tu contraseña se cambió correctamente.');
    } catch (error) {
      setPasswordFormError(error instanceof ApiError ? error.message : 'No fue posible cambiar tu contraseña.');
    } finally {
      setGuardandoPassword(false);
    }
  };

  const handleSaveAddress = async () => {
    const errors = {};
    ['estado', 'municipio', 'colonia', 'calle', 'numExterior', 'codigoPostal'].forEach((field) => {
      if (isEmpty(address[field])) errors[field] = 'Campo obligatorio.';
    });
    if (!isEmpty(address.codigoPostal) && !CODIGO_POSTAL_REGEX.test(address.codigoPostal)) {
      errors.codigoPostal = 'Deben ser 5 dígitos.';
    }

    setAddressErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const estadoSeleccionado = estados.find((e) => e.nombre === address.estado);
    if (!estadoSeleccionado) {
      setAddressErrors({ estado: 'Selecciona un estado válido de la lista.' });
      return;
    }

    setGuardandoAddress(true);
    try {
      await usuariosApi.actualizarDireccion({
        estado_id: estadoSeleccionado.id,
        municipio: address.municipio.trim(),
        colonia: address.colonia.trim(),
        calle: address.calle.trim(),
        numero_exterior: address.numExterior.trim(),
        codigo_postal: address.codigoPostal.trim(),
      });
      await refreshUser();
      mostrarMensaje('Dirección actualizada', 'Tu dirección se guardó correctamente.');
    } catch (error) {
      mostrarMensaje('No se pudo guardar', error instanceof ApiError ? error.message : 'Intenta de nuevo más tarde.');
    } finally {
      setGuardandoAddress(false);
    }
  };

  const handlePickImage = async (fromCamera) => {
    try {
      const resultado = await pickImage({ fromCamera });
      if (!resultado) return;

      setPreviewFoto(resultado.previewUri);
      setSubiendoFoto(true);
      await usuariosApi.subirFoto(resultado.archivo);
      await refreshUser();
    } catch (error) {
      mostrarMensaje('No se pudo actualizar la foto', error instanceof ApiError ? error.message : error.message);
      setPreviewFoto(null);
    } finally {
      setSubiendoFoto(false);
    }
  };

  const fotoUri = previewFoto || (user.foto_url ? `${API_BASE_URL}${user.foto_url}` : null);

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
      <Card style={{ marginBottom: spacing.lg, alignItems: 'center' }}>
        <View style={{ width: 88, height: 88, borderRadius: 44, overflow: 'hidden', backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
          {subiendoFoto ? (
            <ActivityIndicator color={colors.primary} />
          ) : fotoUri ? (
            <Image source={{ uri: fotoUri }} style={{ width: 88, height: 88 }} />
          ) : (
            <User size={36} color={colors.textSecondary} />
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Pressable
            onPress={() => handlePickImage(true)}
            disabled={subiendoFoto}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: colors.border }}
          >
            <Camera size={16} color={colors.text} />
            <Text style={[typography.small, { color: colors.text, marginLeft: 6 }]}>Tomar foto</Text>
          </Pressable>
          <Pressable
            onPress={() => handlePickImage(false)}
            disabled={subiendoFoto}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: colors.border }}
          >
            <ImageIcon size={16} color={colors.text} />
            <Text style={[typography.small, { color: colors.text, marginLeft: 6 }]}>Elegir de galería</Text>
          </Pressable>
        </View>
      </Card>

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
          label="Fecha de nacimiento (AAAA-MM-DD)"
          placeholder="2000-05-20"
          value={personal.fechaNacimiento}
          onChangeText={setPersonalField('fechaNacimiento')}
          error={personalErrors.fechaNacimiento}
          keyboardType="numbers-and-punctuation"
        />
        <Button title="Realizar cambios" icon={Save} onPress={handleSavePersonal} loading={guardandoPersonal} disabled={guardandoPersonal} />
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
        {passwordFormError ? (
          <Text style={[typography.small, { color: colors.danger, marginBottom: spacing.md }]}>{passwordFormError}</Text>
        ) : null}
        <Button title="Actualizar contraseña" icon={Save} onPress={handleUpdatePassword} loading={guardandoPassword} disabled={guardandoPassword} />
      </Card>

      <Card>
        <Text style={[typography.h2, { color: colors.text, marginBottom: spacing.md }]}>Datos de dirección</Text>
        <Text style={[typography.tiny, { color: colors.textSecondary, marginTop: -spacing.xs, marginBottom: spacing.sm }]}>
          Escribe tu código postal y busca para autocompletar estado, municipio y colonia.
        </Text>
        <TextField
          label="Código postal"
          value={address.codigoPostal}
          onChangeText={(valor) => {
            setAddressField('codigoPostal')(valor);
            setOpcionesColonia([]);
          }}
          error={addressErrors.codigoPostal}
          keyboardType="number-pad"
          right={
            <Pressable onPress={buscarPorCP} disabled={buscandoCP} hitSlop={8}>
              {buscandoCP ? <ActivityIndicator size="small" color={colors.accent} /> : <Search size={20} color={colors.accent} />}
            </Pressable>
          }
        />
        <Select
          label="Estado"
          value={address.estado}
          onSelect={setAddressField('estado')}
          options={estados.map((e) => e.nombre)}
          error={addressErrors.estado}
        />
        <TextField
          label="Municipio"
          value={address.municipio}
          onChangeText={setAddressField('municipio')}
          error={addressErrors.municipio}
        />
        {opcionesColonia.length > 1 ? (
          <Select
            label="Colonia"
            value={address.colonia}
            onSelect={setAddressField('colonia')}
            options={opcionesColonia.map((o) => o.colonia)}
            error={addressErrors.colonia}
          />
        ) : (
          <TextField
            label="Colonia"
            value={address.colonia}
            onChangeText={setAddressField('colonia')}
            error={addressErrors.colonia}
          />
        )}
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
        <Button title="Guardar dirección" icon={Save} onPress={handleSaveAddress} loading={guardandoAddress} disabled={guardandoAddress} />
      </Card>
    </ScreenContainer>
  );
}
