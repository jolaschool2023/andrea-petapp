# PetSocial - Red social de mascotas

Aplicación web para dueños de mascotas: publica fotos, gestiona la salud y vacunación de tus perros/gatos, encuentra veterinarias y tiendas cercanas, y conoce otras mascotas.

## Características

- **Feed y publicaciones**: sube fotos **o videos** desde tu dispositivo (máx. 25 MB) con descripción y da "me gusta". Los videos se reproducen directamente en el feed.
- **Salud y datos**: registra mascotas (nombre, raza, edad, peso, sexo, bio, foto) y su historial de vacunación con fechas y próximos refuerzos.
- **Cerca de ti**: mapa interactivo (Leaflet + OpenStreetMap) con veterinarias, tiendas de mascotas, peluquerías, parques caninos y refugios cercanos, usando tu ubicación.
- **Perfiles**: explora perfiles de otras mascotas y agenda encuentros directamente desde su ficha.
- **Encuentros**: agenda un paseo/juego entre dos mascotas con fecha, hora, lugar, coordenadas opcionales y estado (pendiente / confirmado / cancelado). Solo participan el creador y el dueño de la otra mascota.
- **Ubicación / GPS**: habilita el seguimiento en cada mascota, registra el dispositivo (collareta) y actualiza su ubicación con el GPS del teléfono. La ubicación se muestra en el perfil con enlace a Google Maps.
- **Autenticación multi-usuario**: registro e inicio de sesión con correo y contraseña; los datos se comparten entre todos los dispositivos de la red.

## Requisitos

- Node.js 18+

## Instalación y ejecución

```bash
cd petapp
npm install
npm run dev
```

Abre http://localhost:5173 en tu navegador.

## Build para producción

```bash
npm run build
npm run preview
```

## Estructura

```
petapp/
├── src/
│   ├── components/Navbar.jsx
│   ├── context/PetContext.jsx
│   ├── data/mockPets.js mockPlaces.js
│   ├── pages/ (Login, Home, Publish, Health, Nearby, Profiles)
│   └── utils/storage.js
└── ...
```

## Acceso desde otros dispositivos (WiFi)

Para que otros dispositivos en la misma red puedan entrar, inicia el servidor con:

```bash
cd petapp
npm run dev:lan
```

o ejecuta `start.bat` en la raíz del proyecto (detecta tu IP y muestra la URL).

La URL será `http://<TU_IP>:5173/` (ej. http://192.168.88.47:5173/).

### Para que la IP sea siempre la misma (fija)

La IP la asigna el router (DHCP), así que puede cambiar. Para fijarla en Windows:

1. Abre **Configuración → Red e Internet → Estado → Cambiar opciones del adaptador**.
2. Clic derecho en tu adaptador (Wi-Fi o Ethernet) → **Propiedades**.
3. Selecciona **Protocolo de Internet versión 4 (TCP/IPv4)** → **Propiedades**.
4. Elige **Usar la siguiente dirección IP** y asigna, por ejemplo:
   - Dirección IP: `192.168.88.47` (o la que quieras dentro de tu rango)
   - Máscara de subred: `255.255.255.0`
   - Puerta de enlace: la IP de tu router (ej. `192.168.88.1`)
   - DNS preferido: `8.8.8.8`
5. Guarda y reinicia la conexión.

También puedes reservar la IP en el router (DHCP estático) por la dirección MAC del equipo, lo cual es más recomendable.

Si el firewall bloquea el acceso, crea una regla para permitir el puerto 5173.

## Multi-usuario (registro y publicaciones compartidas)

La app ahora tiene un servidor backend (Node/Express) en el puerto 3001 que almacena usuarios, mascotas, publicaciones y vacunas en `server/data/db.json`. Todos los dispositivos en la misma red comparten los mismos datos: un usuario se registra una vez y sus publicaciones son visibles para todos.

Para iniciar todo junto:

```bash
start-all.bat
```

o manualmente:

```bash
# Terminal 1
cd server && npm install && npm run dev

# Terminal 2
cd petapp && npm install && npm run dev:lan
```

## Encuentros y GPS

1. Registra tus mascotas en **Salud** y, si quieres, escribe el nombre del dispositivo (collareta GPS).
2. En la tarjeta de la mascota presiona **Habilitar ubicación**: aparecerá una confirmación preguntando si deseas activarla. Al aceptar se guarda la ubicación actual (el navegador pedirá permiso).
3. Puedes deshabilitarla cuando gustes con **Deshabilitar**; se pedirá confirmación y se borrará la ubicación guardada, por lo que dejará de mostrarse en los perfiles. También puedes volver a habilitarla en cualquier momento.
4. Con **Actualizar ubicación** refrescas las coordenadas cuando quieras.
3. En **Perfiles**, abre una mascota ajena y pulsa **Agendar encuentro**. Se abrirá **Encuentros** con esa mascota preseleccionada.
5. Completa tu mascota, fecha/hora y lugar. Opcionalmente usa **Usar mi ubicación** para adjuntar coordenadas al encuentro (se muestra un mapa).
6. El creador y el dueño invitado pueden confirmar o cancelar; el creador puede eliminar el encuentro.

> El "dispositivo GPS" es un registro de app (datos de ubicación + collareta asignada), no integración con hardware real.

## Notas

- Los datos se persisten en `server/data/db.json` (usuarios, mascotas, publicaciones, vacunas, encuentros y ubicaciones).
- Las veterinarias/tiendas cercanas son datos de ejemplo generados alrededor de tu ubicación.
- Los perfiles de otras mascotas incluyen ejemplos; las tuyas aparecen automáticamente.
- Para actualizar la ubicación, el navegador debe tener permiso de geolocalización (en `localhost` o HTTPS; la IP por WiFi también funciona en la mayoría de navegadores).
- Los videos se guardan como datos dentro de `server/data/db.json`; por eso hay un límite de 25 MB por archivo. Para reproducción en el feed se usa el reproductor nativo del navegador.
