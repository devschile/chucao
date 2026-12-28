function bind(id, events) {
  const el = document.getElementById(id);
  const out = document.getElementById(`${id}-log`);
  if (!el || !out) {
    return;
  }
  events.forEach(({ name, format }) => {
    el.addEventListener(name, ev => {
      out.textContent = format(ev);
    });
  });
}

customElements.whenDefined('ch-accordion').then(() => {
  const accordion = document.getElementById('demo-accordion');
  if (accordion) {
    accordion.items = [
      { title: '¿Qué es Chucao?', value: 'que-es' },
      { title: '¿Cómo instalo?', value: 'instalar' },
    ];
    const panelAccordion = document.createElement('div');
    panelAccordion.setAttribute('slot', 'panel-que-es');
    panelAccordion.innerHTML = 'Chucao es el sistema de diseño de devsChile.';
    accordion.appendChild(panelAccordion);
  }
  bind('demo-accordion', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
});

customElements.whenDefined('ch-alert').then(() => {
  bind('demo-alert', [{ name: 'chDismiss', format: () => `chDismiss` }]);
});

customElements.whenDefined('ch-button').then(() => {
  bind('demo-button', [{ name: 'chClick', format: () => 'chClick' }]);
});

customElements.whenDefined('ch-checkbox').then(() => {
  bind('demo-checkbox', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
});

customElements.whenDefined('ch-combobox').then(() => {
  const clientes = [
    { label: 'Aurora SpA', value: 'aurora' },
    { label: 'Bosque Ltda', value: 'bosque' },
    { label: 'Cóndor SpA', value: 'condor' },
    { label: 'Delta Servicios', value: 'delta' },
  ];
  for (const id of ['demo-combobox', 'demo-combobox-multi', 'demo-combobox-custom']) {
    const combo = document.getElementById(id);
    if (combo) combo.options = clientes;
  }
  bind('demo-combobox', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
  bind('demo-combobox-custom', [{ name: 'chCustom', format: ev => `chCustom: ${ev.detail}` }]);
});

customElements.whenDefined('ch-copy-button').then(() => {
  bind('demo-copy', [{ name: 'chCopy', format: () => 'chCopy' }]);
});

customElements.whenDefined('ch-confirm-dialog').then(() => {
  const dialog = document.getElementById('demo-confirm');
  const trigger = document.getElementById('demo-confirm-open');
  if (trigger && dialog)
    trigger.addEventListener('click', () => {
      dialog.open = true;
    });
  bind('demo-confirm', [{ name: 'chConfirm', format: () => `confirmado` }]);
  bind('demo-confirm', [{ name: 'chCancel', format: () => `cancelado` }]);
});

customElements.whenDefined('ch-drawer').then(() => {
  const drawerTrigger = document.getElementById('demo-drawer-trigger');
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
  }
  bind('demo-drawer', [{ name: 'chClose', format: () => `chClose` }]);
});

customElements.whenDefined('ch-file-upload').then(() => {
  const upload = document.querySelector('ch-file-upload');
  const uploadLog = document.getElementById('demo-upload-log');
  upload?.addEventListener('chChange', ev => {
    if (uploadLog) uploadLog.textContent = `chChange: ${ev.detail.map(f => f.name).join(', ')}`;
  });
  upload?.addEventListener('chReject', ev => {
    if (uploadLog) uploadLog.textContent = `chReject: ${ev.detail.map(f => f.name).join(', ')}`;
  });
});

customElements.whenDefined('ch-input').then(() => {
  bind('demo-input', [{ name: 'chInput', format: ev => `chInput: ${ev.detail}` }]);
  bind('demo-input', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
});

customElements.whenDefined('ch-link').then(() => {
  bind('demo-link', [{ name: 'chClick', format: () => 'chClick' }]);
});

customElements.whenDefined('ch-table').then(() => {
  const table = document.getElementById('demo-table');
  if (table) {
    table.columns = [
      { key: 'cliente', label: 'Cliente' },
      { key: 'estado', label: 'Estado' },
      { key: 'total', label: 'Total neto' },
    ];
    // Contenido de encabezado más rico que el texto plano: se reemplaza la
    // etiqueta de esa columna, pero `label` sigue siendo el nombre accesible.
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
  }
  bind('demo-table', [{ name: 'chSort', format: ev => `chSort: ${ev.detail.key} ${ev.detail.direction}` }]);
});

customElements.whenDefined('ch-menu').then(() => {
  bind('demo-menu', [{ name: 'chOpen', format: () => `chOpen` }]);
  bind('demo-menu', [{ name: 'chClose', format: () => `chClose` }]);
});

customElements.whenDefined('ch-modal').then(() => {
  const modalTrigger = document.getElementById('demo-modal-trigger');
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
  }
  bind('demo-modal', [{ name: 'chClose', format: () => `chClose` }]);
});

customElements.whenDefined('ch-pagination').then(() => {
  bind('demo-pagination', [{ name: 'chPageChange', format: ev => `página ${ev.detail.page}` }]);
});

customElements.whenDefined('ch-radio').then(() => {
  const radio = document.getElementById('demo-radio');
  if (radio) {
    radio.options = [
      { label: 'Comunidad', value: 'community' },
      { label: 'Links', value: 'links' },
      { label: 'Eventos', value: 'events' },
    ];
  }
  bind('demo-radio', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
});

customElements.whenDefined('ch-segmented-control').then(() => {
  const segmented = document.getElementById('demo-segmented');
  if (segmented) {
    segmented.options = [
      { label: 'Todas', value: 'all' },
      { label: 'Entradas', value: 'in' },
      { label: 'Salidas', value: 'out' },
    ];
    segmented.value = 'all';
  }
  bind('demo-segmented', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
});

customElements.whenDefined('ch-select').then(() => {
  const select = document.getElementById('demo-select');
  if (select) {
    select.options = [
      { label: 'Chile', value: 'cl' },
      { label: 'Argentina', value: 'ar' },
      { label: 'Perú', value: 'pe' },
    ];
  }
  bind('demo-select', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
});

customElements.whenDefined('ch-switch').then(() => {
  bind('demo-switch', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
});

customElements.whenDefined('ch-tabs').then(() => {
  const tabsEl = document.getElementById('demo-tabs');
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
  }
  bind('demo-tabs', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
});

customElements.whenDefined('ch-textarea').then(() => {
  bind('demo-textarea', [{ name: 'chInput', format: ev => `chInput: ${ev.detail}` }]);
  bind('demo-textarea', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
});

customElements.whenDefined('ch-toast').then(() => {
  const toastRegion = document.getElementById('demo-toast-region');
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
  });
});

customElements.whenDefined('ch-chip').then(() => {
  const chipToggle = document.getElementById('demo-chip-toggle');
  const chipRemovable = document.getElementById('demo-chip-removable');
  const chipLog = document.getElementById('demo-chip-log');
  chipToggle?.addEventListener('chToggle', ev => {
    if (chipLog) chipLog.textContent = `chToggle: ${ev.detail}`;
  });
  chipRemovable?.addEventListener('chRemove', () => {
    if (chipLog) chipLog.textContent = 'chRemove';
  });
});

customElements.whenDefined('ch-search-input').then(() => {
  bind('demo-search-input', [{ name: 'chInput', format: ev => `chInput: ${ev.detail}` }]);
  bind('demo-search-input', [{ name: 'chChange', format: ev => `chChange: ${ev.detail}` }]);
  bind('demo-search-input', [{ name: 'chClear', format: () => 'chClear' }]);
});

customElements.whenDefined('ch-popover').then(() => {
  bind('demo-popover', [{ name: 'chOpen', format: () => 'chOpen' }]);
  bind('demo-popover', [{ name: 'chClose', format: () => 'chClose' }]);
});

customElements.whenDefined('ch-filter-bar').then(() => {
  const filterEstado = document.getElementById('demo-filter-estado');
  if (filterEstado) {
    filterEstado.options = [
      { label: 'Todos', value: '' },
      { label: 'Activos', value: 'active' },
      { label: 'Archivados', value: 'archived' },
    ];
  }
  bind('demo-filter-bar', [{ name: 'chReset', format: () => 'chReset' }]);
  bind('demo-filter-bar', [{ name: 'chToggleAdvanced', format: ev => `chToggleAdvanced: ${ev.detail}` }]);
});

customElements.whenDefined('ch-stepper').then(() => {
  const stepper = document.getElementById('demo-stepper');
  if (stepper) {
    stepper.steps = [
      { id: 'carrito', label: 'Carrito', description: 'Revisa tus productos' },
      { id: 'envio', label: 'Envío', description: 'Dirección y despacho' },
      { id: 'pago', label: 'Pago', description: 'Medio de pago' },
      { id: 'confirmacion', label: 'Confirmación' },
    ];
  }
  bind('demo-stepper', [{ name: 'chStepClick', format: ev => `chStepClick: ${ev.detail.id} (${ev.detail.index})` }]);
});

customElements.whenDefined('ch-theme-toggle').then(() => {
  bind('demo-theme-toggle', [{ name: 'chThemeChange', format: ev => `chThemeChange: ${ev.detail.theme}` }]);
});
