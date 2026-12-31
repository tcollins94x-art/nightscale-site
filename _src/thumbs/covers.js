// Renders the build thumbnails (1200x744) from the demo covers: same picture, without the title, because the card carries it, and without result figures (site rule: no illustrative numbers).
// Builds without a public demo page have their own picture in _src/thumbs/<name>.html (OWN below).
// Usage: node _src/thumbs/covers.js [thumbnail name]   (no name = all of them; needs playwright and cwebp or python3 Pillow)
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),path=require('path'),R=path.resolve(__dirname,'../..');
// demo page -> [thumbnail file, left, top, scale of the 900x760 picture]
const T={'estate-agent-desk':['viewing-valuation-desk'],'recruitment-desk':['recruitment-desk',185,30,.9],'rent-statements-desk':['rent-statements-desk',190,42,.92],'outbound-outreach':['lead-gen',185,60,.93],'reply-handling':['reply-handler',160,62,.97],'booking-assistant':['booking-assistant',195,30,.9],'automatic-invoicing':['automatic-invoicing',190,42,.92],'ai-team-assistant':['business-brain',195,34,.9]};
const OWN=['landlord-register'],only=process.argv[2];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:744}});
const save=async file=>{const png='/tmp/thumb-'+file+'.png';await p.screenshot({path:png});
 execFileSync('python3',['-c','import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=88,method=6)',png,`${R}/builds/${file}.webp`]);console.log(file)};
for(const [demo,[file,x,y,k]] of Object.entries(T)){if(only&&only!==file)continue;
 await p.goto('file://'+R+'/demo/'+demo+'/index.html#shot1');await p.reload();await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(()=>{document.documentElement.classList.remove('p');document.documentElement.classList.add('w')});
 await p.addStyleTag({content:`#fit{width:1200px!important;height:744px!important;transform:none!important}.hero .logo,.hero h1,.hero .hook,.hero .foot,.hero .note,.art .tl{display:none!important}
.w .art{left:${x}px;top:${y}px;transform:scale(${k})}.w .ph{left:575px;top:64px}.w .tile{left:985px;top:34px}.w .lead{left:120px;top:190px;transform:rotate(-3deg) scale(1.12)}.w .lead.b{left:155px;top:345px;transform:rotate(2deg) scale(1.12)}.w .hasleads .arr{left:330px;top:520px;width:190px}`});
 await save(file)}
const font=require('fs').readFileSync(R+'/demo/rent-statements-desk/index.html','utf8').match(/@font-face\{[^}]*\}/)[0];
for(const file of OWN){if(only&&only!==file)continue;
 await p.goto('file://'+__dirname+'/'+file+'.html');await p.addStyleTag({content:font});await p.evaluate(()=>document.fonts.ready);await save(file)}
await b.close()})();
