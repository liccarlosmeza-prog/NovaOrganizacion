# Nova Organización — prueba v0.15

> *Evolución sin límites.*

Aplicación en **un solo archivo HTML**, sin instalación ni servidor. Integra y mejora tus dos herramientas anteriores (AcadTrack y LinkManager) junto con proyectos, actividades, agenda, recordatorios, notas, cumpleaños y frases del día.

## 1. Cómo guardarla en tu equipo

Esta sesión se ejecuta en la nube y no puede escribir en tu disco. Para dejarla en
`C:\Users\licca\Documents\Claude\PlataformaGestion` elige una opción:

**Opción A — descargar (más simple)**
1. Crea la carpeta `C:\Users\licca\Documents\Claude\PlataformaGestion`.
2. Descarga `PlataformaGestion.zip` (o sólo `PlataformaGestion.html`) y extráelo ahí.
3. Abre `PlataformaGestion.html` con doble clic (Edge o Chrome).

**Opción B — con Git (recomendada para seguir recibiendo versiones)**
```powershell
cd C:\Users\licca\Documents\Claude
git clone -b ccr-b018fa24-6qjzss https://github.com/liccarlosmeza-prog/NovaOrganizacion.git PlataformaGestion
start PlataformaGestion\PlataformaGestion\PlataformaGestion.html
```
Para actualizar después: `git pull` dentro de la carpeta.

## 2. Primeros pasos
1. **Ajustes → Datos → Cargar datos de ejemplo** para ver todo funcionando (se puede borrar después).
2. **Ajustes → Apariencia**: nombre, tu nombre, tema, colores, imagen de encabezado y de fondo.
3. Trae tu información anterior en **Ajustes → Datos → Importar**:
   - CSV exportado de **AcadTrack** → "Actividades escolares".
   - CSV exportado de **LinkManager** → "Accesos directos".
   - Si abres la plataforma en la misma carpeta/navegador donde usabas esos HTML, aparece el botón **"Traer AcadTrack / LinkManager"** que copia los datos directamente.

## 3. Qué incluye

| Módulo | Qué hace |
|---|---|
| **Inicio** | Frase del día (imagen/texto distinto cada día), agenda de hoy, actividades por atender, entregas escolares, proyectos activos, cumpleaños y accesos favoritos |
| **Proyectos** | Lista con ámbito, estatus, prioridad, avance, quién lo asignó y fechas. Detalle con actividades, **bitácora con imágenes** y notas |
| **Actividades** | De un proyecto **o del área** (sin proyecto), con clasificación, prioridad, fecha, horas y lista de verificación. Captura rápida con Enter |
| **Escuela** | Actividades por materia, **línea de tiempo** (AcadTrack mejorado, con entregas por día), **modelo de evaluación** (puntos obtenidos, rendimiento, proyección y cuánto falta para la meta) |
| **Agenda** | Mes con carga por día y lista de 30 días; reúne eventos, actividades, entregas, cumpleaños y recordatorios. Importa `.ics` de Outlook/Teams |
| **Recordatorios** | Con hora y repetición; aviso en pantalla y notificación del navegador |
| **Notas** | Generales sin clasificar → se asignan después a un proyecto. **Notas privadas cifradas con contraseña** |
| **Accesos directos** | Carpetas, etiquetas, favoritos y grupos que abren varios sitios a la vez (LinkManager mejorado) |
| **Cumpleaños** | Ordenados por cercanía, con edad y notas |
| **Frases del día** | Carga imágenes o textos; carrusel aleatorio sin repetir, de lunes a viernes |
| **Ajustes** | Colores y temas, imágenes de interfaz, catálogos de estatus y clasificaciones, exportar/importar, seguridad |

### Exportación e importación
- **Todo en CSV**: un ZIP con un CSV por tabla (Excel / Power BI).
- **Respaldo completo `.json`**: incluye imágenes y ajustes; sirve para pasar los datos a otro equipo.
- Importación de CSV (actividades escolares, accesos, actividades, cumpleaños) y de calendario `.ics`, con validación y aviso de filas omitidas.

