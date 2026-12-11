self.addEventListener('push', event => {
  event.waitUntil(self.registration.showNotification('Steady Days', {
    body:'A habit is due. Tap to open your routine.',
    icon:'/icon-192.png?v=da35790ae28c',
    data:{path:'/#habits'}
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL(event.notification.data.path,self.location.origin).href;
  event.waitUntil((async()=>{
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of windows){
      if(new URL(client.url).origin===self.location.origin){
        await client.navigate(url);
        return client.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});
