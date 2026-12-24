import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {ids,panels} from '../data/geometry';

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
const waitForPrint=()=>select('.take').waitFor();

async function checkSheets(vertical=false){
  const sheets=await select('.leaf').evaluateAll((nodes,vertical)=>nodes.map(n=>{
    const {x,y,width,height}=n.getBoundingClientRect();
    const copy=n.querySelector('.copy');
    const footer=n.querySelector('.footline')!;
    return {id:n.id,x,y,width,height,visible:n.querySelector('.paper')!.checkVisibility(),
      flat:!n.querySelector('.hinge')||n.querySelector<HTMLElement>('.hinge')!.style.transform.includes('(0deg)'),
      fits:(!vertical||n.scrollWidth<=n.clientWidth+1)&&(!copy||!footer||copy.getBoundingClientRect().bottom<=footer.getBoundingClientRect().top+1)};
  }),vertical);
  assert.equal(sheets.length,28);
  const frame=page.viewportSize()!;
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
        if(parent===other.id)assert(Math.abs(Math.min(dx,dy))<1&&Math.max(dx,dy)>1,`Hinge ${s.id}`);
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
  const edge=(await button('Unfold Selected work').boundingBox())!;
  await page.mouse.move(edge.x+40,edge.y+15);await page.mouse.down();
  await page.mouse.move(edge.x+206,edge.y+15,{steps:12});await page.mouse.up();
  await idle('work');await press('r');await folded();
  await button('Overview').click();
  await page.waitForFunction(()=>document.querySelectorAll('.target.ghost').length===27);
  await button('Focus Skills').click();
  await idle('skills');
  const plays=()=>page.evaluate(()=>Number(document.documentElement.dataset.plays||0));
  assert(await plays()>=2,'Expected multiple hinge sound cues');
  await button('Paper sounds').click();
  const muted=await plays();
  await press('Escape');
  assert(await select('#skills[inert] .sheet').isVisible(),'Exit should be painted but not interactive');
  await folded();
  assert.equal(await plays(),muted);
  await page.reload();await page.waitForSelector('.sound[aria-pressed=false]');
  await button('Paper sounds').click();
  await button('Unfold About').focus();
  await press('Enter');
  await idle('about');
  await press('ArrowUp');
  await idle('experience');
  await page.goBack();
  await select('#experience').waitFor({state:'hidden'});
  await page.goForward();
  await idle('experience');
  await press('Backspace');
  await select('#experience').waitFor({state:'hidden'});
  await idle('about');
  assert.equal(new URL(page.url()).pathname,'/about');
  await press('r');
  await folded();
  await press('ArrowDown');
  await idle('contact');
  await button('Fold Contact').click();
  await folded();
  console.log('Passed individual folds, nested history, inert exits and keyboard navigation');

  await button('Unfold Selected work').click();
  await page.waitForTimeout(245);await capture('turn');
  await idle('work');
  await select('#work a[href="/barepad"]').click();
  await idle('barepad');
  await press('ArrowDown');
  await idle('gestures');
  assert.equal(await select('.leaf:visible').count(),6);
  await press('r');
  await folded();
  for(let i=0;i<3;i++){
    await button('Unfold All').click();
    await page.waitForTimeout(170+i*250);
    await button('Fold All').click();
  }
  await button('Unfold All').click();
  await waitForPrint();
  await capture('map');
  const pdf=await page.pdf({preferCSSPageSize:true});
  assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,4,'A4 edition');
  await checkSheets();
  await button('Focus Case review').click();
  await idle('workflow');
  await button('Overview').click();
  await page.waitForTimeout(1000);
  await checkSheets();
  await button('Fold All').click();
  await folded();
  assert.equal(await select('.leaf:visible').count(),1);
  console.log('Passed interrupted sequences and overview re-entry');

  await page.setViewportSize({width:768,height:1024});
  await button('Unfold All').click();
  await waitForPrint();
  await checkSheets();
  await button('Fold All').click();
  await folded();
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(250);await capture('mobile');
  await button('Unfold About').tap();
  await idle('about');
  await button('Unfold Experience').tap();
  await idle('experience');
  await button('Unfold All').tap();
  await waitForPrint();
  await checkSheets(true);
  await page.setViewportSize({width:320,height:640});
  await checkSheets(true);
  await button('Fold All').tap();
  await folded();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(origin+'/workflow');
  await idle('workflow');
  await button('Unfold All').tap();
  await waitForPrint();
  await checkSheets(true);
  await button('Fold All').tap();
  await folded();
  assert.deepEqual(errors,[]);
  console.log('Passed touch, reduced motion and deep link checks; no browser errors');
}finally{await browser.close()}
