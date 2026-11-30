import { test, describe, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { makeCard, content, cleanup, api } from './helpers/env.mjs';

afterEach(cleanup);

// Every card here loads for real: a zone name and no active alerts
const ZONE = 'WAZ558';
const loadCard = async (extra = {}) => {
  api.zoneName(ZONE, 'Seattle').alerts(ZONE, []);
  return makeCard({ nws_zone: ZONE, ...extra });
};

// Guide D7 rows sweep (2026-11-30): with rows set in the Layout tab the card fills its slot,
// and at 2 rows "No active alerts" drew below the card's border into the card below. Alerts
// now scroll inside the card; while they do, the card is a labelled region in the Tab order.

const css = (card) => card.shadowRoot.querySelector('style').textContent.replace(/\s+/g, ' ');
const setSize = (el, scrollHeight, clientHeight) => {
  Object.defineProperty(el, 'scrollHeight', { configurable: true, value: scrollHeight });
  Object.defineProperty(el, 'clientHeight', { configurable: true, value: clientHeight });
};
const region = (el) => ({
  tabindex: el.getAttribute('tabindex'), role: el.getAttribute('role'), label: el.getAttribute('aria-label'),
});
const NONE = { tabindex: null, role: null, label: null };

function installResizeObserver() {
  const observers = [];
  globalThis.ResizeObserver = class {
    constructor(cb) { this.cb = cb; this.targets = []; this.disconnected = false; observers.push(this); }
    observe(target) { this.targets.push(target); }
    disconnect() { this.disconnected = true; }
  };
  return { observers, uninstall: () => { delete globalThis.ResizeObserver; } };
}

describe('alerts that do not fit the slot scroll inside the card', () => {
  test('the card fills its slot and scrolls instead of drawing over the next card', async () => {
    const card = await loadCard();
    assert.match(css(card), /ha-card \{ padding: 16px; display: block; height: 100%;[^}]*box-sizing: border-box;[^}]*overflow-y: auto; \}/);
    assert.match(css(card), /ha-card:focus-visible \{ outline: 2px solid var\(--primary-color\); outline-offset: -2px; \}/);
  });

  test('a card that fits adds no Tab stop; one that scrolls is a labelled region', async () => {
    const card = await loadCard({ title: 'Home alerts' });
    const el = content(card);
    assert.deepEqual(region(el), NONE, 'fits (as tall as its alerts)');

    setSize(el, 500, 120);
    card._updateScrollRegion();
    assert.deepEqual(region(el), { tabindex: '0', role: 'region', label: 'Home alerts' });

    setSize(el, 121, 120);
    card._updateScrollRegion();
    assert.deepEqual(region(el), NONE, 'within a pixel: rounding, not a scroll');
  });

  test('without a title the region still has a name', async () => {
    const card = await loadCard();
    setSize(content(card), 500, 120);
    card._updateScrollRegion();
    assert.equal(content(card).getAttribute('aria-label'), 'NWS Weather Alert');
  });

  test('every render rechecks (an alert expanded, a new one arrived)', async () => {
    const card = await loadCard();
    setSize(content(card), 500, 120);
    card._renderContent('<div class="no-alerts">No active alerts at this time</div>');
    assert.equal(content(card).getAttribute('role'), 'region');
  });

  test('a resized slot rechecks; the observer is replaced on reconnect and stopped on disconnect', async () => {
    const ro = installResizeObserver();
    try {
      const card = await loadCard();
      const first = ro.observers.at(-1);
      assert.ok(first && first.targets[0] === card, 'watches the card element');

      setSize(content(card), 500, 120);
      first.cb([]);
      assert.equal(content(card).getAttribute('tabindex'), '0');

      card.connectedCallback();
      assert.equal(first.disconnected, true, 'a reconnect does not leave two observers');
      const second = ro.observers.at(-1);
      assert.ok(second !== first);

      card.disconnectedCallback();
      assert.equal(second.disconnected, true);
      assert.equal(card._resizeObserver, null);
    } finally {
      ro.uninstall();
    }
  });
});
