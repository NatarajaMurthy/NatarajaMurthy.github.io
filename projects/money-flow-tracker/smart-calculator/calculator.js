/* MFT Smart Calculator: dependency-free, bounded deterministic arithmetic. */
(function(root,factory){
  const engine=factory();
  if(typeof module==='object' && module.exports) module.exports=engine;
  else root.MFTCalculator=engine;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const MAX_PAISE=100000000000n; // ₹1 billion
  const MAX_PEOPLE=1000n, MAX_MONTHS=1200n;
  class InputError extends Error {}
  const fail=(message)=>{throw new InputError(message);};
  function money(value,name='Amount',allowZero=false){
    if(typeof value!=='string') fail(name+' must be entered as rupees.');
    let input=value.trim().replace(/^(?:₹|INR\s*|Rs\.?\s*)/i,'').trim();
    if(input.length>20 || !/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d{1,2})?$/.test(input))
      fail(name+' must be a number in rupees with at most two decimal places (e.g. 2,450.50).');
    const [whole,fraction='']=input.replace(/,/g,'').split('.');
    const result=BigInt(whole)*100n+BigInt(fraction.padEnd(2,'0')||'0');
    if(result>MAX_PAISE) fail(name+' is above the ₹100 crore calculator limit.');
    if(!allowZero && result===0n) fail(name+' must be greater than zero.');
    return result;
  }
  function count(value,name,max){
    if(typeof value!=='string' || !/^[0-9]{1,4}$/.test(value.trim())) fail(name+' must be a whole number.');
    const n=BigInt(value.trim());
    if(n<=0n||n>max) fail(name+' must be between 1 and '+max+'.');
    return n;
  }
  function format(p){
    if(typeof p!=='bigint'||p<0n) fail('Internal amount invalid.');
    const integer=(p/100n).toString(), decimal=(p%100n).toString().padStart(2,'0');
    const tail=integer.slice(-3), head=integer.slice(0,-3);
    const grouped=head?head.replace(/\B(?=(\d{2})+(?!\d))/g,',')+','+tail:tail;
    return '₹'+grouped+'.'+decimal;
  }
  function ceilDiv(a,b){return (a+b-1n)/b;}
  function result(mode,headline,rows,explanation,assumptions){
    return {mode,headline,rows,explanation,assumptions};
  }
  function calculate(mode,fields){
    const f=fields||{};
    if(mode==='split'){
      const total=money(f.amount,'Bill total'), people=count(f.people,'People',MAX_PEOPLE);
      const base=total/people, extra=total%people;
      let rows=[];
      if(extra>0n){rows.push({label:extra+' '+(extra===1n?'person':'people')+' pay',value:format(base+1n),paise:base+1n,count:extra});}
      if(people-extra>0n){rows.push({label:(people-extra)+' '+(people-extra===1n?'person':'people')+' pay',value:format(base),paise:base,count:people-extra});}
      rows.push({label:'Total',value:format(total),paise:total});
      return result(mode,extra===0n?format(base)+' each':'Equal split with exact paise',rows,
        extra===0n?'Divide total paise by the number of people. No remainder; everyone pays the same amount.':'Divide total paise by the number of people. The first '+extra+' '+(extra===1n?'person pays':'people pay')+' one paise more; everyone else pays the base amount.',
        'No extra fees or tips added. Choose a consistent order for the remainder.');
    }
    if(mode==='budget'){
      const total=money(f.income,'Monthly take-home income');
      const parts=[{label:'Needs (50%)',weight:50n},{label:'Wants (30%)',weight:30n},{label:'Savings (20%)',weight:20n}];
      const amounts=parts.map(x=>total*x.weight/100n);
      let remainder=total-amounts.reduce((a,b)=>a+b,0n);
      const priority=parts.map((v,i)=>({i,rem:total*v.weight%100n})).sort((a,b)=>a.rem>b.rem?-1:a.rem<b.rem?1:a.i-b.i);
      for(let i=0;remainder>0n;i++,remainder--)amounts[priority[i].i]++;
      return result(mode,'50 / 30 / 20 illustration',parts.map((p,i)=>({label:p.label,value:format(amounts[i]),paise:amounts[i]})),
        format(total)+' × 50%, 30%, and 20%. Any leftover paise go to the largest fractional remainder; ties follow needs, wants, savings.',
        'Example framework, not a personal recommendation. Use take-home income and adjust for your essential commitments.');
    }
    if(mode==='bills'||mode==='savings'){
      const goal=money(f.goal,mode==='bills'?'Bill total':'Savings goal'), saved=money(f.saved||'0','Already saved',true);
      if(saved>goal)fail('Already saved cannot exceed the target.');
      const remaining=goal-saved;
      if(mode==='bills'){
        const months=count(f.months,'Months until bill',MAX_MONTHS);
        const monthly=ceilDiv(remaining,months);
        return result(mode,format(monthly)+' per month',[{label:'Bill amount',value:format(goal),paise:goal},{label:'Already saved',value:format(saved),paise:saved},{label:'Remaining',value:format(remaining),paise:remaining},{label:'Time available',value:months+' months'},{label:'Monthly set-aside (up to)',value:format(monthly),paise:monthly}],
          format(remaining)+' ÷ '+months+' months, rounded upward to the nearest paise. Stop once the target is reached; the last deposit may be smaller.',
          'No interest, fees or new spending assumed. A deadline of 12 months is used only in the annual-bill example or when entered.');
      }
      const perMonth=money(f.monthly,'Monthly savings');
      const months=ceilDiv(remaining,perMonth);
      if(months>MAX_MONTHS) fail('That goal would take more than 1,200 months. Enter a larger monthly amount or a smaller goal.');
      return result(mode,months===0n?'Goal already reached':months+' '+(months===1n?'month':'months'),
        [{label:'Savings goal',value:format(goal),paise:goal},{label:'Already saved',value:format(saved),paise:saved},{label:'Remaining',value:format(remaining),paise:remaining},{label:'Monthly contribution',value:format(perMonth),paise:perMonth},{label:'Final contribution',value:format(remaining===0n?0n:remaining-(months-1n)*perMonth)}],
        format(remaining)+' ÷ '+format(perMonth)+', rounded upward to a whole month. The final contribution may be smaller.',
        'No interest, market returns, fees or missed contributions assumed.');
    }
    fail('Choose one of the four calculators.');
  }
  // Strict, anchored patterns; unsupported prose is deliberately not interpreted.
  const A='(?:₹\\s*|inr\\s*|rs\\.?\\s*)?([0-9][0-9,]*(?:\\.[0-9]{1,2})?)';
  const C='([0-9]{1,4})';
  const rules=[
    {re:new RegExp('^split\\s+'+A+'\\s+(?:across|among|between)\\s+'+C+'(?:\\s+people)?$','i'),mode:'split',fields:m=>({amount:m[1],people:m[2]})},
    {re:new RegExp('^(?:50/30/20\\s+budget\\s+(?:for\\s+)?|budget\\s+)'+A+'(?:\\s+(?:monthly|income))?$','i'),mode:'budget',fields:m=>({income:m[1]})},
    {re:new RegExp('^(?:annual\\s+bills?|annual\\s+bill\\s+of)\\s+'+A+'$','i'),mode:'bills',fields:m=>({goal:m[1],months:'12',saved:'0'})},
    {re:new RegExp('^bill\\s+'+A+'\\s+in\\s+'+C+'\\s+months?(?:\\s+with\\s+'+A+'\\s+saved)?$','i'),mode:'bills',fields:m=>({goal:m[1],months:m[2],saved:m[3]||'0'})},
    {re:new RegExp('^(?:save|savings goal)\\s+'+A+'\\s+(?:at|/|with)\\s+'+A+'\\s+(?:monthly|per month)(?:\\s+with\\s+'+A+'\\s+saved)?$','i'),mode:'savings',fields:m=>({goal:m[1],monthly:m[2],saved:m[3]||'0'})}
  ];
  function parse(text){
    if(typeof text!=='string'||text.length>200)fail('Enter a short question (up to 200 characters).');
    const q=text.trim().replace(/\?$/,'').trim();
    if(!q)fail('Enter a question or use the guided calculator below.');
    if(new RegExp('^(?:annual\\s+bills?|annual\\s+bill\\s+of)\\s+'+A+'\\s+(?:monthly|per\\s+month)$','i').test(q))
      fail('Enter the total bill amount for the year, e.g. Annual bills ₹57,600, or enter a bill amount and deadline, e.g. Bill ₹57,600 in 12 months.');
    const matches=rules.map(r=>({r,m:r.re.exec(q)})).filter(x=>x.m);
    if(matches.length!==1)fail('I could not identify one complete calculation. Choose a calculator below, or try one of the examples.');
    const {r,m}=matches[0],fields=r.fields(m);
    const output=calculate(r.mode,fields);
    return {mode:r.mode,fields,output};
  }
  return Object.freeze({money,count,format,calculate,parse,InputError});
});
