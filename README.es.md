# Customize Servers

Organiza tus servidores en Pterodactyl 2.0. Cada usuario conserva sus preferencias al cambiar de navegador o dispositivo.

## Instalación

Probado con Panel 2.0.0 y PHP 8.3. No es compatible con Pterodactyl 1.x. Haz una copia de la base de datos y prueba primero en un entorno aislado, especialmente si otro complemento modifica `dashboard.serverList`.

1. Descarga el archivo `.pteroext` y su `.sha256` de la [misma versión](https://github.com/Jevimartinez/pterodactyl-customize-servers/releases). Revisa el código antes de instalarlo. El complemento ejecuta PHP con los permisos del panel.
2. Verifica la suma desde la carpeta de descarga con `sha256sum -c customize-servers-1.1.0.pteroext.sha256`.
3. Desde la raíz del panel, con el usuario habitual de mantenimiento, ajusta la ruta y ejecuta estos comandos.

```sh
php artisan p:extension:install /ruta/customize-servers-1.1.0.pteroext --enable
php artisan p:extension:doctor extensions/customize-servers
```

Recarga el panel, marca un favorito y comprueba que sigue marcado al volver a entrar. Para desactivar la extensión y recuperar la vista anterior usa `php artisan p:extension:disable customize-servers`. Las preferencias se conservan.

## Uso

![Lista de servidores con asas de arrastre y sin resumen](docs/list.jpg)

- Arrastra la tarjeta con el ratón o usa el asa lateral en una pantalla táctil. Las demás tarjetas se apartan y el contorno punteado marca el destino. Suelta para guardar o pulsa Esc para cancelar. También puedes enfocar el asa con Tab y pulsar ↑ o ↓.
- Los favoritos aparecen arriba y se ordenan entre sí. Las filas ocultas conservan su posición.
- Crea una carpeta y asígnala desde cada servidor. Para cambiarle el nombre o eliminarla, selecciónala primero. Al borrarla, los servidores quedan sin carpeta.
- Busca por nombre, dirección, descripción o identificador. Puedes ocultar suspendidos o elegir un estado. Seleccionar «Suspendido» desactiva la ocultación.
- Cambia entre lista y cuadrícula. La extensión guarda la vista, el orden, la ocultación, las carpetas y los favoritos. Los filtros de búsqueda, estado y carpeta son temporales.
- Activa **Mostrar estadísticas** para ver el resumen de servidores, CPU, RAM y disco. Está oculto por defecto y cada cuenta guarda su elección. La CPU suma porcentajes de un núcleo y puede superar el 100 %.

![Cuadrícula con estadísticas activadas y servidores suspendidos ocultos](docs/grid.jpg)

Las capturas proceden de la demo con servidores ficticios. El tema de cada panel determina la apariencia de las tarjetas.

Los filtros, la ordenación y las estadísticas se aplican a la página actual dentro de la vista propia o de otros usuarios. Cada cuenta puede crear 64 carpetas y organizar hasta 4.000 identificadores por colección. Si dos dispositivos guardan a la vez, se avisa del conflicto antes de descartar los cambios locales.

Para probar la interfaz con datos ficticios o compilar el paquete consulta la [guía de desarrollo](README.md#local-development).
