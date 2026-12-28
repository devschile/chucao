/**
 * Gallery entries for the 10 components added in 2.16.0 (#182–#191).
 * Imported by scripts/gallery-data.mjs so the base file stays readable.
 */
export const v216Gallery = [
  {
    tag: 'ch-app-bar',
    category: 'navegacion',
    description:
      'Barra superior de aplicación como landmark <code>&lt;header&gt;</code> con slots <code>brand</code>, <code>nav</code> y <code>actions</code>. No impone navegación ni menú móvil propio. Con <code>sticky</code> (activo por defecto) mide su altura con <code>ResizeObserver</code> y publica <code>--ch-app-bar-height</code> en el documento para que un <code>ch-page-header</code> sticky se posicione debajo automáticamente; en esta demostración se muestra con <code>sticky="false"</code>.',
    demos: [
      '<ch-app-bar sticky="false" label="Barra principal de ejemplo" style="flex-basis: 100%">',
      '  <a slot="brand" href="#ch-app-bar">Chucao</a>',
      '  <nav slot="nav" aria-label="Principal">',
      '    <a href="#componentes">Componentes</a>',
      '    <a href="#documentacion">Docs</a>',
      '  </nav>',
      '  <ch-button slot="actions" size="sm" variant="secondary">Ingresar</ch-button>',
      '</ch-app-bar>',
    ],
  },
  {
    tag: 'ch-site-footer',
    category: 'layout',
    description:
      'Pie de sitio como landmark <code>&lt;footer&gt;</code> con slots <code>brand</code>, <code>links</code> y <code>legal</code>. Renderiza solo contenido provisto por quien consume, sin enlaces fijos ni prop de año. <code>columns</code> ajusta la grilla del slot <code>links</code> entre <code>1</code> y <code>6</code> y colapsa a una columna en pantallas angostas.',
    demos: [
      '<ch-site-footer columns="3" label="Pie de sitio de ejemplo" style="flex-basis: 100%">',
      '  <div slot="brand">',
      '    <strong>Chucao</strong>',
      '    <p>Sistema de diseño de devsChile</p>',
      '  </div>',
      '  <nav slot="links" aria-label="Librería">',
      '    <a href="#componentes">Componentes</a>',
      '    <a href="#colores">Tokens</a>',
      '  </nav>',
      '  <nav slot="links" aria-label="Comunidad">',
      '    <a href="https://devschile.cl" target="_blank" rel="noopener noreferrer">devsChile</a>',
      '    <a href="https://github.com/devschile/chucao" target="_blank" rel="noopener noreferrer">GitHub</a>',
      '  </nav>',
      '  <nav slot="links" aria-label="Recursos">',
      '    <a href="#documentacion">Documentación</a>',
      '  </nav>',
      '  <p slot="legal">Licencia MIT · devsChile</p>',
      '</ch-site-footer>',
    ],
  },
  {
    tag: 'ch-chip',
    category: 'acciones',
    description:
      'Píldora compacta con cuatro modos mutuamente excluyentes (<code>static</code>, <code>toggle</code>, <code>link</code> y <code>removable</code>) para nunca anidar elementos interactivos. En <code>toggle</code> combina check, borde y peso tipográfico además del color; en <code>link</code> agrega <code>noopener noreferrer</code> con <code>target="_blank"</code>; en <code>removable</code> emite <code>chRemove</code> con clic, <code>Delete</code> o <code>Backspace</code>.',
    demos: [
      '<ch-chip>TypeScript</ch-chip>',
      '<ch-chip id="demo-chip-toggle" mode="toggle" selected>Activos</ch-chip>',
      '<ch-chip mode="link" href="#ch-chip">Ver doc</ch-chip>',
      '<ch-chip id="demo-chip-removable" mode="removable" removable-label="Quitar filtro Santiago">Santiago</ch-chip>',
      '<ch-chip size="sm">Compacto</ch-chip>',
      '<ch-chip mode="toggle" disabled>Deshabilitado</ch-chip>',
      '<div id="demo-chip-log" class="event-log"></div>',
    ],
    init: `const chipToggle = document.getElementById('demo-chip-toggle');
  const chipRemovable = document.getElementById('demo-chip-removable');
  const chipLog = document.getElementById('demo-chip-log');
  chipToggle?.addEventListener('chToggle', ev => {
    if (chipLog) chipLog.textContent = \`chToggle: \${ev.detail}\`;
  });
  chipRemovable?.addEventListener('chRemove', () => {
    if (chipLog) chipLog.textContent = 'chRemove';
  });`,
  },
  {
    tag: 'ch-search-input',
    category: 'formularios',
    description:
      'Campo de búsqueda asociado a formularios con ícono de lupa, botón propio para limpiar (suprime el control nativo de WebKit), <code>debounce</code>, <code>trim</code> y limpieza con <code>Escape</code> manteniendo el foco. Emite <code>chInput</code>, <code>chChange</code> y <code>chClear</code>.',
    demos: [
      '<ch-search-input id="demo-search-input" label="Buscar componentes" name="q" placeholder="Escribe para buscar..." debounce="250" trim hint="Pulsa Escape o el botón para limpiar"></ch-search-input>',
      '<div id="demo-search-input-log" class="event-log"></div>',
    ],
    bindings: [
      { id: 'demo-search-input', event: 'chInput', format: 'ev => `chInput: ${ev.detail}`' },
      { id: 'demo-search-input', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' },
      { id: 'demo-search-input', event: 'chClear', format: "() => 'chClear'" },
    ],
  },
  {
    tag: 'ch-popover',
    category: 'capas',
    description:
      'Panel flotante no modal en el top layer (<code>popover="manual"</code>) para contenido interactivo. Se posiciona respecto al slot <code>trigger</code> con <code>placement</code> (<code>top</code>/<code>bottom</code>/<code>start</code>/<code>end</code>), volteándose si falta espacio. En modo <code>click</code> alterna al pulsar; en <code>hover</code> agrega retardo de salida, soporte de foco y tap táctil. <code>Escape</code> cierra sin cerrar un <code>ch-modal</code> contenedor. Emite <code>chOpen</code> y <code>chClose</code>.',
    demos: [
      '<ch-popover id="demo-popover" label="Acciones rápidas" placement="bottom">',
      '  <button slot="trigger" type="button" class="demo-tooltip-trigger">Abrir popover</button>',
      '  <ch-stack gap="sm">',
      '    <p>Panel interactivo sin bloquear el fondo.</p>',
      '    <ch-button size="sm" variant="secondary">Acción</ch-button>',
      '  </ch-stack>',
      '</ch-popover>',
      '<ch-popover label="Detalle de estado" placement="top" trigger="hover">',
      '  <button slot="trigger" type="button" class="demo-tooltip-trigger">Hover o foco</button>',
      '  <p>Se mantiene abierto mientras el puntero o el foco sigan dentro.</p>',
      '</ch-popover>',
      '<div id="demo-popover-log" class="event-log"></div>',
    ],
    bindings: [
      { id: 'demo-popover', event: 'chOpen', format: "() => 'chOpen'" },
      { id: 'demo-popover', event: 'chClose', format: "() => 'chClose'" },
    ],
  },
  {
    tag: 'ch-form-section',
    category: 'formularios',
    description:
      'Agrupación semántica de campos sobre <code>&lt;fieldset&gt;</code> y <code>&lt;legend&gt;</code> nativos con <code>description</code> vinculada por <code>aria-describedby</code> y slot <code>actions</code>. Al activar <code>disabled</code> (o dentro de un <code>&lt;fieldset disabled&gt;</code> externo) propaga el estado a controles nativos y componentes asociados a formulario cruzando el Shadow DOM sin sobrescribir controles ya deshabilitados.',
    demos: [
      '<ch-form-section legend="Datos de contacto" description="Usaremos estos datos para enviarte avisos del proyecto." style="flex-basis: 100%">',
      '  <ch-input label="Nombre" placeholder="Ada Lovelace"></ch-input>',
      '  <ch-input label="Correo" type="email" placeholder="ada@ejemplo.cl"></ch-input>',
      '  <ch-button slot="actions" size="sm">Guardar</ch-button>',
      '</ch-form-section>',
      '<ch-form-section legend="Sección deshabilitada" description="Propaga disabled a los campos internos." disabled style="flex-basis: 100%">',
      '  <ch-input label="Organización" value="devsChile"></ch-input>',
      '  <ch-button slot="actions" size="sm" variant="secondary">Guardar</ch-button>',
      '</ch-form-section>',
    ],
  },
  {
    tag: 'ch-filter-bar',
    category: 'formularios',
    description:
      'Barra de filtros con slot principal, fila desplegable <code>advanced</code>, slot <code>actions</code>, resumen en vivo cortés para filtros activos y resultados, y botón de reinicio. La fila avanzada mantiene <code>overflow: hidden</code> solo durante la transición y cambia a <code>overflow: visible</code> al abrirse para no recortar menús desplegables. Emite <code>chReset</code> y <code>chToggleAdvanced</code>.',
    demos: [
      '<ch-filter-bar id="demo-filter-bar" active-count="2" result-count="14" style="flex-basis: 100%">',
      '  <ch-search-input label="Buscar" placeholder="Filtrar proyectos..."></ch-search-input>',
      '  <ch-select id="demo-filter-estado" slot="advanced" label="Estado" placeholder="Todos"></ch-select>',
      '  <ch-button slot="actions" size="sm" variant="secondary">Exportar</ch-button>',
      '</ch-filter-bar>',
      '<div id="demo-filter-bar-log" class="event-log"></div>',
    ],
    bindings: [
      { id: 'demo-filter-bar', event: 'chReset', format: "() => 'chReset'" },
      { id: 'demo-filter-bar', event: 'chToggleAdvanced', format: 'ev => `chToggleAdvanced: ${ev.detail}`' },
    ],
    init: `const filterEstado = document.getElementById('demo-filter-estado');
  if (filterEstado) {
    filterEstado.options = [
      { label: 'Todos', value: '' },
      { label: 'Activos', value: 'active' },
      { label: 'Archivados', value: 'archived' },
    ];
  }`,
  },
  {
    tag: 'ch-stepper',
    category: 'navegacion',
    description:
      'Indicador de progreso por pasos sobre un <code>&lt;ol&gt;</code> semántico. Los pasos completados muestran un check y emiten <code>chStepClick</code> cuando <code>clickableCompleted</code> está activo; el paso actual lleva <code>aria-current="step"</code>. Bajo <code>36rem</code> muestra un resumen compacto y barra de progreso manteniendo el listado accesible.',
    demos: [
      '<ch-stepper id="demo-stepper" current="envio" label="Proceso de pedido" style="flex-basis: 100%"></ch-stepper>',
      '<div id="demo-stepper-log" class="event-log"></div>',
    ],
    bindings: [{ id: 'demo-stepper', event: 'chStepClick', format: 'ev => `chStepClick: ${ev.detail.id} (${ev.detail.index})`' }],
    init: `const stepper = document.getElementById('demo-stepper');
  if (stepper) {
    stepper.steps = [
      { id: 'carrito', label: 'Carrito', description: 'Revisa tus productos' },
      { id: 'envio', label: 'Envío', description: 'Dirección y despacho' },
      { id: 'pago', label: 'Pago', description: 'Medio de pago' },
      { id: 'confirmacion', label: 'Confirmación' },
    ];
  }`,
  },
  {
    tag: 'ch-prose',
    category: 'contenido',
    description:
      'Contenedor tipográfico en light DOM (<code>shadow: false</code>) para Markdown renderizado, contenido editorial y HTML legal. Estila descendientes anidados (<code>h1</code>–<code>h4</code>, <code>p</code>, listas, <code>blockquote</code>, <code>code</code>, <code>pre</code>, <code>hr</code>, <code>a</code> y tablas) usando tokens de Chucao y encapsulando todos los selectores bajo <code>ch-prose</code>. Acepta <code>measure</code> (<code>narrow</code>/<code>default</code>/<code>wide</code>) y <code>tone</code> (<code>default</code>/<code>muted</code>).',
    demos: [
      '<ch-prose measure="default" style="flex-basis: 100%">',
      '  <h3>Guía editorial</h3>',
      '  <p>Aplica tipografía a HTML anidado con un <a href="#ch-prose">enlace</a> y <code>código en línea</code>.</p>',
      '  <blockquote>Usa siempre tokens de diseño en lugar de valores fijos.</blockquote>',
      '  <ul>',
      '    <li>Ancho de lectura legible por defecto (<code>65ch</code>).</li>',
      '    <li>Soporte para temas claro, oscuro y alto contraste.</li>',
      '  </ul>',
      '</ch-prose>',
      '<ch-prose measure="narrow" tone="muted" style="flex-basis: 100%">',
      '  <p>Variante <code>narrow</code> con tono <code>muted</code> para notas legales o aclaraciones.</p>',
      '</ch-prose>',
    ],
  },
  {
    tag: 'ch-theme-toggle',
    category: 'acciones',
    description:
      'Botón para alternar entre tema oscuro (por defecto) y tema claro (<code>data-theme="light"</code>). Resuelve el estado desde <code>localStorage</code> (<code>storage-key</code>, por defecto <code>"ch-theme"</code>), <code>data-theme</code> y <code>prefers-color-scheme</code>; sincroniza pestañas vía <code>storage</code> y múltiples instancias vía <code>MutationObserver</code>. Emite <code>chThemeChange</code>. En esta galería usa <code>storage-key="chucao-theme"</code> para sincronizarse con el sitio.',
    demos: [
      '<ch-theme-toggle id="demo-theme-toggle" storage-key="chucao-theme"></ch-theme-toggle>',
      '<ch-theme-toggle size="sm" storage-key="chucao-theme"></ch-theme-toggle>',
      '<div id="demo-theme-toggle-log" class="event-log"></div>',
    ],
    bindings: [{ id: 'demo-theme-toggle', event: 'chThemeChange', format: 'ev => `chThemeChange: ${ev.detail.theme}`' }],
  },
];
