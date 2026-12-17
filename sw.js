/* King Ventura Entregas — service worker (instalar o app e abrir
   rápido). Rede primeiro: o app sempre pega a versão nova quando
   há internet; sem internet, abre a última versão guardada.
   Sem push com o app fechado: quem chama é o aviso do app aberto
   e o WhatsApp do Adm. */
var CACHE='king-ventura-entregas-v2';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(nomes){
    return Promise.all(nomes.filter(function(n){return n!==CACHE})
      .map(function(n){return caches.delete(n)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  var url=new URL(e.request.url);
  if(url.origin!==new URL(self.registration.scope).origin) return; /* Supabase etc.: direto na rede */
  var ehPagina=e.request.mode==='navigate'||/\/(index\.html)?$/.test(url.pathname);
  e.respondWith(fetch(e.request,ehPagina?{cache:'no-store'}:undefined).then(function(resp){
    var copia=resp.clone();
    caches.open(CACHE).then(function(c){c.put(e.request,copia)});
    return resp;
  }).catch(function(){
    return caches.match(e.request).then(function(guardado){
      return guardado||caches.match('./index.html');
    });
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true})
    .then(function(janelas){
      for(var i=0;i<janelas.length;i++){
        if('focus' in janelas[i]) return janelas[i].focus();
      }
      if(clients.openWindow) return clients.openWindow('./');
    }));
});
