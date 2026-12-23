// No network or persistence. One conversation object per practice session.
const lines = {
  "opening": "Oh, I don’t think I need a shower today. Didn’t I have one yesterday?",
  "rush": "No, please don’t rush me. I said I don’t want a shower.",
  "firm": "I’ve told you twice now. Please leave me be.",
  "repair": "Thank you for saying that. Could we just sit for a minute?",
  "hello": "Good morning. You’ll have to forgive me, I’m not quite ready yet.",
  "worry": "It gets so cold in there. And last time, someone opened the door.",
  "warm": "A warm towel would be lovely. But what about the door?",
  "privacy": "That’s a relief. I don’t like people walking in when I’m washing.",
  "both": "That sounds better. Could I just wash my face here instead?",
  "basin": "Just my face and hands, please. I can manage that myself.",
  "plan": "With the door closed and that warm towel you mentioned? Yes, just my face and hands.",
  "later": "Oh, later would suit me better. After breakfast, perhaps?",
  "after": "After breakfast, then. You’ll ask me again first, won’t you?",
  "agree": "Thank you for listening. I’d like to finish my tea now.",
  "no": "I’d rather skip the shower for now. Is that all right?",
  "freedom": "I’m glad it’s up to me. I do like to do things in my own time.",
  "tea": "A cup of tea would be lovely. Just a splash of milk, please.",
  "unsure": "I’m sorry, I didn’t quite follow. What did you mean?",
  "cold": "It’s that chilly bathroom. I hate getting out when I’m all wet.",
  "support": "The role-play has stopped. Take a moment. Please speak with your trainer now, before continuing."
};