### Novedades de la v0.2
- **Identidad Nova**: logotipo, barra lateral azul marino, acento azul/turquesa y detalle dorado. Todos los colores siguen siendo editables (Ajustes → Apariencia), con 6 temas y **tamaño general** de la interfaz (85 % a 125 %).
- **Inicio configurable** (Ajustes → Inicio): orden de los bloques, visibilidad, tamaño (tercio, mitad, dos tercios, completo), número de filas y periodo. Agenda y Actividades van primero por defecto.
- **Filtros**: en Inicio por ámbito y clasificación; en cada pantalla búsqueda de texto y filtros propios (prioridad, tipo, relación, tipo de elemento en Agenda). Los filtros elegidos se recuerdan.
- **Carga masiva en cada pantalla**: botón *Carga masiva* con el layout de columnas, **plantilla CSV con ejemplos** y validación antes de guardar. En Ajustes → Datos se descargan todas las plantillas en un ZIP.
- **Historial de estatus**: cada cambio de estatus de proyectos, actividades y actividades escolares queda registrado con fecha y hora (botón *Historial*, pestaña en el proyecto, dentro del formulario del registro y en la exportación CSV).
- **Formularios sin desplazamiento**: los botones Guardar / Cancelar quedan siempre visibles; sólo se desplaza el contenido.

### Novedades de la v0.15 (pasar entre noticias)
- **En el teléfono:** toca una noticia y se abre a pantalla completa con una barra fija abajo: **‹ Anterior · 3 de 12 · Siguiente ›** y **☰ Lista** para volver. También puedes **deslizar el dedo** a la izquierda (siguiente) o a la derecha (anterior). Ya no tienes que subir y bajar por la página.
- **En la computadora:** la misma barra está arriba de la lectura, y puedes usar las flechas **← →** del teclado.
- Cada noticia que pasas queda como leída; al terminar, usa **Depurar leídas**.

### Novedades de la v0.14.1
- Dictado corregido para Chrome: el texto aparece mientras hablas, el aviso de la primera vez ya no cierra el formulario y, si haces una pausa, sigue escuchando hasta que pulses otra vez el micrófono. Si algo falla, verás el motivo en pantalla.
- Para probarlo sin tocar tus datos: Ajustes → Seguridad → Dictado por voz → **Probar aquí**.
- v0.14.2: en Notas hay un solo micrófono, en el texto de la nota.

### Novedades de la v0.14 (dictado por voz)
- En cada cuadro de texto (descripciones, detalles, notas, comentarios, bitácora y títulos) aparece un **🎤**. Púlsalo, habla y el texto se escribe donde está el cursor; vuelve a pulsarlo para terminar. Mientras escucha, el botón se pone rojo.
- Comandos: «coma», «punto», «dos puntos», «punto y coma», «nueva línea» / «punto y aparte».
- La primera vez en cada equipo te pide permiso: **Chrome convierte la voz con el servicio de Google y Edge con el de Microsoft** (el audio sale del equipo; Nova no lo guarda). Se desactiva en Ajustes → Seguridad. Funciona en Chrome y Edge; ábrela desde GitHub Pages (https) para que el navegador permita el micrófono.

### Novedades de la v0.13.1
- **Noticias → Depurar leídas**: elimina de una vez todas las noticias que ya leíste (van a la papelera 7 días y se quitan de nova-datos). Las que marcaste con ★ Guardar se conservan.
- **Proyecto → Notas**: pulsa una nota (o ▸) para ver todo su texto ahí mismo, con desplazamiento si es largo, y vuelve a pulsar para contraerla. «Expandir todas» / «Contraer todas» para revisar varias rápido; «Abrir» la lleva a la pantalla de Notas para editarla.

### Novedades de la v0.13 (sincronización que combina)
- Al sincronizar ya **no se reemplaza** lo que capturaste en el equipo: se trae lo de GitHub y se **combina registro por registro**. Lo nuevo de ambos lados aparece, lo cambiado se actualiza (si cambiaste el mismo dato en dos equipos, gana el equipo que sincroniza) y lo que enviaste a la papelera en cualquiera queda eliminado (se puede restaurar 7 días).
- Ya no aparece «Conflicto de sincronización» por editar en dos equipos.
- Al conectar un equipo nuevo que ya tiene datos, elige **Combinar** (recomendado).

### Novedades de la v0.12.1
- La imagen de fondo (y cualquier ajuste) que cambias en un equipo llega a los demás sin «Conflicto de sincronización». Antes, la frase del día y otros cambios automáticos al abrir la tableta o el celular provocaban un conflicto falso.

