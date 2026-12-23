'use strict'
const $=id=>document.getElementById(id)
const paths={
 book:'<path d="M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v15"/>',
 help:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m5 5 4 4m6 6 4 4M5 19l4-4m6-6 4-4"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 stop:'<rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" stroke="none"/>',
 volume:'<path d="m11 4-6 5H2v6h3l6 5V4Zm4 4c2.5 2 2.5 6 0 8m3-11c4 3.5 4 10.5 0 14"/>',
 mute:'<path d="m11 4-6 5H2v6h3l6 5V4Zm5 5 6 6m0-6-6 6"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-3 0h6"/>',
 keys:'<rect x="1.5" y="5" width="21" height="14" rx="2.5"/><path d="M5 9h.1M9 9h.1m3.8 0h.1m4 0h.1M5 12h.1M9 12h.1m3.8 0h.1m4 0h.1M8 15.5h8"/>',
 shield:'<path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5Zm-3.3 10 2.3 2.3 4.6-5"/>',
 play:'<path d="M6 4.6q0-1.8 1.6-.9l12 7.4q1.5.9 0 1.8l-12 7.4q-1.6.9-1.6-.9Z" fill="currentColor" stroke="none"/>'
}
function icon(type){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+paths[type]+'</svg>'}
document.querySelectorAll('i[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
document.querySelectorAll('.wave').forEach(w=>{
  ;[5,9,6,13,19,10,15,26,13,8,15,24,37,19,29,46,31,14,24,13].forEach((h,i)=>{
    const bar=document.createElement('i')
    bar.style.cssText='--h:'+h+'px;--a:'+(0.29+i*.034)+';--d:-'+(i%7)*.2+'s'
    w.append(bar)
  })
})
const recognition=window.SpeechRecognition||window.webkitSpeechRecognition
const modal=$('modal'), thread=$('thread')
let convo,started=0,elapsed=0,muted=false,playing=null,rec=null,finishTimer,pauseTimer,screen='',micInformed=false
function begin(){if(!started)started=Date.now()}
function freeze(){if(started)elapsed+=Date.now()-started;started=0}
function clock(){
 const seconds=Math.floor((elapsed+(started?Date.now()-started:0))/1000)
 return [Math.floor(seconds/60),seconds%60].map(v=>String(v).padStart(2,'0')).join(':')
}
setInterval(()=>$('timer').textContent=clock(),500)
function statusMessage(t=''){$('status').textContent=t;$('status').hidden=!t}
function badge(text){$('badge').lastElementChild.textContent=text;$('badge').classList.toggle('talking',text==='Speaking')}
function replayButton(button,active){
 if(!button)return
 button.innerHTML=icon(active?'stop':'play')+(active?'Stop':'Replay')
}
function stopAudio(){
 const old=playing
 playing=null
 if(old){
   old.audio?.pause()
   if(old.synth)window.speechSynthesis?.cancel()
   replayButton(old.button,false)
   if(!convo.stopped)badge('In session')
 }
}
function play(reply,button){
 const same=playing&&playing.button===button
 stopAudio()
 if(same)return
 const p=playing={button}
 replayButton(button,true)
 if(reply.key!=='support')badge('Speaking')
 function done(){if(playing===p)stopAudio()}
 function fallback(){
   if(playing!==p)return
   if(!window.speechSynthesis){done();statusMessage('Voice unavailable. Follow the transcript or try another browser.');return}
   p.synth=new SpeechSynthesisUtterance(reply.line)
   const voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang))
   p.synth.voice=voices.find(v=>/hazel|susan|sonia|libby|female|serena|karen|samantha|zira/i.test(v.name))||voices.find(v=>v.lang==='en-GB')||voices[0]||null
   p.synth.lang=p.synth.voice?.lang||'en-GB';p.synth.rate=.9
   p.synth.onend=done
   p.synth.onerror=()=>{if(playing===p){done();statusMessage('Voice unavailable. Please read the transcript.')}}
   speechSynthesis.speak(p.synth)
 }
 if(!Object.hasOwn(lines,reply.key)){fallback();return}
 p.audio=new Audio('voice/'+reply.key+'.mp3')
 p.audio.onended=done
 p.audio.play().catch(fallback)
}
function post(reply,mine=false){
 const row=document.createElement('div')
 row.className='turn'+(mine?' mine':'')
 row.innerHTML='<div class="who">'+(mine?'You':'<img src="margaret.png" alt="">Margaret')+'<time>'+clock()+'</time></div><div class="bubble"><p></p></div>'
 row.querySelector('p').textContent=reply.line
 let button
 if(!mine){
   button=document.createElement('button')
   button.className='replay'
   replayButton(button,false)
   button.onclick=()=>{begin();cancelMic();play(reply,button)}
   row.lastChild.append(button)
 }
 thread.append(row)
 thread.scrollTop=thread.scrollHeight
 return button
}
function submit(t){
 if(convo.stopped||modal.open||!t.trim())return
 begin();cancelMic();stopAudio();statusMessage()
 $('msg').value='';$('send').disabled=true
 const reply=convo.reply(t.trim())
 if(reply.key==='support'){support();return}
 post({line:t.trim()},true)
 const b=post(reply)
 if(!muted)play(reply,b)
}
function typing(on,hint=''){
 cancelMic()
 $('form').hidden=!on;$('voice').hidden=on
 statusMessage(hint)
 if(on)$('msg').focus()
}
$('type').onclick=()=>typing(true)
$('speak').onclick=()=>typing(false)
$('msg').oninput=()=>{$('send').disabled=!$('msg').value.trim()}
$('form').onsubmit=e=>{e.preventDefault();submit($('msg').value)}
$('msg').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('form').requestSubmit()}}
$('sound').onclick=()=>{
 muted=!muted;stopAudio()
 $('sound').innerHTML=icon(muted?'mute':'volume')
 $('sound').classList.toggle('off',muted)
 $('sound').title=muted?'Enable voice replies':'Mute voice replies'
 $('sound').setAttribute('aria-label',$('sound').title)
}
function micUI(on,message='Tap to speak'){
 $('voice').classList.toggle('listening',on)
 $('prompt').textContent=message
 $('mic').innerHTML=icon(on?'stop':'mic')
 $('mic').setAttribute('aria-label',on?'Stop listening':'Tap to speak')
}
function cancelMic(){
 clearTimeout(finishTimer)
 clearTimeout(pauseTimer)
 const previous=rec;rec=null
 previous?.abort()
 micUI(false)
 if(previous)statusMessage()
}
function listen(){
 if(!recognition){typing(true,'Speech input is unavailable here. Try Chrome with a microphone, or type below.');return}
 stopAudio();begin();statusMessage()
 const r=rec=new recognition()
 let final='',partial='',failure=''
 r.lang='en-GB';r.interimResults=true;r.continuous=false
 micUI(true,'Starting microphone…')
 r.onstart=()=>{if(rec===r)micUI(true,'Listening…')}
 r.onspeechstart=()=>{if(rec===r)clearTimeout(pauseTimer)}
 r.onresult=e=>{
   if(rec!==r)return
   clearTimeout(pauseTimer)
   final='';partial=''
   for(const result of Array.from(e.results)){
     if(result.isFinal)final+=result[0].transcript+' '
     else partial+=result[0].transcript
   }
   statusMessage((final+partial).trim())
   if(final.trim()&&needsSupport(final)){cancelMic();support();return}
   if((final+partial).trim()){
     pauseTimer=setTimeout(()=>{if(rec===r)r.stop()},partial.trim()?4400:1550)
   }
 }
 r.onerror=e=>{
   if(rec!==r)return
   failure=({'not-allowed':'Microphone blocked. Allow access in browser settings or type below.',
   'audio-capture':'No microphone found. Check your device or type below.',
   network:'Speech service unavailable. Check your connection or type below.',
   'no-speech':'I didn’t hear anything. Try again or type below.'})[e.error]||'Speech input failed. Try again or type below.'
 }
 r.onend=()=>{
   if(rec!==r)return
   rec=null;clearTimeout(finishTimer);clearTimeout(pauseTimer);micUI(false)
   if(partial.trim()){ $('msg').value=(final+partial).trim();$('send').disabled=false;typing(true,'Please check what I heard before sending.') }
   else if(final.trim())submit(final.trim())
   else if(failure)typing(true,failure)
   else statusMessage('Nothing heard. Tap to try again.')
 }
 try{r.start();finishTimer=setTimeout(()=>{if(rec===r)r.stop()},30000)}
 catch{typing(true,'Couldn’t start speech input. Type your response below.')}
}
$('mic').onclick=()=>{
 if(rec){rec.stop();return}
 if(!micInformed&&recognition){
   show('permission','Voice input','Before you speak','<p>Use fictional details only. Your browser may send audio to its speech service for transcription. Kindred keeps this conversation in the open tab only.</p><p>Allow microphone access, speak one turn, then pause to send it.</p>',[['Type instead',()=>{close();typing(true)}],['Use microphone',()=>{micInformed=true;close();listen()}]])
 }else listen()
}
function close(){modal.close();screen=''}
function show(id,kicker,title,body,actions){
 cancelMic();stopAudio();screen=id
 $('contents').innerHTML='<div class="overline">'+kicker+'</div><h2 id="modalTitle">'+title+'</h2>'+body+'<div class="actions"></div>'
 actions.forEach(([label,run],i)=>{
   const b=document.createElement('button');b.textContent=label;b.onclick=run
   if(i===actions.length-1)b.className='primary'
   $('contents').lastChild.append(b)
 })
 if(!modal.open)modal.showModal()
 else $('contents').querySelector('button').focus()
 modal.scrollTop=0
}
modal.oncancel=e=>{e.preventDefault();if(!convo.stopped)close()}
$('brief').onclick=()=>show('brief','Scenario brief','Morning shower','<p>It’s morning in a residential care home. Margaret is 82 and has mild memory loss. She’s unsure when she last showered and doesn’t want one today.</p><h3>Your role</h3><p>You’re a student supporting Margaret with personal care. Find out what matters to her, ask permission and respect her decision. A shower isn’t required.</p><h3>How to practise</h3><p>Replay her opening line or tap the microphone to reply. You can type at any time. End the session for feedback.</p><p class="small">Use fictional details only. If you feel distressed, select Get support and speak to your trainer.</p>',[['Got it',close]])
function support(){
 convo.stopped=true;freeze();badge('Session stopped')
 $('msg').value='';statusMessage()
 show('support','Out of character','Let’s pause here','<p>'+lines.support+'</p><p>You can say, “I need a break. Can we talk about what happened?”</p><p class="small">This simulation cannot contact your trainer for you. There’s no need to finish the exercise.</p>',[['End & view feedback',feedback],['Clear session',clearSession]])
 if(!muted)play({key:'support',line:lines.support})
}
function clearSession(){
 stopAudio();thread.replaceChildren();convo=new Conversation();convo.stopped=true
 show('cleared','Session cleared','Take your time','<p>Please speak with your trainer before starting again. This conversation has been cleared.</p>',[['New session',reset]])
}
$('help').onclick=support
function feedback(){
 freeze();convo.stopped=true;badge('Session ended')
 const supportNote=screen==='support'?'<p>Speak with your trainer before practising again.</p>':''
 show('feedback','Session complete · '+clock(),'Your feedback',supportNote+convo.feedback().map(([label,t])=>'<section><h3>'+label+'</h3><p>'+t+'</p></section>').join(''),[['New session',reset]])
}
$('end').onclick=feedback
function reset(){
 cancelMic();stopAudio();close();thread.replaceChildren();convo=new Conversation()
 $('msg').value='';$('send').disabled=true
 started=elapsed=0;$('timer').textContent=clock()
 typing(false);badge('In session');post({key:'opening',line:lines.opening})
}
window.addEventListener('pagehide',()=>{cancelMic();stopAudio()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelMic()})
reset()
