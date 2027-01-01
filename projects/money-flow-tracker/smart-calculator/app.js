(function(){
  'use strict';
  const engine=window.MFTCalculator;
  const modes={
    split:{title:'Split a bill',note:'Divide a shared bill into exact rupee and paise amounts.',fields:[['amount','Bill total (₹)','2450'],['people','Number of people','3','numeric']]},
    budget:{title:'Plan a monthly budget',note:'Try the illustrative 50/30/20 framework with your take-home income.',fields:[['income','Monthly take-home income (₹)','30000']]},
    bills:{title:'Prepare for a future bill',note:'Set aside a monthly amount before a known deadline.',fields:[['goal','Total bill amount (₹)','57600'],['months','Months until bill is due','12','numeric'],['saved','Already saved (₹), optional','0']]},
    savings:{title:'Reach a savings goal',note:'Estimate how many monthly contributions are needed without interest.',fields:[['goal','Target amount (₹)','50000'],['monthly','Monthly contribution (₹)','4000'],['saved','Already saved (₹), optional','0']]}
  };
  const $=id=>document.getElementById(id);
  const form=$('guided'),fieldbox=$('fields'),result=$('result'),section=$('guided-section');
  let active='split',values={};
  function element(tag,text,className){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e;}
  function clearResult(){$('output').replaceChildren(element('p','Your result will appear here, with exact amounts and a short explanation.','muted'));$('status').textContent='';}
  function select(mode,fields,showResult=false){
    active=mode;
    $('mode').value=mode;
    $('guided-title').textContent=modes[mode].title;
    $('guided-note').textContent=modes[mode].note;
    fieldbox.replaceChildren();
    values=fields||{};
    for(const [key,label,example,inputmode='decimal'] of modes[mode].fields){
      const wrapper=element('div',undefined,'field'),lbl=element('label',label),inp=document.createElement('input');
      lbl.htmlFor='input-'+key;inp.id=lbl.htmlFor;inp.name=key;inp.inputMode=inputmode;inp.type='text';
      inp.maxLength=20;inp.autocomplete='off';inp.spellcheck=false;inp.placeholder=example;inp.value=values[key]||'';
      if(key!=='saved')inp.required=true;
      const help=element('small',key==='saved'?'Leave blank if you have not saved anything.':'Example: '+example);
      help.id='hint-'+key;inp.setAttribute('aria-describedby',help.id);
      wrapper.append(lbl,inp,help);fieldbox.append(wrapper);
    }
    if(!showResult){clearErrors();clearResult();}
    else clearErrors();
  }
  function clearErrors(){$('error').textContent='';$('guided-error').textContent='';}
  function error(msg,where='error'){
    clearErrors();clearResult();$(where).textContent=msg;
  }
  function render(r){
    clearErrors();
    const out=$('output');out.replaceChildren();
    out.append(element('p',r.headline,'big-value'));
    const dl=element('dl',undefined,'breakdown');
    for(const row of r.rows){const pair=element('div',undefined,'pair');pair.append(element('dt',row.label),element('dd',row.value));dl.append(pair);}
    out.append(dl,element('h3','How it works'),element('p',r.explanation),element('p',r.assumptions,'assumptions'));
    result.hidden=false;$('status').textContent='Calculation complete. '+r.headline;
    result.focus({preventScroll:true});
    // Reveal the completed result immediately after explicit calculation only.
    result.scrollIntoView({block:'start',behavior:'instant'});
  }
  $('query-form').addEventListener('submit',e=>{
    e.preventDefault();
    try{const p=engine.parse($('query').value);select(p.mode,p.fields,true);render(p.output);}
    catch(err){error(err instanceof engine.InputError?err.message:'Unable to calculate. Check the values.');}
  });
  $('examples').addEventListener('click',e=>{
    if(e.target.matches('button[data-example]')){$('query').value=e.target.dataset.example;$('query-form').requestSubmit();}
  });
  $('mode').addEventListener('change',e=>select(e.target.value));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const fields=Object.fromEntries(new FormData(form));
    try{render(engine.calculate(active,fields));}
    catch(err){error(err instanceof engine.InputError?err.message:'Unable to calculate. Check the values.','guided-error');}
  });
  section.addEventListener('input',()=>{clearErrors();clearResult();});
  $('clear').addEventListener('click',()=>{$('query').value='';clearErrors();select('split');$('query').focus();});
  $('query').addEventListener('input',()=>{clearErrors();clearResult();});
  select('split');
})();