### Novedades de la v0.12 (ámbitos en todas las pantallas)
- Barra **Todo · Trabajo · Escuela · Personal · Otro** en Inicio, Proyectos, Actividades, Agenda, Recordatorios, Notas, Accesos y Noticias. Es un solo filtro para toda la plataforma y se recuerda.
- Todo lo nuevo se crea como **Trabajo**; cámbialo en el campo Ámbito si es de otro. Lo anterior sin ámbito cuenta como Trabajo hasta que lo reclasifiques (lo de un proyecto toma el ámbito del proyecto; Escuela y Cumpleaños ya tienen el suyo).
- ¿Necesitas otro ámbito (p. ej. Familia)? Créalo en **Ajustes → Catálogos → Ámbitos** (hasta 12). En formularios y cargas sólo se elige de la lista.
- La carga masiva acepta una columna opcional **Ambito**; si viene vacía o con un ámbito que no existe, el registro entra como Trabajo para que lo clasifiques después.

### Novedades de la v0.11 (Noticias e investigación)
- Pantalla **Noticias**: lista agrupada por día (punto azul = sin leer; color = relevancia) y panel de lectura con resumen, puntos clave y fuentes. Filtros Sin leer · Todas · Guardadas, por tema y tipo, y búsqueda.
- **Instrucción para Claude**: copia una instrucción lista con tus temas (Seguridad, IA, Power Platform, Desarrollo web) para que Claude busque y guarde las noticias en tu repositorio privado nova-datos. Luego pulsa **Actualizar desde nova-datos**.
- Acciones: Marcar leída, Guardar, Crear nota, Crear actividad y **Eliminar** (como en Notas: confirma, va a la papelera 7 días y se borra de nova-datos).
- Tarjeta **Noticias sin leer** en Inicio, configurable en Ajustes → Inicio. Detalle en `docs/NOTICIAS_CLAUDE.md`.

### Novedades de la v0.10.3 (entregas escolares en Inicio)
- La tarjeta **Entregas escolares** muestra las de los **próximos 7 días** (cambia a 15 o 30 desde la propia tarjeta): día, actividad, materia y puntos. Marca la casilla para dejarla como «Enviada» o pulsa el título para elegir otro estado.
- Las entregas que ya vencieron sin marcar aparecen resumidas arriba, con **Revisar** y **Marcar todas como enviadas**.

### Novedades de la v0.10 (cronogramas en PDF y nuevo semestre)
- **Escuela → Cargar cronogramas (PDF)**: elige uno o varios PDF de cronograma tal como los descargas de la plataforma de la universidad. Se leen en tu equipo, sin conexión, y verás un borrador por materia con nombre de la actividad, tipo, puntos, unidad, inicio, fecha y hora de entrega. Revisa, corrige lo que haga falta y pulsa **Cargar actividades**.
  - La materia se reconoce por la clave y el ciclo del nombre del archivo (p. ej. `IH716_2026B…`); si es nueva, escribe su nombre.
  - Las actividades sin fecha en el cronograma quedan desmarcadas; puedes ponerles fecha y marcarlas.
  - Casilla para marcar como **Enviada** lo que ya venció; lo demás entra como **Pendiente**. Después cambias el estado desde la lista como siempre.
  - Volver a cargar el mismo PDF no duplica actividades.
- **Escuela → Nuevo semestre**: manda todas las materias y sus actividades a la papelera (se pueden restaurar 7 días) para empezar a cargar las nuevas. Antes te ofrece descargar el respaldo o el CSV con tus calificaciones.
- **Nombre de la materia**: cada materia nueva se crea con la clave del cronograma (p. ej. IH716). Después le cambias el nombre directo en **Escuela → Materias** y se actualiza en todas sus actividades, el calendario y la evaluación.
- En tableta, el botón **Cargar actividades**, la casilla de «Enviada» y el contador quedan fijos al pie de la ventana.
- **Escuela → Calendario (línea de tiempo)**: barras por materia en todo el semestre, el renglón **Vencen ese día** con el número de entregas (1 amarillo, 2 naranja, 3+ rojo), filtro por estado con su conteo y **clic en una actividad para marcarla** (Pendiente, En proceso, Guardada, Enviada) o capturar su calificación.
- Sin hora de entrega: todas las entregas son hasta el final del día. Tipos nuevos **Presentación** y **Glosario**; la materia tiene **clave**.

### Novedades de la v0.9 (lector ajustado con tus ejemplos)
- **Nota desde foto** prueba varias preparaciones de la imagen y se queda con la mejor; detecta fotos de lado (o elige la orientación a mano). Las capturas con fondo oscuro ahora se leen.
- **Aprende de tus correcciones**: al corregir un título en el borrador de agenda, o al pulsar **Aprender de mis correcciones** en una nota, la plataforma recuerda el cambio y lo aplica en las siguientes lecturas. Se administran en **Ajustes → Lector de fotos**.
- Límite: la **letra manuscrita ligada** (cuaderno, recados) todavía no se reconoce; usa letra de molde o la app de Claude para transcribirla.

