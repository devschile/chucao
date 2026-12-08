/**
 * Gallery entries for ch-kbd, ch-avatar, ch-avatar-group and ch-code-block.
 * Imported by scripts/gallery-data.mjs so the base file stays readable.
 */
export const developerSignatureGallery = [
  {
    tag: 'ch-kbd',
    category: 'contenido',
    description:
      'Tecla o atajo de teclado como elemento semántico <code>&lt;kbd&gt;</code>. Sin <code>keys</code> renderiza el slot dentro de un solo <code>&lt;kbd&gt;</code>; con <code>keys="Ctrl+K"</code> lo separa en un <code>&lt;kbd&gt;</code> por tecla, dentro de un <code>&lt;kbd&gt;</code> externo y con separadores <code>aria-hidden</code>, la forma que describe la especificación de HTML. Un <code>+</code> final es la tecla más, así que <code>keys="⌘++"</code> es Cmd más el signo. <code>size</code> (<code>sm</code>/<code>md</code>) lo achica para tablas y menús; <code>variant="subtle"</code> cambia el relieve de tecla por una píldora plana.',
    demos: [
      '<ch-cluster gap="sm">',
      '  <ch-kbd>Esc</ch-kbd>',
      '  <ch-kbd keys="Ctrl+K"></ch-kbd>',
      '  <ch-kbd keys="Ctrl+Shift+P" variant="subtle"></ch-kbd>',
      '  <ch-kbd keys="⌘++" size="sm"></ch-kbd>',
      '</ch-cluster>',
      '<ch-menu placement="bottom-start">',
      '  <ch-button slot="trigger" variant="secondary" size="sm">Buscar <ch-kbd keys="Ctrl+K" size="sm"></ch-kbd></ch-button>',
      '  <button>Buscar en componentes <ch-kbd keys="⌘+K" size="sm"></ch-kbd></button>',
      '  <button>Buscar en documentos <ch-kbd keys="⌘+Shift+F" size="sm"></ch-kbd></button>',
      '</ch-menu>',
    ],
  },
  {
    tag: 'ch-avatar',
    category: 'contenido',
    description:
      'Identidad de una persona: imagen, iniciales o glifo genérico. La cadena de respaldo es determinista — una <code>src</code> válida, si no <code>initials</code> o las iniciales de <code>name</code> (sin acentos, hasta dos letras), si no un glifo. Si la imagen falla cae al siguiente paso, y cambiar <code>src</code> reintenta la imagen. <code>size</code> va de <code>xs</code> a <code>xl</code>, <code>shape</code> entre <code>circle</code> y <code>rounded</code>, y <code>status</code> agrega un punto de presencia. <code>decorative</code> la oculta del árbol de accesibilidad cuando el nombre ya aparece al lado.',
    demos: [
      '<ch-avatar name="Ada Lovelace" status="online" status-label="En línea"></ch-avatar>',
      '<ch-avatar name="José Pérez" size="lg" status="busy" status-label="Ausente"></ch-avatar>',
      '<ch-avatar name="Huemul" size="sm" shape="rounded" status="away" status-label="Vuelve luego"></ch-avatar>',
      '<ch-avatar size="xl" shape="rounded" name="Huemul"></ch-avatar>',
      '<ch-cluster gap="sm"><ch-avatar name="juan_brujo" size="xs" decorative></ch-avatar><span>juan_brujo</span></ch-cluster>',
    ],
  },
  {
    tag: 'ch-avatar-group',
    category: 'contenido',
    description:
      'Fila de <code>ch-avatar</code> que colapsa lo que sobra en una píldora <code>+N</code>. Propaga <code>size</code> a cada avatar y oculta los que pasan de <code>max</code>; <code>total</code> sirve cuando el servidor ya truncó la lista (tres avatares de cuarenta y dos muestran <code>+39</code>). Los avatares se superponen con un anillo de recorte en el fondo, y <code>label</code> nombra el grupo para lectores de pantalla.',
    demos: [
      '<ch-avatar-group max="3" total="42" label="42 contribuyentes">',
      '  <ch-avatar name="Ada Lovelace" status="online"></ch-avatar>',
      '  <ch-avatar name="José Pérez" status="busy"></ch-avatar>',
      '  <ch-avatar name="Huemul" status="away"></ch-avatar>',
      '</ch-avatar-group>',
      '<ch-avatar-group max="4" size="sm" label="Equipo de Chucao">',
      '  <ch-avatar name="Ada Lovelace"></ch-avatar>',
      '  <ch-avatar name="Grace Hopper"></ch-avatar>',
      '  <ch-avatar name="José Pérez"></ch-avatar>',
      '  <ch-avatar name="Juan Brujo"></ch-avatar>',
      '  <ch-avatar name="Huemul"></ch-avatar>',
      '</ch-avatar-group>',
    ],
  },
  {
    tag: 'ch-code-block',
    category: 'contenido',
    description:
      'Visor de código con el botón de copiar de <code>ch-copy-button</code>. Con <code>code</code> renderiza línea por línea y respeta la sangría; sin <code>code</code> se puede pasar HTML ya resaltado (Shiki, Prism) por el slot y copia su <code>textContent</code>. <code>filename</code> o <code>language</code> activan la barra de encabezado (<code>&lt;figure&gt;</code>/<code>&lt;figcaption&gt;</code>); sin ellos el botón flota arriba a la derecha. <code>show-line-numbers</code> agrega una gutter <code>aria-hidden</code> y no seleccionable, <code>highlight-lines="2,5-7"</code> marca filas, y el <code>&lt;pre&gt;</code> es enfocable (<code>role="region"</code>) para desplazarse con teclado.',
    demos: [
      '<ch-code-block language="ts" filename="src/contador.ts" highlight-lines="4" show-line-numbers code="import { h } from \'@stencil/core\';&#10;&#10;export const paso = (n: number) => n + 1;&#10;export const total = [1, 2, 3].map(paso);"></ch-code-block>',
      '<ch-code-block language="bash" code="pnpm install @devschile/chucao"></ch-code-block>',
      '<ch-code-block code="<ch-kbd keys=&quot;Ctrl+K&quot;></ch-kbd>"></ch-code-block>',
    ],
  },
];
