import { getBrowserVersion } from './webstatus.js';

const activeTooltips = new WeakMap();
const connectedTooltips = new WeakSet();

function describeBrowserSupport(platform, implementation, messages) {
  const version = getBrowserVersion(implementation);
  if (version) return `${platform} ${messages.since} ${version}`;

  const status = implementation?.status;
  if (status === 'unavailable') return `${platform} ${messages.unavailable}`;
  if (status === 'available') return `${platform} ${messages.available}`;
  return `${platform} ${messages.noData}`;
}

export function getBrowserTooltipText(browserId, browser, browserImplementations, messages) {
  const desktop = browserImplementations?.[browserId];
  const details = [describeBrowserSupport(messages.desktop, desktop, messages)];

  if (browser.mobile) {
    const { id, platform } = browser.mobile;
    details.push(describeBrowserSupport(platform, browserImplementations?.[id], messages));
  }

  return `${browser.name}: ${details.join(', ')}`;
}

export function dismissCardTooltip(root) {
  const active = activeTooltips.get(root.ownerDocument);
  if (active?.root === root) active.hide();
}

export function createCardTooltip(trigger, id, text) {
  const tooltip = trigger.ownerDocument.createElement('span');
  tooltip.id = id;
  tooltip.setAttribute('part', 'tooltip');
  tooltip.setAttribute('role', 'tooltip');
  tooltip.textContent = text;

  const description = trigger.getAttribute('aria-describedby');
  trigger.setAttribute('aria-describedby', `${id} ${description}`);

  connectCardTooltip(trigger, tooltip);
  return tooltip;
}

export function connectCardTooltip(trigger, tooltip) {
  if (
    typeof tooltip.showPopover !== 'function' ||
    !CSS.supports('position-area: bottom span-all')
  ) {
    tooltip.hidden = true;
    trigger.title = tooltip.textContent;
    return;
  }

  if (connectedTooltips.has(tooltip)) return;
  connectedTooltips.add(tooltip);

  const doc = trigger.ownerDocument;
  const anchor = `--sjr-baseline-${tooltip.id}`;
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

  const hideWhenInactive = (event) => {
    const next = event.relatedTarget;
    if (next instanceof Node && (trigger.contains(next) || tooltip.contains(next))) return;

    schedule(() => {
      if (!trigger.matches(':hover, :focus-visible') && !tooltip.matches(':hover')) hide();
    });
  };

  trigger.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') show();
  });
  trigger.addEventListener('pointerleave', hideWhenInactive);
  trigger.addEventListener('focus', show);
  trigger.addEventListener('blur', hideWhenInactive);
  trigger.addEventListener('click', hide);
  tooltip.addEventListener('pointerleave', hideWhenInactive);
}
