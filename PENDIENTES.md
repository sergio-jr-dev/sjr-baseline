# Pendientes de sjr-baseline

- [ ] **Empaquetar los SVG antes de publicar en npm.** Mantener los archivos `.svg` como fuente y convertirlos en cadenas de JavaScript durante la compilación. Apuntar las entradas `sjr-baseline` y `sjr-baseline/lit` al resultado para que los proyectos que instalen el paquete puedan usarlo sin configurar `?raw`.
- [ ] **Revisar la instalación cuando se publique el paquete.** Probar los comandos de pnpm, npm y Yarn en un proyecto externo al repositorio y actualizar la guía de inicio rápido en español e inglés.
- [ ] **Preparar `CONTRIBUTING.md`.** Explicar cómo levantar el proyecto, qué comprobaciones ejecutar y cómo enviar una contribución al componente o a la documentación bilingüe.
- [ ] **Definir la licencia.** Elegir la licencia del proyecto, añadir `LICENSE` y revisar las licencias y atribuciones de los iconos que se distribuyan.
- [ ] **Crear una página de compatibilidad.** Documentar en español e inglés las funcionalidades de la plataforma que utiliza el componente, como Custom Elements, Shadow DOM, `light-dark()` y `corner-shape`. Mostrar su compatibilidad en una o varias tablas y usar la variante `table` si encaja cuando esté disponible.
- [ ] **Permitir forzar el tema del componente.** Dar al usuario la opción de elegir claro u oscuro de forma explícita, como ya puede hacer con el idioma mediante `lang`. Por defecto, seguir el `color-scheme` de la página.
- [ ] **Desarrollar la variante `table`.** Añadirla a las implementaciones nativa y Lit de `<sjr-baseline>`.
