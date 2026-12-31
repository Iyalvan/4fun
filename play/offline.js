'use strict';

(() => {
  const badge = $('offline');
  const service = navigator.serviceWorker;
  const message = $('offlineLabel');
  const description = $('offlineDetails');
  let attempt = 0;
  function show(state) {
    const captions = {
      ready:['Ready offline','All games are saved on this device. You can play without Wi-Fi or mobile data.'],
      pending:['Saving games…','Keep this app open and connected while the games are saved.'],
      retry:['Retry download','The games are not fully saved. Connect to the internet and try again.'],
      unavailable:['Online only','Open the HTTPS site in Safari or a browser that supports offline storage.']
    };
    badge.dataset.state = state;
    [message.textContent,description.textContent] = captions[state];
    badge.setAttribute('aria-label', message.textContent + '. Offline setup');
    $('retrySave').hidden = state !== 'retry';
  }

  function probe(worker, repair) {
    return new Promise((resolve,reject) => {
      const channel = new MessageChannel();
      const timer = setTimeout(() => { channel.port1.close(); reject(); }, 45000);
      channel.port1.onmessage = ({data}) => {
        clearTimeout(timer);
        channel.port1.close();
        resolve(data.ready);
      };
      worker.postMessage(repair ? 'repair' : 'check', [channel.port2]);
    });
  }

  async function prepare(repair = false) {
    if (!service || !isSecureContext) return show('unavailable');
    const id = ++attempt;
    if (repair) show('pending');
    const pending = setTimeout(() => {
      if (id === attempt) show('retry');
    }, 55000);
    try {
      const scope = new URL('./', location.href).href;
      const controlled = () => service.controller?.scriptURL === scope + 'sw.js';
      // Reopening in flight mode should never wait for an update request.
      if (!controlled()) {
        await service.register('./sw.js', {scope:'./', updateViaCache:'none'});
        await service.ready;
      }
      if (!controlled()) throw Error('Waiting for activation');
      const ready = await probe(service.controller,repair);
      if (attempt === id) {
        show(ready ? 'ready' : 'retry');
        if (ready && matchMedia('(display-mode: standalone)').matches) {
          navigator.storage?.persist?.().catch(() => {});
        }
      }
    } catch {
      if (attempt === id) show('retry');
    } finally { clearTimeout(pending); }
  }

  badge.onclick = () => $('installHelp').showModal();
  $('retrySave').onclick = () => prepare(true);
  if (window.top !== window) return;
  service?.addEventListener('controllerchange', () => prepare());
  window.addEventListener('online', () => {
    if (badge.dataset.state === 'retry') prepare(true);
  });
  window.addEventListener('pageshow', event => { if (event.persisted) prepare(); });
  prepare(navigator.onLine);
})();
