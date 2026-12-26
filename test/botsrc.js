// a stand-in player. skill = chance of answering each blow well; think of .8 as a decent human
module.exports=`(function(skill){const B={k:null,dec:null,n:0};G.bot=()=>{const D=G.D;if(!D||D.over||D.mode!=='fight')return;const p=D.p,f=D.f;if(D.bind){D.drag(.05);return}
 if(f.state==='open'){if(f.t>.6)D.press('a');return}
 if(f.state==='str'&&!f.done){const h=D.hit(),key=f.q+'|'+f.qi+'|'+D.time.toFixed(0);if(B.q!==f.q||B.qi!==f.qi){B.q=f.q;B.qi=f.qi;B.ok=Math.random()<skill;B.j=(Math.random()+Math.random()-1)*.09;B.acted=false}
  const l=h[0],P=G.PERIL[l];if(!B.acted){if(P){const at=(l==='G'?.26:.24)+B.j;if(f.ht<at){B.acted=true;if(B.ok)D.swipe(l==='G'?'up':l==='S'?'down':'left');else D.press('g')}}
   else{const at=.1+B.j*.8;if(f.ht<(B.ok?at:.34)){B.acted=true;if(B.ok||Math.random()<.6){D.press('g');B.rel=B.ok?.12:Math.random()<.6?.5:.1}}}}}
 if(B.rel>0&&(B.rel-=1/60)<=0)D.release('g');
 if(p.hp<p.hpM*.4&&p.drinks>0&&(f.state==='rec'||D.gap>4))D.press('h');
 const calm=f.state==='rec'||f.state==='hone'||(f.state==='idle'&&f.think>.3)||p.rip>0&&(f.state!=='str'||f.ht>.45);if(calm&&p.state==='idle'&&!(B.c>0)){D.press('a');D.release('a');B.c=.12+Math.random()*.2}B.c=(B.c||0)-1/60;
 if(p.heat>=5&&f.state==='rec'&&p.state==='atk'&&p.t>.2&&!p.held){D.press('a');B.hold=.95}if(B.hold>0&&(B.hold-=1/60)<=0)D.release('a')}})`;
