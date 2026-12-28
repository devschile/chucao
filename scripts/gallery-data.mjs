/**
 * Per-component demo definitions for the docs-site gallery.
 *
 * The gallery is generated from this file plus the auto-discovered component
 * tags under `src/components/*` (see `generate-gallery.mjs`). Add one entry per
 * component:
 *
 *   - `description`: short blurb shown under the component title.
 *   - `demos`: array of HTML strings rendered live in the `.comp-demo` block.
 *     Entries that are `.event-log` divs are rendered but excluded from the
 *     usage snippet.
 *   - `bindings`: optional event-log wiring, each `{ id, event, format }` where
 *     `format` is the arrow-function body applied to the event.
 *   - `init`: optional JS snippet run inside the `whenDefined` callback (e.g.
 *     to seed a `ch-select` `options` prop).
 *   - `category`: id of the group the component renders under. Entries are
 *     grouped by `categories` order in the generated gallery and sidebar;
 *     declaration order within a category is preserved.
 */

import { developerSignatureGallery } from './gallery/data-developer-signature.mjs';
import { v216Gallery } from './gallery/data-v216.mjs';

export const categories = [
  { id: 'acciones', label: 'Acciones' },
  { id: 'formularios', label: 'Formularios' },
  { id: 'navegacion', label: 'Navegación' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'contenido', label: 'Contenido y datos' },
  { id: 'layout', label: 'Layout' },
  { id: 'capas', label: 'Capas' },
];

