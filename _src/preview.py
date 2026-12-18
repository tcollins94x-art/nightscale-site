# Makes a relative-path copy of the built site for the claude.ai preview artifact (Cal.com embed removed). Usage: python3 _src/preview.py [outdir]
# Add new pages to the pages dict.
import re,os,shutil
R=__import__('pathlib').Path(__file__).resolve().parent.parent.as_posix();import sys
O=sys.argv[1] if len(sys.argv)>1 else '/tmp/ns-preview'
shutil.rmtree(O,ignore_errors=True)
pages={'':'index.html','services/':'services/index.html','portfolio/':'portfolio/index.html','book/':'book/index.html','lead-generation/':'lead-generation/index.html','crm-automation/':'crm-automation/index.html','ai-automation/':'ai-automation/index.html','ai-agents/':'ai-agents/index.html','privacy/':'privacy/index.html','portfolio-p1/':'portfolio-p1/index.html','portfolio-p2/':'portfolio-p2/index.html','portfolio-p3/':'portfolio-p3/index.html'}
for path,f in pages.items():
    s=open(f'{R}/{f}').read();pre='../'*path.count('/')
    def link(m):
        attr,url=m.group(1),m.group(2)
        u=url.split('#')[0];k=u[1:];h=('#'+url.split('#')[1]) if '#' in url else ''
        if k in pages: return f'{attr}="{pre}{pages[k]}{h}"'
        if u.startswith(('/assets/','/builds/','/founder')): return f'{attr}="{pre}{u[1:]}"'
        return m.group(0)
    s=re.sub(r'(href|src)="(/[^"]*)"',link,s)
    s=s.replace(',viewport-fit=cover','')
    if path=='':s=s.replace('</title>','</title>\n<meta name="claude:search" content="Preview of the new Nightscale website: home, services, portfolio, booking, topic and privacy pages in a light aqua and indigo design, with sales and admin pillars, timelines, built systems and a contact page.">',1)
    s=s.replace('<div class="calbox rv" id="cal-inline"><p class="fallback">','<div class="calbox rv" id="cal-inline"><p class="fallback">Preview only: the live calendar can\'t load in this preview window. ').replace('<div class="calbox" id="cal-inline"><p class="fallback">','<div class="calbox" id="cal-inline"><p class="fallback">Preview only: the live calendar can\'t load in this preview window. ')
    s=re.sub(r'<script>\s*\(function\(C,A,L\).*?</script>','',s,flags=re.S)
    os.makedirs(os.path.dirname(f'{O}/{f}') or O,exist_ok=True);open(f'{O}/{f}','w').write(s)
os.makedirs(O+'/assets',exist_ok=True);os.makedirs(O+'/builds',exist_ok=True)
for a in ['site.css','site.js']:shutil.copy(f'{R}/assets/{a}',f'{O}/assets/')
for b in ['viewing-valuation-desk','recruitment-desk','rent-statements-desk','business-brain','lead-gen','reply-handler']:shutil.copy(f'{R}/builds/{b}.webp',f'{O}/builds/')
shutil.copy(f'{R}/founder.webp',O)
