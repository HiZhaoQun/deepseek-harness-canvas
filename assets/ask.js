/** Floating canvas chrome: toolbar, zoom, history import, empty state, toast. */
import { h, useEffect, useRef } from './runtime.js?v=10'
import { Icon } from './icons.js?v=10'

function IconToggle({ icon, label, checked, onChange, t }) {
  return h('button', {
    type: 'button',
    className: 'dc-tool-button dc-controls-button',
    role: 'switch',
    'aria-checked': checked,
    'aria-label': label,
    title: `${label} · ${checked ? t('toolbar.on') : t('toolbar.off')}`,
    'data-on': checked ? 'true' : 'false',
    onClick: onChange,
  }, h(Icon, { name: icon, size: 16 }))
}

export function CanvasControls({ store, t }) {
  const percent = Math.round(store.viewport.zoom * 100)
  if (!store.controlsOpen) {
    return h('div', { className: 'dc-controls dc-controls-collapsed' },
      h('button', {
        type: 'button',
        className: 'dc-controls-toggle',
        title: t('controls.expand'),
        'aria-label': t('controls.expand'),
        onClick: () => store.setControlsOpen(true),
      }, h(Icon, { name: 'chevronLeft', size: 16 })),
    )
  }
  const importing = store.importing || store.importLoading
  return h('div', {
    className: 'dc-controls',
    role: 'toolbar',
    'aria-label': t('app.title'),
    'aria-orientation': 'vertical',
  },
    h('button', {
      type: 'button',
      className: 'dc-icon-button dc-controls-collapse',
      title: t('controls.collapse'),
      'aria-label': t('controls.collapse'),
      onClick: () => store.setControlsOpen(false),
    }, h(Icon, { name: 'chevronRight', size: 15 })),
    h('div', { className: 'dc-controls-sep' }),
    h('button', {
      type: 'button',
      className: 'dc-tool-button dc-controls-button',
      title: importing ? t('toolbar.importing') : t('toolbar.import'),
      'aria-label': t('toolbar.import'),
      disabled: importing,
      onClick: () => store.openImportDialog(),
    }, importing
      ? h('span', { className: 'dc-spinner', style: { width: '14px', height: '14px' }, 'aria-hidden': true })
      : h(Icon, { name: 'download', size: 16 })),
    h('button', {
      type: 'button',
      className: 'dc-tool-button dc-controls-button',
      title: t('toolbar.note'),
      'aria-label': t('toolbar.note'),
      onClick: () => store.addNote(),
    }, h(Icon, { name: 'note', size: 16 })),
    h('button', {
      type: 'button',
      className: 'dc-tool-button dc-controls-button',
      title: t('search.open'),
      'aria-label': t('search.open'),
      'aria-expanded': store.searchOpen,
      'data-on': store.searchOpen ? 'true' : 'false',
      onClick: () => {
        if (store.searchOpen) store.closeSearch()
        else store.openSearch()
      },
    }, h(Icon, { name: 'search', size: 16 })),
    h('div', { className: 'dc-controls-sep' }),
    h(IconToggle, {
      icon: 'collapse',
      label: t('toolbar.collapseAll'),
      checked: store.collapseAll,
      onChange: () => store.setCollapseAll(!store.collapseAll),
      t,
    }),
    h(IconToggle, {
      icon: 'grid',
      label: t('toolbar.snap'),
      checked: store.snapToGrid,
      onChange: () => store.setSnapToGrid(!store.snapToGrid),
      t,
    }),
    h('div', { className: 'dc-controls-sep' }),
    h('button', {
      type: 'button',
      className: 'dc-tool-button dc-controls-button',
      title: t('toolbar.fit'),
      'aria-label': t('toolbar.fit'),
      onClick: () => store.fit(),
    }, h(Icon, { name: 'fit', size: 16 })),
    h('button', {
      type: 'button',
      className: 'dc-tool-button dc-controls-button',
      title: t('toolbar.help'),
      'aria-label': t('toolbar.help'),
      'aria-expanded': store.helpOpen,
      'data-on': store.helpOpen ? 'true' : 'false',
      onClick: () => store.setHelpOpen(!store.helpOpen),
    }, h(Icon, { name: 'help', size: 16 })),
    h('div', { className: 'dc-controls-zoom', role: 'group', 'aria-label': 'Zoom' },
      h('button', {
        type: 'button',
        className: 'dc-icon-button',
        title: t('toolbar.zoomIn'),
        'aria-label': t('toolbar.zoomIn'),
        onClick: () => store.zoomBy(1.18),
      }, h(Icon, { name: 'plus', size: 15 })),
      h('button', {
        type: 'button',
        className: 'dc-zoom-value',
        title: t('toolbar.zoomReset'),
        onClick: () => store.resetZoom(),
      }, `${percent}%`),
      h('button', {
        type: 'button',
        className: 'dc-icon-button',
        title: t('toolbar.zoomOut'),
        'aria-label': t('toolbar.zoomOut'),
        onClick: () => store.zoomBy(0.85),
      }, h(Icon, { name: 'minus', size: 15 })),
    ),
    store.helpOpen ? h('div', { className: 'dc-help-popover', role: 'dialog' },
      h('div', { className: 'dc-help-title' }, t('toolbar.helpTitle')),
      h('p', null, t('toolbar.helpBody')),
      h('button', {
        type: 'button',
        className: 'dc-secondary-button',
        onClick: () => store.setHelpOpen(false),
      }, t('common.close')),
    ) : null,
  )
}