### Novedades de la v0.8 (papelera de reciclaje)
- Todo lo que eliminas (proyectos, actividades, notas, notas privadas, eventos, recordatorios, cumpleaños, materias, accesos, carpetas, grupos, frases, estatus, clasificaciones y fotos de notas) va a la **Papelera** durante **7 días**; después se borra definitivamente.
- Desde **Papelera** (menú lateral) puedes **Restaurar** —vuelve con sus registros relacionados y sus vínculos—, **Borrar ya** o **Vaciar papelera**.
- Al restaurar un proyecto regresan su bitácora y se vuelven a ligar sus actividades, notas y eventos.

### Novedades de la v0.7 (lector de fotos y clasificación de eventos)
- **Agenda → Cargar por foto → Leer fotos**: la plataforma lee la foto de tu agenda (Teams en el celular o calendario semanal en la computadora) **dentro del navegador**, sin conexiones. Muestra un borrador editable; los eventos dudosos quedan desmarcados.
- **Notas → Nota desde foto**: convierte la foto de una hoja o cuaderno en una nota y guarda la foto con ella. Funciona bien con letra de molde clara; con letra cursiva el resultado es pobre.
- **Agenda → Eventos y proyectos**: asigna cada evento a un proyecto (uno por uno, varios a la vez o todos los que tengan el mismo título). En cada proyecto, la pestaña **Sesiones** muestra sus eventos.
- El archivo pesa ~7 MB porque incluye el lector. La versión para Power Pages se genera sin él.

### Novedades de la v0.6 (agenda por foto)
- **Agenda → Cargar por foto**: copia unas instrucciones, envíalas junto con la foto de tu calendario a un asistente de IA (por ejemplo, la app de Claude), pega la respuesta y revisa la lista antes de guardar.
- La plataforma no lee la imagen ni la envía a ningún lado; sólo recibe el texto que pegas, lo valida y omite repetidos.

### Novedades de la v0.5 (sincronización)
- **Ajustes → Sincronización**: guarda tus datos e imágenes, cifrados, en un repositorio **privado** de GitHub y los comparte entre tus equipos. Guía paso a paso: [`docs/SINCRONIZACION_GITHUB.md`](../docs/SINCRONIZACION_GITHUB.md).
- Es opcional. Apagada, la plataforma no hace ninguna conexión; encendida, la única conexión es `api.github.com`.
- Probada con un GitHub simulado; **falta la prueba contra GitHub real**. Descarga un respaldo antes de conectar por primera vez.

### Novedades de la v0.4 (carrusel de frases)
- **De lunes a viernes** aparece en Inicio una frase elegida **al azar** entre las que aún no se han mostrado.
- Al día siguiente la frase anterior queda **marcada como vista** (con su fecha) y entra otra. Cuando se terminan, el ciclo vuelve a empezar sin repetir la del último día.
- **Sábados y domingos** el carrusel no aparece ni avanza.
- En *Frases del día* se ve el estado de cada una (Hoy, Vista el…, Pendiente) y hay un botón **Reiniciar ciclo**. El enlace *Otra* de Inicio marca la actual como vista y muestra otra.

### Novedades de la v0.3 (seguridad)
- Revisión de seguridad completa: ver [`docs/SEGURIDAD.md`](../docs/SEGURIDAD.md). Se corrigió una falla crítica (un respaldo manipulado podía ejecutar código) y 7 hallazgos menores.
- **Sin conexiones externas**, ahora garantizado por una política de seguridad (CSP) dentro del archivo.
- Todo dato que entra por archivo se sanea antes de usarse; la exportación CSV neutraliza fórmulas.
- Notas privadas con 600 000 iteraciones (cambia tu contraseña una vez para actualizar una bóveda anterior).
- **Ajustes → Seguridad → Autodiagnóstico**: la app revisa en vivo CSP, conexiones externas, cifrado y respaldo.
- Cada construcción (`node construir.js`) ejecuta `seguridad.js` y se detiene si algo falla.

