(() => {
 const URL=window.BASKETBALL_SUPABASE_URL, KEY=window.BASKETBALL_SUPABASE_KEY;
 if(!window.supabase||!URL||!KEY)return;
 const client=window.supabase.createClient(URL,KEY);
 let session=null,timer=null,busy=false,dirty=false,initPromise=null,initializedUser=null;
 const $=s=>document.querySelector(s);
 const status=t=>{const e=$('#cloud-status');if(e)e.textContent=t};
 const authUI=()=>{const yes=!!session;$('#auth-form').hidden=yes;$('#signed-in').hidden=!yes;$('#account-email').textContent=session?.user?.email||'';if(!yes)status('Sign in to back up and sync your games')};

 async function flushBackup(){
  if(!session||busy||!window.getTrackerState)return;
  busy=true;
  try{
   while(dirty&&session){
    dirty=false;
    status('Syncing backup…');
    const snapshot=JSON.parse(JSON.stringify(window.getTrackerState()));
    delete snapshot.custom;
    const {error}=await client.from('user_backups').upsert({
     user_id:session.user.id,
     payload:snapshot,
     updated_at:new Date().toISOString()
    },{onConflict:'user_id'});
    if(error)throw error;
    status('Cloud backup saved · '+new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}));
   }
  }catch(e){
   console.error('Cloud backup failed:',e);
   status('Cloud backup issue · local data is safe');
  }finally{
   busy=false;
   if(dirty&&session)flushBackup();
  }
 }
 window.scheduleCloudBackup=()=>{
  if(!session)return;
  dirty=true;
  clearTimeout(timer);
  timer=setTimeout(flushBackup,500);
 };
 async function initializeUser(nextSession){
  if(!nextSession||!window.getTrackerState||!window.replaceTrackerState)return;
  const uid=nextSession.user.id;
  if(initializedUser===uid)return;
  if(initPromise)return initPromise;
  initPromise=(async()=>{
   try{
    if(window.trackerReady)await window.trackerReady;
    status('Checking cloud backup…');
    const {data,error}=await client.from('user_backups').select('payload,updated_at').eq('user_id',uid).maybeSingle();
    if(error)throw error;
    const local=window.getTrackerState();
    const localHasData=(local.roster?.length||0)>0||(local.games?.length||0)>0;
    const cloudHasData=(data?.payload?.roster?.length||0)>0||(data?.payload?.games?.length||0)>0;
    if(data?.payload&&(!localHasData||cloudHasData)){
     await window.replaceTrackerState(data.payload);
     status('Cloud backup restored');
    }else{
     dirty=true;
     await flushBackup();
     status(data?.payload?'Local changes kept · cloud backup updated':'Cloud backup created');
    }
    initializedUser=uid;
   }catch(e){
    console.error('Cloud restore failed:',e);
    status('Cloud sync issue · local data is safe');
   }finally{initPromise=null}
  })();
  return initPromise;
 }

 $('#sign-in').addEventListener('click',async()=>{
  const email=$('#auth-email').value.trim(),password=$('#auth-password').value;
  if(!email||!password){status('Enter your email and password');return}
  const {error}=await client.auth.signInWithPassword({email,password});
  if(error)status(error.message);
 });
 $('#sign-up').addEventListener('click',async()=>{
  const email=$('#auth-email').value.trim(),password=$('#auth-password').value;
  if(!email||password.length<8){status('Enter an email and password of at least 8 characters');return}
  const {error}=await client.auth.signUp({email,password});
  status(error?error.message:'Check your email to confirm your account.');
 });
 $('#sign-out').addEventListener('click',async()=>{await client.auth.signOut()});
 $('#sync-now').addEventListener('click',()=>{dirty=true;flushBackup()});
 window.addEventListener('tracker-state-saved',window.scheduleCloudBackup);
 window.addEventListener('online',()=>{if(session){dirty=true;flushBackup()}});
 client.auth.onAuthStateChange((event,next)=>{
  session=next;authUI();
  if(session){if(event==='INITIAL_SESSION'||event==='SIGNED_IN'){initializedUser=null;setTimeout(()=>initializeUser(session),0)}}
  else{initializedUser=null;initPromise=null;status('Signed out · saved on this device')}
 });
 client.auth.getSession().then(({data})=>{
  session=data.session;authUI();
  if(session)initializeUser(session);
 });
})();