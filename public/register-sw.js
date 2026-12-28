if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => { /* Sem service worker a consulta segue online; nada a recuperar aqui. */ }); }
