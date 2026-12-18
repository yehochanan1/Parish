import {start} from './engine.js'
const $=id=>document.getElementById(id)
const key='parish-village-1'
let s,events=[],active,target,kind='gift',busy=false,sample=[]
function notify(msg,error=false){
 $('notice').className=error?'error':''
 $('notice').textContent=msg

}
function save(){
 try{sessionStorage.setItem(key,JSON.stringify({events,active}))}
 catch{notify('Storage unavailable. Reloading may lose changes.',true)}
}
function figure(p){
 const i=p.id,f=p.role===2,skin=['#efbf86','#cb8954','#f4c998','#965636'][i%4]
 const robe=['#764122','#174c3c','#a53422','#284a70','#813953','#5c6630'][i%6]
 return `<div class="figure" title="${i?s.label(p):p.name}"><svg viewBox="0 0 72 124" aria-hidden="true" stroke="#492c19" stroke-width="2" stroke-linejoin="round">
 <ellipse cx="36" cy="118" rx="29" ry="4" fill="#46270555" stroke="none"/>
 <path d="M23 78L21 112L14 117H31L36 85L41 117H58L51 111L49 78" fill="#563924"/>
 <path d="M34 40Q10 39 9 65L7 81L17 83L23 58L${f?'5 111Q36 119 67 111':'16 88Q36 93 56 88'}L49 58L55 83L65 81L62 58Q58 38 34 40" fill="${robe}"/>
 <path d="M21 45L36 61L51 45M20 71H52M36 61V${f?112:89}" stroke="#efbf58" stroke-width="3" fill="none"/>
 <path d="M16 31Q9 5 36 6Q61 5 56 36L${f?'61 64L47 53L22 49L14 59':'48 43L24 43'}Z" fill="${i%3?'#60351d':'#b4722e'}"/>
 <ellipse cx="36" cy="29" rx="16" ry="18" fill="${skin}"/>
 <path d="M19 27Q29 25 35 15Q46 26 53 24Q49 6 32 9Q19 10 19 27" fill="#60351d"/>
 <path d="M29 29v3m14-3v3M32 38Q36 41 40 38" fill="none"/>
 ${i?'<path d="M19 17L16 5L28 11L36 2L44 11L56 5L53 17Z" fill="#f6c34e"/>':''}</svg><span>${p.name}</span></div>`
}
function shuffle(newest){
 const group=s.people.filter(x=>x!==newest)
 for(let i=group.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[group[i],group[j]]=[group[j],group[i]]}
 sample=(newest?[newest,...group]:group).slice(0,10)
}
const btn=(action,text,light=false)=>`<button type="button" data-action="${action}" class="${light?'light':''}">${text}</button>`
const field=(id,title,html)=>`<div><label for="${id}">${title}</label>${html}</div>`
const options=(items,selected,describe)=>items.map(p=>`<option value="${p.id}" ${p.id===selected?'selected':''}>${describe(p)}</option>`).join('')
function village(){
 const n=s.people.length
 $('crowd').className=sample.length>5?'many':''
 $('crowd').innerHTML=(n?sample:[{id:0,name:'Steward',role:1}]).map(figure).join('')
 $('count').innerHTML=(n>10?'10 of ':'')+n+(n===1?' member':' members')+(n>10?' '+btn('shuffle','Shuffle',true):'')
 $('homes').innerHTML=s.houses.slice().reverse().map(h=>`<button class="home" aria-current="${h.id===s.person(active)?.home}" data-home="${h.id}"><span class="cottage"></span><b>House ${h.name}</b><small>${h.id===s.person(active)?.home?"Your House · ":""}${s.money(h.balance)} ETH${h.pending?' · Pending':''}</small></button>`).join('')
}
function invitation(){
 const o=s.offer
 if(o){
  $('proposal').innerHTML=`<h3>“${o.q.name}, will you take my hand and found House ${o.name} with me?”</h3><p>Offered by Prince ${o.p.name} · Answer as Princess ${o.q.name}</p>${btn('accept','Accept · 0.005 ETH')} ${btn('decline','Decline',true)}`
  return
 }
 const picker=(id,title,role)=>{
  const list=s.people.filter(p=>!p.home&&p.role===role)
  return field(id,title,`<select id="${id}" required>${list.length?options(list,list.at(-1).id,p=>p.name):'<option value="">Generate a '+title+'</option>'}</select>`)
 }
 $('proposal').innerHTML=`<form data-op="propose" class="fields">${picker('suitor','Prince',1)}${picker('bride','Princess',2)}${field('surname','Chosen family name','<input id="surname" placeholder="Olive" required maxlength="24">')}<button>Make a proposal</button></form>`
}
function wallet(){
 const p=s.person(active),h=s.house(p?.home)
 $('wallet').hidden=!h
 if(!h)return
 const r=h.pending,partner=h.parents.find(a=>a!==p),others=s.houses.filter(x=>x!==h)
 if(!others.some(x=>x.id===target))target=others[0]?.id
 const members=s.people.filter(x=>x.home)
 const choices={gift:'Fund another House',buy:'Buy GRAIN tokens',sell:'Sell GRAIN tokens',nft:'Buy a Harvest NFT'}
 const controls=kind==='gift'?(others.length?field('target','Receiving House','<select id="target">'+options(others,target,x=>'House '+x.name)+'</select>'):'<p>Found a second House above to send a gift.</p>'):kind==='nft'?'<p>Harvest #'+(h.art.length+1)+' · 0.05 ETH</p>':'<p>1 GRAIN = 0.01 test ETH</p>'
 const amount=(id,title,placeholder)=>field(id,title,`<input id="${id}" inputmode="decimal" required placeholder="${placeholder}" maxlength="25">`)
 if($('wallet').contains($('notice'))){$('notice').textContent='';$('names').append($('notice'))}
 $('wallet').innerHTML=`<div class="spread"><div><h2>House ${h.name}</h2><p>King ${h.parents[0].name} &amp; Queen ${h.parents[1].name}</p></div>
 ${field('actor','Acting as','<select id="actor">'+options(members,p.id,x=>s.label(x)+' · '+s.house(x.home).name)+'</select>')}</div>
 ${r?`<div class="pending"><h3>${r.description}</h3><p>${s.label(r.by)} requested this decision. ${s.label(r.by===p?partner:p)} must approve and pay 0.0001 test ETH in gas.</p>
 ${p===r.by?btn('switch','Switch to '+s.label(partner)):btn('approve','Approve & pay gas')} ${btn('cancel',p===r.by?'Withdraw request':'Decline request',true)}</div>`:''}
 <div class="accounts"><div class="panel"><h3>Household treasury</h3><div class="balance">${s.money(h.balance)} ETH</div>
 <small>${h.tokens} GRAIN · ${h.art.length} Harvest NFTs</small>
 <p>${s.label(p)}’s personal wallet holds ${s.money(p.balance)} test ETH.</p>
 <form data-op="deposit">${amount('deposit','Personal contribution in ETH','0.25')}<div class="row"><button>Fund House ${h.name}</button></div></form>
 </div>
 <div class="panel"><h3>Joint decisions</h3><p>Either parent can ask. Only the other can approve.</p>
 ${r?'<small>Resolve the open request before starting another.</small>':`<form data-op="request">
 ${field('kind','Action','<select id="kind">'+Object.entries(choices).map(([v,l])=>'<option value="'+v+'" '+(v===kind?'selected':'')+'>'+l+'</option>').join('')+'</select>')}
 ${controls}
 ${kind==='gift'&&!others.length?'':(kind==='nft'?'':amount('value',kind==='gift'?'Gift in ETH':'Whole GRAIN tokens',kind==='gift'?'0.05':'5'))+'<div class="row"><button>Send request</button></div>'}
 </form>`}
 <small>Simulated trades · Approver pays 0.0001 test ETH gas.</small></div></div>`
}
function render(){
 village();invitation();wallet()
 $('fees').textContent='Parish fees · '+s.money(s.fees)+' test ETH'
 $('history').innerHTML=s.log.map(line=>'<li>'+line+'</li>').join('')
 $('contracts').innerHTML='<code>Parish · '+s.parish+'</code>'+s.houses.map(h=>'<code>House '+h.name+' · '+h.vault+'</code>').join('')
}
const focusSection=id=>$(id).scrollIntoView({block:'center'})
function placeNotice(op){
 const notice=$('notice')
 const section=['create','accept'].includes(op)?'names':['decline','propose'].includes(op)?'invite':'wallet'
 $(section).append(notice)
}
async function act(event,form){
 if(busy)return
 busy=true
 try{
  await s.run(event);events.push(event)
  if(event.op==='create')shuffle(s.people.at(-1))
  if(event.op==='accept'){active=event.id;target=undefined;kind='gift'}
  save();form?.reset()
  if(event.op==='create'){
    const prev=[$('suitor')?.value,$('bride')?.value,$('surname')?.value]
    render()
    if($('surname')){
      $('surname').value=prev[2]||''
      if(event.role===1&&prev[1])$('bride').value=prev[1]
      if(event.role===2&&prev[0])$('suitor').value=prev[0]
    }
  }else render()
  placeNotice(event.op);notify(s.log[0])
  if(event.op==='accept'){$('homes').scrollTo(0,0);focusSection('village')}
  if(['request','approve','cancel'].includes(event.op))focusSection('wallet')
 }catch(e){placeNotice(event.op);notify(e.message,true);$('notice').scrollIntoView({block:'nearest'})}finally{busy=false}
}
document.addEventListener('submit',e=>{
 e.preventDefault()
 const form=e.target,op=form.dataset.op
 if(op==='create')return act({op,role:Number(form.dataset.role),text:form.querySelector('input').value},form)
 if(op==='propose')return act({op,id:+$('suitor').value,other:+$('bride').value,text:$('surname').value})
 if(op==='deposit')return act({op,id:active,value:$('deposit').value})
 if(op==='request')return act({op,id:active,kind,target:Number($('target')?.value)||null,value:$('value')?.value||'1'})
})
document.addEventListener('change',e=>{
 if(e.target.id==='actor'){active=+e.target.value;target=undefined;village();wallet();save()}
 if(e.target.id==='kind'){kind=e.target.value;wallet();$('kind').focus()}
 if(e.target.id==='target')target=+e.target.value
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||busy)return
 if(b.id==='reset'){
  if(confirm('Clear every person, House and payment in this test village?')){
    try{sessionStorage.removeItem(key)}catch{}
    location.reload()
  }
  return
 }
 if(b.dataset.home){
  const id=+b.dataset.home
  if(s.person(active).home===id){wallet();focusSection('wallet');$('deposit').focus({preventScroll:true})}
  else{kind='gift';target=id;wallet();focusSection('wallet');if($('value'))$('value').focus({preventScroll:true});else {placeNotice('request');notify('Resolve the pending request first.')}}
  return
 }
 const op=b.dataset.action
 if(op==='shuffle'){shuffle();village()}
 if(op==='accept'||op==='decline')act({op,id:s.offer.q.id})
 if(op==='approve'||op==='cancel')act({op,id:active})
 if(op==='switch'){active=s.house(s.person(active).home).parents.find(x=>x.id!==active).id;wallet();save()}
})
async function init(){
 s=await start()
 let state
 try{state=JSON.parse(sessionStorage.getItem(key))}catch{}
 if(state){
  for(const event of state.events){await s.run(event);events.push(event)}
  active=state.active
 }
 shuffle();render();$('names').disabled=false
}
init().catch(()=>{$('count').textContent='Could not open this village. Choose Start over to reset.'})
