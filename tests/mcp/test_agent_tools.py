"""Every agent tool against a real SlideBeta window: the picture on the slide has to change, wrong input has to be refused
without touching the deck, and every ribbon command and named action has to run.

  python tests/mcp/test_agent_tools.py            all parts at the same time
  python tests/mcp/test_agent_tools.py objects    one part: basics, objects, files, refusals, commands0-2, actions, exports, catalog
"""
import base64, hashlib, json, os, re, subprocess, sys, tempfile, time, zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import test_live_editor as live
from playwright.sync_api import sync_playwright

PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg=="
PARTS = ['basics', 'objects', 'files', 'refusals', 'commands0', 'commands1', 'commands2', 'actions', 'exports', 'catalog']
bad, count, called = [], [0], set()


def check(name, ok, detail=''):
    count[0] += 1
    if not ok: bad.append(f'{name}: {str(detail)[:400]}')


def raw(n, **k):
    called.add(n)
    try: r = agent.wait(agent.start('tools/call', {'name': n, 'arguments': k}), pg, 40)
    except Exception as e: return False, str(e)
    x = r['content'][0].get('text', '')
    return not r.get('isError'), json.loads(x) if x[:1] in '{[' else x


def look():
    pg.wait_for_timeout(120); pg.evaluate("()=>{try{pick(null)}catch(e){}}")
    return hashlib.md5(pg.locator('#frame').screenshot(animations='disabled')).hexdigest()


def go(i): pg.evaluate(f"()=>{{if(cur!=={i})go({i})}}")


def t(n, vis=1, sl=None, note='', **k):
    """Calls a tool. vis: the slide has to look different afterwards."""
    if sl is not None: go(sl)
    before = look() if vis else None
    ok, r = raw(n, **k)
    seen = not vis or look() != before
    if not seen: pg.wait_for_timeout(600); seen = look() != before
    check(f'{n} {note}'.strip(), ok and seen, r if not ok else 'worked, but the slide looks the same')
    return r if ok else {}