export const gallery = [
  {
    tag: 'ch-accordion',
    category: 'navegacion',
    description:
      'Acordeón de apertura única; cada ítem es un botón accesible con panel <code>role="region"</code> (contenido por slot <code>panel-&lt;value&gt;</code>). Emite <code>chChange</code>.',
    demos: ['<ch-accordion id="demo-accordion"></ch-accordion>', '<div id="demo-accordion-log" class="event-log"></div>'],
    bindings: [{ id: 'demo-accordion', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' }],
    init: `const accordion = document.getElementById('demo-accordion');
  if (accordion) {
    accordion.items = [
      { title: '¿Qué es Chucao?', value: 'que-es' },
      { title: '¿Cómo instalo?', value: 'instalar' },
    ];
    const panelAccordion = document.createElement('div');
    panelAccordion.setAttribute('slot', 'panel-que-es');
    panelAccordion.innerHTML = 'Chucao es el sistema de diseño de devsChile.';
    accordion.appendChild(panelAccordion);
  }`,
  },
  {
    tag: 'ch-alert',
    category: 'feedback',
    description:
      'Mensaje de estado en bloque, con tres variantes. <code>warning</code> se anuncia con <code>role="alert"</code>; <code>default</code> y <code>positive</code> usan <code>role="status"</code>. Cada variante lleva además un ícono y un borde izquierdo más grueso, así que el estado no se distingue solo por color; <code>statusCue=&quot;false&quot;</code> los quita. Definir <code>dismiss-label</code> agrega un botón de cierre que emite <code>chDismiss</code>.',
    demos: [
      '<ch-alert>Los cambios se guardan solos mientras editas.</ch-alert>',
      '<ch-alert variant="positive">Componente publicado en el CDN.</ch-alert>',
      '<ch-alert variant="warning">No pudimos conectar con el servidor.</ch-alert>',
      '<ch-alert id="demo-alert" dismiss-label="Descartar aviso">Este aviso se puede cerrar.</ch-alert>',
      '<div id="demo-alert-log" class="event-log"></div>',
    ],
    bindings: [{ id: 'demo-alert', event: 'chDismiss', format: '() => `chDismiss`' }],
  },
  {
    tag: 'ch-skeleton',
    category: 'feedback',
    description:
      'Marcador de carga decorativo que reserva el espacio del contenido real: <code>shape</code> (<code>line</code>/<code>circle</code>/<code>rect</code>), <code>width</code>, <code>height</code>, <code>count</code> y <code>animated</code> (se apaga con <code>prefers-reduced-motion</code>). Queda fuera del árbol de accesibilidad; marca tú la región con <code>aria-busy</code>.',
    demos: ['<ch-skeleton count="3"></ch-skeleton>', '<ch-skeleton shape="circle" width="2.5rem"></ch-skeleton>', '<ch-skeleton shape="rect" height="4rem"></ch-skeleton>'],
  },
  {
    tag: 'ch-stack',
    category: 'layout',
    description:
      'Flujo vertical con separación tomada de la escala de espaciado (<code>gap</code>, <code>align</code>, <code>justify</code>). Es un host real con flex, así que tus clases sobre <code>&lt;ch-stack&gt;</code> siguen funcionando.',
    demos: [
      '<ch-stack gap="sm">',
      '  <ch-badge>Primero</ch-badge>',
      '  <ch-badge variant="positive">Segundo</ch-badge>',
      '  <ch-badge variant="warning">Tercero</ch-badge>',
      '</ch-stack>',
    ],
  },
  {
    tag: 'ch-cluster',
    category: 'layout',
    description:
      'Flujo horizontal que envuelve cuando falta espacio (<code>gap</code> en ambos ejes, <code>align</code>, <code>justify</code>, <code>wrap</code>). La fila de botones o de etiquetas sin CSS propio.',
    demos: [
      '<ch-cluster gap="sm">',
      '  <ch-button size="sm">Uno</ch-button>',
      '  <ch-button size="sm" variant="secondary">Dos</ch-button>',
      '  <ch-button size="sm" variant="ghost">Tres</ch-button>',
      '</ch-cluster>',
    ],
  },
  {
    tag: 'ch-empty-state',
    category: 'feedback',
    description:
      'Estado vacío estándar: icono opcional (<code>slot="icon"</code>), <code>title</code> obligatorio como encabezado, <code>description</code> y una acción por el slot por defecto. <code>size</code> <code>md</code> para una vista completa, <code>sm</code> para una región o celda de tabla.',
    demos: [
      '<ch-empty-state title="Sin resultados" description="Prueba con otra búsqueda">',
      '  <span slot="icon">🦌</span>',
      '  <ch-button size="sm" variant="secondary">Limpiar filtros</ch-button>',
      '</ch-empty-state>',
    ],
  },
  {
    tag: 'ch-grid',
    category: 'layout',
    description:
      'Grilla de celdas iguales: <code>columns</code> acepta 1–12 o <code>auto-fit</code> (tantas columnas como permita <code>min-item-width</code>), sin breakpoints propios.',
    demos: ['<ch-grid columns="3" gap="md">', '  <ch-card>Uno</ch-card>', '  <ch-card>Dos</ch-card>', '  <ch-card>Tres</ch-card>', '  <ch-card>Cuatro</ch-card>', '</ch-grid>'],
  },
  {
    tag: 'ch-badge',
    category: 'contenido',
    description:
      'Etiqueta de estado compacta con tres variantes. El estado no depende solo del color: cada variante cambia además la forma del punto (relleno, anillo, cuadrado) y agrega su borde, así que se sigue distinguiendo impresa en escala de grises o con daltonismo. <code>statusCue="false"</code> quita el punto cuando el texto ya dice lo mismo.',
    demos: ['<ch-badge>comunidad</ch-badge>', '<ch-badge variant="positive">Disponible</ch-badge>', '<ch-badge variant="warning">placeholder</ch-badge>'],
  },
  {
    tag: 'ch-button',
    category: 'acciones',
    description:
      'Botón accesible con variantes <code>primary</code>/<code>secondary</code>/<code>ghost</code>/<code>danger</code>, tamaños <code>sm</code>/<code>md</code>/<code>lg</code>, estado <code>loading</code> con <code>ch-spinner</code> y render como enlace con <code>href</code>. Emite <code>chClick</code>.',
    demos: [
      '<ch-button id="demo-button">Primario</ch-button>',
      '<ch-button variant="secondary">Secundario</ch-button>',
      '<ch-button variant="ghost">Ghost</ch-button>',
      '<ch-button variant="danger">Eliminar</ch-button>',
      '<ch-button size="sm">Pequeño</ch-button>',
      '<ch-button size="lg">Grande</ch-button>',
      '<ch-button loading>Guardando</ch-button>',
      '<ch-button variant="secondary" href="https://devschile.cl" target="_blank">Ver sitio</ch-button>',
      '<ch-button variant="ghost" label="Agregar"><span slot="start">+</span>Agregar</ch-button>',
      '<div id="demo-button-log" class="event-log"></div>',
    ],
    bindings: [{ id: 'demo-button', event: 'chClick', format: "() => 'chClick'" }],
  },
  {
    tag: 'ch-card',
    category: 'contenido',
    description: 'Contenedor de superficie con blur, borde y una línea de acento en hover.',
    demos: [
      '<ch-card>',
      '  <h4>🔗 Links de la semana</h4>',
      '  <p>Pasa el mouse — el borde y una línea de acento aparecen en hover.</p>',
      '  <ch-button variant="secondary">Ver más</ch-button>',
      '</ch-card>',
    ],
  },
  {
    tag: 'ch-checkbox',
    category: 'formularios',
    description:
      'Casilla de verificación con <code>label</code> asociada, estado <code>checked</code>, estados <code>hint</code>/<code>errorMessage</code> y evento <code>chChange</code>.',
    demos: [
      '<ch-checkbox label="Acepto los términos"></ch-checkbox>',
      '<ch-checkbox id="demo-checkbox" label="Recibir novedades" checked></ch-checkbox>',
      '<ch-checkbox label="Deshabilitado" disabled></ch-checkbox>',
      '<div id="demo-checkbox-log" class="event-log"></div>',
    ],
    bindings: [{ id: 'demo-checkbox', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' }],
  },
  {
    tag: 'ch-combobox',
    category: 'formularios',
    description:
      'Campo de texto que filtra una lista de opciones y confirma una elección. Un solo componente cubre selección simple y múltiple: <code>multiple</code> cambia el valor a arreglo, muestra chips removibles y mantiene la lista abierta tras cada elección. Con <code>allowCustom</code> acepta texto libre: lo escrito que no coincide con ninguna opción se confirma con Enter (y al salir del campo, en modo simple) y se emite <code>chCustom</code> para distinguir un valor nuevo de una opción elegida. Filtra localmente lo que recibe por <code>options</code> — nunca ordena ni pide datos; emite <code>chFilter</code> con la consulta cruda para filtrar en remoto, y <code>chChange</code> al confirmar. Participa de formularios.',
    demos: [
      '<ch-combobox id="demo-combobox" label="Cliente" placeholder="Escribe para filtrar"></ch-combobox>',
      '<ch-combobox id="demo-combobox-multi" label="Clientes" multiple placeholder="Agrega clientes"></ch-combobox>',
      '<ch-combobox id="demo-combobox-custom" label="Proveedor (acepta valores nuevos)" allow-custom placeholder="Escribe y pulsa Enter"></ch-combobox>',
      '<div id="demo-combobox-log" class="event-log"></div>',
    ],
    bindings: [
      { id: 'demo-combobox', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' },
      { id: 'demo-combobox-custom', event: 'chCustom', format: 'ev => `chCustom: ${ev.detail}`' },
    ],
    init: `const clientes = [
      { label: 'Aurora SpA', value: 'aurora' },
      { label: 'Bosque Ltda', value: 'bosque' },
      { label: 'Cóndor SpA', value: 'condor' },
      { label: 'Delta Servicios', value: 'delta' },
    ];
  for (const id of ['demo-combobox', 'demo-combobox-multi', 'demo-combobox-custom']) {
    const combo = document.getElementById(id);
    if (combo) combo.options = clientes;
  }`,
  },
  {
    tag: 'ch-copy-button',
    category: 'acciones',
    description:
      'Botón que copia <code>value</code> al portapapeles sobre <code>ch-button</code> (hereda <code>variant</code>, <code>size</code>, <code>disabled</code> y <code>label</code>). El contenido del slot es la etiqueta; al copiar muestra <code>copiedLabel</code> y un check durante <code>copiedDuration</code> ms. Emite <code>chCopy</code> al escribir y <code>chCopyError</code> si el portapapeles no está disponible (contexto no seguro) o rechaza.',
    demos: [
      '<ch-copy-button id="demo-copy" value="ch-9f2k-demo" variant="secondary" copied-label="¡Copiado!">Copiar ID</ch-copy-button>',
      '<ch-copy-button value="https://devschile.cl/chucao" label="Copiar enlace">Copiar enlace</ch-copy-button>',
      '<div id="demo-copy-log" class="event-log"></div>',
    ],
    bindings: [{ id: 'demo-copy', event: 'chCopy', format: "() => 'chCopy'" }],
  },
  {
    tag: 'ch-confirm-dialog',
    category: 'capas',
    description:
      'Confirmación construida sobre <code>ch-modal</code>. Declarativo: lo abres con <code>open</code> y manejas el resultado. Garantiza un solo desenlace por interacción (doble clic en confirmar emite una vez), reporta cada salida — Cancelar, Escape, fondo o confirmar — y con <code>tone=&quot;danger&quot;</code> mueve el foco inicial a Cancelar para que Enter no destruya nada. <code>pending</code> mantiene el diálogo abierto y no cuenta como cancelación.',
    demos: [
      '<ch-confirm-dialog id="demo-confirm" heading="¿Eliminar el pedido?" message="Esta acción no se puede deshacer." confirm-label="Eliminar" cancel-label="Cancelar" tone="danger"></ch-confirm-dialog>',
      '<ch-button id="demo-confirm-open" variant="danger">Abrir confirmación</ch-button>',
      '<div id="demo-confirm-log" class="event-log"></div>',
    ],
    bindings: [
      { id: 'demo-confirm', event: 'chConfirm', format: '() => `confirmado`' },
      { id: 'demo-confirm', event: 'chCancel', format: '() => `cancelado`' },
    ],
    init: `const dialog = document.getElementById('demo-confirm');
  const trigger = document.getElementById('demo-confirm-open');
  if (trigger && dialog) trigger.addEventListener('click', () => { dialog.open = true; });`,
  },
  {
    tag: 'ch-divider',
    category: 'contenido',
    description: 'Separador horizontal (por defecto) o vertical con <code>aria-orientation</code>.',
    demos: [
      '<ch-card>',
      '  <p>Bloque superior</p>',
      '  <ch-divider></ch-divider>',
      '  <p>Bloque inferior</p>',
      '  <div class="ch-flex ch-gap-sm" style="height: 3.5rem">',
      '    <span>Izquierda</span>',
      '    <ch-divider orientation="vertical"></ch-divider>',
      '    <span>Derecha</span>',
      '  </div>',
      '</ch-card>',
    ],
  },
  {
    tag: 'ch-drawer',
    category: 'capas',
    description:
      'Panel lateral deslizante sobre el <code>&lt;dialog&gt;</code> nativo, abierto con <code>showModal()</code>: el navegador se encarga del foco, del cierre con <code>Escape</code> y del backdrop, y la página de fondo queda bloqueada. Se ancla a <code>side</code> (<code>start</code>/<code>end</code>/<code>top</code>/<code>bottom</code>) y expone slots <code>header</code>, default y <code>footer</code>. Emite <code>chOpen</code> y <code>chClose</code>.',
    demos: [
      '<ch-button id="demo-drawer-trigger">Abrir panel</ch-button>',
      '<ch-drawer id="demo-drawer" label="Filtros" close-label="Cerrar panel"><h4 slot="header">Filtros</h4><p>Panel lateral para navegación, edición o detalles rápidos.</p><div slot="footer"><ch-button variant="ghost">Cancelar</ch-button><ch-button>Aplicar</ch-button></div></ch-drawer>',
      '<ch-button id="demo-drawer-start-trigger" variant="secondary">Abrir desde start</ch-button>',
      '<ch-drawer id="demo-drawer-start" label="Navegación" side="start" close-label="Cerrar panel"><h4 slot="header">Navegación</h4><p>Se desliza desde el borde inicial.</p></ch-drawer>',
      '<div id="demo-drawer-log" class="event-log"></div>',
    ],
    bindings: [{ id: 'demo-drawer', event: 'chClose', format: '() => `chClose`' }],
    init: `const drawerTrigger = document.getElementById('demo-drawer-trigger');
  const drawerEl = document.getElementById('demo-drawer');
  if (drawerTrigger && drawerEl) {
    drawerTrigger.addEventListener('chClick', () => {
      drawerEl.open = true;
    });
  }
  const drawerStartTrigger = document.getElementById('demo-drawer-start-trigger');
  const drawerStartEl = document.getElementById('demo-drawer-start');
  if (drawerStartTrigger && drawerStartEl) {
    drawerStartTrigger.addEventListener('chClick', () => {
      drawerStartEl.open = true;
    });
  }`,
  },
  {
    tag: 'ch-description-list',
    category: 'contenido',
    description:
      'Pares etiqueta/valor sobre un <code>&lt;dl&gt;</code> nativo: agrupa cada par en un <code>&lt;div&gt;</code> (agrupación válida en HTML 5.2) y <code>columns</code> (<code>1</code>–<code>3</code>) controla cuántos pares comparten fila; en pantallas angostas colapsa a una columna.',
    demos: [
      '<ch-description-list columns="2">',
      '  <div><dt>Cliente</dt><dd>Aurora SpA</dd></div>',
      '  <div><dt>Pedido</dt><dd>#1523</dd></div>',
      '  <div><dt>Región</dt><dd>RM</dd></div>',
      '  <div><dt>Estado</dt><dd>En despacho</dd></div>',
      '</ch-description-list>',
    ],
  },
  {
    tag: 'ch-emoji',
    category: 'contenido',
    description:
      'Emoji inline desde el CDN de devsChile. Mapea nombres y alias a través de <code>emoji-map.json</code> y prueba extensiones (.png, .gif, .jpg, .svg) automáticamente. Tamaños: <code>sm</code>, <code>md</code>, <code>lg</code>, <code>xl</code>.',
    demos: [
      '<ch-emoji name="huemul-love" size="xl"></ch-emoji>',
      '<ch-emoji name="heart" size="lg"></ch-emoji>',
      '<ch-emoji name="hypnotoad" size="lg"></ch-emoji>',
      '<ch-emoji name="lmao" size="md"></ch-emoji>',
      '<ch-emoji name="loading" size="sm"></ch-emoji>',
    ],
  },
  {
    tag: 'ch-file-upload',
    category: 'formularios',
    description:
      'Selector de archivos con zona de drop: un <code>&lt;input type="file"&gt;</code> real oculto tras un botón accesible, más arrastre y soltado sobre el borde punteado. <code>accept</code> filtra tanto el picker nativo como los drops (los rechazados emiten <code>chReject</code>), <code>multiple</code> permite varios, y los archivos elegidos se listan bajo la zona. Emite <code>chChange</code> con el arreglo de <code>File</code>. No es form-associated: el consumidor recibe los archivos (o los lee con <code>getFiles()</code>), los sube por su cuenta y vacía la zona con <code>clear()</code>, que emite <code>chClear</code>.',
    demos: [
      '<ch-file-upload accept="image/*,.pdf" multiple>',
      '  Arrastra imágenes o PDF aquí, o elige archivos',
      '</ch-file-upload>',
      '<div id="demo-upload-log" class="event-log"></div>',
    ],
    init: `const upload = document.querySelector('ch-file-upload');
  const uploadLog = document.getElementById('demo-upload-log');
  upload?.addEventListener('chChange', ev => {
    if (uploadLog) uploadLog.textContent = \`chChange: \${ev.detail.map(f => f.name).join(', ')}\`;
  });
  upload?.addEventListener('chReject', ev => {
    if (uploadLog) uploadLog.textContent = \`chReject: \${ev.detail.map(f => f.name).join(', ')}\`;
  });`,
  },
  {
    tag: 'ch-icon',
    category: 'contenido',
    description:
      'Un glifo de Lucide (ISC) por <code>name</code>, con tres tamaños por token. Es decorativo por defecto: queda fuera del árbol de accesibilidad salvo que le des <code>label</code>, porque casi siempre el texto de al lado ya dice lo que significa. Toma el color de <code>currentColor</code>, así que hereda el del contenedor.',
    demos: [
      '<ch-icon name="check"></ch-icon>',
      '<ch-icon name="alert" size="lg"></ch-icon>',
      '<ch-icon name="info" label="Información"></ch-icon>',
      '<ch-icon name="search" size="sm"></ch-icon>',
    ],
  },
  {
    tag: 'ch-icon-button',
    category: 'acciones',
    description:
      'Botón cuyo único contenido es un ícono. El <code>label</code> es obligatorio: un botón sin nombre accesible no lo puede usar ni un lector de pantalla ni un comando de voz, y acá no hay texto al lado que lo salve. Soporta <code>size</code>, <code>disabled</code> y <code>loading</code>; mientras carga emite <code>aria-busy</code> y no dispara <code>chClick</code>, pero sigue siendo enfocable para que el foco no se caiga al <code>body</code>.',
    demos: [
      '<ch-icon-button name="menu" label="Abrir menú"></ch-icon-button>',
      '<ch-icon-button name="plus" label="Agregar"></ch-icon-button>',
      '<ch-icon-button name="copy" label="Copiar" size="sm"></ch-icon-button>',
      '<ch-icon-button name="delete" label="Eliminar" disabled></ch-icon-button>',
    ],
  },
  {
    tag: 'ch-input',
    category: 'formularios',
    description:
      'Campo de texto con <code>label</code> asociado vía <code>id</code>/<code>for</code>. Emite <code>chInput</code> (cada tecla) y <code>chChange</code> (al confirmar).',
    demos: [
      '<ch-input id="demo-input" label="Correo" type="email" placeholder="tu@email.com"></ch-input>',
      '<ch-input label="Contraseña" type="password" placeholder="••••••••" hint="Mínimo 8 caracteres"></ch-input>',
      '<ch-input label="Usuario" invalid errorMessage="Este campo es obligatorio"></ch-input>',
      '<div id="demo-input-log" class="event-log"></div>',
    ],
    bindings: [
      { id: 'demo-input', event: 'chInput', format: 'ev => `chInput: ${ev.detail}`' },
      { id: 'demo-input', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' },
    ],
  },
  {
    tag: 'ch-link',
    category: 'acciones',
    description: 'Enlace accesible con variantes <code>default</code>/<code>muted</code> y estado <code>disabled</code>. Emite <code>chClick</code>.',
    demos: [
      '<ch-link id="demo-link" href="#componentes">Ir a componentes</ch-link>',
      '<ch-link href="https://github.com/devschile/chucao" target="_blank">GitHub ↗</ch-link>',
      '<ch-link variant="muted">Enlace atenuado</ch-link>',
      '<ch-link disabled>Deshabilitado</ch-link>',
      '<div id="demo-link-log" class="event-log"></div>',
    ],
    bindings: [{ id: 'demo-link', event: 'chClick', format: "() => 'chClick'" }],
  },
  {
    tag: 'ch-table',
    category: 'contenido',
    description:
      'Grilla de presentación sobre un <code>&lt;table&gt;</code> nativo: el componente dibuja la tabla y el encabezado, y tú entregas las filas como <code>&lt;tr&gt;</code> reales. Las columnas se pasan en <code>columns</code> (como <code>options</code> en <code>ch-select</code>); <code>sortable</code> vuelve clicable el encabezado y emite <code>chSort</code> con <code>{ key, direction }</code> — el orden lo aplicas tú. <code>sort-key</code> y <code>sort-direction</code> son controlados. Un encabezado acepta contenido más rico que el texto con un hijo <code>slot=&quot;header-&lt;key&gt;&quot;</code>: reemplaza la etiqueta de esa columna, y <code>label</code> sigue siendo el nombre accesible. Los totales van en el slot <code>footer</code> como <code>&lt;tr&gt;&lt;td&gt;</code> nativos dentro de un <code>&lt;tfoot&gt;</code> real, así quedan alineados con las columnas. Si no hay filas muestra <code>empty-state</code>; con el atributo <code>filtered</code> el mensaje cambia a &quot;sin resultados&quot;. Las filas deben crearse como nodos DOM, no como HTML dentro de la etiqueta.',
    demos: ['<ch-table id="demo-table" label="Pedidos" sortable sort-key="cliente" sort-direction="ascending"></ch-table>', '<div id="demo-table-log" class="event-log"></div>'],
    bindings: [{ id: 'demo-table', event: 'chSort', format: 'ev => `chSort: ${ev.detail.key} ${ev.detail.direction}`' }],
    init: `const table = document.getElementById('demo-table');
  if (table) {
    table.columns = [
      { key: 'cliente', label: 'Cliente' },
      { key: 'estado', label: 'Estado' },
      { key: 'total', label: 'Total neto' },
    ];
    // Contenido de encabezado más rico que el texto plano: se reemplaza la
    // etiqueta de esa columna, pero \`label\` sigue siendo el nombre accesible.
    const caption = document.createElement('span');
    caption.setAttribute('slot', 'header-total');
    caption.textContent = 'Total ';
    const unit = document.createElement('small');
    unit.textContent = 'sin IVA';
    caption.appendChild(unit);
    table.appendChild(caption);
    const filas = [
      ['Aurora SpA', 'En despacho', '$12.400'],
      ['Bosque Ltda', 'Pendiente', '$3.900'],
      ['Cóndor SpA', 'Entregado', '$48.000'],
    ];
    for (const fila of filas) {
      const tr = document.createElement('tr');
      for (const celda of fila) {
        const td = document.createElement('td');
        td.textContent = celda;
        tr.appendChild(td);
      }
      table.appendChild(tr);
    }
    // Fila de totales en un <tfoot> real, alineada con las columnas.
    const totales = document.createElement('tr');
    totales.setAttribute('slot', 'footer');
    for (const celda of ['Total', '3 pedidos', '$64.300']) {
      const td = document.createElement('td');
      td.textContent = celda;
      totales.appendChild(td);
    }
    table.appendChild(totales);
  }`,
  },
  {
    tag: 'ch-number-input',
    category: 'formularios',
    description:
      'Entrada numérica que separa lo que se ve de lo que se envía. Con <code>format=&quot;clp&quot;</code> muestra <code>1.234.567</code> mientras escribes y envía los dígitos crudos; <code>plain</code> acepta decimales. El estado intermedio (<code>-</code>, <code>1.</code>) se conserva como texto y solo se valida al final. Vacío nunca es cero. Reemplaza a <code>type=&quot;number&quot;</code>, que pierde valores parciales. Soporta <code>min</code>, <code>max</code>, <code>step</code>, <code>required</code> y reset de formulario.',
    demos: [
      '<ch-number-input label="Monto" format="clp" hint="Pesos chilenos, sin decimales"></ch-number-input>',
      '<ch-number-input label="Cantidad" min="1" max="99" required></ch-number-input>',
      '<ch-number-input label="Precio" format="clp" value="1250000"></ch-number-input>',
    ],
  },
  {
    tag: 'ch-menu',
    category: 'navegacion',
    description:
      'Menú de acciones con el patrón <em>menu-button</em> de APG: un disparador por el slot <code>trigger</code> y los ítems en el slot por defecto (usa <code>&lt;button&gt;</code> o <code>&lt;a href&gt;</code> directos para que las flechas los recorran). El disparador recibe <code>aria-haspopup</code>, <code>aria-expanded</code> y <code>aria-controls</code> solos, y los ítems sin <code>role</code> se marcan como <code>menuitem</code>. <code>placement</code> prefiere una esquina (<code>bottom-start</code>, <code>bottom-end</code>, <code>top-start</code>, <code>top-end</code>) y se voltea o corre si no cabe. Teclado completo: flechas, <code>Home</code>/<code>End</code>, <code>Escape</code> devuelve el foco, <code>Tab</code> cierra. Cierra al hacer clic en un ítem, fuera o con <code>Escape</code>; emite <code>chOpen</code> y <code>chClose</code>.',
    demos: [
      '<ch-menu id="demo-menu" placement="bottom-start">',
      '  <button slot="trigger">Opciones</button>',
      '  <button>Editar</button>',
      '  <button>Eliminar</button>',
      '  <button disabled>Archivar</button>',
      '</ch-menu>',
      '<div id="demo-menu-log" class="event-log"></div>',
    ],
    bindings: [
      { id: 'demo-menu', event: 'chOpen', format: '() => `chOpen`' },
      { id: 'demo-menu', event: 'chClose', format: '() => `chClose`' },
    ],
  },
  {
    tag: 'ch-modal',
    category: 'capas',
    description:
      'Diálogo modal sobre el <code>&lt;dialog&gt;</code> nativo, abierto con <code>showModal()</code>: el navegador se encarga del foco, de marcar el resto de la página como inerte, del cierre con <code>Escape</code> y del backdrop. Se cierra además al hacer clic fuera del diálogo. Admite <code>size</code> (<code>sm</code>/<code>md</code>/<code>lg</code>) para el ancho máximo, ajustable también con la custom property <code>--ch-modal-width</code>. Emite <code>chOpen</code> y <code>chClose</code>.',
    demos: [
      '<ch-button id="demo-modal-trigger">Abrir diálogo</ch-button>',
      '<ch-button id="demo-modal-lg-trigger" variant="secondary">Abrir ancho (lg)</ch-button>',
      '<ch-modal id="demo-modal" label="Confirmar publicación" close-label="Cerrar diálogo"><h4 slot="heading">¿Publicar al CDN?</h4><p>Se publicará la versión actual de la librería. La acción no se puede deshacer.</p></ch-modal>',
      '<ch-modal id="demo-modal-lg" size="lg" label="Nueva transacción" close-label="Cerrar diálogo"><h4 slot="heading">Nueva transacción</h4><p>Con <code>size="lg"</code> el diálogo llega a 48rem, suficiente para un formulario en dos columnas.</p></ch-modal>',
      '<div id="demo-modal-log" class="event-log"></div>',
    ],
    bindings: [{ id: 'demo-modal', event: 'chClose', format: '() => `chClose`' }],
    init: `const modalTrigger = document.getElementById('demo-modal-trigger');
  const modalEl = document.getElementById('demo-modal');
  if (modalTrigger && modalEl) {
    modalTrigger.addEventListener('chClick', () => {
      modalEl.open = true;
    });
  }
  const modalLgTrigger = document.getElementById('demo-modal-lg-trigger');
  const modalLgEl = document.getElementById('demo-modal-lg');
  if (modalLgTrigger && modalLgEl) {
    modalLgTrigger.addEventListener('chClick', () => {
      modalLgEl.open = true;
    });
  }`,
  },
  {
    tag: 'ch-otp-input',
    category: 'formularios',
    description:
      'Código de un solo uso en un único <code>input</code> nativo, no una caja por dígito: así funcionan el pegado y el autofill de SMS, y el campo tiene un solo tab stop. <code>length</code> fija el largo, <code>inputMode=&quot;numeric&quot;</code> filtra a dígitos, <code>secret</code> lo enmascara. Emite <code>chInput</code> en cada cambio y <code>chComplete</code> una sola vez al llegar a un código completo. Nunca envía el formulario por sí solo.',
    demos: [
      '<ch-otp-input label="Código de verificación" length="6" hint="Te lo enviamos por SMS"></ch-otp-input>',
      '<ch-otp-input label="Código de 4 dígitos" length="4" secret></ch-otp-input>',
    ],
  },
  {
    tag: 'ch-pagination',
    category: 'navegacion',
    description:
      'Paginador controlado: recibe <code>page</code>, <code>pageSize</code> y <code>total</code> y emite <code>chPageChange</code> con la página pedida, sin moverse solo. Mismo modelo que <code>ch-table</code>, así que se conectan sin estado duplicado. Sin lista de números en v1: anterior/siguiente más el resumen del rango visible, que es lo que anuncia el cambio a lectores de pantalla.',
    demos: ['<ch-pagination id="demo-pagination" page="2" page-size="10" total="120"></ch-pagination>', '<div id="demo-pagination-log" class="event-log"></div>'],
    bindings: [{ id: 'demo-pagination', event: 'chPageChange', format: 'ev => `página ${ev.detail.page}`' }],
  },
  {
    tag: 'ch-page-header',
    category: 'contenido',
    description:
      'Encabezado de página: título, eyebrow y descripción opcionales, más una zona de acciones por slot. El título es una prop y no un slot para que <code>headingLevel</code> siempre calce con la página y nunca haya dos <code>h1</code>; por defecto es <code>h1</code>. El título va antes que las acciones en el DOM, así el orden de lectura y de foco empieza por él, y las acciones se envuelven en vez de empujar la página de lado a 390px.',
    demos: [
      '<ch-page-header title="Proyectos" description="Lo que estamos construyendo"></ch-page-header>',
      '<ch-page-header title="Facturas" eyebrow="Cuenta de Aurora" heading-level="h2"><ch-button slot="actions" size="sm">Nueva factura</ch-button><ch-button slot="actions" size="sm" variant="secondary">Exportar</ch-button></ch-page-header>',
      '<div role="region" aria-label="Área desplazable de la demostración" tabindex="0" style="flex-basis: 100%; max-block-size: 12rem; overflow: auto; padding-inline: var(--spacing-2xl); border: var(--border-width) solid var(--border)"><ch-page-header title="Actividad reciente" heading-level="h2" sticky bleed style="--ch-page-header-bleed: var(--spacing-2xl)"></ch-page-header><p>Desplázate para ver cómo el encabezado se mantiene arriba.</p><p>Se publicó el resumen del mes.</p><p>Se actualizaron los datos de la cuenta.</p><p>Se exportó el informe de proyectos.</p><p>Se creó una nueva factura.</p><p>Fin de la actividad.</p></div>',
    ],
  },
  {
    tag: 'ch-radio',
    category: 'formularios',
    description: 'Grupo de selección única; las opciones se pasan por <code>options</code>. Emite <code>chChange</code> con el valor elegido.',
    demos: ['<ch-radio id="demo-radio" label="Elige un tema"></ch-radio>', '<div id="demo-radio-log" class="event-log"></div>'],
    bindings: [{ id: 'demo-radio', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' }],
    init: `const radio = document.getElementById('demo-radio');
  if (radio) {
    radio.options = [
      { label: 'Comunidad', value: 'community' },
      { label: 'Links', value: 'links' },
      { label: 'Eventos', value: 'events' },
    ];
  }`,
  },
  {
    tag: 'ch-segmented-control',
    category: 'formularios',
    description:
      'Control segmentado para alternar entre pocas opciones mutuamente excluyentes. Las opciones se pasan por <code>options</code>; admite <code>size</code> (<code>sm</code>/<code>md</code>) y participa de formularios con <code>name</code>/<code>value</code>. Emite <code>chChange</code> con el valor elegido.',
    demos: ['<ch-segmented-control id="demo-segmented" label="Tipo de movimiento"></ch-segmented-control>', '<div id="demo-segmented-log" class="event-log"></div>'],
    bindings: [{ id: 'demo-segmented', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' }],
    init: `const segmented = document.getElementById('demo-segmented');
  if (segmented) {
    segmented.options = [
      { label: 'Todas', value: 'all' },
      { label: 'Entradas', value: 'in' },
      { label: 'Salidas', value: 'out' },
    ];
    segmented.value = 'all';
  }`,
  },
  {
    tag: 'ch-select',
    category: 'formularios',
    description: 'Select estilizado; las opciones se pasan por la prop <code>options</code>. Emite <code>chChange</code>.',
    demos: ['<ch-select id="demo-select" label="País" placeholder="Elige un país"></ch-select>', '<div id="demo-select-log" class="event-log"></div>'],
    bindings: [{ id: 'demo-select', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' }],
    init: `const select = document.getElementById('demo-select');
  if (select) {
    select.options = [
      { label: 'Chile', value: 'cl' },
      { label: 'Argentina', value: 'ar' },
      { label: 'Perú', value: 'pe' },
    ];
  }`,
  },
  {
    tag: 'ch-spinner',
    category: 'feedback',
    description:
      'Indicador de carga en tres tamaños; hereda el color del texto que lo rodea. Con <code>label</code> se anuncia como <code>role="status"</code>, sin él queda decorativo.',
    demos: [
      '<ch-spinner size="sm" label="Cargando"></ch-spinner>',
      '<ch-spinner label="Cargando"></ch-spinner>',
      '<ch-spinner size="lg" label="Cargando"></ch-spinner>',
      '<ch-spinner style="color: var(--accent)" label="Cargando"></ch-spinner>',
      '<ch-button variant="primary" loading>Guardando</ch-button>',
    ],
  },
  {
    tag: 'ch-stat',
    category: 'contenido',
    description:
      'Métrica de dashboard: <code>label</code> en versalitas, <code>value</code> ya formateado por quien consume (nunca se parsea), <code>hint</code> opcional y <code>tone</code> (<code>positive</code>/<code>negative</code>/<code>unavailable</code>). El tono nunca depende solo del color: positivo y negativo agregan un signo visible. En error de carga pasa <code>value="—"</code> con <code>tone="unavailable"</code> en vez de un cero que se leería como medición real.',
    demos: [
      '<ch-stat label="Ventas del mes" value="$1.250.000" tone="positive" hint="vs. octubre"></ch-stat>',
      '<ch-stat label="Ticket promedio" value="—" tone="unavailable"></ch-stat>',
    ],
  },
  {
    tag: 'ch-switch',
    category: 'formularios',
    description: 'Interruptor on/off accesible (<code>role="switch"</code>) con <code>label</code> asociada. Emite <code>chChange</code>.',
    demos: [
      '<ch-switch label="Modo oscuro" checked></ch-switch>',
      '<ch-switch id="demo-switch" label="Notificaciones"></ch-switch>',
      '<ch-switch label="Deshabilitado" disabled></ch-switch>',
      '<div id="demo-switch-log" class="event-log"></div>',
    ],
    bindings: [{ id: 'demo-switch', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' }],
  },
  {
    tag: 'ch-tabs',
    category: 'navegacion',
    description:
      'Pestañas accesibles (WAI-ARIA) con navegación por flechas; las opciones van por <code>tabs</code> y el panel activo recibe contenido por slot <code>panel-&lt;value&gt;</code>. Emite <code>chChange</code>.',
    demos: ['<ch-tabs id="demo-tabs" label="Secciones"></ch-tabs>', '<div id="demo-tabs-log" class="event-log"></div>'],
    bindings: [{ id: 'demo-tabs', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' }],
    init: `const tabsEl = document.getElementById('demo-tabs');
  if (tabsEl) {
    tabsEl.tabs = [
      { label: 'Comunidad', value: 'comunidad' },
      { label: 'Links', value: 'links' },
      { label: 'Eventos', value: 'eventos' },
    ];
    const panelTabs = document.createElement('div');
    panelTabs.setAttribute('slot', 'panel-comunidad');
    panelTabs.innerHTML = 'Contenido de la pestaña Comunidad.';
    tabsEl.appendChild(panelTabs);
  }`,
  },
  {
    tag: 'ch-timeline',
    category: 'contenido',
    description:
      'Historial cronológico sobre un <code>&lt;ol&gt;</code> nativo: escribe <code>&lt;li&gt;</code> con fecha preformateada y un estado sin depender del color vía <code>&lt;ch-icon&gt;</code>. Un punto por ítem y un conector entre ítems; el último ítem nunca lleva conector.',
    demos: [
      '<ch-timeline>',
      '  <li><ch-icon name="check"></ch-icon> <time>2 nov</time> Pedido creado</li>',
      '  <li><ch-icon name="spinner"></ch-icon> <time>4 nov</time> En despacho</li>',
      '  <li><time>9 nov</time> Entregado</li>',
      '</ch-timeline>',
    ],
  },
  {
    tag: 'ch-textarea',
    category: 'formularios',
    description: 'Área de texto con <code>label</code> asociada. Emite <code>chInput</code> (cada tecla) y <code>chChange</code> (al confirmar).',
    demos: ['<ch-textarea id="demo-textarea" label="Mensaje" placeholder="Escribe aquí..." rows="4"></ch-textarea>', '<div id="demo-textarea-log" class="event-log"></div>'],
    bindings: [
      { id: 'demo-textarea', event: 'chInput', format: 'ev => `chInput: ${ev.detail}`' },
      { id: 'demo-textarea', event: 'chChange', format: 'ev => `chChange: ${ev.detail}`' },
    ],
  },
  {
    tag: 'ch-toast',
    category: 'feedback',
    description:
      'Notificación efímera que vive dentro de un <code>ch-toast-region</code>: se descarta sola tras <code>duration</code> ms (5s por defecto en <code>default</code>/<code>positive</code>; <code>warning</code> es persistente salvo que declares <code>duration</code>, y <code>duration="0"</code> la fija). El hover y el foco pausan el temporizador. <code>warning</code> se anuncia con <code>role="alert"</code> y el resto con <code>role="status"</code>. Emite <code>chDismiss</code> antes de retirarse.',
    demos: [
      '<ch-toast-region id="demo-toast-region" label="Notificaciones de ejemplo"></ch-toast-region>',
      '<ch-button id="demo-toast-btn" variant="secondary" size="sm">Mostrar aviso</ch-button>',
      '<div id="demo-toast-log" class="event-log"></div>',
    ],
    init: `const toastRegion = document.getElementById('demo-toast-region');
  const toastBtn = document.getElementById('demo-toast-btn');
  const toastLog = document.getElementById('demo-toast-log');
  let toastCount = 0;
  toastRegion?.addEventListener('chDismiss', () => {
    if (toastLog) toastLog.textContent = 'chDismiss';
  });
  toastBtn?.addEventListener('click', () => {
    const toast = document.createElement('ch-toast');
    toast.setAttribute('variant', toastCount % 2 === 0 ? 'positive' : 'default');
    toast.textContent = 'Guardado correctamente';
    toastRegion.appendChild(toast);
    toastCount += 1;
  });`,
  },
  {
    tag: 'ch-toast-region',
    category: 'feedback',
    description:
      'Punto de montaje fijo para <code>ch-toast</code>: un <code>role="region"</code> con nombre (<code>label</code>) anclado a una esquina del viewport (<code>position</code>). Monta una sola por página; no captura clics fuera de los avisos. Cada toast lleva su propia semántica de live region (<code>status</code> cortés, <code>alert</code> assertivo en <code>warning</code>).',
    demos: [
      '<ch-toast-region position="bottom-left" label="Notificaciones">',
      '  <ch-toast variant="positive" duration="8000">Guardado correctamente</ch-toast>',
      '</ch-toast-region>',
    ],
  },
  {
    tag: 'ch-tooltip',
    category: 'capas',
    description:
      'Texto de ayuda que aparece al pasar el mouse, al enfocar con el teclado y, en pantallas táctiles, al tocar el disparador (el toque fuera lo cierra), con cuatro posiciones. El disparador y el texto van por slot (<code>trigger</code> y <code>content</code>) para que queden en el mismo árbol: así el <code>aria-describedby</code> resuelve y el texto llega a los lectores de pantalla. El disparador debe ser un elemento nativo enfocable.',
    demos: [
      '<ch-tooltip><button class="demo-tooltip-trigger" type="button" slot="trigger">Arriba</button><span slot="content">Se publica al CDN</span></ch-tooltip>',
      '<ch-tooltip placement="bottom"><button class="demo-tooltip-trigger" type="button" slot="trigger">Abajo</button><span slot="content">Se publica al CDN</span></ch-tooltip>',
      '<ch-tooltip placement="left"><button class="demo-tooltip-trigger" type="button" slot="trigger">Izquierda</button><span slot="content">Se publica al CDN</span></ch-tooltip>',
      '<ch-tooltip placement="right"><button class="demo-tooltip-trigger" type="button" slot="trigger">Derecha</button><span slot="content">Se publica al CDN</span></ch-tooltip>',
      '<div class="demo-tooltip-edge"><ch-tooltip placement="top"><button class="demo-tooltip-trigger" type="button" slot="trigger">En el borde</button><span slot="content">Si no cabe arriba, el globo se voltea y se corre para no salirse de la pantalla</span></ch-tooltip></div>',
    ],
  },
  ...developerSignatureGallery,
  ...v216Gallery,
];
