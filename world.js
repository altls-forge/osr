// Only the explorer's selected session is rendered. No unrevealed tile is a page asset.
(() => {
  'use strict';
  const sessionName = id => id === 0 ? 'Departure' : 'Session ' + id;
  const fold = s => s.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/^the\s+/,'');
  const validHex = id => typeof id === 'string' && /^[A-Z]{1,2}[1-9]\d?$/.test(id);
  const validPoint = p => Array.isArray(p) && p.length===2 && p.every(Number.isFinite);
  const numberOf = e => {
    const found=(e.sourceTitle||e.title).match(/^session\s+(\d+)\b/i);
    return found ? Number(found[1]) : null;
  };

  function checkAtlas(data) {
    const invalid = () => { throw Error('Invalid map'); };
    if (!data || data.schema!==1 || !data.tiles || !Array.isArray(data.sessions)) invalid();
    const ids = new Set(), checked = new Set();
    for (const s of data.sessions) {
      if (!s || !Number.isSafeInteger(s.session) || s.session<0 || ids.has(s.session) ||
          !Number.isSafeInteger(s.day) || s.day<1 || !Number.isInteger(s.watch) || s.watch<1 || s.watch>6 ||
          typeof s.date!=='string' || !Array.isArray(s.open) || !Array.isArray(s.places) || !s.open.length) invalid();
      ids.add(s.session);
      const visible = new Set(s.open);
      if (visible.size!==s.open.length || !visible.has(s.here) || (s.camp && !visible.has(s.camp))) invalid();
      for (const p of s.places) {
        if (!p || !visible.has(p.hex) || typeof p.name!=='string' || typeof p.entry!=='string') invalid();
      }
      for (const id of s.open) {
        if (checked.has(id)) continue;
        const t=data.tiles[id];
        if (!validHex(id) || !t || ![t.x,t.y,t.w,t.h].every(Number.isFinite) || t.w<=0 || t.h<=0 ||
            !validPoint(t.pin) || !Array.isArray(t.path) || t.path.length<6 || t.path.length%2 ||
            !t.path.every(Number.isFinite) || typeof t.art!=='string' ||
            !/^data:image\/(?:webp|png);base64,[a-z0-9+/]+=*$/i.test(t.art)) invalid();
        checked.add(id);
      }
    }
    return {...data,sessions:[...data.sessions].sort((a,b)=>a.session-b.session)};
  }

  function choose(sessions,hash) {
    if (hash.startsWith('#place-')) {
      let entry;
      try { entry=decodeURIComponent(hash.slice(7)); } catch { entry=''; }
      for (let index=sessions.length-1;entry && index>=0;index--) {
        const hit=sessions[index].places.find(p=>p.entry===entry);
        if(hit)return {index,hex:hit.hex};
      }
      return sessions.length?{index:sessions.length-1,hex:'',unmarked:true}:null;
    }
    const bySession = /^#session-(\d+)(?:-([A-Z]{1,2}\d+))?$/i.exec(hash);
    const byHex = /^#hex-([A-Z]{1,2}\d+)$/i.exec(hash);
    const index=bySession ? sessions.findIndex(s=>s.session===Number(bySession[1])) : sessions.length-1;
    if (index<0) return null;
    const hex = (bySession?.[2] || byHex?.[1] || '').toUpperCase();
    return {index, hex:sessions[index].open.includes(hex)?hex:'', unavailable:!!hex&&!sessions[index].open.includes(hex)};
  }

  function references(session, records, latest) {
    const {session:id, places} = session;
    // Unnumbered journal notes are safe on the latest view only. An explicit
    // location link on an older saved map is allowed if its name still matches.
    const mapped = places.map(p=>{
      const hit=records.find(e=>e.kind==='place' && e.id===p.entry &&
        fold(e.title)===fold(p.name) && (numberOf(e)===null || numberOf(e)<=id));
      return {...p,entry:hit?.id||''};
    });
    const known = new Set(mapped.map(p=>fold(p.name)));
    const other = [];
    if (id>0) for (const row of records) {
      const n=numberOf(row);
      if (row.kind!=='place' || (n===null?!latest:n>id) || known.has(fold(row.title))) continue;
      known.add(fold(row.title));
      other.push(row);
    }
    const recap=id>0 ? records.find(e=>e.kind==='recap' && numberOf(e)===id) : undefined;
    return {mapped,other,recap};
  }

  function chartBounds(tiles,open) {
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for (const id of open) {
      const {x,y,w,h}=tiles[id];
      left=Math.min(left,x);top=Math.min(top,y);
      right=Math.max(right,x+w);bottom=Math.max(bottom,y+h);
    }
    return {left,top,right,bottom,w:right-left,h:bottom-top};
  }

  if (typeof module!=='undefined' && module.exports) {
    module.exports={checkAtlas,choose,references,chartBounds};
    return;
  }

  const svg=$('#terrain'), land=$('#land'), symbols=$('#symbols'), selector=$('#expedition');
  let atlas, records=[], current, selected='', mapped=[], newly=[], bounds, lastPosition=-1;
  let scale=1, fitScale=1, tx=0, ty=0, width=0, height=0, initial=true;
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  const journalUrl=id=>'index.html#entry-'+encodeURIComponent(id);
  const hidden=(id,flag)=>{ $(id).hidden=flag; };
  const set=(id,s)=>{ $(id).textContent=s; };
  const pin='<path d="M0 15C-3 10-13 2-13-6a13 13 0 1 1 26 0C13 2 3 10 0 15Z" fill="#a62b20" stroke="#fff8e9" stroke-width="2.4"/><circle cy="-6" r="4.5" fill="#fff8e9"/>';
  const tent='<path d="M-15 11 0-13 15 11Z" fill="#15574d" stroke="#fff8e9" stroke-width="2.4" stroke-linejoin="round"/><path d="M-5 10 0 0 5 10Z" fill="#fff8e9"/>';
  const town='<path d="m0-8 8 8-8 8-8-8Z" fill="#3e3026" stroke="#fffaeb" stroke-width="2"/>';
  function drawSymbols() {
    const {here,camp}=current;
    const shared=here===camp;
    function marker(hex,shape,offset=0,label='') {
      const [x,y]=atlas.tiles[hex].pin, small=scale<.75 ? .8 : 1;
      return `<g transform="translate(${tx+x*scale} ${ty+y*scale})">
        <g class="pin" transform="scale(${small}) translate(${offset} 0)">${shape}</g>
        ${label?`<text y="${shape===town?22:29}">${esc(label)}</text>`:''}</g>`;
    }
    // Suppress labels under neighbouring markers and at the viewport edges.
    const points=[...new Set([here,camp,...mapped.map(p=>p.hex)].filter(Boolean))];
    const labels=[];
    function label(hex) {
      const place=mapped.find(p=>p.hex===hex);
      if(!place || scale<.8)return '';
      const [px,py]=atlas.tiles[hex].pin;
      const x=tx+px*scale,y=ty+py*scale+23,half=place.name.length*3.65;
      if(x-half<9 || x+half>width-9 || y<12 || y>height-17)return '';
      for(const [a,b,c] of labels) if(Math.abs(y-b)<18 && Math.abs(x-a)<half+c+6)return '';
      for(const id of points) {
        if(id===hex) continue;
        const [u,v]=atlas.tiles[id].pin;
        if(Math.abs(u*scale+tx-x)<half+16 && Math.abs(v*scale+ty-y)<26)return '';
      }
      labels.push([x,y,half]);
      return place.name;
    }
    const main=marker(here,pin,shared?-11:0,label(here));
    const campPin=camp ? marker(camp,tent,shared?11:0,shared?'':label(camp)) : '';
    symbols.innerHTML=points.filter(id=>id!==here&&id!==camp).map(id=>marker(id,town,0,label(id))).join('')+campPin+main;
  }
  function paint() {
    // Keep at least one edge of the discoveries within reach while allowing
    // every hex (including a border hex) to sit in the center of the viewport.
    tx=clamp(tx,width/2-bounds.right*scale,width/2-bounds.left*scale);
    ty=clamp(ty,height/2-bounds.bottom*scale,height/2-bounds.top*scale);
    land.setAttribute('transform',`translate(${tx} ${ty}) scale(${scale})`);
    const fog=$('#fog');
    fog.setAttribute('patternTransform',`translate(${tx+fogX*scale} ${ty+fogY*scale}) scale(${scale})`);
    const max=Math.max(fitScale*2,5);
    $('#zoom-out').disabled=scale<=fitScale*.75+.0001;
    $('#zoom-in').disabled=scale>=max-.0001;
    const ruler=77.688*scale;
    const span=ruler>width*.32 ? .25 : ruler>width*.18 ? .5 : 1;
    $('#scale').innerHTML=`<span style="width:${ruler*span}px"></span>${2*span} ${span===.5?'mile':'miles'}`;
    // Keep the compass clear of the party and discovered terrain, even when panning.
    const rose=$('.windrose');
    if (rose && rose.style) {
      const occupied=side=>current.open.some(id=>{
        const t=atlas.tiles[id], x=tx+t.x*scale, y=ty+t.y*scale;
        return y<105 && y+t.h*scale>0 && (side==='right' ? x<width && x+t.w*scale>width-92 : x<92 && x+t.w*scale>0);
      });
      const left=occupied('right');
      rose.style.right=left?'auto':'';
      rose.style.left=left?'14px':'';
      rose.style.visibility=left && occupied('left')?'hidden':'';
    }
    drawSymbols();
  }
  function zoom(factor,atX=width/2,atY=height/2,fromX=atX,fromY=atY) {
    const next=clamp(scale*factor,fitScale*.75,Math.max(fitScale*2,5));
    tx=atX-(fromX-tx)*next/scale;
    ty=atY-(fromY-ty)*next/scale;
    scale=next;
    paint();
  }
  function fit() {
    scale=fitScale;
    tx=(width-(bounds.left+bounds.right)*scale)/2;
    ty=(height-(bounds.top+bounds.bottom)*scale)/2;
    paint();
  }
  function measure(reset=false) {
    if(!current)return;
    const previous=fitScale, oldWidth=width, oldHeight=height;
    width=svg.clientWidth;height=svg.clientHeight;
    if(!width||!height)return;
    fitScale=Math.min((width-36)/bounds.w,(height-56)/bounds.h,3);
    if (reset || !oldWidth || !oldHeight || Math.abs(scale-previous)<.001 && !selected) fit();
    else zoom(fitScale/previous,width/2,height/2,oldWidth/2,oldHeight/2);
  }
  function focus(hex,write=true) {
    if(!current.open.includes(hex))return;
    const [x,y]=atlas.tiles[hex].pin;
    scale=Math.max(1.3,scale,fitScale*1.22);
    tx=width/2-x*scale;ty=height/2-y*scale;
    select(hex);
    paint();
    if(write)history.replaceState(null,'','#session-'+current.session+'-'+hex);
  }
  function select(hex) {
    selected=hex;
    for(const cell of all('[data-hex]',land))cell.classList.toggle('selected',cell.dataset.hex===hex);
    for(const b of all('[data-locate]'))b.setAttribute('aria-pressed',String(b.dataset.locate===hex));
    hover(hex);
  }
  function hover(id) {
    const text=id ? [id,mapped.find(p=>p.hex===id)?.name].filter(Boolean).join(' · ') : '';
    set('#hover-hex',text);
    hidden('#hover-hex',!text);
  }

  let fogX=0,fogY=0;
  function drawMap() {
    const art=[], areas=[], edges=new Map();
    // Draw the ink at its native coordinates. The repeating empty grid is
    // anchored to a normal hex so it joins the exposed borders exactly.
    let origin=false;
    for (const id of current.open) {
      const t=atlas.tiles[id];
      const points=[];
      for (let i=0;i<t.path.length;i+=2) points.push([t.path[i],t.path[i+1]]);
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      if(!origin && Math.abs(Math.max(...xs)-Math.min(...xs)-89.996)<.1 && Math.abs(Math.max(...ys)-Math.min(...ys)-77.688)<.1) {
        fogX=(Math.max(...xs)+Math.min(...xs))/2;
        fogY=Math.min(...ys);
        origin=true;
      }
      for(let i=0;i<points.length;i++) {
        const pair=[points[i].join(' '),points[(i+1)%points.length].join(' ')].sort();
        const key=pair.join('L');
        if(edges.has(key))edges.delete(key);else edges.set(key,'M'+key);
      }
      art.push(`<image x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" preserveAspectRatio="none" href="${t.art}"/>`);
      const place=mapped.find(p=>p.hex===id && p.entry);
      const description = [id,place?.name,current.here===id?'Party':'',current.camp===id?'Camp':''].filter(Boolean).join(' · ');
      const path=`<path data-hex="${id}" class="${newly.includes(id)?'gained':''}" d="M${t.path.join(' ')}Z"><title>${esc(description)}</title></path>`;
      areas.push(place ? `<a href="${esc(journalUrl(place.entry))}" aria-label="Read about ${esc(place.name)}, ${id}">${path}</a>` : path);
    }
    land.innerHTML=`<g pointer-events="none" class="chart-paint">${art.join('')}</g><path class="uncharted-edge" d="${[...edges.values()].join('')}"/>${areas.join('')}`;
    svg.classList.remove('show-gains');
    $('#discoveries').setAttribute('aria-pressed','false');
    select('');
    measure(true);
  }

  function update(hash=location.hash) {
    if (!atlas?.sessions.length)return;
    const frames=atlas.sessions;
    const choice=choose(frames,hash);
    if(!choice) {
      // Do not silently display a more recent party position in a broken old link.
      hidden('#atlas',true);
      notice('That expedition is unavailable.',true);
      selector.value='';
      $('#latest').disabled=false;
      $('#earlier').disabled=$('#later').disabled=true;
      return;
    }
    const {index,hex,unavailable,unmarked}=choice;
    hidden('#atlas',false);
    notice(unmarked?'That place has no marked hex yet. Showing the latest expedition.':
      unavailable?'That hex was not recorded in this expedition.':'');
    lastPosition=index;
    current=frames[index];
    const latest=index===frames.length-1;
    const {session,day,watch,here,camp,open,date}=current;
    const refs=references(current,records,latest);
    mapped=refs.mapped;
    const prev=new Set(frames[index-1]?.open);
    newly=index?open.filter(id=>!prev.has(id)):[];
    bounds=chartBounds(atlas.tiles,open);
    selector.value=String(session);
    $('#earlier').disabled=index===0;$('#later').disabled=latest;$('#latest').disabled=latest;
    set('#party-hex',here);
    hidden('#camp',!camp);set('#camp-hex',camp||'');
    set('#hex-total',open.length+' discovered '+(open.length===1?'hex':'hexes'));
    hidden('#discoveries',!newly.length);
    set('#discoveries','Highlight '+newly.length+' new '+(newly.length===1?'hex':'hexes'));
    set('#selected-session',sessionName(session)+(latest?' · Latest':''));
    const chapter=refs.recap?.title.replace(/^session\s+\d+\s*[—–·:-]\s*/i,'');
    const at=mapped.find(p=>p.hex===here)?.name;
    set('#expedition-title',chapter||at||(session===0?'Setting out':'Expedition record'));
    set('#map-date',date);
    set('#map-clock',`Day ${day} · Watch ${watch}`);
    const link=$('#chronicle-link');
    link.hidden=!refs.recap;
    if(refs.recap)link.href=journalUrl(refs.recap.id);
    else link.removeAttribute('href');
    $('#discovered').innerHTML=mapped.map(p=>{
      const name=p.entry?`<a href="${esc(journalUrl(p.entry))}">${esc(p.name)}</a>`:`<span>${esc(p.name)}</span>`;
      return `<div class="place-row">${name}<button data-locate="${p.hex}" aria-label="Locate ${esc(p.name)} at ${p.hex}" title="Center on ${esc(p.name)}">${p.hex} ${icon('next',13)}</button></div>`;
    }).join('')||'<p class="small">No places were marked on this map.</p>';
    hidden('#unmapped',!refs.other.length);
    $('#references').innerHTML=refs.other.map(e=>`<a class="journal-place" href="${esc(journalUrl(e.id))}">${esc(e.title)} ${icon('next',15)}</a>`).join('');
    drawMap();
    if(hex)focus(hex,false);
  }

  // The pointer coordinates are in screen pixels. A pinch keeps the midpoint
  // under the fingers while a wheel zoom keeps the cursor's map point fixed.
  const pointers=new Map();
  let moved=false, startPoint=null;
  const midpoint=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function local(e) {
    const box=svg.getBoundingClientRect();
    return [e.clientX-box.left,e.clientY-box.top];
  }
  svg.addEventListener('pointerdown',e=>{
    if(e.button!==0 || pointers.size>=2)return;
    if(!pointers.size){moved=false;startPoint=local(e);}
    else moved=true;
    pointers.set(e.pointerId,local(e));
    // Keep the original SVG anchor as the click target for a stationary tap.
    e.target.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)) {
      if(!pointers.size && e.pointerType==='mouse')hover(e.target.dataset.hex||selected);
      return;
    }
    const before=[...pointers.values()];
    const next=local(e);
    if(!moved && distance(startPoint,next)<5)return;
    moved=true;
    svg.classList.add('dragging');
    pointers.set(e.pointerId,next);
    const after=[...pointers.values()];
    if(after.length===2) {
      const ratio=distance(...after)/Math.max(1,distance(...before));
      zoom(ratio,...midpoint(...after),...midpoint(...before));
    } else zoom(1,...next,...before[0]);
  });
  function release(e) {
    pointers.delete(e.pointerId);
    if(!pointers.size)svg.classList.remove('dragging');
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,release);
  svg.addEventListener('pointerleave',()=>hover(selected));
  svg.addEventListener('click',e=>{
    if(moved&&e.detail){e.preventDefault();return;}
    if(!e.target.closest('a'))select(e.target.dataset.hex||'');
  });
  svg.addEventListener('wheel',e=>{
    e.preventDefault();
    zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?18:1),-250,250)*.002),...local(e));
  },{passive:false});
  svg.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const actions={ArrowRight:()=>{tx-=55;paint();},ArrowLeft:()=>{tx+=55;paint();},
      ArrowDown:()=>{ty-=55;paint();},ArrowUp:()=>{ty+=55;paint();},
      Home:()=>$('#fit').click(),'+':()=>zoom(1.3),'=':()=>zoom(1.3),'-':()=>zoom(1/1.3)};
    if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]();}
  });
  $('#zoom-in').onclick=()=>zoom(1.3);
  $('#zoom-out').onclick=()=>zoom(1/1.3);
  $('#fit').onclick=()=>{
    select('');fit();
    if(location.hash.startsWith('#place-')||/-([A-Z]{1,2})\d+$/i.test(location.hash))history.replaceState(null,'','#session-'+current.session);
  };
  $('#party').onclick=()=>focus(current.here);
  $('#camp').onclick=()=>focus(current.camp);
  $('#discovered').onclick=e=>{
    const b=e.target.closest('button[data-locate]');
    if(b){focus(b.dataset.locate);svg.scrollIntoView({block:'nearest'});}
  };
  $('#discoveries').onclick=e=>{
    const show=svg.classList.toggle('show-gains');
    e.currentTarget.setAttribute('aria-pressed',String(show));
    set('#discoveries',(show?'Clear highlight':'Highlight '+newly.length+' new '+(newly.length===1?'hex':'hexes')));
  };
  selector.onchange=()=>{location.hash='session-'+selector.value;};
  $('#earlier').onclick=()=>{location.hash='session-'+atlas.sessions[lastPosition-1].session;};
  $('#later').onclick=()=>{location.hash='session-'+atlas.sessions[lastPosition+1].session;};
  $('#latest').onclick=()=>{location.hash='latest';};
  window.addEventListener('hashchange',()=>{if(!['#mast','#main'].includes(location.hash))update();});
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>measure()).observe(svg);
  else window.addEventListener('resize',()=>measure());

  function notice(message,retry=false) {
    const box=$('#map-notice');
    box.hidden=!message;
    box.textContent=message;
    if(retry) {
      const button=document.createElement('button');
      button.className='link';button.textContent='Retry';button.onclick=()=>load(true);
      box.append(button);
    }
  }
  async function fetchJSON(path) {
    const response=await fetch(path,{cache:'no-cache',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(18000):undefined});
    if(!response.ok)throw Error('Unavailable');
    return response.json();
  }
  let loading=false;
  async function load(force=false) {
    if(loading || document.hidden)return;
    if(location.protocol==='file:'){notice('Open the online player site to view the latest map.');return;}
    loading=true;
    try {
      const [snapshot,journal]=await Promise.all([fetchJSON('atlas.json'),fetchJSON('journal.json').catch(()=>null)]);
      const data=checkAtlas(snapshot);
      if(!data.sessions.length){notice('The first expedition has not been published yet.',true);return;}
      let notes=[];
      if(journal?.schema===1 && Array.isArray(journal.entries)){
        notes=JournalFormat.records(journal.entries.filter(e=>e && ['recap','place'].includes(e.kind) &&
          [e.title,e.id,e.status,e.body].every(v=>typeof v==='string')));
      }
      if(!force && !initial && JSON.stringify(atlas.sessions)===JSON.stringify(data.sessions) &&
          JSON.stringify(notes)===JSON.stringify(records))return;
      atlas=data;records=notes;
      selector.innerHTML=data.sessions.map(s=>`<option value="${s.session}">${sessionName(s.session)}</option>`).join('');
      hidden('#history',false);
      update();
      if(!journal)notice('Map loaded. Journal links are temporarily unavailable.',true);
      else if(!initial&&!force)report('The atlas has been updated.');
      initial=false;
    } catch {
      notice(atlas?'The map could not refresh. Showing the last available expedition.':'The map is unavailable. The journal and player guides are still available.',true);
    } finally {loading=false;}
  }
  load();
  document.addEventListener('visibilitychange',()=>load());
  setInterval(()=>load(),120000);
})();