export function SearchBar({ store, t }) {
  const inputRef = useRef(null)
  useEffect(() => {
    if (!store.searchOpen) return
    const input = inputRef.current
    if (input !== null) {
      input.focus()
      input.select()
    }
  }, [store.searchOpen])

  if (!store.searchOpen) return null
  const query = store.searchQuery
  const matches = store.searchMatches()
  const hasQuery = query.trim().length > 0
  return h('div', { className: 'dc-search', role: 'search' },
    h(Icon, { name: 'search', size: 15, className: 'dc-search-icon' }),
    h('input', {
      ref: inputRef,
      type: 'text',
      className: 'dc-search-input',
      value: query,
      placeholder: t('search.placeholder'),
      'aria-label': t('search.placeholder'),
      autoComplete: 'off',
      spellCheck: false,
      onChange: (event) => store.setSearchQuery(event.target.value),
      onKeyDown: (event) => {
        if (event.isComposing) return
        if (event.key === 'Enter') {
          event.preventDefault()
          event.stopPropagation()
          store.focusSearchMatch(event.shiftKey ? -1 : 1)
          return
        }
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          store.closeSearch()
          return
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          store.focusSearchMatch(1)
          return
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault()
          store.focusSearchMatch(-1)
        }
      },
    }),
    hasQuery
      ? h('span', { className: 'dc-search-count' }, matches.length === 0
        ? t('search.none')
        : t('search.count', { count: matches.length }))
      : null,
    h('button', {
      type: 'button',
      className: 'dc-icon-button dc-search-close',
      title: hasQuery ? t('search.clear') : t('search.close'),
      'aria-label': hasQuery ? t('search.clear') : t('search.close'),
      onClick: () => {
        if (hasQuery) {
          store.setSearchQuery('')
          inputRef.current?.focus()
        } else {
          store.closeSearch()
        }
      },
    }, h(Icon, { name: 'close', size: 14 })),
  )
}

export function EmptyState({ t, store }) {
  return h('div', { className: 'dc-empty' },
    h('div', { className: 'dc-empty-mark' }, h(Icon, { name: 'spark', size: 28 })),
    h('div', { className: 'dc-empty-title' }, t('empty.title')),
    h('p', { className: 'dc-empty-desc' }, t('empty.desc')),
    h('div', { className: 'dc-empty-actions' },
      h('button', {
        type: 'button',
        className: 'dc-primary-button',
        disabled: store.importing || store.importLoading,
        onClick: () => store.openImportDialog(),
      }, h(Icon, { name: 'download', size: 15 }), t('import.title')),
      h('button', {
        type: 'button',
        className: 'dc-secondary-button',
        onClick: () => store.addNote(),
      }, h(Icon, { name: 'note', size: 15 }), t('empty.note')),
    ),
  )
}

