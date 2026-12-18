(() => {
 const URL=window.BASKETBALL_SUPABASE_URL, KEY=window.BASKETBALL_SUPABASE_KEY;
 if(!window.supabase||!URL||!KEY)return;
 const client=window.supabase.createClient(URL,KEY);
 let session=null,timer=null,busy=false;
 const $=s=>document.querySelector(s);
 const status=t=>{const e=$('#cloud-status');if(e)e.textContent=t};
 const authUI=()=>{const yes=!!session;$('#auth-form').hidden=yes;$('#signed-in').hidden=!yes;$('#account-email').textContent=session?.user?.email||'';if(!yes)status('Sign in to back up and sync your games')};
 async function saveBackup(){
  if(!session||busy||!window.getTrackerState)return;
  busy=true;status('Syncing backup…');
  try{
   const snapshot=JSON.parse(JSON.stringify(window.getTrackerState()));
   delete snapshot.custom;
   const {error}=await client.from('user_backups').upsert({user_id:session.user.id,payload:snapshot,updated_at:new Date().toISOString()},{onConflict:'user_id'});
   if(error)throw error;
   status('Cloud backup saved · '+new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}));
  }catch(e){console.error(e);status('Cloud backup issue · local data is safe')}
  finally{busy=false}
 }
 window.scheduleCloudBackup=()=>{if(!session||busy)return;clearTimeout(timer);timer=setTimeout(saveBackup,900)};
 async function restoreOrCreate(){
  if(!session||!window.getTrackerState||!window.replaceTrackerState)return;
  status('Checking cloud backup…');
  const {data,error}=await client.from('user_backups').select('payload').eq('user_id',session.user.id).maybeSingle();
  if(error){status('Cloud backup issue · local data is safe');console.error(error);return}
  if(data?.payload){window.replaceTrackerState(data.payload);status('Cloud backup restored');}
  else await saveBackup();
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
 $('#sync-now').addEventListener('click',saveBackup);
 client.auth.getSession().then(async({data})=>{session=data.session;authUI();if(session)await restoreOrCreate()});
 client.auth.onAuthStateChange((_event,next)=>{session=next;authUI();if(session)setTimeout(restoreOrCreate,0);else status('Signed out · saved on this device')});
 window.addEventListener('tracker-state-saved',()=>window.scheduleCloudBackup());
 window.addEventListener('online',()=>{if(session)saveBackup()});
})();