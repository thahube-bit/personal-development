const host='api.derivws.com';
const demoPath='/trading/v1/options/ws/demo';
const deadline=12000;

export function demoSocketUrl(value){
  let url;
  try{url=new URL(value);}
  catch{throw Error('Deriv did not return a valid demo connection.');}
  if(url.origin!==`wss://${host}`||url.pathname!==demoPath||!url.searchParams.get('otp')||url.username||url.password){
    throw Error('A Deriv demo account is required. The connection was rejected.');
  }
  return url.href;
}

export function candleTracker(){
  let candle;
  return tick=>{
    const {epoch,quote}=tick??{};
    if(!Number.isSafeInteger(epoch)||!Number.isFinite(quote))return null;
    const minute=Math.floor(epoch/60);
    if(!candle){
      candle={minute,open:quote,close:quote,complete:false,epoch};
      return null;
    }
    if(epoch<candle.epoch)return null;
    if(minute===candle.minute){
      candle.close=quote;
      candle.epoch=epoch;
      return null;
    }
    const previous=candle;
    const complete=minute===previous.minute+1&&epoch%60<=5;
    candle={minute,open:quote,close:quote,complete,epoch};
    if(!complete||!previous.complete||previous.close===previous.open)return null;
    return {direction:previous.close>previous.open?'up':'down',second:epoch%60};
  };
}

function providerError(message){
  const code=message?.error?.code;
  const visible=typeof code==='string'&&/^[A-Za-z][A-Za-z0-9_]{0,70}$/.test(code)?` (${code})`:'';
  return Error('Deriv rejected the request'+visible+'.');
}

