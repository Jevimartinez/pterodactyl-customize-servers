<h1 align="center">Customize Servers</h1>

<p align="center">
  Arrastra tus servidores, marca favoritos y organízalos en carpetas.<br>
  Cada usuario conserva su propia vista de Pterodactyl en todos sus dispositivos.
</p>

<p align="center">
  <a href="https://github.com/Jevimartinez/pterodactyl-customize-servers/releases/download/v1.1.0/customize-servers-1.1.0.pteroext"><img src="docs/descargar.svg" width="270" height="46" alt="Descargar Customize Servers 1.1.0 para Pterodactyl Panel 2.0"></a>
</p>

<p align="center">
  <a href="#instalación"><strong>Guía de instalación</strong></a> ·
  <a href="https://github.com/Jevimartinez/pterodactyl-customize-servers/releases/download/v1.1.0/customize-servers-1.1.0.pteroext.sha256">SHA-256</a> ·
  <a href="LICENSE">Licencia MIT</a> ·
  <a href="#uso">Uso</a> ·
  <a href="#solución-de-problemas">Solución de problemas</a> ·
  <a href="README.md">English</a>
</p>

![Lista con asa de arrastre, estrella de favoritos y selector de carpeta en cada servidor](docs/list.jpg)

## Instalación

**Para administradores del panel** · Probada en Pterodactyl Panel **2.0.0** con PHP **8.3**. El paquete admite versiones compatibles del panel y el SDK 2.x y de PHP desde 8.3 hasta la última 8.x. Pterodactyl 1.x queda fuera de esta versión. La interfaz viene compilada. Puedes instalarla desde el navegador sin usar SSH, instalar Node.js ni actualizar Wings.

Haz una copia de la base de datos del panel y revisa el paquete antes de instalarlo. Las extensiones ejecutan código con los permisos del panel. Si usas un tema personalizado u otra extensión que modifica la lista de servidores, prueba primero en una copia del panel.

### Desde el navegador

