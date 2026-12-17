const $=id=>document.getElementById(id),sub='₁₂₃₄₅₆₇₈';let n=3;
function num(s){s=String(s).trim();if(!s||!/^[0-9+\-*/().eE\s]+$/.test(s))throw new Error('Use only numbers or fractions like 1/2.');const v=Function('"use strict";return ('+s+')')();if(!isFinite(v))throw new Error('Use only numbers or fractions like 1/2.');return v}
for(let k=2;k<=8;k++)$('n').add(new Option(k+' variables',k,k===3,k===3));
function build(){let h='';$('mat').style.gridTemplateColumns='repeat('+(n+1)+',1fr)';
for(let i=0;i<n;i++){for(let j=0;j<n;j++)h+=`<input id="a${i}_${j}" placeholder="a${i+1}${j+1}" inputmode="decimal" autocomplete="off">`;h+=`<input class="b" id="b${i}" placeholder="b${i+1}" inputmode="decimal" autocomplete="off">`}
$('mat').innerHTML=h;$('x0').placeholder=Array(n).fill(0).join(', ');['oc','cc','tc'].forEach(i=>$(i).style.display='none')}
$('n').onchange=e=>{n=+e.target.value;build()};build();
$('clr').onclick=build;
$('ex').onclick=()=>{n=3;$('n').value=3;build();[[4,-1,1,7],[4,-8,1,-21],[-2,1,5,15]].forEach((r,i)=>{for(let j=0;j<3;j++)$('a'+i+'_'+j).value=r[j];$('b'+i).value=r[3]})};
$('help').onclick=()=>$('modal').classList.add('show');$('x').onclick=()=>$('modal').classList.remove('show');
$('modal').onclick=e=>{if(e.target.id==='modal')$('modal').classList.remove('show')};
const f6=v=>isFinite(v)?String(+v.toFixed(6)):String(v);
function fail(m){['cc','tc'].forEach(i=>$(i).style.display='none');$('oc').style.display='block';$('ot').textContent='Error';$('sol').innerHTML='';$('msg').className='msg err';$('msg').textContent=m}
function solve(){try{let A=[],b=[];
for(let i=0;i<n;i++){A.push([]);for(let j=0;j<n;j++){if(!$('a'+i+'_'+j).value.trim())throw new Error('Fill every cell of the matrix (type 0 for empty entries).');A[i].push(num($('a'+i+'_'+j).value))}if(!$('b'+i).value.trim())throw new Error('Fill every value of the b column.');b.push(num($('b'+i).value))}
let x=$('x0').value.trim()?$('x0').value.split(',').map(num):Array(n).fill(0);if(x.length!==n)throw new Error('The initial guess needs exactly '+n+' numbers.');
const tol=num($('tol').value),mit=Math.min(1000,Math.max(1,Math.floor(num($('mit').value))));if(!(tol>0))throw new Error('Tolerance must be greater than 0.');
let swapped=false;if($('reo').checked){const used=new Set(),P=[];for(let j=0;j<n;j++){let best=-1,bv=-1;for(let r=0;r<n;r++)if(!used.has(r)&&Math.abs(A[r][j])>bv){bv=Math.abs(A[r][j]);best=r}used.add(best);P.push(best)}if(P.some((p,i)=>p!==i)){A=P.map(p=>A[p]);b=P.map(p=>b[p]);swapped=true}}
for(let i=0;i<n;i++)if(A[i][i]===0)throw new Error('Diagonal entry a'+(i+1)+(i+1)+' is zero. Reorder the equations so no diagonal entry is zero.');
const dom=A.every((r,i)=>Math.abs(r[i])>=r.reduce((s,v,j)=>j===i?s:s+Math.abs(v),0));
const rows=[[0,...x,null]];let err=Infinity,it=0,div=false;
while(it<mit&&err>tol){const old=x.slice();for(let i=0;i<n;i++){let s=b[i];for(let j=0;j<n;j++)if(j!==i)s-=A[i][j]*x[j];x[i]=s/A[i][i]}err=Math.max(...x.map((v,i)=>Math.abs(v-old[i])));it++;rows.push([it,...x,err]);if(!x.every(isFinite)||err>1e100){div=true;break}}
const ok=!div&&err<=tol;const res=div?NaN:Math.max(...A.map((r,i)=>Math.abs(r.reduce((s,v,j)=>s+v*x[j],0)-b[i])));
$('oc').style.display='block';$('ot').textContent=ok?'Solution found':div?'Method diverged':'Stopped at max iterations';
$('sol').innerHTML=div?'':x.map((v,i)=>`<div><span>x${sub[i]}</span> = ${f6(v)}</div>`).join('');
$('msg').className='msg';$('msg').innerHTML=(ok?`<span class="ok">Converged in ${it} iterations</span> (last change ${err.toExponential(2)}, residual ${res.toExponential(2)}). `:div?'<span class="bad">The values blow up for this system.</span> Try reordering the equations so the diagonal is dominant. ':`<span class="bad">Not converged after ${mit} iterations</span> (last change ${err.toExponential(2)}). Increase the max iterations or check the system. `)+(dom?'The matrix is diagonally dominant, so convergence is guaranteed.':'The matrix is not diagonally dominant, so convergence is not guaranteed.')+(swapped?' Equations were reordered for a better diagonal.':'');
$('tb').innerHTML='<tr><th>k</th>'+x.map((_,i)=>'<th>x'+sub[i]+'</th>').join('')+'<th>change</th></tr>'+rows.map(r=>'<tr><td>'+r[0]+'</td>'+r.slice(1,n+1).map(v=>'<td>'+f6(v)+'</td>').join('')+'<td>'+(r[n+1]==null?'—':r[n+1].toExponential(2))+'</td></tr>').join('');
$('tc').style.display='block';chart(rows.slice(1).map(r=>r[n+1]),tol)}catch(e){fail(e.message)}}
function chart(e,tol){const c=$('ch');$('cc').style.display='block';const W=c.width=c.clientWidth*2,H=c.height=520,g=c.getContext('2d');g.clearRect(0,0,W,H);
const L=e.map(v=>Math.log10(Math.max(v,1e-16))).filter(isFinite);if(!L.length)return;const hi=Math.ceil(Math.max(...L,Math.log10(tol)))+.5,lo=Math.floor(Math.min(...L,Math.log10(tol)))-.5;
const X=i=>70+(W-100)*(e.length>1?i/(e.length-1):.5),Y=v=>20+(H-60)*(hi-v)/(hi-lo||1);
g.font='20px sans-serif';g.fillStyle='#a79a9a';g.strokeStyle='rgba(255,42,42,.15)';g.lineWidth=1;
for(let v=Math.ceil(lo);v<=hi;v++){g.beginPath();g.moveTo(70,Y(v));g.lineTo(W-10,Y(v));g.stroke();g.fillText('1e'+v,6,Y(v)+6)}
g.fillText('iteration 1 → '+e.length,W/2-80,H-8);
g.setLineDash([10,8]);g.strokeStyle='#5dff9a';g.beginPath();g.moveTo(70,Y(Math.log10(tol)));g.lineTo(W-10,Y(Math.log10(tol)));g.stroke();g.setLineDash([]);
g.strokeStyle='#ff2a2a';g.lineWidth=4;g.shadowColor='#ff2a2a';g.shadowBlur=12;g.beginPath();e.forEach((v,i)=>{const y=Y(Math.log10(Math.max(v,1e-16)));i?g.lineTo(X(i),y):g.moveTo(X(i),y)});g.stroke();g.shadowBlur=0;
g.fillStyle='#fff';e.forEach((v,i)=>{g.beginPath();g.arc(X(i),Y(Math.log10(Math.max(v,1e-16))),5,0,7);g.fill()})}
$('go').onclick=solve;document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!$('modal').classList.contains('show'))solve();if(e.key==='Escape')$('modal').classList.remove('show')});
// moving swirly line background
const bg=$('bg'),g=bg.getContext('2d');let W,H,t=0;
function rs(){W=bg.width=innerWidth;H=bg.height=innerHeight}rs();addEventListener('resize',rs);
(function fr(){t+=.006;g.clearRect(0,0,W,H);
for(let i=0;i<20;i++){const o=i/20;g.beginPath();for(let x=0;x<=W;x+=8){const y=H*(.05+.9*o)+Math.sin(x*.004+t*(1+o)+i)*70+Math.sin(x*.011-t*1.4+i*2)*28+Math.cos(x*.002+t)*H*.09;x?g.lineTo(x,y):g.moveTo(x,y)}
g.strokeStyle='rgba(255,'+(20+i*2)+','+(20+i*2)+','+(.07+.22*Math.pow(Math.sin(i*.7+t),2))+')';g.lineWidth=1.3;g.stroke()}
requestAnimationFrame(fr)})();
