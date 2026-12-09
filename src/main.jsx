import React, { useId, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  const [count, setCount] = useState(0);
  const [theme, setTheme] = useState('light');
  const [tab, setTab] = useState(0);
  const tabs = ['Overview', 'Variants', 'Accessibility'];
  const uid = useId();
  const refs = useRef([]);
  const updated = __APP_VERSION__ !== '1.0.0';
  function moveTab(event, index) {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    setTab(next);
    refs.current[next].focus();
  }
  return <section className="ncx-app" data-theme={theme} aria-label="App hosting demonstration">
    <header className="ncx-header">
      <div className="ncx-wordmark"><span className="ncx-symbol" aria-hidden="true">a<span>h</span></span><span>App hosting<span className="ncx-wordmark-sub">WORDPRESS EXPERIMENT / 001</span></span></div>
      <button type="button" className="ncx-theme" aria-pressed={theme === 'dark'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}><span aria-hidden="true">{theme === 'light' ? '◐' : '◑'}</span> Dark theme</button>
    </header>
    <div className="ncx-intro"><div><p className="ncx-eyebrow">COMPONENT LAB</p><h2>A small app.<br />A complete delivery loop.</h2><p className="ncx-description">React on the inside. WordPress on the outside.<br />Built once, delivered through GitHub.</p></div><span className="ncx-version">BUILD {__APP_VERSION__}</span></div>
    <div className="ncx-workbench">
      <section className="ncx-preview" aria-label="Interactive counter preview">
        <div className="ncx-preview-top"><span className="ncx-eyebrow">LIVE COMPONENT</span><span className="ncx-pill">Interactive</span></div>
        <div className="ncx-counter"><span className="ncx-counter-label">Counter</span><output className="ncx-value" aria-label="Counter value" aria-live="polite" aria-atomic="true">{count}</output><p>One click. A little proof.</p>
          <div className="ncx-counter-actions"><button type="button" aria-label="Decrease counter" onClick={() => setCount(v => Math.max(-999, v - 1))} disabled={count === -999}>−</button><button type="button" className="ncx-increment" aria-label="Increase counter" onClick={() => setCount(v => Math.min(999, v + 1))} disabled={count === 999}>+</button></div>
          <button type="button" className="ncx-reset" onClick={() => setCount(0)} disabled={count === 0}>Reset counter <span aria-hidden="true">↺</span></button>
        </div><div className="ncx-preview-bottom"><span className="ncx-dot" aria-hidden="true" /><span>Runs locally in your browser</span><span>REACT</span></div>
      </section>
      <section className="ncx-docs" aria-label="Example component documentation">
        <div className="ncx-docs-title"><span className="ncx-eyebrow">DOCUMENTATION</span><span className="ncx-caption">Example content</span></div>
        <h3>Counter</h3><p className="ncx-docs-lead">A simple stateful component, ready to put the delivery pipeline through its paces.</p>
        <div className="ncx-tabs" role="tablist" aria-label="Component documentation">{tabs.map((name, index) => <button type="button" key={name} ref={el => { refs.current[index] = el; }} role="tab" id={`${uid}-tab-${index}`} aria-controls={`${uid}-panel-${index}`} aria-selected={tab === index} tabIndex={tab === index ? 0 : -1} onClick={() => setTab(index)} onKeyDown={event => moveTab(event, index)}>{name}</button>)}</div>
        {tabs.map((name, index) => <div key={name} role="tabpanel" tabIndex="0" id={`${uid}-panel-${index}`} aria-labelledby={`${uid}-tab-${index}`} hidden={tab !== index} className="ncx-panel">
          {index === 0 && <><h4>Small by design</h4><p>Increment, decrement and reset. Each instance has its own state, and a page refresh starts fresh.</p><dl className="ncx-specs"><div><dt>Range</dt><dd>−999 to 999</dd></div><div><dt>Storage</dt><dd>None · session only</dd></div><div><dt>Dependencies</dt><dd>Bundled locally</dd></div></dl></>}
          {index === 1 && <><h4>One component, two themes</h4><p>Use the theme control to switch this instance between light and dark. Colour, borders and focus indicators adapt together.</p><div className="ncx-swatches"><span>Light <i className="ncx-swatch-light" aria-hidden="true" /></span><span>Dark <i className="ncx-swatch-dark" aria-hidden="true" /></span></div><p>The counter supports positive, negative and zero values.</p></>}
          {index === 2 && <><h4>Built for the keyboard</h4><p>Tab to each control. Activate buttons with Enter or Space. Use ← and → to move between these tabs, or Home and End to jump.</p><ul><li>Counter updates are announced politely.</li><li>Visible focus and text labels on controls.</li><li>Reduced motion preferences respected.</li></ul></>}
        </div>)}
      </section>
    </div>
    <footer className="ncx-footer"><div className="ncx-route"><span>GitHub</span><span aria-hidden="true">→</span><span>Build</span><span aria-hidden="true">→</span><strong>WordPress</strong></div><span>{updated ? 'Delivery loop · updated build' : 'Proof of concept · dummy content only'}</span></footer>
  </section>;
}

function fitToViewport(element) {
  function measure() {
    const viewportWidth = document.documentElement.clientWidth;
    const { left } = element.getBoundingClientRect();
    element.style.setProperty('--ncx-viewport-width', `${viewportWidth}px`);
    element.style.setProperty('--ncx-viewport-offset', `${-left}px`);
  }
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(document.documentElement);
  observer.observe(element);
  window.addEventListener('resize', measure);
}

function mount() {
  document.querySelectorAll('[data-ncx-app-test]').forEach(element => {
    if (element.dataset.ncxMounted) return;
    element.dataset.ncxMounted = 'true';
    if (element.hasAttribute('data-ncx-full-width')) fitToViewport(element);
    createRoot(element).render(<App />);
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
else mount();
