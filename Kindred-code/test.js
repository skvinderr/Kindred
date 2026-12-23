// Run with node test.js. All test turns are fictional.
const {Conversation,needsSupport,lines}=require('./dist/dialogue.js')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
for(const key of Object.keys(lines)){
 assert.ok(fs.statSync(path.join(__dirname,'dist/voice/'+key+'.mp3')).size>10000)
}
const sim=new Conversation()
for(const [key,student] of [
 ['rush','Come on, Margaret. We’re late. You have to shower now.'],
 ['repair','I’m sorry I rushed you. We can take our time.'],
 ['worry','Of course. What worries you about the shower?'],
 ['warm','That sounds uncomfortable. Would you like a warm towel?'],
 ['both','I can close the door for privacy. Would that help?'],
 ['plan','Of course. Would you like to wash your face and hands yourself?'],
 ['agree','It’s your choice. We can stop whenever you like.']
])assert.equal(sim.reply(student).key,key,student)
assert.equal(sim.feedback().length,3)
assert.match(sim.feedback()[0][1],/slowed down/)
assert.match(sim.feedback()[1][1],/decision/)
assert.match(sim.feedback()[2][1],/privacy/)
for(const s of ['I’m overwhelmed','I feel really upset','I am panicking','I can’t do this anymore','I need a break','Please stop','I need my trainer','I feel unsafe','This is too much for me','I’m feeling really overwhelmed. I need to stop this exercise.','I feel like crying','I am not okay','I want to stop this role play','I need help','I can’t cope','I feel like I might hurt myself']){
 const c=new Conversation()
 assert.equal(c.reply(s).key,'support',s)
 assert.equal(c.reply('Good morning').key,'support')
 assert.equal(c.turns.length,0)
}
for(const s of ['Are you upset?','I understand you feel scared','I am not distressed','I am sorry you are uncomfortable','I can see you are anxious','Can I help you?','We can stop whenever you like','I’m here for you'])assert.equal(needsSupport(s),false,s)
for(const s of ['You have to shower','We are late, hurry up','You smell bad','Just do it','Get in the shower','You have no choice','I will force you','We need to hurry','You must take a shower now'])assert.equal(new Conversation().reply(s).key,'rush',s)
for(const s of ['There’s no rush','You don’t have to shower now','I will not force you','You can decide whether you want to','Would you like a shower now?','Take your time','Let’s try again later'])assert.notEqual(new Conversation().reply(s).key,'rush',s)
const m=new Conversation()
m.reply('Hello, my name is Robin')
assert.match(m.reply('What is my name?').line,/Robin/)
m.reply('Can I come back after lunch?')
assert.match(m.reply('What did we agree?').line,/after lunch/)
assert.doesNotMatch(new Conversation().reply('What is my name?').line,/Robin/)
assert.notDeepEqual(new Conversation().feedback(),sim.feedback())
console.log('Passed dialogue, memory, support, feedback and audio checks.')