export function ImportDialog({ store, t }) {
  const selectAllRef = useRef(null)
  const groups = store.importGroups
  const selectable = groups.filter((group) => !group.alreadyImported)
  const selectedCount = selectable.filter((group) => store.importSelected.has(group.key)).length
  const allSelected = selectable.length > 0 && selectedCount === selectable.length
  const someSelected = selectedCount > 0 && !allSelected

  useEffect(() => {
    if (selectAllRef.current !== null) selectAllRef.current.indeterminate = someSelected
  }, [someSelected])

  useEffect(() => {
    if (!store.importOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      store.closeImportDialog()
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [store, store.importOpen])

  if (!store.importOpen) return null
  const close = () => store.closeImportDialog()
  const error = store.importError

  return h('div', {
    className: 'dc-import-backdrop',
    onClick: (event) => { if (event.target === event.currentTarget) close() },
  },
  h('div', {
    className: 'dc-import-dialog',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': t('import.title'),
  },
  h('div', { className: 'dc-import-header' },
    h('div', { className: 'dc-import-header-text' },
      h('div', { className: 'dc-import-title' }, t('import.title')),
      h('div', { className: 'dc-import-description' }, t('import.description')),
    ),
    h('button', {
      type: 'button',
      className: 'dc-icon-button',
      title: t('import.cancel'),
      'aria-label': t('import.cancel'),
      onClick: close,
    }, h(Icon, { name: 'close', size: 16 })),
  ),
  store.importLoading
    ? h('div', { className: 'dc-import-loading', role: 'status' },
      h('span', { className: 'dc-spinner' }),
      h('span', null, t('import.loading')),
    )
    : error !== undefined
      ? h('div', { className: 'dc-import-error', role: 'alert' },
        h('div', null, t('import.failed', { message: error })),
        h('div', { className: 'dc-import-error-actions' },
          h('button', {
            type: 'button',
            className: 'dc-secondary-button',
            onClick: () => store.openImportDialog(),
          }, t('import.retry')),
        ),
      )
      : groups.length === 0
        ? h('div', { className: 'dc-import-empty' }, t('import.empty'))
        : h('div', { className: 'dc-import-body' },
          h('label', { className: 'dc-import-selectall' },
            h('input', {
              ref: selectAllRef,
              type: 'checkbox',
              checked: allSelected,
              disabled: selectable.length === 0,
              onChange: (event) => store.setAllImportGroups(event.target.checked),
            }),
            h('span', null, t('import.selectAll')),
            h('span', { className: 'dc-import-count' }, t('import.selected', { count: selectedCount })),
          ),
          h('div', { className: 'dc-import-list' },
            groups.map((group) => h('label', {
              key: group.key,
              className: `dc-import-row${group.alreadyImported ? ' dc-import-row-done' : ''}`,
            },
            h('input', {
              type: 'checkbox',
              checked: store.importSelected.has(group.key),
              disabled: group.alreadyImported,
              onChange: () => store.toggleImportGroup(group.key),
            }),
            h('span', { className: 'dc-import-row-main' },
              h('span', { className: 'dc-import-row-title' }, group.title),
              group.preview.length > 0
                ? h('span', { className: 'dc-import-row-preview' }, group.preview)
                : null,
            ),
            group.alreadyImported
              ? h('span', { className: 'dc-import-row-tag' }, t('import.already'))
              : null,
            )),
          ),
        ),
  h('div', { className: 'dc-import-footer' },
    h('button', { type: 'button', className: 'dc-secondary-button', onClick: close }, t('import.cancel')),
    !store.importLoading && error === undefined && groups.length > 0
      ? h('button', {
        type: 'button',
        className: 'dc-primary-button',
        disabled: store.importing || selectedCount === 0,
        onClick: () => store.confirmImport(),
      }, store.importing ? t('import.importing') : t('import.confirm', { count: selectedCount }))
      : null,
  ),
  ),
  )
}

export function Toast({ store }) {
  const notice = store.notice
  if (notice === undefined) return null
  return h('div', { className: `dc-toast dc-toast-${notice.kind}`, role: 'status' },
    h(Icon, { name: notice.kind === 'error' ? 'close' : 'check', size: 14 }),
    h('span', null, notice.message),
  )
}