1. Abre [GitHub Releases](https://github.com/Jevimartinez/pterodactyl-customize-servers/releases) y despliega **Assets** en la versión **v1.1.0**.
2. Descarga **`customize-servers-1.1.0.pteroext`** y el archivo `.sha256` de esa misma versión. [Verifica la descarga](#verificar-la-descarga) y conserva el instalador sin descomprimir. Los archivos **Source code** que añade GitHub contienen el proyecto de desarrollo.
3. En Pterodactyl, entra en **Admin → Extensions → Install**. Selecciona el archivo `.pteroext`, marca **Enable after install** y pulsa **Install**.
4. Comprueba que **Customize Servers** figura como activa. Recarga la lista de servidores, marca uno como favorito y actualiza la página. La estrella debería seguir marcada. Vuelve a pulsarla para deshacer la prueba.

### Verificar la descarga

<details>
<summary>Comandos para Linux y Windows</summary>

En la carpeta que contiene los dos archivos, elige el comando de tu sistema. Si la suma no coincide, detén la instalación.

**Linux**

```sh
sha256sum -c customize-servers-1.1.0.pteroext.sha256
```

**Windows PowerShell**

```powershell
$file = 'customize-servers-1.1.0.pteroext'
$expected = ((Get-Content -Raw "$file.sha256") -split '\s+')[0]
if ((Get-FileHash $file -Algorithm SHA256).Hash -ne $expected) { throw 'La suma no coincide' }
'Suma correcta'
```

</details>

### Instalar por terminal

<details>
<summary>Instalación y comprobaciones con Artisan</summary>

Copia el instalador verificado al equipo donde se ejecuta el panel. Ajusta las dos rutas del ejemplo y usa la cuenta que gestiona las extensiones y tiene permisos de escritura en sus directorios de código y recursos. Para descargas de GitHub, pasa la ruta local del archivo. La instalación por URL requiere un enlace firmado.

```sh
cd /var/www/pterodactyl
php artisan p:extension:install /ruta/al/customize-servers-1.1.0.pteroext --enable
php artisan p:extension:doctor extensions/customize-servers
php artisan p:extension:list
```

Busca `customize-servers`, versión `1.1.0`, en estado `enabled`. Recarga la lista de servidores.

</details>

## Uso

| Qué quieres hacer | Cómo hacerlo |
| --- | --- |
| Mover un servidor | Arrastra la tarjeta con el ratón. En una pantalla táctil, usa el asa izquierda. Las demás tarjetas se apartan para dejarte ver el destino. Suelta para guardar o pulsa Esc para cancelar. |
| Ordenar con el teclado | Enfoca el asa con Tab y pulsa ↑ o ↓. |
| Fijar un favorito | Pulsa la estrella. Los favoritos aparecen arriba. Puedes reordenar las tarjetas dentro de cada grupo. |
| Organizar por carpetas | Pulsa **Nueva carpeta**, escribe un nombre y asigna los servidores desde sus filas. Selecciona la carpeta para renombrarla o borrarla. Al borrarla, los servidores quedan en **Sin carpeta**. |
| Buscar un servidor | Busca por nombre, dirección, descripción o identificador. Combina una carpeta con el filtro de estado. Elegir **Suspendido** desactiva **Ocultar suspendidos**. |
| Cambiar la vista | Alterna entre lista y cuadrícula. Activa **Mostrar estadísticas** para ver el número de servidores en línea y los totales de CPU, RAM y disco. El resumen empieza oculto. |

![Cuadrícula con estadísticas activadas y servidores suspendidos ocultos](docs/grid.jpg)

*Las dos capturas proceden de una demo con servidores ficticios. El tema del panel determina el aspecto de las tarjetas.*

**Si hay varias páginas**, el orden, los favoritos, los filtros y los totales se aplican a la página actual dentro de la vista propia o de otros usuarios. Al mover una tarjeta con filtros activos, los elementos ocultos conservan su posición. Los totales incluyen los servidores visibles que aportan datos. Cada núcleo equivale al 100 % de CPU, así que la suma puede superar ese valor.

**Cada cuenta conserva** el orden, los favoritos, las carpetas, el diseño y las opciones de suspendidos y estadísticas. La búsqueda y los filtros de estado y carpeta se reinician al volver a abrir la lista. Los controles se muestran en español o inglés según el idioma de la cuenta.

## Actualizar o desactivar

- **Actualizar** · Haz una copia de la base de datos y conserva el instalador anterior. Sube el archivo nuevo en **Admin → Extensions → Install**. Revisa el identificador y las versiones antes de pulsar **Replace customize-servers**. Recarga el panel. La versión 1.1.0 conserva las preferencias de la 1.0.0 sin migraciones adicionales.
- **Recuperar la vista anterior** · Desactiva Customize Servers desde **Admin → Extensions** y recarga la página. Las preferencias se conservan para cuando vuelvas a activarla.
- **Desinstalar** · La opción **Remove** elimina los archivos de la extensión y conserva la tabla de preferencias. Consulta la [guía oficial de extensiones](https://docs.pterodactyl.io/v2/extensions) para más detalles.

<details>
<summary>Alternativas con Artisan</summary>

Ejecuta solo el comando que necesites desde la raíz del panel. Para actualizar, indica la ruta de la versión nueva ya verificada. El instalador interactivo pide confirmación antes de reemplazar la copia instalada.

```sh
# Actualizar
php artisan p:extension:install /ruta/al/customize-servers-1.1.0.pteroext
```

```sh
# Desactivar
php artisan p:extension:disable customize-servers
```

```sh
# Volver a activar
php artisan p:extension:enable customize-servers
```

</details>

## Solución de problemas

| Síntoma | Qué revisar |
| --- | --- |
| El instalador rechaza el archivo | Selecciona el adjunto `.pteroext` de la versión. Verifica su suma y comprueba la versión del panel. |
| Sigue apareciendo la lista original | Comprueba que la extensión está activa, recarga la página y ejecuta el comando de diagnóstico indicado arriba. Otra extensión puede estar usando `dashboard.serverList`. |
| Una tarjeta no pasa por encima de otra | Comprueba si una es favorita. Ambas deben pertenecer al mismo grupo y estar en la misma página. |
| Las preferencias cambiaron en otro dispositivo | Otra sesión guardó primero. Recargar descarta los cambios locales pendientes. Si falló la conexión, pulsa **Reintentar**. |

[Informa de un problema](https://github.com/Jevimartinez/pterodactyl-customize-servers/issues) indicando las versiones del panel, PHP y la extensión, el tema, el navegador y cómo reproducirlo. Oculta los datos de servidores, credenciales e información personal.

[Datos y permisos](docs/development.md#data-and-access) · [Compilación, pruebas y demo](docs/development.md) · [Historial de cambios](CHANGELOG.md)

Extensión independiente de la comunidad de Pterodactyl.
