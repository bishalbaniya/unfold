import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {projects} from '../data/projects';
import {href,ids,panels} from '../data/geometry';

const origin = process.env.TEST_URL || 'http://localhost:3000';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
const errors:string[]=[];
const page=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true});
page.setDefaultTimeout(8000);
page.on('pageerror',error=>errors.push(error.message));
page.on('console',line=>{if(line.type()==='error') errors.push(line.text())});
const select=(s:string)=>page.locator(s);
const press=(key:string)=>page.keyboard.press(key);
const button=(name:string)=>page.getByRole('button',{name,exact:true});
const idle=(id:string)=>select(`#${id}:not([inert]) .sheet:not([inert])`).waitFor();
const folded=()=>page.waitForFunction(()=>document.querySelectorAll('.sheet:not([hidden])').length===1);
const waitForAllSheets=()=>page.waitForFunction(count=>document.querySelectorAll('.sheet.flat').length===count,ids.length);

async function checkSheets(vertical=false){
  for(const [id,label] of Object.entries({work:'Portfolio / Projects',barepad:'Projects / Barepad',marketplace:'Contributions / E-commerce',backend:'Skills / Backend'})){
    assert.equal(await select(`#${id} .mast>span`).textContent(),label);
  }
  const sheets=await select('.leaf').evaluateAll((nodes,vertical)=>nodes.map(n=>{
    const {x,y,width,height}=n.getBoundingClientRect();
    const copy=n.querySelector('.copy');
    return {id:n.id,x,y,width,height,visible:n.querySelector('.paper')!.checkVisibility(),
      flat:!n.querySelector('.hinge')||n.querySelector<HTMLElement>('.hinge')!.closest('.flat'),
      fits:(!vertical||n.scrollWidth<=n.clientWidth+1)&&(!copy||copy.getBoundingClientRect().bottom<=n.querySelector('.paper')!.getBoundingClientRect().bottom+1)};
  }),vertical);
  assert.equal(sheets.length,ids.length);
  const frame=page.viewportSize()!;
  if(!vertical){
    const sheet=(id:string)=>sheets.find(s=>s.id===id)!;
    const work=sheet('work');
    let above=work;
    for(const id of ['more','bloom','literary','unfold']){
      const current=sheet(id);
      assert(Math.abs(current.y-above.y-above.height)<1,`Vertical gap: ${id}`);
      assert(Math.abs(current.x+current.width/2-above.x-above.width/2)<1,`Misaligned: ${id}`);
      above=current;
      assert(Math.abs(sheet(id).width-work.width*.85)<1);
      assert(Math.abs(sheet(id).height-work.height*.85)<1);
    }
    for(const id of ['experience','contributions','backend','interfaces','systems']){
      assert.equal(panels[id].scale,.9,id);
    }
    assert.equal(panels.about.scale,1);
    assert.equal(panels.skills.scale,1);
    const contributions=sheet('contributions');
    for(const id of ['marketplace','health','grievances','finance']){
      assert(Math.abs(sheet(id).width-contributions.width*.95)<1,`Contribution width: ${id}`);
      assert(Math.abs(sheet(id).height-contributions.height*.95)<1,`Contribution height: ${id}`);
    }
    assert(sheet('finance').x<sheet('grievances').x);
    assert(sheet('health').x>sheet('marketplace').x);
    assert(sheet('experience').x<sheet('about').x);
    for(const id of ['baresto','barepad','cinematography']){
      assert(Math.abs(sheet(id).width-work.width*.95)<1,id);
      assert(Math.abs(sheet(id).height-work.height*.95)<1,id);
    }
    assert(sheet('cinematography').x>sheet('barepad').x);
  }
  for(const [i,s] of sheets.entries()){
    assert(s.flat&&s.visible&&s.fits&&s.width>0&&s.height>0,JSON.stringify(s));
    assert(s.x>=-1&&s.x+s.width<=frame.width+1,`Horizontal overflow: ${s.id}`);
    if(vertical){
      if(i>0)assert(Math.abs(s.y-sheets[i-1].y-sheets[i-1].height)<1,`Vertical seam: ${s.id}`);
    }else{
      assert(s.y>=0&&s.y+s.height<=frame.height,`Off-screen: ${s.id}`);
      const {x,y,width,height,parent}=panels[ids[i]];
      const scale=sheets[0].width/500;
      assert(Math.abs(s.width-width*scale)<1&&Math.abs(s.height-height*scale)<1,s.id);
      assert(Math.abs(s.x-sheets[0].x-(x+250-width/2)*scale)<1,`X seam: ${s.id}`);
      assert(Math.abs(s.y-sheets[0].y-(y+340-height/2)*scale)<1,`Y seam: ${s.id}`);
      for(const other of sheets.slice(0,i)){
        const dx=Math.min(other.x+other.width,s.x+s.width)-Math.max(other.x,s.x);
        const dy=Math.min(other.y+other.height,s.y+s.height)-Math.max(other.y,s.y);
        assert(Math.min(dx,dy)<1,`Collision ${s.id}/${other.id}`);
        if(parent===other.id){
          const horizontal=['left','right'].includes(panels[ids[i]].direction);
          assert(Math.abs(horizontal?dx:dy)<1,`Hinge gap ${s.id}`);
          const span=horizontal?s.height:s.width;
          assert(Math.abs((horizontal?dy:dx)-span)<1,`Partial hinge ${s.id}`);
          const offset=horizontal?s.y-other.y:s.x-other.x;
          const parentSpan=horizontal?other.height:other.width;
          assert(Math.abs(offset+(span-parentSpan)/2)<1,`Off-center hinge ${s.id}`);
        }
      }
    }
  }
  console.log('Validated all sheets, content bounds and seams',frame);
}