## 4. Lo que debes saber (límites de esta prueba)
- **Los datos viven en el navegador y equipo donde la abras** (IndexedDB). Para compartirlos entre equipos activa la sincronización (v0.5) o usa el respaldo `.json`. Si borras los datos de navegación del sitio, se pierden → **descarga un respaldo cada semana**.
- **Notas privadas**: cifrado AES-256; la contraseña no se guarda. **Si la olvidas no hay recuperación.** Sólo las notas privadas van cifradas; el resto no.
- Los recordatorios avisan sólo con la plataforma abierta.
- La importación `.ics` no expande eventos repetitivos (toma la primera fecha).
- El historial de estatus empieza a registrarse desde esta versión; los cambios anteriores no existen.
- La agenda de Teams en vivo no está incluida todavía (ver `docs/GUIA_AGENDA_TEAMS.md`).

## 5. Publicarla en Power Pages (siguiente paso)
> Pasos generales; no los he ejecutado en tu ambiente. Los validamos juntos cuando llegues a esta etapa.

1. En **Power Pages → tu sitio → Editar → `…` → Administración del portal** (Portal Management).
2. **Plantillas web → Nueva**: nombre `PlataformaGestion`; en *Origen* pega el contenido completo de **`PowerPages-WebTemplate.html`** (es el mismo HTML envuelto en `{% raw %}` para que Liquid no interprete el código).
3. **Plantillas de página → Nueva**: tipo *Plantilla web*, selecciona `PlataformaGestion` y **desmarca "Usar encabezado y pie de página del sitio web"**.
4. **Páginas web → Nueva**: nombre y URL parcial (p. ej. `gestion`), plantilla de página la del paso 3, estado *Publicado*.
5. En **Permisos de página**, restringe el acceso a tu usuario (rol web autenticado).
6. **Sincronizar** el sitio y abrir `https://tusitio.powerappsportals.com/gestion`.

Consideraciones:
- Publicada así, la app sigue guardando **en el navegador**; todavía no usa Dataverse. Para que los datos sean los mismos en todos tus equipos hay que crear las tablas en Dataverse y cambiar el objeto `DB` (archivo `src/01-nucleo.js`) para que use la **Web API de Power Pages**. La app ya está preparada: todo el acceso a datos pasa por ese objeto.
- Power Pages requiere licencia (hay prueba de 30 días y entornos de desarrollador). Confirma qué tienes disponible antes de depender de él.

## 6. Estructura del código
```
PlataformaGestion/
├── PlataformaGestion.html        ← archivo final (ábrelo o publícalo)
├── PowerPages-WebTemplate.html   ← mismo contenido, listo para pegar en Power Pages
├── construir.js                  ← une los archivos de src/ y ejecuta la validación de seguridad
├── seguridad.js                  ← validación automática de seguridad
├── SEGURIDAD-AUTOMATICA.md       ← resultado de la última validación
├── pruebas/                      ← ataque.js, cronogramas.js, lector-fotos.js, papelera.js, sincronizacion.js
└── src/
    ├── plantilla.html            estructura HTML
    ├── estilos.css               estilos y variables de color
    ├── 01-nucleo.js              utilidades, almacenamiento, formularios, CSV, ZIP, cifrado
    ├── 02-app-proyectos.js       navegación, Inicio, Proyectos, Bitácora, Actividades
    ├── 03-escuela-agenda.js      Escuela, línea de tiempo, evaluación, Agenda, Recordatorios
    ├── 04-notas-accesos.js       Notas, Accesos directos, Cumpleaños, Frases
    ├── 05-ajustes-datos.js       Ajustes, exportar/importar, respaldo
    ├── 055-sincronizacion.js … 059-cronogramas.js   sincronización, lector de fotos, papelera, cronogramas PDF
    └── 06-inicio.js              datos de ejemplo y arranque
```
Para modificar: edita los archivos de `src/` y ejecuta `node construir.js` (requiere Node.js). Si no tienes Node, puedes editar directamente `PlataformaGestion.html`.

## 7. Pruebas realizadas (navegador Chromium automatizado)
Carga de datos de ejemplo y recorrido de todas las pantallas sin errores de consola; alta rápida y con formulario; validación de fechas; cambio de estatus; calificaciones válidas e inválidas; cálculo de evaluación; notas privadas (creación, contraseña incorrecta, desbloqueo, verificación de que el texto no queda legible en el almacenamiento); persistencia tras recargar; exportación ZIP (integridad verificada); respaldo y restauración completa con imágenes; importación CSV formato AcadTrack y LinkManager (incluye rechazo de filas inválidas y de direcciones `javascript:`); importación `.ics`; tema oscuro; vista móvil sin desbordes.

**No probado:** Firefox/Safari, publicación real en Power Pages, notificaciones del sistema, volúmenes grandes (miles de registros).