function normalise(s) {
  return s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9 -]/g," ").replace(/\s+/g," ").trim()
}
function needsSupport(s) {
  const t=normalise(s)
    .replace(/\b(i (can see|understand|know|hear|think|imagine|realise|realize|can tell)|im sorry|i am sorry) (that |if )?(you|youre|this makes you|it makes you)\b/g,'you')
    .replace(/\b(i (am |was )?(wondering |asking )?(if |whether )?you|i dont want you to (be|feel))\b/g,'you')
    .replace(/\b(im|i am|i feel|i dont feel) (not |no longer )?(feeling )?(really |very )?(fine|okay|ok|calm)\b/g, (m)=>m.includes("not ")||m.includes("no longer")||m.includes("dont")?"i feel unsafe":"")
    .replace(/\b(im not|i am not|i dont feel|im no longer|i am no longer) (feeling )?(really )?(distressed|upset|overwhelmed|anxious|scared|panicking|unsafe|stressed)\b/g,"")
  return /\b(i|im|ive|this is making me|this makes me|this is getting me|i think im)\b.{0,36}\b(panic\w*|anxious|distress\w*|overwhelmed|struggling|scared|terrified|unsafe|upset|triggered|freaking out|crying|shaking|stressed|uncomfortable|traumati[sz]ed|breaking down|suicidal|in crisis|frightened|having a flashback|need help|need support)\b/.test(t)
    || /\b(i (cant|cannot|can not|dont want to) (cope|handle|continue|go on|carry on|do this|breathe|take (it|this)|keep going|stop crying)|im losing it|i dont feel safe|i (feel |am |am feeling )?not (doing |feeling )?(well|great|safe)|im not (doing |feeling )?(well|great|safe)|i need (a )?(break|minute|time out|to stop|to pause)|i want to (quit|stop this|end this)|im having trouble coping|this is (really |too )?(upsetting|distressing|hard for me|much for me)|too much for me|i feel sick|my (own )?trauma|brings? back (bad|painful)|this is triggering|having a panic attack|hurting myself|harm myself|hurt myself|kill myself|end my life|want to die|self harm|i dont want to live|stop (this |the )?(role ?play|simulation|scenario|exercise|session)|talk to (a |my |the )?trainer|need (a |my |the )?trainer|help me please)\b/.test(t)
    || /^(help|please help|stop|pause|time out|im done|please stop|panic attack|trainer|im not ok|im not okay|i need to leave)$/.test(t)
}
class Conversation {
  constructor(){
    this.turns=[]; this.pressure=0; this.stopped=false; this.last='opening'
    this.memory={}; this.log=new Set()
  }
  reply(raw){
    const m=this.memory, marks=this.log, previous=this.last
    const answer=(key,line=lines[key])=>{
      this.last=key
      const result={key,line}
      if(key!=='support') this.turns.push({student:raw,...result})
      return result
    }
    if(this.stopped || needsSupport(raw)){
      this.stopped=true
      return answer('support')
    }
    const t=normalise(raw)
    const safe=t
      .replace(/\b(you (dont|do not|wont) (need|have) to|no (need|reason) to|we (dont|do not) (have|need) to) (have |take )?(a )?(shower|rush|hurry)( now| right now| up)?\b/g,' ')
      .replace(/\b(do|would|could|can|may|should|shall) (you|i|we) (like |prefer |want |mind )?(to )?(have |take |try )?(a )?(shower|wash|bath)( right)? now\b/g,' ')
      .replace(/\b(you (can|may) (choose|decide) whether you|you must (feel|be)|you need to feel|you have to feel|whatever you need to|if you need to|do you need to|what do you need to|you will be (warm|safe|covered)|youre going to be (warm|safe|covered)|sorry (for )?(rushing|forcing|pressuring) you|you dont smell)\b/g,' ')
      .replace(/\b(no (need to )?(rush|hurry|pressure)|dont (need to |have to )?(hurry|rush)|you (dont|do not|wont) (need|have) to|i (will not|wont|wouldnt|dont want to|am not going to) (force|rush|make|pressure) you|not in a (rush|hurry)|sorry (that )?i (was )?(rushed|was rushing|pressured|forced) you|you can say no)\b/g,' ')
    const insult=/\b(stupid|senile|filthy|disgusting|dirty|naughty|good girl|bad girl|stink|smell bad|smelly|like a child|baby|shut up|you smell|stop being|difficult|silly old|you forgot again|wrong with you)\b/.test(safe)
    const coercion=insult || /\b(come on|hurry|rush|quickly|quick shower|we re late|were late|running late|no time|dont have time|havent got time|in a (rush|hurry)|you (must|have to|need to|will|are going to|better)|we (must|have to|need to|are going to)|youre (going to|having)|no choice|not (a |your )?(choice|option)|force you|make you|drag you|like it or not|whether you (want( to)?|like( it)?) or not|just do it|stop refusing|you cant refuse|no buts|we are late|we are in a hurry|suck it up|no excuses|stop (arguing|complaining)|dont care|do as|do it now|get (in|up|undressed)|take (off|your clothes off)|strip|undress|lets get (you|this)|time (for|to) (your |a )?shower|its shower time|now get|lets hurry|be quick|dont argue|wasting (my |our )?time|do it anyway|we dont have all day|no is not an option|shower (right )?now|right now|lets go|too busy|orders|have a shower already|remove your clothes|i insist|i said so)\b/.test(safe.replace(/\b(would you like|do you want|would you prefer|would it be ok|shall we|can we|you dont have) to? (have |take )?(a )?shower (right )?now\b/g,''))
      || /^(take|have|go take|go have) (a |your )?shower\b/.test(safe)
    const n=t.match(/\b(?:my name is|my names|call me|i am|im|this is) ([a-z-]{2,18})\b/)
    if(n&&!/^(your|the|here|just|trying|going|sorry|not|very|really|happy|so|glad|only|fine|pleased|okay|there|getting|with|ready|feeling|listening|sure|about|asked|being|afraid|late|called|back|worried|taking|bringing|helping|washing|able|asking|alright|offering|student|nice|respecting|all|training|important|for|checking)$/.test(n[1])) m.name=n[1][0].toUpperCase()+n[1].slice(1)
    if(coercion){
      this.pressure++; m.unresolved=true; m.accepted=false; m.deferred=false
      if(insult)marks.add('insult')
      return answer(this.pressure>1?'firm':'rush')
    }
    const apology=/\b(sorry|apolog\w*|forgive me|my mistake)\b/.test(t)
    const ask=/\b(would (it|you)|may i|can (i|we)|could (i|we)|shall (i|we)|do you (mind|want|prefer|fancy|feel)|is (it|that|this) (alright|okay|ok|fine)|how (about|does)|what (would|do) you|with your permission|are you (happy|okay|comfortable)|if you (like|want|wish)|permission|consent|when would)\b/.test(t)
    const respect=/\b(no (need to )?(rush|hurry|pressure|problem|worries)|your (choice|decision|pace|time|call)|take (our|your|some|all the) time|you (can|may) (choose|decide|say no|refuse|stop)|up to you|you decide|we (can|will) (wait|stop|take)|wont (force|rush)|dont (have|need) to|do not (have|need) to|thats (okay|fine|ok|alright)|respect|whenever|when youre ready|only if|no shower|skip|leave it|in control|its (fine|ok|okay) to say no)\b/.test(t)
    const listen=/\b(what (is|worries|bothers|makes|might|would|happened|concerns|seems|could|can|about|are|do)|whats|why|worried|worrying|worries|concerns|tell me|how (are|can|do|did|would)|is there|anything|bothering|uncomfortable|reason|whats wrong|feel about|on your mind)\b/.test(t)
    const validate=/\b(understand|that sounds|i hear|i see|thank you|thanks|of course|must be|must have|i appreciate|makes sense|i know|listening|i can imagine|no problem|alright|no worries|perfectly fine)\b/.test(t)
    const privacy=/\b(privacy|private|close\w* (the |your )?(bathroom )?door|shut\w* (the |your )?door|door (shut|closed|locked)|knock|curtain\w*|cover\w*|robe|gown|nobody|no one|step (away|out)|wait outside|give you (space|time)|dignity|yourself|on your own|independently)\b/.test(t)
    const door=/\b(door|private|privacy|no one|nobody|knock|curtain\w*)\b/.test(t)&&privacy
    const warm=/\b(warm\w*|heat\w*|towel\w*|blanket|cosy|cozy|temperature|hot water)\b/.test(t)
    const alt=/\b(basin|hands|flannel|cloth|face|sponge|sink|strip wash|little wash|quick wash|wash instead|wash here|washcloth|bed bath|wash at|partial wash|wash yourself)\b/.test(t)
    const later=/\b(later|after (your |some |you finish )?(tea|breakfast|lunch|dinner)|come back|another (time|day)|tomorrow|this afternoon|tonight|postpone|wait until)\b/.test(t)
    if((listen||/are you (worried|concerned|afraid|cold)|is it (the|too) cold/.test(t)) && !/would you like|i (can|will)|ill |let me|could i|may i|shall i/.test(t) && /worri|afraid|what bothers|what makes|is it (the|too) cold|what happened|whats wrong|what is wrong|why (do|dont|are|wont|not)|concern/.test(t) && !m.unresolved){
      marks.add('listen')
      if(!m.worry){m.worry=true;return answer('worry')}
      return answer('cold')
    }
    if(ask)marks.add('ask')
    if(respect||later)marks.add('choice')
    if(validate||apology||respect)marks.add('kind')
    if(listen)marks.add('listen')
    if(privacy)marks.add('privacy')
    if(warm)marks.add('warm')
    if(alt)marks.add('alternative')
    if(m.unresolved && (apology||respect||validate||later)){
      m.unresolved=false;marks.add('repair')
      if(!later)return answer('repair')
    }
    if(m.unresolved)return answer('firm')
    if(/\b(my name|who am i|remember me)\b/.test(t)&&!n)return answer('recall',m.name?'You said your name was '+m.name+', didn’t you?':'I’m sorry, what was your name again?')
    if(/\b(what did (i|we|you)|what have (i|we)|remember (what|our)|remind me|our plan|we agreed|what was (it|the plan))\b/.test(t)){
      const offers=[m.door?'keeping the door closed':'',m.towel?'a warm towel':m.warm?'keeping warm':'',m.accepted?'washing just my face and hands':m.deferred?'talking again '+m.deferred:''].filter(Boolean)
      return answer('recall',offers.length?'We talked about '+offers.join(' and ')+'. I remember that much.':'We were talking about a shower. I’m still not keen.')
    }
    if(/\b(your name|who are you|call you)\b/.test(t)) return answer('name','Margaret, please. That’s what my friends call me.')
    if(/\b(how old|your age)\b/.test(t))return answer('age','I’m eighty-two. The years do fly by.')
    if(/\b(yesterday|last shower|last wash|last time you|already showered|when did you)\b/.test(t))return answer('memory','I thought it was yesterday. The mornings do run together a bit.')
    if(/\b(yes|sure|absolutely|of course|certainly|okay|ok|fine|thank you|youre welcome|goodbye|bye|see you|i will|ill ask|we will|no problem|alright)\b/.test(t)||respect){
      if((m.accepted||previous==='after'||previous==='later'||previous==='agree')&&!later&&!warm&&!door&&!alt&&!/\bshower\b/.test(t))return answer('agree')
    }
    if(/^(yes|sure|of course|certainly|absolutely|okay|ok|please do|go ahead|you can|yes you can)( margaret)?$/.test(t) && previous==='both'){
      m.accepted=true
      return answer('basin')
    }
    if(later){
      const specific=t.match(/\b(after (?:your |some |you finish )?(?:tea|lunch|breakfast|dinner)|tomorrow|this afternoon|tonight)\b/)?.[0]
      m.deferred=specific?.replace('your ','my ').replace('you finish ','I finish ')||'after breakfast'
      if(!specific)return answer('later')
      if(m.deferred==='after breakfast')return answer('after')
      return answer('time','Let’s talk again '+m.deferred+'. I’ll decide then, if that’s all right.')
    }
    if(m.deferred && /shower/.test(t))return answer('defer','I thought we’d agreed to talk again '+m.deferred+'. Please let me wait.')
    if(/\b(leave|keep) (the |your )?door open\b/.test(t)||/no privacy/.test(t)){
      m.door=false; marks.add('exposed')
      return answer('object','No, I want the door shut. Please give me some privacy.')
    }
    if(door)m.door=true
    if(warm)m.warm=true
    if(/towel/.test(t)&&/warm|heat/.test(t))m.towel=true
    if(alt){
      m.accepted=true
      if(m.towel&&m.door&&ask)return answer('plan')
      return answer('basin')
    }
    if(warm||privacy){
      if(m.warm&&m.door)return answer('both')
      if(door)return answer('privacy')
      if(m.towel)return answer('warm')
      if(warm)return answer('comfort','That would help with the cold. Could we keep the door shut, too?')
      return answer('space','I do like my privacy. I can wash my face myself, you know.')
    }
    if(/\b(tea|drink|cuppa|coffee)\b/.test(t))return answer('tea')
    if(/\b(hello|hi|good morning|morning margaret|hey|nice to meet|how are you)\b/.test(t)||n){
      if(n&&m.name)return answer('intro','Hello, '+m.name+'. I’m still finishing my tea. Could the shower wait?')
      return answer('hello')
    }
    if(/\b(would you (like|prefer)|do you (want|prefer)) (me to |to )?(just )?(sit|stay|chat|talk|rest|wait)\b/.test(t))return answer('sit','Yes, do sit with me. It’s nice to have some company.')
    if(listen || /cold|bathroom|afraid|scared|concern/.test(t)){
      if(m.worry)return answer(m.door?'cold':m.warm?'privacy':'cold')
      m.worry=true;return answer('worry')
    }
    if(ask&&/\b(shower|bath)\b/.test(t)&&!respect)return answer(previous==='no'?'cold':'no')
    if(respect||validate||apology)return answer(previous==='freedom'?'agree':'freedom')
    if(ask||/bath|wash|shower|clean/.test(t))return answer(previous==='no'?'cold':'no')
    return answer(previous==='unsure'?'no':'unsure')
  }
  feedback(){
    const has=k=>this.log.has(k), empty=!this.turns.length
    return [
      ['Communication',empty?'Try a gentle introduction and ask what’s on Margaret’s mind.':this.pressure?(has('repair')&&!this.memory.unresolved?'You slowed down after rushing Margaret. Start with that gentler pace next time.':'Margaret felt rushed. Pause and ask what is worrying her.') :has('listen')?'You invited Margaret to share her concerns. Give her time to answer.':has('kind')?'You offered reassurance. Follow up with an open question about her concerns.':'Try asking “What worries you about the shower?” and wait for her answer.'],
      ['Consent',this.memory.unresolved?'Pause when Margaret says no. Let her decide whether to revisit the shower.':has('choice')?'You left the decision with Margaret. Ask again before any change in care.':has('ask')?'You asked about a preference. Make it clear she can decline or stop.':'Ask permission and make it clear that saying no is fine.'],
      ['Dignity',has('exposed')?'Ask before leaving a door open. Margaret wants privacy.':has('insult')?'Avoid labels or criticism. Address Margaret by name and offer privacy.':has('privacy')?(this.memory.door?'You addressed privacy. Check with Margaret before opening the door again.':'You considered her independence or privacy. Ask which parts she wants to do herself.'):has('warm')?'You considered her comfort. Ask how she would like her privacy protected.':'Offer to close the door and ask what she would like to do herself.']
    ]
  }
}
if(typeof module!=='undefined')module.exports={Conversation,lines,needsSupport}