try{
  await page.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      document.documentElement.dataset.plays=String(Number(document.documentElement.dataset.plays||0)+1);
      return start.apply(this,args);
    };
  });
  await page.goto(origin);
  await select('.edge.right').first().waitFor();
  await folded();
  await page.waitForTimeout(600);
  const capture=async(name:string)=>{if(process.env.CAPTURE)await page.screenshot({path:`/tmp/kilo/${name}.jpg`})};
  await capture('cover');
  assert.equal(await button('View projects').count(),0);
  assert(await button('Unfold Projects').isVisible());
  await page.evaluate(()=>{window.print=()=>{document.documentElement.dataset.printRequested='true'}});
  await button('Take a Copy').click();
  assert.equal(await page.locator('html').getAttribute('data-print-requested'),'true');
  await folded();
  const pdf=await page.pdf({preferCSSPageSize:true});
  assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,3,'A4 edition');

  await page.mouse.move(140,200);
  const box=async()=>(await select('#cover').boundingBox())!;
  const centered=await box();
  await page.mouse.wheel(3000,-5000);
  await page.waitForTimeout(300);
  const edgeBox=await box();
  assert(edgeBox.x<centered.x-400&&edgeBox.y>centered.y+250);
  assert(edgeBox.x+edgeBox.width>140&&edgeBox.y<780);
  await page.mouse.wheel(3000,-5000);
  await page.waitForTimeout(250);
  assert(Math.abs((await box()).x-edgeBox.x)<2);
  await page.mouse.down();await page.mouse.move(800,600,{steps:6});await page.mouse.up();
  assert((await box()).x>edgeBox.x+400);
  await button('Reset zoom').click();
  await page.waitForTimeout(800);
  assert(Math.abs((await box()).x-centered.x)<1);
  await page.mouse.move(720,450);
  await page.keyboard.down('Control');await page.mouse.wheel(0,-3000);await page.keyboard.up('Control');
  await page.waitForTimeout(120);
  await page.mouse.wheel(5000,5000);await page.waitForTimeout(100);
  const enlarged=await box();assert(enlarged.width>centered.width&&enlarged.width<=1101&&enlarged.y+enlarged.height>=510);
  await button('Reset zoom').click();
  await page.waitForTimeout(800);
  const cdp=await page.context().newCDPSession(page);
  for(const span of [60,100,140])await cdp.send('Input.dispatchTouchEvent',{
    type:span===60?'touchStart':'touchMove',touchPoints:[{x:720-span,y:450,id:0},{x:720+span,y:450,id:1}]
  });
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForTimeout(120);
  assert((await box()).width>centered.width,'Pinch zoom');
  await button('Reset zoom').click();
  await page.waitForTimeout(800);
  const checkLevel=async(id:string,expected:number)=>{
    await idle(id);
    await page.waitForTimeout(560);
    const rect=(await select('#'+id).boundingBox())!;
    assert(Math.abs(rect.x+rect.width/2-720)<1 && Math.abs(rect.y+rect.height/2-450)<1,'Center '+id);
    assert(Math.abs((await box()).width-expected)<1,'Zoom changed on '+id);
  };
  await button('Zoom in').click();
  await press('ArrowRight');
  await checkLevel('work',centered.width*1.2);
  await press('ArrowLeft');
  await checkLevel('cover',centered.width*1.2);
  await select('#cover h1').click();
  await checkLevel('cover',centered.width);
  await button('Zoom out').click();
  await page.waitForTimeout(320);
  await button('Unfold Skills').click();
  await checkLevel('skills',centered.width/1.2);
  await press('ArrowRight');
  await checkLevel('cover',centered.width/1.2);
  await button('Overview').click();
  await page.waitForTimeout(750);
  const overviewWidth=(await box()).width;
  await press('ArrowDown');
  await checkLevel('contact',overviewWidth);
  await select('#contact h2').click();
  await checkLevel('contact',centered.width);
  await press('r');await folded();
  await checkLevel('cover',centered.width);
  console.log('Passed arrow navigation at custom zoom, Overview and click-to-reset');
  const edge=(await button('Unfold Projects').boundingBox())!;
  await page.mouse.move(edge.x+40,edge.y+15);await page.mouse.down();
  await page.mouse.move(edge.x+206,edge.y+15,{steps:12});await page.mouse.up();
  await idle('work');await press('r');await folded();
  await button('Overview').click();
  await page.waitForFunction(count=>document.querySelectorAll('.target.ghost').length===count,ids.length-1);
  await button('Focus Skills').click();
  await idle('skills');
  const plays=()=>page.evaluate(()=>Number(document.documentElement.dataset.plays||0));
  assert(await plays()>=2,'Expected multiple hinge sound cues');
  await button('Paper sounds').click();
  const muted=await plays();
  const hinge=await box();
  await press('Escape');
  await page.waitForTimeout(180);
  assert(Math.abs((await box()).x-hinge.x)<1,'Left hinge moved before fold completed');
  assert(await select('#skills[inert] .sheet').isVisible(),'Exit should be painted but not interactive');
  await folded();
  assert.equal(await plays(),muted);
  await page.reload();await page.waitForSelector('.sound[aria-pressed=false]');
  await button('Paper sounds').click();
  await button('Unfold About').focus();
  await press('Enter');
  await idle('about');
  await page.goBack();
  await folded();
  await page.goForward();
  await idle('about');
  assert.equal(new URL(page.url()).pathname,href('about'));
  await press('r');
  await folded();
  await press('ArrowDown');
  await idle('contact');
  await button('Fold Contact').click();
  await folded();
  console.log('Passed individual folds, history, inert exits and keyboard navigation');

  await button('Unfold Projects').click();
  await page.waitForTimeout(245);await capture('turn');
  await idle('work');
  await select('#work .archive-link').click();
  await idle('more');
  assert.equal(await select('.project-row:visible').count(),Math.min(6,projects.length));
  await select('#more .project-row').first().click();
  await idle('bloom');
  await button('Fold Bloom by Bitisha').click();
  assert.equal(new URL(page.url()).pathname,href('more'));
  assert(await select('#bloom[inert] .sheet').isVisible(),'Bloom is still folding');
  assert.equal(await select('#more .edge[aria-controls="bloom"]').count(),0,'Arrow must wait for the fold');
  await button('Unfold Bloom by Bitisha').waitFor();
  assert(await select('#bloom .sheet').isHidden(),'Arrow returns once the sheet is tucked away');
  await press('r');
  await folded();
  for(let i=0;i<3;i++){
    await button('Unfold All').click();
    await page.waitForTimeout(170+i*250);
    await button('Fold All').click();
  }
  await button('Unfold All').click();
  await waitForAllSheets();
  await capture('map');
  await checkSheets();
  await button('Focus Projects').click();
  await idle('work');
  await button('Overview').click();
  await page.waitForTimeout(1000);
  await checkSheets();
  await button('Fold All').click();
  await folded();
  assert.equal(await select('.leaf:visible').count(),1);
  console.log('Passed interrupted sequences and overview re-entry');

  await page.setViewportSize({width:768,height:1024});
  await button('Unfold All').click();
  await waitForAllSheets();
  await checkSheets();
  await button('Fold All').click();
  await folded();
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(250);await capture('mobile');
  assert(await button('Take a Copy').isVisible());
  await button('Unfold About').tap();
  await idle('about');
  await button('Unfold Skills').tap();
  await idle('skills');
  await button('Unfold All').tap();
  await waitForAllSheets();
  await checkSheets(true);
  await page.setViewportSize({width:320,height:640});
  await checkSheets(true);
  await button('Fold All').tap();
  await folded();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(origin+'/unfold');
  await idle('unfold');
  assert.equal(new URL(page.url()).pathname,'/unfold');
  await button('Unfold All').tap();
  await waitForAllSheets();
  await checkSheets(true);
  await button('Fold All').tap();
  await folded();
  assert.deepEqual(errors,[]);
  console.log('Passed touch, reduced motion and deep link checks; no browser errors');
}finally{await browser.close()}
