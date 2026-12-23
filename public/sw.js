function safeNotificationUrl(value){
 if(typeof value!=='string')return '/';
 if(/^\/\?supportTicket=\d{1,18}(&supportAdmin=1)?$/.test(value))return value;
 const match=/^\/\?socialPost=([1-9]\d{0,9})$/.exec(value);
 return match&&Number(match[1])<=2147483647?value:'/';
}
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
 let data={};try{data=e.data?.json()||{}}catch{}
 e.waitUntil(self.registration.showNotification(typeof data.title==='string'?data.title:'LuckFlix',{body:typeof data.body==='string'?data.body:'Você tem uma atualização na comunidade.',icon:'/pwa/icon-192.png',badge:'/pwa/icon-192.png',data:{url:safeNotificationUrl(data.url)},tag:typeof data.tag==='string'?data.tag:'luckflix-social'}));
});
self.addEventListener('notificationclick', e=>{e.notification.close();e.waitUntil((async()=>{const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const c=windows.find(c=>new URL(c.url).origin===self.location.origin);const url=safeNotificationUrl(e.notification.data?.url);if(c){try{const target=url!=='/'?await c.navigate(url):c;if(target){await target.focus();return;}}catch{}}await self.clients.openWindow(url);})());});
