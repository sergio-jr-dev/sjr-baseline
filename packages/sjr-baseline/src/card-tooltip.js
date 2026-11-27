const activeTooltips = new WeakMap();

export function dismissCardTooltip(root) {
  const active = activeTooltips.get(root.ownerDocument);
  if (active?.root === root) active.hide();
}

export function createCardTooltip(trigger, id, text) {
  const doc = trigger.ownerDocument;
  const tooltip = doc.createElement('span');
  tooltip.id = id;
  tooltip.setAttribute('part', 'tooltip');
  tooltip.setAttribute('role', 'tooltip');
  tooltip.textContent = text;

  const description = trigger.getAttribute('aria-describedby');
  trigger.setAttribute('aria-describedby', `${id} ${description}`);

  if (
    typeof tooltip.showPopover !== 'function' ||
    !CSS.supports('position-area: bottom span-all')
  ) {
    tooltip.hidden = true;
    trigger.title = text;
    return tooltip;
  }

  const anchor = `--sjr-baseline-${id}`;
  trigger.style.setProperty('anchor-name', anchor);
  tooltip.style.setProperty('position-anchor', anchor);
  tooltip.setAttribute('popover', 'manual');

  let frame;
  let documentListeners;

  const hide = () => {
    cancelAnimationFrame(frame);
    documentListeners?.abort();
    if (activeTooltips.get(doc)?.tooltip === tooltip) activeTooltips.delete(doc);
    if (tooltip.matches(':popover-open')) tooltip.hidePopover();
  };

  const schedule = (callback) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(callback);
  };

  const show = () =>
    schedule(() => {
      if (
        !trigger.isConnected ||
        !tooltip.isConnected ||
        !trigger.matches(':hover, :focus-visible') ||
        tooltip.matches(':popover-open')
      )
        return;

      activeTooltips.get(doc)?.hide();
      tooltip.showPopover();
      if (!tooltip.matches(':popover-open')) return;

      activeTooltips.set(doc, { root: trigger.getRootNode(), tooltip, hide });

      documentListeners = new AbortController();
      const options = { signal: documentListeners.signal };

      doc.addEventListener(
        'keydown',
        (event) => {
          if (event.key === 'Escape') hide();
        },
        options,
      );

      doc.addEventListener(
        'pointerdown',
        (event) => {
          const path = event.composedPath();
          if (!path.includes(trigger) && !path.includes(tooltip)) hide();
        },
        options,
      );
    });

  const hideWhenInactive = () =>
    schedule(() => {
      if (!trigger.matches(':hover, :focus-visible') && !tooltip.matches(':hover')) hide();
    });

  trigger.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') show();
  });
  trigger.addEventListener('pointerleave', hideWhenInactive);
  trigger.addEventListener('focus', show);
  trigger.addEventListener('blur', hideWhenInactive);
  trigger.addEventListener('click', hide);
  tooltip.addEventListener('pointerleave', hideWhenInactive);

  return tooltip;
}