def basics():
    t('create_presentation',0,name='Probe'); t('set_presentation_properties',0,name='Probe2',footer='Foot',slideNumbers=True)
    r=t('create_slide',0,title='Hello',layout='title_content'); t('create_slide',0,title='Two',layout='blank')
    n=raw('get_presentation_info')[1]; s=n['slideCount']-1; go(s)
    tx=t('add_text_box',1,s,slideRef=s,text='Alpha Beta',x=60,y=140,w=300,h=60)['objectId']
    sh=t('add_shape',1,s,slideRef=s,shapeType='rect',x=400,y=140,w=160,h=90,fill='#cc3344',text='Box')['objectId']
    s2=t('add_shape',1,s,slideRef=s,shapeType='ellipse',x=600,y=140,w=120,h=90,fill='#22aa66')['objectId']
    s3=t('add_shape',1,s,slideRef=s,shapeType='triangle',x=780,y=160,w=120,h=90,fill='#2244aa')['objectId']
    check('triangle is a triangle', 'M50,0L100,100L0,100Z' in pg.evaluate("deck.slides[cur].h"))
    im=t('insert_image',1,s,slideRef=s,src=PNG,alt='Dot',x=60,y=260,w=160,h=100)['objectId']
    for k,v in dict(bold=True,italic=True,underline=True,strikethrough=True,fontFamily='Courier New',fontSize=40,color='#ff0000',highlight='#ffff00',align='right',lineHeight=2.2,letterSpacing='4px').items(): t('format_text',1,s,k,slideRef=s,objectId=tx,**{k:v})
    t('format_text',1,s,'underline-off',slideRef=s,objectId=tx,underline=False)
    t('update_text',1,s,slideRef=s,objectId=tx,text='Changed\nline two')
    t('change_font',1,s,slideRef=s,objectId=tx,fontFamily='Georgia'); t('change_font_size',1,s,slideRef=s,objectId=tx,fontSize=22); t('change_text_color',1,s,slideRef=s,objectId=tx,color='#0000ff'); t('set_text_alignment',1,s,slideRef=s,objectId=tx,align='center')
    t('set_paragraph_spacing',1,s,slideRef=s,objectId=tx,lineHeight=1.1,marginBottomPx=30)
    t('add_hyperlink',1,s,slideRef=s,objectId=tx,url='https://example.com',label='Link'); t('get_slide_text',0,slideRef=s); t('get_slide_objects',0,slideRef=s); t('get_slide',0,slideRef=s); t('get_all_slides',0); t('get_presentation_info',0)
    t('update_shape',1,s,'fill',slideRef=s,objectId=sh,fill='#8800ff'); t('update_shape',1,s,'stroke',slideRef=s,objectId=sh,stroke='#000000'); t('update_shape',1,s,'text',slideRef=s,objectId=sh,text='New'); t('update_shape',1,s,'fill-tri',slideRef=s,objectId=s3,fill='#ee8800')
    t('move_object',1,s,slideRef=s,objectId=sh,x=420,y=170); t('resize_object',1,s,slideRef=s,objectId=sh,w=200,h=70); t('rotate_object',1,s,slideRef=s,objectId=sh,degrees=20)
    d=t('duplicate_object',1,s,slideRef=s,objectId=sh).get('newObjectId'); 
    t('align_objects',1,s,slideRef=s,objectIds=[sh,s2],alignment='top'); t('distribute_objects',1,s,slideRef=s,objectIds=[sh,s2,s3,im],axis='horizontal'); t('reorder_objects',1,s,slideRef=s,objectId=d,zIndex=0)
    g=t('group_objects',0,slideRef=s,objectIds=[sh,s2]); pg.wait_for_timeout(200); check('group in the app', pg.evaluate("document.querySelectorAll('#frame .sfgrp').length") == 1)
    t('ungroup_objects',0,slideRef=s,groupId=g.get('groupId')); t('lock_object',0,slideRef=s,objectId=sh); pg.wait_for_timeout(150); check('lock in the app', pg.evaluate("document.querySelectorAll('#frame [data-lock]').length") == 1); t('unlock_object',0,slideRef=s,objectId=sh)
    t('get_image_metadata',0,slideRef=s,objectId=im); t('crop_image',1,s,slideRef=s,objectId=im,top=10,right=20,bottom=10,left=5); t('replace_image',1,s,slideRef=s,objectId=im,src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 9 9%22%3E%3Crect width=%229%22 height=%229%22 fill=%22red%22/%3E%3C/svg%3E'); t('resize_image',1,s,slideRef=s,objectId=im,w=220,h=130); t('move_image',1,s,slideRef=s,objectId=im,x=90,y=300)
    t('delete_image',1,s,slideRef=s,objectId=im,confirm=True); t('delete_text',1,s,slideRef=s,objectId=tx,confirm=True); t('delete_object',1,s,slideRef=s,objectId=d,confirm=True)
    t('set_slide_background',1,s,slideRef=s,background='#ffe0aa'); t('update_slide',1,s,'background',slideRef=s,background='linear-gradient(90deg,#fff,#aaf)'); t('update_slide',1,s,'theme',slideRef=s,themeOverride='ocean'); t('update_slide',1,s,'title',slideRef=s,title='New title')
    t('change_slide_layout',0,slideRef=s,layout='two_column'); t('apply_slide_layout',1,0,slideRef=0,layout='title'); t('get_slide_layouts',0)
    t('add_slide_section',0,title='Part 1',startSlideIndex=1); pg.wait_for_timeout(200); check('section in the app', pg.evaluate("document.querySelectorAll('#side .sf13h').length") > 0); t('get_slide_sections',0)
    t('create_slide',0,title='Tables',layout='blank'); s=raw('get_presentation_info')[1]['slideCount']-1; go(s)
    tb=t('create_table',1,s,slideRef=s,rows=[['A','B','C'],['1','2','3'],['4','5','6']],y=120,h=200)['objectId']; K=dict(slideRef=s,objectId=tb)
    t('update_table',1,s,**K,rows=[['A','B','C'],['1','2','9'],['4','5','6']]); t('add_table_row',1,s,**K,values=['7','8','9']); t('add_table_column',1,s,**K,header='D',values=['x','y']); t('update_cell',1,s,**K,rowIndex=1,colIndex=1,value='ZZ'); t('merge_table_cells',1,s,**K,startRow=1,startCol=0,endRow=1,endCol=1)
    t('delete_table_row',1,s,**K,rowIndex=2,confirm=True); t('delete_table_column',1,s,**K,colIndex=3,confirm=True); t('format_table',1,s,'style',**K,tableStyle='mg'); t('format_table',1,s,'headerBg',**K,headerBg='#ff00ff'); t('format_table',1,s,'border',**K,borderColor='#ff0000')
    t('create_slide',0,title='Chart',layout='blank'); s=raw('get_presentation_info')[1]['slideCount']-1; go(s)
    ch=t('create_chart',1,s,slideRef=s,chartType='bar',labels=['a','b','c'],values=[1,5,3],series2=[2,2,6])['objectId']; K=dict(slideRef=s,objectId=ch)
    t('update_chart',1,s,'type',**K,chartType='line'); t('update_chart_data',1,s,**K,labels=['a','b','c'],values=[9,2,3]); t('format_chart',1,s,'title',**K,title='Big title')
    for k,v in dict(numberFormat='usd',trendline='linear',yLog=True).items(): t('format_chart',1,s,k,**K,**{k:v})
    t('get_chart_data',0,**K)
    for f in ['fd','epl','xfd','ecl','rl','xsh']: t('add_animation',0,None,f,slideRef=s,objectId=ch,effect=f)
    pg.wait_for_timeout(200); check('animation in the app', pg.evaluate("!!document.querySelector('#frame [data-an=xsh]')"))
    t('update_animation',0,**K,duration=1.2); t('set_animation_timing',0,**K,trigger='after',delay=.5); t('get_animation_sequence',0,slideRef=s); t('preview_animation',0,slideRef=s); t('reorder_animations',0,slideRef=s,objectOrder=[ch]); t('delete_animation',0,**K,confirm=True)
    t('add_transition',0,slideRef=s,transition='tpush'); t('update_transition',0,slideRef=s,transition='sl',duration=1)
    t('delete_chart',1,s,**K,confirm=True)
    go(0); t('apply_theme',1,0,themeId='ocean'); t('list_themes',0); t('create_theme',1,0,id='mine',name='Mine',bg='#113355',fg='#ffffff',ac='#ffcc00',ac2='#00ccff'); t('apply_theme',1,0,'custom',themeId='mine'); t('update_theme',1,0,themeId='mine',bg='#552200'); t('set_theme_colors',1,0,ac='#00ff00',bg='#222222',fg='#ff8888'); t('set_theme_fonts',1,0,headingFont='Courier New',bodyFont='Verdana')


def objects():
    import base64,os
    D=tmp+'/files'; os.makedirs(D); open(D+'/a.png','wb').write(base64.b64decode(PNG.split(',')[1])); open(D+'/s.wav','wb').write(b'RIFF'+(36+800).to_bytes(4,'little')+b'WAVEfmt '+(16).to_bytes(4,'little')+b'\x01\x00\x01\x00\x40\x1f\x00\x00\x40\x1f\x00\x00\x01\x00\x08\x00data'+(800).to_bytes(4,'little')+b'\x80'*800)
    t('create_presentation',0,name='Two'); s=1; t('create_slide',0,title='Connect',layout='blank'); go(s)
    A=t('add_shape',1,s,slideRef=s,shapeType='flowChartDecision',x=80,y=120,w=180,h=110,fill='#1f5fd1',text='Start?')['objectId']; B=t('add_shape',1,s,slideRef=s,shapeType='circle',x=420,y=260,w=120,h=120,fill='linear-gradient(90deg,#ff512f,#ffe29f)',text='End')['objectId']
    C=t('add_shape',1,s,slideRef=s,shapeType='Gear',x=700,y=100,w=140,h=140,fill='linear-gradient(90deg,#0a0,#0ff)')['objectId']
    ln=t('add_connector',1,s,slideRef=s,**{'from':A,'to':B})['objectId']; l2=t('add_connector',1,s,'free',slideRef=s,start=dict(x=600,y=400),end=dict(x=850,y=480),endArrow='arrow',color='#c00',dash='dashed')['objectId']
    t('style_connector',1,s,slideRef=s,objectId=ln,lineType='curved',color='#090',width=6,endArrow='diamond')
    h=pg.evaluate("deck.slides[cur].h"); t('move_object',1,s,'conn follows',slideRef=s,objectId=B,x=500,y=330); 
    for k,v in dict(fill='#884400',stroke='#000',strokeWidth=9,strokeDash='dashed',cornerRadius=30,opacity=.4,shadow=dict(distance=12,blur=4,opacity=.9),glow=dict(color='#f0f',size=30),softEdge=12,flipHorizontal=True,hidden=True).items():
        for o,nm in ((B,'box'),(C,'svg')):
            if k in('cornerRadius',) and o==C: continue
            if k=='flipHorizontal' and o==C: continue
            t('style_object',0 if k=='flipHorizontal' else 1,s,k+' '+nm,slideRef=s,objectId=o,**{k:v}); 
            if k in('hidden','softEdge','opacity'): raw('style_object',slideRef=s,objectId=o,**{k:{'hidden':False,'softEdge':0,'opacity':1}[k]})
    t('style_object',1,s,'many',slideRef=s,objectIds=[A,B],fill='#123456',shadow=True); t('list_shapes',0,query='arrow'); r=t('list_icons',0,query='chart'); ic=t('insert_icon',1,s,slideRef=s,name=r['icons'][0],x=40,y=380,color='#c0c')['objectId']
    i=t('insert_image',1,s,'path',slideRef=s,path=D+'/a.png',alt='x',x=300,y=40,w=120,h=80,fit='cover')['objectId']; t('adjust_image',1,s,slideRef=s,objectId=i,brightness=60,zoom=150,opacity=50); t('insert_media_file',1,s,slideRef=s,path=D+'/s.wav',x=20,y=480,w=300,autoplay=True)
    t('format_text',1,s,'match',slideRef=s,objectId=A,match='Start',color='#ffff00',bold=True); t('format_text',1,s,'valign',slideRef=s,objectId=B,verticalAlign='top'); t('format_text',1,s,'upper',slideRef=s,objectId=A,textTransform='uppercase')
    bx=t('add_text_box',1,s,'md',slideRef=s,x=560,y=40,w=360,h=60,fontSize=16,text='- **Bold** item\n  - child\n- [site](https://example.com)',format='markdown')['objectId']
    t('update_text',1,s,'list',slideRef=s,objectId=bx,text='one\ntwo\nthree'); check('list keeps its items', pg.evaluate("deck.slides[cur].h.match(/<li/g).length") == 3)
    g=t('group_objects',0,slideRef=s,objectIds=[A,C])['groupId']; t('resize_object',1,s,'group',slideRef=s,objectId=g,w=400,h=300); t('move_object',1,s,'in group',slideRef=s,objectId=C,x=300,y=200); t('update_text',1,s,'in group',slideRef=s,objectId=A,text='Inside')
    o0={o['id']:o for o in raw('get_slide_objects',slideRef=s)[1]['objects']}; dom=pg.evaluate("[...document.querySelectorAll('#frame [data-sfid]')].map(e=>{const f=document.querySelector('#frame').getBoundingClientRect(),r=e.getBoundingClientRect(),k=960/f.width;return [e.dataset.sfid,Math.round((r.x-f.x)*k),Math.round((r.y-f.y)*k),Math.round(r.width*k)]})")
    off = [(x,o0[x[0]]['x'],o0[x[0]]['y'],o0[x[0]]['w']) for x in dom if x[0] in o0 and o0[x[0]]['type'] in('shape','group','image','line') and (abs(o0[x[0]]['x']-x[1])>3 or abs(o0[x[0]]['w']-x[3])>3)]; check('positions match the screen', not off, off)
    t('ungroup_objects',0,slideRef=s,groupId=g); t('reorder_objects',1,s,'back',slideRef=s,objectId=B,to='back'); t('reorder_objects',0,s,'front',slideRef=s,objectId=B,to='front'); t('align_objects',1,s,'slide',slideRef=s,objectIds=[B],alignment='left')
    u0=pg.evaluate("deck.slides[cur].h"); t('align_objects',1,s,'3',slideRef=s,objectIds=[A,B,C],alignment='right'); t('undo_last_change',1,s); check('undo takes back one step', pg.evaluate('deck.slides[cur].h') == u0); t('redo_last_change',1,s)
    for k,e in ((A,'Fade'),(B,'zoom'),(C,'pulse')): t('add_animation',0,None,e,slideRef=s,objectId=k,effect=e)
    r=t('reorder_animations',0,slideRef=s,objectOrder=[C,A,B]); check('animation order', [x.get('objectId') for x in (r.get('sequence') or r.get('steps') or r.get('timeline') or [])]==[C,A,B]); t('list_effects',0,query='push')
    c=t('add_comment',1,s,slideRef=s,text='Look',x=300,y=200)['commentId']; t('update_comment',0,commentId=c,reply='ok',resolved=True); t('list_comments',0); check('comment in the app', pg.evaluate("deck.slides[cur].cm[0].r.length") == 1); t('update_comment',0,None,'rm',commentId=c,remove=True)
    sec=t('add_slide_section',0,title='A',startSlideIndex=1)['id']; t('update_slide_section',0,sectionId=sec,title='B'); t('update_slide_section',0,None,'rm',sectionId='B',remove=True)
    t('insert_diagram',1,s-1,slideRef=0,kind='SWOT',items=['a','b','c','d'])
    t('update_slide',1,0,'title on template',slideRef=0,title='My title'); go(0); L=raw('get_slide_objects',slideRef=0)[1]['objects']; f=[o for o in L if o.get('inFlow')]
    if f: t('format_text',1,0,'template',slideRef=0,objectId=f[0]['id'],color='#e00000',fontSize=70); t('show_slide',0,slideRef=0,objectIds=[f[-1]['id']])
    t('create_slide',0,title='T'); s=raw('get_presentation_info')[1]['slideCount']-1; tb=t('create_table',1,s,slideRef=s,rows=[['A','B','C'],['1','2','3'],['4','5','6']],y=120,h=200)['objectId']; K=dict(slideRef=s,objectId=tb)
    t('update_cell',1,s,'look',**K,rowIndex=1,colIndex=1,fill='#fc0',color='#00c',bold=True,align='right',fontSize=30); t('merge_table_cells',1,s,**K,startRow=1,startCol=1,endRow=2,endCol=2); t('add_table_row',1,s,'mid',**K,values=['x','y','z'],atIndex=2); t('merge_table_cells',1,s,'split',**K,startRow=1,startCol=1,split=True)
    for k,v in dict(headerRow=False,bandedRows=False,totalRow=True,firstColumn=True,lastColumn=True,bandedColumns=True,columnWidths=[3,1,1],headerColor='#f00',fontSize=26).items(): t('format_table',1,s,k,**K,**{k:v})
    t('create_slide',0,title='C'); s=raw('get_presentation_info')[1]['slideCount']-1; ch=t('create_chart',1,s,slideRef=s,chartType='bar',title='Sales',labels=['a','b','c'],values=[10,50,30],series2=[20,20,60],moreSeries=[[5,6,7]],seriesNames=['N','S','E'],seriesColors=['#d00','#0a0','#00d'],xAxisTitle='Month')['objectId']; K=dict(slideRef=s,objectId=ch)
    for k,v in dict(stacking='stacked',legend=False,gridlines=False,yAxisTitle='USD',dataTable=True).items(): t('format_chart',1,s,k,**K,**{k:v})
    t('format_chart',1,s,'two series',**K,stacking='none',dataTable=False,seriesColors=[]); t('update_chart',1,s,'one series',**K,series2=None); 
    for k,v in dict(dataLabels=False,pointColors=['#d00','#0a0','#00d'],errorBars='5',numberFormat='usd',trendline='linear').items(): t('format_chart',1,s,k,**K,**{k:v})
    for ty in 'hbar line area pie donut gauge radar funnel scatter bubble histogram waterfall combo heatmap treemap sunburst box stock'.split(): t('change_chart_type',1,s,ty,**K,chartType=ty)
    t('get_chart_data',0,**K)


def files():
    import zipfile,os
    D=tmp+'/f'; os.makedirs(D)
    t('create_presentation',0,name='Three'); t('create_slides_from_json',0,outline=dict(slides=[dict(title='Agenda',bullets=['one','two apples']),dict(title='Money',chart=dict(type='hbar',labels=['a','b'],series=[dict(name='N',values=[1,2]),dict(name='S',values=[3,4])],stacking='stacked',numberFormat='usd')),dict(title='Tree',chart=dict(type='treemap',labels=['a','b'],values=[3,4]))]))
    go(2); check('several series from JSON', pg.evaluate("document.querySelector('#frame .chart').dataset.s2") == '3|4')
    check('series back to JSON', len(raw('get_presentation_json', slideRefs=[2])[1]['outline']['slides'][0]['chart']['series']) == 2)
    t('duplicate_slide',0,slideRef=1); t('move_slide',0,slideRef=1,toIndex=3); n=raw('get_presentation_info')[1]; t('reorder_slides',0,order=[s['id'] for s in n['slides']][::-1])
    t('delete_slide',0,slideRef=0,confirm=True); r=t('find_and_replace',0,find='apples',replace='pears'); check('replace', pg.evaluate("deck.slides.some(s=>s.h.includes('pears'))")); t('get_deck_health',0); t('get_change_history',0); t('validate_presentation',0); t('inspect_presentation',0)
    t('add_shape',0,slideRef=0,shapeType='Star',fill='#c00',text='S'); o=raw('get_slide_objects',slideRef=0)[1]['objects'][-1]['id']; t('clone_object_to_slide',0,sourceSlideRef=0,objectId=o,targetSlideRef=1); t('batch_execute',0,steps=[dict(tool='add_text_box',args=dict(slideRef=0,text='B')),dict(tool='set_theme_fonts',args=dict(headingFont='Futura'))])
    check('any font', 'Futura' in pg.evaluate("getComputedStyle(document.querySelector('#frame h1,#frame h2')||document.body).fontFamily"))
    raw('add_text_box',slideRef=0,text='line A',x=20,y=20,w=100,h=40); raw('add_connector',slideRef=0,start=dict(x=1,y=1),end=dict(x=90,y=90)); raw('create_table',slideRef=0,rows=[['q','w'],['1','2']]); raw('insert_icon',slideRef=0,name='home')
    for n2,k in (('export_to_pptx',{}),('export_to_pdf',{}),('export_slide_to_image',dict(slideRef=0)),('export_deck_markdown',{}),('export_presentation',dict(format='json')),('get_export_status',{})):
        t(n2,0,**k)
    for f in 'pptx pdf png jpg html svg odp json markdown'.split():
        e={'json':'slidebeta','markdown':'md'}.get(f,f); r=t('export_from_editor',0,None,f,format=f,path=f'{D}/x.{e}',overwrite=True); check('export ' + f, r.get('path') == f'{D}/x.' + {'png':'zip','jpg':'zip'}.get(f,e) and os.path.getsize(r['path']) > 100)
    t('save_presentation_file',0,path=D+'/p.slidebeta')
    for e in ('p.slidebeta','x.pptx','x.odp','x.md','x.slidebeta'): r=t('open_presentation_file',0,None,e,path=f'{D}/{e}',confirm=True); check('open ' + e, r.get('slideCount') == 4)
    t('save_presentation',0,fileName='lib1'); L=t('list_presentations',0); d=t('duplicate_presentation',0,newName='Dup'); t('open_presentation',0,deckId=d.get('deckId','')); t('delete_presentation',0,deckId=d.get('deckId',''),confirm=True); t('import_presentation',0,format='markdown',content='# A\n- b\n# C\ntext'); t('close_presentation',0)
    t('create_slide',0,title='x'); t('set_presentation_json',0,json=dict(title='J',slides=[dict(title='a'),dict(title='b')])); t('patch_presentation_json',0,patch=[dict(op='replace',path='/slides/0/n',value='hey')]); t('validate_presentation_json',0); t('get_json_schema',0); t('get_presentation_json',0)
    t('open_editor',0); t('get_editor_status',0); t('show_slide',0,slideRef=1); t('capture_slides',0,slideRefs=[0,1],width=400)
    for ac in ('start','next','previous','black','white','stop'): t('control_slideshow',0,None,ac,action=ac)
    r=t('list_editor_commands',0,query='format shape'); t('list_editor_actions',0); t('run_editor_action',0,actions=[dict(type='list_images')] ); t('undo_in_editor',0); t('find_tools',0,query='connector')


def refusals():
    t('create_presentation',0,name='Bad'); raw('create_slide',title='X',layout='blank'); s=1; o=raw('add_shape',slideRef=1,shapeType='rect',text='q')[1]['objectId']; h=pg.evaluate("deck.slides[1].h")
    N=dict(slideRef=1,objectId=o)
    for n,k in [('add_shape',dict(slideRef=1,shapeType='zorg')),('add_shape',dict(slideRef=99)),('update_text',dict(slideRef=1,objectId='nope',text='x')),('style_object',dict(**N,fill='red;background:url(javascript:1)')),('style_object',dict(**N,fill='</div><script>')),('add_hyperlink',dict(**N,url='javascript:alert(1)')),('add_hyperlink',dict(**N,url='#slide-99')),('insert_image',dict(slideRef=1,path='/nope.png')),('insert_image',dict(slideRef=1,path='/etc/passwd')),('insert_image',dict(slideRef=1)),('insert_media_file',dict(slideRef=1,path='a.mp4')),('apply_theme',dict(themeId='zzz')),('set_theme_colors',dict(ac='blurple')),('add_animation',dict(**N,effect='zork')),('add_transition',dict(slideRef=1,transition='zork')),('create_chart',dict(slideRef=1,labels=['a'],values=[1,2])),('create_chart',dict(slideRef=1,chartType='nope',labels=['a'],values=[1])),('update_cell',dict(**N,rowIndex=0,colIndex=0,value='x')),('format_table',dict(**N,tableStyle='zz')),('group_objects',dict(slideRef=1,objectIds=[o,'q'])),('ungroup_objects',dict(slideRef=1,groupId=o)),('insert_icon',dict(slideRef=1,name='zzzz')),('add_connector',dict(slideRef=1,**{'from':o})),('add_connector',dict(slideRef=1,**{'from':o,'to':'x'})),('format_text',dict(**N,match='zebra',bold=True)),('update_comment',dict(commentId='x:1',reply='a')),('update_slide_section',dict(sectionId='x',title='a')),('delete_object',N),('set_slide_background',dict(slideRef=1,background='red}body{')),('change_slide_layout',dict(slideRef=1,layout='zz')),('create_slide',dict(layout='zz')),('open_presentation',dict(deckId='zzz')),('run_editor_command',dict(command='zzz')),('run_editor_action',dict(actions=[dict(type='zzz')])),('insert_diagram',dict(kind='zz',items=['a','b'])),('fill_editor_dialog',dict(fields=[dict(ref='r999',value='x')])),('batch_execute',dict(steps=[dict(tool='add_shape',args=dict(slideRef=1)),dict(tool='add_shape',args=dict(slideRef=77))])),('patch_presentation_json',dict(patch=[dict(op='remove',path='/slides')])),('set_presentation_json',dict(json='{"slides": [}')),('open_presentation_file',dict(path='/nope.pptx',confirm=True)),('save_presentation_file',dict(path='/nope/x.json')),('crop_image',dict(**N,top=10)),('update_theme',dict(themeId='ocean',bg='#fff')),('delete_slide',dict(slideRef=0)),('reorder_slides',dict(order=[0])),('capture_slides',dict(slideRefs=[44])),('clone_object_to_slide',dict(sourceSlideRef=1,objectId='x',targetSlideRef=0))]:
        ok,r=raw(n,**k); pg.wait_for_timeout(30); same=pg.evaluate("deck.slides[1].h")==h and pg.evaluate("deck.slides.length")==2
        check('refused: ' + n + ' ' + str(k)[:60], not ok and same, r)


def commands():
    import os
    k,n=PART, 3; L=raw('list_editor_commands',limit=1000)[1]['commands']
    pg.on('dialog',lambda d:d.dismiss()); pg.on('filechooser',lambda f:None)
    SET="""k=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(document.getElementById('pres').classList.contains('on'))stop();while(deck.slides.length>2)deck.slides.pop();deck.theme='white';deck.slides[0].h='<div class="s"></div>'+(k=='t'?'<div class="fx" data-sfid="a" style="left:60px;top:60px;width:300px;height:150px"><table class="tbl" data-t6s="ac" data-t6o="hr"><tbody><tr><th contenteditable="true">A</th><th contenteditable="true">B</th></tr><tr><td contenteditable="true">1</td><td contenteditable="true">2</td></tr></tbody></table></div>':'<div class="fx ed" data-sfid="a" style="left:60px;top:60px;width:300px;height:120px;background:#1f5fd1;color:#fff"><p contenteditable="true">Hello wrold text</p></div>')+'<div class="fx ed" data-sfid="b" style="left:500px;top:260px;width:200px;height:90px;background:#c2500f"><p contenteditable="true">Two</p></div>';go(0);render();pick(document.querySelector('#frame [data-sfid=a]'))}"""
    for c in L[k::n]:
        pg.evaluate(SET,'t' if 'able' in c['where'] else 'x'); e0=len(errs); ar={'command':c['id'],'confirm':True,'answers':['Test']}
        if c.get('options'): ar['value']=c['options'][min(1,len(c['options'])-1)]
        ok,r=raw('run_editor_command',**ar)
        check('command ' + c['id'], ok and len(errs) == e0, (r, errs[e0:]))


def actions():
    AA=raw('list_editor_actions')[1]; L=AA['actions']
    for ac in L:
        f=ac.get('fields','')
        pg.evaluate("""()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());while(deck.slides.length>3)deck.slides.pop();while(deck.slides.length<3)deck.slides.push({id:'z'+deck.slides.length,h:deck.slides[0].h});deck.slides[0].h='<div class="s"><h1 contenteditable="true">Title teh word</h1><ul contenteditable="true"><li>beta 2</li><li>alpha 1</li></ul></div><div class="fx ed" data-sfid="a" style="left:60px;top:360px;width:200px;height:90px"><p>Hello</p></div>';go(0);render();pick(document.querySelector('#frame [data-sfid=a]'))}""")
        ok,r=raw('run_editor_action',actions=[dict(type=ac['type'],slide=1,text='Hello',find='alpha',replace='gamma',name='N1',title='T',minutes=5,color='#cc0000',words=['Hello'],items=['a','b'],value=1)],confirm=True)
        check('action ' + ac['type'], ok, r)


def exports():
    raw('create_presentation', name='Export')
    raw('create_slides_from_json', outline=dict(slides=[dict(title=k, chart=dict(type=k, labels=['a', 'b', 'c'], values=[3, 4, 5])) for k in ('bar', 'pie', 'line')]))
    raw('create_slide', title='Shapes'); s = raw('get_presentation_info')[1]['slideCount'] - 1
    a, b = [raw('add_shape', slideRef=s, shapeType=n, x=60 + i * 300, y=200, w=170, h=130, fill='#1f5fd1', text=n)[1]['objectId'] for i, n in enumerate(('Oval', 'Star'))]
    t('add_connector', 1, s, slideRef=s, **{'from': a, 'to': b}); raw('create_slide', title='Table'); raw('create_table', slideRef=s + 1, rows=[['Item', 'Q1'], ['North', '10']])
    check('shape text uses the theme font', 'Georgia' not in pg.evaluate(f"(go({s}),getComputedStyle(document.querySelector('#frame .ed p')).fontFamily)"))
    t('export_from_editor', 0, format='pptx', path=tmp + '/x.pptx'); z = zipfile.ZipFile(tmp + '/x.pptx'); xml = {n: z.read(n).decode() for n in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml', n)}
    check('charts stay editable', sum(n.startswith('ppt/charts/chart') for n in z.namelist()) == 3, z.namelist())
    check('no leftovers from the exporter', not [n for n, v in xml.items() if '__SF' in v]); text = ''.join(xml.values())
    check('table stays a table', '<a:tbl>' in text); check('oval stays an oval', 'prst="ellipse"' in text)
    # pictures from the web, on a slide made only of free boxes; no internet needed
    raw('create_slide', title='Pictures'); go(s + 2)
    for i in (1, 2): pg.evaluate("([u,i])=>sfWebImg.put('add',{full:u,title:'P'+i,credit:'Maker '+i,src:'Test'})", [PNG, i])
    r = pg.evaluate("({failed:sfWebImg.failed(),n:[...document.querySelectorAll('#frame [data-nm=Picture]')].map(e=>e.style.left),cap:document.querySelector('#frame [data-wcap]')?.textContent})")
    check('pictures go on a slide of free boxes', not r['failed'] and len(set(r['n'])) == 2, r); check('every picture keeps its credit', 'Maker 1' in r['cap'] and 'Maker 2' in r['cap'], r)


def catalog():
    check('nothing open is said plainly', t('read_editor_window', 0).get('open') is False)
    o = t('add_shape', 0, slideRef=0, shapeType='rect', fill='#123456')['objectId']; t('show_slide', 0, slideRef=0, objectIds=[o])
    t('run_editor_command', 0, command='sfp_fmt')
    check('the dialog as text', len(str(t('read_editor_window', 0))) > 200)
    app = json.loads((Path(__file__).parents[2] / 'mcp-server/src/services/app-catalog.json').read_text())
    themes = set(pg.evaluate("[...document.querySelectorAll('#theme option')].map(o=>o.value).filter(Boolean)"))
    check('themes are the ones in the app', themes and not (themes - {'custom'}) ^ set(app['themes']), (len(themes), len(app['themes'])))
    for kind, box in (('animations', '#anm'), ('transitions', '#tr')):
        have = set(pg.evaluate(f"[...document.querySelectorAll('{box} option')].map(o=>o.value).filter(Boolean)")); ours = {r[0] for r in app[kind]}
        check(kind + ' are the ones in the app', have and have == ours, (have - ours, ours - have))
    tools = {x['name'] for x in agent.ask('tools/list')['tools']}
    source = Path(__file__).read_text()
    check('every tool is tried here or needs the internet', not {n for n in tools if f"'{n}'" not in source} - {'search_media', 'insert_media'}, {n for n in tools if f"'{n}'" not in source})


def main(part):
    global agent, pg, errs, tmp, PART
    tmp = tempfile.mkdtemp(); agent = live.Agent(tmp); info = Path(tmp) / 'state/daemon.json'; PART = int(part[-1]) if part[-1].isdigit() else 0
    for _ in range(100):
        if info.exists(): break
        time.sleep(.05)
    with sync_playwright() as p:
        browser = p.chromium.launch(); pg = browser.new_page(viewport={'width': 1500, 'height': 950}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f"http://127.0.0.1:{json.loads(info.read_text())['port']}"); pg.wait_for_function("window.sfMcpBridge&&document.querySelector('#sfm_agent')"); pg.wait_for_timeout(900)
        pg.click('#sfm_agent'); pg.locator('#sf_mcp_live').check(); pg.wait_for_function("sfMcpBridge.getStatus().state==='Connected'"); pg.click('#sf_mcp_close')
        try: globals()[part.rstrip('012')]()
        finally: browser.close(); agent.p.kill()
    check('no errors in the page', not errs, errs[:3])
    print(f'{part}: {count[0]} checks, {len(bad)} failed'); [print('  ✗', b) for b in bad]
    return 1 if bad else 0


if __name__ == '__main__':
    if len(sys.argv) > 1: sys.exit(max(main(p) for p in sys.argv[1:]))
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(5) as pool: # five windows at a time, the slow parts first
        codes = list(pool.map(lambda p: subprocess.run([sys.executable, '-u', __file__, p]).returncode, sorted(PARTS, key=lambda p: not p.startswith(('commands', 'objects', 'basics')))))
    sys.exit(1 if any(codes) else 0)
