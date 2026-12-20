self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
 let data={};try{data=e.data?.json()||{}}catch{}
 e.waitUntil(self.registration.showNotification(typeof data.title==='string'?data.title:'LuckFlix',{body:typeof data.body==='string'?data.body:'Você tem uma atualização na comunidade.',icon:'/pwa/icon-192.png',badge:'/pwa/icon-192.png',data:{url:typeof data.url==='string'&&/^\/\?supportTicket=\d{1,18}(&supportAdmin=1)?$/.test(data.url)?data.url:'/'},tag:typeof data.tag==='string'?data.tag:'luckflix-social'}));
});
self.addEventListener('notificationclick', e=>{e.notification.close();e.waitUntil((async()=>{const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const c=windows.find(c=>new URL(c.url).origin===self.location.origin);const url=e.notification.data?.url||'/';if(c){if(url!=='/')await c.navigate(url);await c.focus();}else await self.clients.openWindow(url);})());});
