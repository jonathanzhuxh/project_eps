'use strict';

importScripts('/shared/sw-core.js?v=1');

self.initShellServiceWorker({
  cacheName: 'project-eps-shell-v3',
  cachePrefix: 'project-eps-shell-',
  allowPrefixes: [new URL('./', self.location).pathname],
  shellUrls: [
    './',
    './manifest.webmanifest',
    './assets/icon-192.png',
    './assets/icon-512.png',
  ],
});