export function startDerivDemo(settings,notify){
  const {appId,account,token,symbol,stake,maxOrders,rule}=settings;
  if(!/^[A-Za-z0-9]{1,128}$/.test(appId)||!/^DOT\d{3,24}$/.test(account)||!token.trim()||token.length>4096
    ||!/^\w{2,30}$/.test(symbol)||!Number.isFinite(stake)||stake<.01||stake>100
    ||!Number.isInteger(maxOrders)||maxOrders<1||maxOrders>20||!['follow','reverse'].includes(rule)){
    throw Error('Check your demo account details, stake, and trade limit.');
  }
  const abort=new AbortController();
  const pending=new Map();
  const track=candleTracker();
  let socket, serial=0, orders=0, busy=false, open=false, stopped=false, pingTimer;
  const stop=(reason='Stopped.')=>{
    if(stopped)return;
    stopped=true;
    abort.abort();
    clearInterval(pingTimer);
    for(const request of pending.values()){
      clearTimeout(request.timeout);
      request.reject(Error('Session stopped.'));
    }
    pending.clear();
    if(socket&&socket.readyState<2)socket.close();
    notify('stop',open?`${reason} Check your Deriv demo portfolio for the latest contract status.`:reason);
  };

  function request(body){
    return new Promise((resolve,reject)=>{
      if(stopped||socket?.readyState!==1){reject(Error('Demo connection is closed.'));return;}
      const id=++serial;
      const timeout=setTimeout(()=>{
        pending.delete(id);
        reject(Error('Deriv did not respond in time.'));
      },deadline);
      pending.set(id,{resolve,reject,timeout});
      try{socket.send(JSON.stringify({...body,req_id:id}));}
      catch{clearTimeout(timeout);pending.delete(id);reject(Error('Unable to send the demo request.'));}
    });
  }

  async function proposal(type){
    const response=await request({proposal:1,amount:stake,basis:'stake',contract_type:type,currency:'USD',
      duration:60,duration_unit:'s',underlying_symbol:symbol});
    const quote=response.proposal;
    const price=Number(quote?.ask_price);
    if(typeof quote?.id!=='string'||!quote.id||!Number.isFinite(price)||price<=0||price>stake){
      throw Error('Deriv did not return a quote within the selected stake.');
    }
    return {id:quote.id,price};
  }

  const wait=ms=>new Promise((resolve,reject)=>{
    if(stopped){reject(Error('Session stopped.'));return;}
    const cancel=()=>{clearTimeout(timer);reject(Error('Session stopped.'));};
    const timer=setTimeout(()=>{
      abort.signal.removeEventListener('abort',cancel);
      resolve();
    },ms);
    abort.signal.addEventListener('abort',cancel,{once:true});
  });

  async function onSignal(signal){
    if(stopped||busy||orders>=maxOrders)return;
    const direction=rule==='follow'?signal.direction:signal.direction==='up'?'down':'up';
    busy=true;
    const started=performance.now();
    try{
      const quote=await proposal(direction==='up'?'CALL':'PUT');
      if(stopped||performance.now()-started+signal.second*1000>5000)return;
      // Never retry a buy. A failed reply does not establish whether it reached Deriv.
      open=true;
      const {buy}=await request({buy:quote.id,price:quote.price});
      const contractId=Number(buy?.contract_id);
      if(!Number.isSafeInteger(contractId)||contractId<1)throw Error('Deriv did not confirm a contract ID.');
      orders++;
      notify('trade',{direction,id:contractId,number:orders});
      await wait(62000);
      for(let attempt=0;attempt<6;attempt++){
        const {proposal_open_contract:contract}=await request({proposal_open_contract:1,contract_id:contractId});
        if(contract&&(Number(contract.is_sold)===1||['won','lost','sold','cancelled'].includes(contract.status))){
          open=false;
          notify('result',{id:contractId,status:contract.status,profit:contract.profit});
          if(orders>=maxOrders)stop('Demo trade limit reached.');
          return;
        }
        await wait(5000);
      }
      throw Error('The contract result could not be confirmed.');
    }catch(error){
      if(!stopped)stop(error.message);
    }finally{busy=false;}
  }

  async function connect(){
    try{
      notify('status','Connecting to Deriv demo…');
      const response=await fetch(`https://${host}/trading/v1/options/accounts/${encodeURIComponent(account)}/otp`,{
        method:'POST',headers:{Authorization:`Bearer ${token}`,'Deriv-App-ID':appId},
        signal:AbortSignal.any([abort.signal,AbortSignal.timeout(deadline)]),redirect:'error',cache:'no-store'
      });
      if(!response.ok)throw Error(`Deriv could not connect the demo account (HTTP ${response.status}). Check the app ID, account ID and token permissions.`);
      const payload=await response.json();
      if(stopped)return;
      socket=new WebSocket(demoSocketUrl(payload.data?.url));
      socket.addEventListener('error',()=>stop('The Deriv demo connection failed.'));
      socket.addEventListener('close',()=>stop('The Deriv demo connection closed.'));
      socket.addEventListener('message',event=>{
        if(stopped)return;
        let message;
        try{message=JSON.parse(event.data);}
        catch{return;}
        const waiting=pending.get(message.req_id);
        if(waiting){
          clearTimeout(waiting.timeout);
          pending.delete(message.req_id);
          if(message.error){waiting.reject(providerError(message));return;}
          waiting.resolve(message);
        }
        if(message.msg_type!=='tick'||message.tick?.symbol!==symbol)return;
        const signal=track(message.tick);
        if(signal)void onSignal(signal);
      });
      await Promise.race([
        new Promise(resolve=>socket.addEventListener('open',resolve,{once:true})),
        wait(deadline).then(()=>{throw Error('Timed out opening the demo connection.');})
      ]);
      if(stopped)return;
      try{
        await proposal('CALL');
        await proposal('PUT');
      }catch{
        throw Error('Deriv did not quote both directions at 60 seconds for this symbol and stake.');
      }
      if(stopped)return;
      await request({ticks:symbol,subscribe:1});
      if(stopped)return;
      notify('status','Demo bot running. Waiting for a full one-minute candle.');
      pingTimer=setInterval(()=>void request({ping:1}).catch(()=>stop('Deriv stopped responding.')),25000);
    }catch(error){
      if(!stopped)stop(error.name==='TimeoutError'?'Connecting to Deriv timed out.':error.message);
    }
  }

  void connect();
  return stop;
}
