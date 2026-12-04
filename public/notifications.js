export const supportsPush = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export async function currentSubscription(){
  if(!supportsPush())return null;
  const registration=await navigator.serviceWorker.getRegistration('/');
  return registration?registration.pushManager.getSubscription():null;
}

export async function subscribe(api){
  const permission=await Notification.requestPermission();
  if(permission!=='granted')throw new Error('Allow notifications for Steady Days in Chrome settings, then try again.');
  await navigator.serviceWorker.register('/sw.js',{scope:'/'});
  const registration=await navigator.serviceWorker.ready;
  let subscription=await registration.pushManager.getSubscription();
  if(subscription){
    const { enabled }=await api('POST',{endpoint:subscription.endpoint},'push-status');
    if(!enabled){await subscription.unsubscribe();subscription=null;}
  }
  if(!subscription){
    const { publicKey }=await api('GET',null,'push-key');
    const base64=publicKey.replaceAll('-','+').replaceAll('_','/');
    const key=Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length/4)*4,'=')),c=>c.charCodeAt(0));
    subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
  }
  await api('POST',{endpoint:subscription.endpoint},'push-enable');
}
