self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
 let data={};try{data=e.data?.json()||{}}catch{}
 e.waitUntil(self.registration.showNotification(typeof data.title==='string'?data.title:'LuckFlix',{body:typeof data.body==='string'?data.body:'Você tem uma atualização na comunidade.',icon:'/pwa/icon-192.png',badge:'/pwa/icon-192.png',tag:typeof data.tag==='string'?data.tag:'luckflix-social'}));
});
self.addEventListener('notificationclick', e=>{e.notification.close();e.waitUntil((async()=>{const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const c=windows.find(c=>new URL(c.url).origin===self.location.origin);if(c)await c.focus();else await self.clients.openWindow('/');})());});
