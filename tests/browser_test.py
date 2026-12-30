#!/usr/bin/env python3
"""Chromium smoke and regression tests with simulated HA states.

Optional --baseline compares the released 1.5.0 script against the new card.
No external services or Home Assistant installation are required.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
import os
import re
from html.parser import HTMLParser
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ASSET = ROOT / 'ha-room-temp-humidity-card.js'
EXPECTED_VERSION = 'v' + re.search(r"^const VERSION = '([^']+)';$", (ROOT / 'src/constants.js').read_text(encoding='utf-8'), re.MULTILINE).group(1)
COUNT = 0


def check(condition, label):
    global COUNT
    if not condition:
        raise AssertionError(label)
    COUNT += 1
    print(f'PASS {label}')


HTML = '''<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
body{font-family:Arial,sans-serif;margin:20px;background:#17191d;color:#eee;--primary-text-color:#eee;--secondary-text-color:#a4a4a4;--secondary-background-color:#22262b;--divider-color:#62666c;--primary-color:#50aaff;--error-color:#f55;}
ha-card{display:block} #cards{width:360px;display:grid;gap:12px} #editor{margin-top:24px;width:460px;max-width:100%} .light{background:#f5f5f5;color:#20242a;--primary-text-color:#20242a;--secondary-text-color:#646970;--secondary-background-color:#fff;--divider-color:#c5c8ca;--primary-color:#006caa;}
</style></head><body><div id="cards"></div><div id="editor"></div></body></html>'''

# Stub only the host controls used by the card. Use native CSS and real shadow DOM.
SETUP = '''(native) => {
    if (!customElements.get('ha-card')) customElements.define('ha-card',class extends HTMLElement{});
    if (!customElements.get('ha-icon')) customElements.define('ha-icon',class extends HTMLElement{});
    if(native){
        customElements.define('ha-entity-picker',class extends HTMLElement{});
        customElements.define('ha-icon-picker',class extends HTMLElement{});
    }
    window.makeHass = (language='de',rh='65',outRH='30',temp='20',outTemp='5',unit='°C')=>({language,states:{
      'sensor.room_temp':{state:temp,attributes:{unit_of_measurement:unit,friendly_name:'Room temperature',device_class:'temperature'}},
      'sensor.room_humidity':{state:rh,attributes:{unit_of_measurement:'%',friendly_name:'Room humidity',device_class:'humidity'}},
      'sensor.outside_temp':{state:outTemp,attributes:{unit_of_measurement:'°C',friendly_name:'Outdoor temperature',device_class:'temperature'}},
      'sensor.outside_humidity':{state:outRH,attributes:{unit_of_measurement:'%',friendly_name:'Outdoor humidity',device_class:'humidity'}},
      'sensor.other':{state:'5',attributes:{unit_of_measurement:'W',friendly_name:'Other'}},
    }});
    window.cardType = window.__isBaseline ? 'room-climate-card' : 'ha-room-temp-humidity-card';
    window.editorType = window.__isBaseline ? 'room-climate-card-editor' : 'ha-room-temp-humidity-card-editor';
    window.baseConfig={type:`custom:${window.cardType}`,name:'Living room',temperature_entity:'sensor.room_temp',humidity_entity:'sensor.room_humidity',outdoor_temperature_entity:'sensor.outside_temp',outdoor_humidity_entity:'sensor.outside_humidity',show_absolute_humidity:true,humidity_color_mode:'gradient'};
    window.mount=(config={},hass=makeHass(),type=window.cardType)=>{
        const card=document.createElement(type); document.querySelector('#cards').replaceChildren(card);
        card.setConfig({...baseConfig,...config}); card.hass=hass; return card;
    };
    window.mountEditor=(config={},hass=makeHass(),type=window.editorType)=>{
        const editor=document.createElement(type); document.querySelector('#editor').replaceChildren(editor);
        window.events=[];editor.addEventListener('config-changed',event=>events.push(structuredClone(event.detail.config)));
        editor.setConfig({...baseConfig,...config});editor.hass=hass;return editor;
    };
    window.snapshot=(card)=>{const root=card.shadowRoot, q=s=>root.querySelector(s), css=e=>getComputedStyle(e);return {
        name:q('.name').textContent,temperature:q('.temperature').textContent,humidity:q('.bar-right').textContent,
        ventilation:q('.vent').textContent,tooltip:q('.vent').title,absolute:q('.absolute').textContent,
        ventHidden:q('.vent').hidden,absHidden:q('.absolute').hidden,fill:q('.fill').style.width,
        fillColor:css(q('.fill')).backgroundColor,ventColor:css(q('.vent')).color,
        background:css(q('ha-card')).backgroundColor,border:css(q('ha-card')).borderTopColor,
        borderWidth:css(q('ha-card')).borderTopWidth,radius:css(q('ha-card')).borderTopLeftRadius,
        shadow:css(q('ha-card')).boxShadow,text:css(q('ha-card')).color,
        roomIcon:q('.top ha-icon').getAttribute('icon'),humidityIcon:q('.bar-left ha-icon').getAttribute('icon'),
        tempLabel:q('.top').getAttribute('aria-label'),humidityLabel:q('.humidity-button').getAttribute('aria-label'),
        rows:card.getGridOptions(),cardSize:card.getCardSize(),
    }};
    window.editorSnapshot=(editor)=>{const root=editor.shadowRoot;return {
        legends:[...root.querySelectorAll('legend')].map(e=>e.textContent),
        inputs:[...root.querySelectorAll('input[data-key],select[data-key]')].map(e=>[e.dataset.key,e.value,e.checked]),
        thresholds:[...root.querySelectorAll('[data-level]')].map(e=>[e.dataset.level,e.dataset.part,e.value]),
        labels:[...root.querySelectorAll('[data-label]')].map(e=>e.dataset.label),
        presets:[...root.querySelectorAll('[data-presets] button')].map(e=>[e.dataset.iconValue,e.textContent,e.getAttribute('aria-pressed')]),
        conditional:root.querySelector('.conditional').hidden,
        scale:root.querySelector('.gradient-scale').style.background,
        preview:root.querySelector('.gradient-preview-value').textContent,
        opacity:[...root.querySelectorAll('[data-opacity]')].map(e=>e.textContent),
    }};
    window.change=(editor,key,value,kind='change')=>{let input=editor.shadowRoot.querySelector(`[data-key="${key}"]`);if(input.type==='checkbox')input.checked=value;else input.value=value;input.dispatchEvent(new Event(kind,{bubbles:true}));};
}'''


def make_page(browser, asset, native=False, errors=None, requests=None):
    page = browser.new_page(viewport={'width': 1000, 'height': 850}, device_scale_factor=1)
    if errors is not None:
        page.on('pageerror', lambda e: errors.append(str(e)))
    if requests is not None:
        page.on('request', lambda r: requests.append(r.url) if r.url.startswith(('http://','https://')) else None)
    page.set_content(HTML)
    page.evaluate('(isBaseline) => { window.__isBaseline = isBaseline; }', asset.name == 'baseline-v1.5.0.js')
    page.evaluate(SETUP, native)
    page.add_script_tag(path=str(asset))
    return page


class EditorTemplateText(HTMLParser):
    """Independent source of expected text and attributes for browser tests."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.texts = set()
        self.attributes = set()

    def handle_data(self, data):
        if data.strip():
            self.texts.add(data.strip())

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in ('data-label', 'placeholder', 'aria-label', 'title') and value:
                self.attributes.add(value)


def check_localization(page, native=False):
    """Exercise every language using the one supported card type and editor."""
    messages = json.loads((ROOT / 'src/translations.json').read_text(encoding='utf-8'))
    parser = EditorTemplateText()
    parser.feed((ROOT / 'src/templates/editor.html').read_text(encoding='utf-8'))
    parser.close()
    language_order = ['de', 'en', 'fr', 'es', 'it', 'nl', 'pl']
    for i, lang in enumerate(language_order):
        def tr(key, **params):
            text = key if i == 0 else messages[key][i - 1]
            for name, value in params.items():
                text = text.replace('{' + name + '}', str(value))
            return text

        expected = {
            'lang': lang,
            'text': [tr(key) for key in sorted(parser.texts & messages.keys())],
            'attributes': [tr(key) for key in sorted(parser.attributes & messages.keys())],
            'room': tr('Klima'),
            'vent': [tr(key) for key in ('Lüften empfohlen', 'Lüften nicht notwendig', 'Status unbekannt')],
            'threshold': tr('Stufe {n}: ab Prozent', n=1),
            'remove': tr('Stufe {n} entfernen', n=1),
            'preset': tr('Kinderzimmer'),
            'picker': tr('Temperatur innen'),
            'empty': tr('Entität auswählen …'),
            'missing': tr('{value} (nicht in der Liste)', value='sensor.missing'),
            'temperature': tr('Temperatur'),
        }
        for card_type in ('ha-room-temp-humidity-card',):
            expected['type'] = card_type
            expected['native'] = native
            result = page.evaluate("""args=>{
                const config={type:'custom:'+args.type,language:'de',name:'Custom room',temperature_entity:'sensor.missing',humidity_color_mode:'steps'};
                const e=mountEditor(config,makeHass('de'),args.type+'-editor');
                const root=e.shadowRoot, name=root.querySelector('[data-key=name]');
                change(e,'language',args.lang);
                const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
                const text=[];
                while(walker.nextNode()) {
                    const node=walker.currentNode;
                    if(node.parentElement?.tagName!=='STYLE')text.push(node.nodeValue.trim());
                }
                const attributes=[...root.querySelectorAll('[data-label],[placeholder],[aria-label],[title]')].flatMap(node=>['data-label','placeholder','aria-label','title'].map(a=>node.getAttribute(a)).filter(Boolean));
                const picker=root.querySelector('[data-picker=temperature_entity]');
                const fallback=picker.querySelector('select');
                const pickerLabel=args.native?picker.querySelector('ha-entity-picker').label:picker.querySelector('label').firstChild.nodeValue;
                const results={
                    staticText:args.text.filter(value=>!text.includes(value)),
                    staticAttrs:args.attributes.filter(value=>!attributes.includes(value)),
                    preserved:name===root.querySelector('[data-key=name]')&&name.value==='Custom room'&&events.at(-1).type===config.type&&events.at(-1).temperature_entity==='sensor.missing',
                    threshold:root.querySelector('[data-level="0"][data-part=from]').getAttribute('aria-label')===args.threshold,
                    remove:root.querySelector('.remove').getAttribute('aria-label')===args.remove,
                    preset:root.querySelector('[data-icon-value="mdi:baby-face-outline"]').lastChild.nodeValue===args.preset,
                    picker:pickerLabel===args.picker&&(args.native||Array.from(fallback.options).some(o=>o.value===''&&o.textContent===args.empty)&&Array.from(fallback.options).some(o=>o.value==='sensor.missing'&&o.textContent===args.missing)),
                };
                const c=mount({type:config.type,name:null,language:args.lang},makeHass('de','65','30'),args.type);
                const a=[snapshot(c)];
                c.hass=makeHass('de','54','unavailable');a.push(snapshot(c));
                c.hass=makeHass('de','65','unavailable');a.push(snapshot(c));
                results.card=a.every((s,i)=>s.name===args.room&&s.ventilation===args.vent[i]&&s.tempLabel.includes(args.temperature));
                return results;
            }""", expected)
            check(not result['staticText'] and not result['staticAttrs'] and all(result[name] for name in ('preserved','threshold','remove','preset','picker','card')),
                  f'{card_type}: {lang} full editor text, dynamic labels and defaults ({"native" if native else "fallback"} pickers) {result}')


def run(browser, baseline=None, artifacts=None):
    errors, requests = [], []
    page = make_page(browser, ASSET, errors=errors, requests=requests)
    ev = page.evaluate
    check(ev("['ha-room-temp-humidity-card','ha-room-temp-humidity-card-editor'].every(name=>!!customElements.get(name))"), 'Card and editor use their unique names')
    check(ev("customElements.get('ha-room-temp-humidity-card').getStubConfig().type === 'custom:ha-room-temp-humidity-card'"), 'New card stub uses the canonical type')
    check(ev("!customElements.get('klima-card') && !customElements.get('klima-card-editor')"), 'Old project names are not registered')
    page.add_script_tag(path=str(ASSET))
    check(ev("window.customCards.filter(c=>c.type==='ha-room-temp-humidity-card').length===1"), 'Duplicate resource registration does not duplicate card picker')
    check(ev("!customElements.get('room-climate-card') && !customElements.get('room-climate-card-editor')"), 'Conflicting unprefixed card/editor elements are not registered')
    check(ev("window.customCards.some(c=>c.type==='ha-room-temp-humidity-card' && c.name==='Room Temp & Humidity Card')"), 'Card picker shows distinct project name')
    check(ev("customElements.get('ha-room-temp-humidity-card').getConfigElement().localName==='ha-room-temp-humidity-card-editor'"), 'Unique editor element bound to primary card')
    # Simulate another installed HACS card claiming the old tag in a separate page.
    conflict = browser.new_page()
    conflict.set_content(HTML)
    conflict.evaluate("() => {class OtherRoomClimateCard extends HTMLElement{};class OtherRoomClimateEditor extends HTMLElement{};window.ForeignCard=OtherRoomClimateCard;window.ForeignEditor=OtherRoomClimateEditor;customElements.define('room-climate-card',OtherRoomClimateCard);customElements.define('room-climate-card-editor',OtherRoomClimateEditor)}")
    conflict.add_script_tag(path=str(ASSET))
    check(conflict.evaluate("() => customElements.get('room-climate-card')===ForeignCard && customElements.get('room-climate-card-editor')===ForeignEditor && !!customElements.get('ha-room-temp-humidity-card') && !!customElements.get('ha-room-temp-humidity-card-editor') && !customElements.get('klima-card') && !customElements.get('klima-card-editor')"), 'Other HACS room-climate-card can load first')
    conflict.close()
    reverse = browser.new_page()
    reverse.set_content(HTML)
    reverse.add_script_tag(path=str(ASSET))
    reverse.evaluate("() => {class OtherRoomClimateCard extends HTMLElement{};class OtherRoomClimateEditor extends HTMLElement{};customElements.define('room-climate-card',OtherRoomClimateCard);customElements.define('room-climate-card-editor',OtherRoomClimateEditor)}")
    check(reverse.evaluate("() => !!customElements.get('room-climate-card') && !!customElements.get('room-climate-card-editor') && !!customElements.get('ha-room-temp-humidity-card') && !!customElements.get('ha-room-temp-humidity-card-editor')"), 'Other HACS room-climate-card can load second')
    reverse.close()
    check(ev("snapshot(mount()).ventilation==='Lüften empfohlen'"), 'Dry outdoor air at high indoor RH recommends ventilation')
    check(ev("snapshot(mount({},makeHass('de','54','unavailable'))).ventilation==='Lüften nicht notwendig'"), 'Low humidity short-circuits missing outdoor sensor')
    check(ev("snapshot(mount({},makeHass('de','60','unavailable'))).ventilation==='Status unbekannt'"), 'At threshold missing data gives unknown')
    check(ev("snapshot(mount({},makeHass('de','65','95','20','25'))).ventilation==='Lüften nicht notwendig'"), 'Moister outdoor air does not recommend ventilation')
    check(ev("snapshot(mount({},makeHass('de','unknown'))).fill==='0%'"), 'Unavailable humidity clears bar')
    check(ev("snapshot(mount({},makeHass('de','55','30','68','5','°F'))).temperature==='68 °F'"), 'Fahrenheit display preserved')
    check(ev("snapshot(mount({show_ventilation:false})).ventHidden && snapshot(mount({show_ventilation:false})).absHidden"), 'Optional ventilation hides both lines')
    check(ev("snapshot(mount({show_absolute_humidity:false})).absHidden && snapshot(mount({show_absolute_humidity:true})).cardSize===3"), 'Absolute humidity and dashboard grid size')
    check(ev("snapshot(mount({type:'custom:ha-room-temp-humidity-card',room_icon_color:'#123456',room_icon:'mdi:sofa'})).roomIcon==='mdi:sofa'"), 'Configured room icon and color')
    check(ev("(()=>{const c=mount({background_opacity:0});const color=getComputedStyle(c.shadowRoot.querySelector('ha-card')).backgroundColor;return color==='transparent'||color==='rgba(0, 0, 0, 0)'})()"), 'Transparent card background independent of CSS serialization')
    check(ev("(()=>{const c=snapshot(mount({background_color:'#112233',background_opacity:50,border_color:'#445566',border_opacity:50,border_width:2,border_radius:8,show_shadow:false}));return c.background==='rgba(17, 34, 51, 0.5)'&&c.borderWidth==='2px'&&c.radius==='8px'&&c.shadow==='none'})()"), 'Custom appearance applies')
    check(ev("(()=>{const c=mount();const root=c.shadowRoot;let ids=[];c.addEventListener('hass-more-info',e=>ids.push(e.detail.entityId));root.querySelector('.top').click();root.querySelector('.humidity-button').click();return ids.join(',')==='sensor.room_temp,sensor.room_humidity'})()"), 'Entity buttons emit native more-info events')
    check(ev("(()=>{const c=mount();const node=c.shadowRoot.querySelector('.fill');c.hass=makeHass('de','55');return node===c.shadowRoot.querySelector('.fill')&&node.style.width==='55%'})()"), 'Live state updates preserve card DOM')
    languages={'de':'Lüften empfohlen','en':'Ventilation recommended','fr':None,'es':None,'it':None,'nl':None,'pl':None}
    for language, expected in languages.items():
        result=ev("lang=>{const c=mount({name:'Custom room'},makeHass(lang));const e=mountEditor({},makeHass(lang));return {snapshot:snapshot(c),legend:e.shadowRoot.querySelector('legend').textContent,version:e.shadowRoot.querySelector('[data-version]').textContent}}",language)
        check(result['snapshot']['name']=='Custom room' and result['snapshot']['ventilation'] and (expected is None or result['snapshot']['ventilation']==expected) and result['version']==EXPECTED_VERSION, f'{language}: translated card and editor version')
        if language != 'de':
            check(result['legend']!='Raum und Sensoren',f'{language}: editor localized')
    check(ev("(()=>{const c=mount({name:'',ventilation_yes_text:'Custom advice'},makeHass('fr'));return snapshot(c).name===''&&snapshot(c).ventilation==='Custom advice'})()"), 'Explicit empty name and custom ventilation message preserved')
    check(ev("(()=>{const e=mountEditor({name:'My room',temperature_entity:'sensor.missing'});return e.shadowRoot.querySelector('[data-key=temperature_entity]').value==='sensor.missing'})()"), 'Fallback picker preserves missing configured entity')
    check(ev("(()=>{const e=mountEditor({name:'My room'});const root=e.shadowRoot;const name=root.querySelector('[data-key=name]');change(e,'language','fr');return name===root.querySelector('[data-key=name]')&&name.value==='My room'&&events.at(-1).language==='fr'&&root.querySelector('legend').textContent!=='Raum und Sensoren'})()"), 'Language change preserves controls and values')
    check(ev("(()=>{const e=mountEditor({ventilation_yes_text:'My advice'});e.shadowRoot.querySelector('.reset-vent-texts').click();return !('ventilation_yes_text' in events.at(-1))&&e.shadowRoot.querySelector('[data-key=ventilation_yes_text]').value==='Lüften empfohlen'})()"), 'Reset custom ventilation text restores translated defaults')
    check(ev("(()=>{const e=mountEditor({});change(e,'show_ventilation',false);return events.at(-1).show_ventilation===false&&e.shadowRoot.querySelector('.conditional').hidden})()"), 'Ventilation editor checkbox changes config and visibility')
    check(ev("(()=>{const e=mountEditor({});change(e,'minimum_indoor_humidity','66.5');return events.at(-1).minimum_indoor_humidity===66.5})()"), 'Humidity threshold can be edited')
    check(ev("(()=>{const e=mountEditor({});change(e,'humidity_color_mode','steps');const root=e.shadowRoot;return events.at(-1).humidity_color_mode==='steps'&&!root.querySelector('[data-humidity-mode=steps]').hidden&&root.querySelector('[data-humidity-mode=gradient]').hidden})()"), 'Color modes switch panels')
    check(ev("(()=>{const e=mountEditor({humidity_color_mode:'steps'});const root=e.shadowRoot;let n=root.querySelectorAll('.level-list .level').length;root.querySelector('.add-level').click();if(events.at(-1).humidity_levels.length!==n+1)return false;root.querySelector('.remove').click();return events.at(-1).humidity_levels.length===n})()"), 'Add and remove fixed humidity thresholds')
    check(ev("(()=>{const e=mountEditor({humidity_color_mode:'gradient'});const root=e.shadowRoot;change(e,'humidity_gradient_start','75');return events.at(-1).humidity_gradient_start<events.at(-1).humidity_gradient_middle&&root.querySelector('[data-key=humidity_gradient_start]').value==='69.9'})()"), 'Gradient point order validated')
    check(ev("(()=>{const e=mountEditor({});const input=e.shadowRoot.querySelector('.gradient-test');input.value='77';input.dispatchEvent(new Event('input',{bubbles:true}));return events.length===0&&e.shadowRoot.querySelector('.gradient-preview-value').textContent==='77.0 %'})()"), 'Humidity simulation updates preview without changing config')
    check(ev("(()=>{const e=mountEditor({});change(e,'background_opacity','55','input');if(events.length!==0||e.shadowRoot.querySelector('[data-opacity=background_opacity]').textContent!=='55 %')return false;change(e,'background_opacity','55');return events.at(-1).background_opacity===55})()"), 'Opacity drag only updates preview until committed')
    check(ev("(()=>{const e=mountEditor({background_opacity:75,border_width:2});e.shadowRoot.querySelector('.reset-appearance').click();return events.at(-1).background_opacity===0&&events.at(-1).border_width===0})()"), 'Reset appearance')
    check(ev("(()=>{const e=mountEditor({});e.shadowRoot.querySelector('[data-icon-value=\"mdi:sofa\"]').click();return events.at(-1).room_icon==='mdi:sofa'})()"), 'Icon presets update selection')
    check(ev("(()=>{const e=mountEditor({type:'custom:ha-room-temp-humidity-card'},makeHass());change(e,'name','Study');return events.at(-1).type==='custom:ha-room-temp-humidity-card'})()"), 'Editor emits canonical YAML type')
    native = make_page(browser, ASSET, native=True, errors=errors, requests=requests)
    check(native.evaluate("(()=>{const e=mountEditor({});let p=e.shadowRoot.querySelector('ha-entity-picker');return !!p&&p.value==='sensor.room_temp'&&p.hass.states['sensor.room_temp'].state==='20'})()"), 'Native HA entity picker contract')
    check(native.evaluate("(()=>{const e=mountEditor({});const p=e.shadowRoot.querySelector('ha-entity-picker');p.dispatchEvent(new CustomEvent('value-changed',{detail:{value:'sensor.other'}}));return events.at(-1).temperature_entity==='sensor.other'})()"), 'Native picker change writes selected entity')
    check(native.evaluate("(()=>{const e=mountEditor({});const p=e.shadowRoot.querySelector('ha-icon-picker');p.dispatchEvent(new CustomEvent('value-changed',{detail:{value:'mdi:bed'}}));return events.at(-1).room_icon==='mdi:bed'})()"), 'Native icon picker change updates config')
    check_localization(page)
    check_localization(native, native=True)
    if baseline:
        old = make_page(browser, baseline, errors=errors, requests=requests)
        # Compare actual rendered properties, not just numerical engine output.
        cases = []
        for lang in languages:
            for rh, out_rh, temp, out_temp in [('54','unavailable','20','5'),('65','30','20','5'),('65','95','20','25'),('60','30','20','5'),('unknown','30','20','5')]:
                cases.append({'lang':lang,'rh':rh,'outRH':out_rh,'temp':temp,'outTemp':out_temp,'config':{}})
        for config in [{'humidity_color_mode':'steps'}, {'show_ventilation':False}, {'show_absolute_humidity':False}, {'room_icon':'mdi:sofa','humidity_icon':'mdi:water','room_icon_color':'#aabbcc'}, {'background_color':'#ffffff','background_opacity':100,'border_width':2,'border_color':'#222222','show_shadow':False,'text_color':'#222222'}, {'humidity_gradient_start':80,'humidity_gradient_middle':60,'humidity_gradient_end':70}, {'minimum_indoor_humidity':0,'minimum_difference':1.5}]:
            cases.append({'lang':'de','rh':'65','outRH':'30','temp':'20','outTemp':'5','config':config})
        expr="item=>snapshot(mount(item.config,makeHass(item.lang,item.rh,item.outRH,item.temp,item.outTemp)))"
        for i, case in enumerate(cases):
            check(ev(expr,case)==old.evaluate(expr,case),f'v1.5.0 card rendering parity {i+1}')
        for lang in languages:
            expr="lang=>editorSnapshot(mountEditor({},makeHass(lang)))"
            check(ev(expr,lang)==old.evaluate(expr,lang),f'v1.5.0 editor controls parity {lang}')
        # The old and new rendered card should be pixel-identical in the same browser.
        for mode, config in [('dark',{}),('light',{'text_color':'#21252b','background_color':'#ffffff','background_opacity':100,'border_width':1,'border_color':'#aaaaaa','show_shadow':False})]:
            expr="config=>{mount(config,makeHass('en'));document.querySelector('#editor').replaceChildren()}"
            ev(expr,config);old.evaluate(expr,config)
            page.wait_for_timeout(450);old.wait_for_timeout(450)
            png_new=page.locator('#cards').screenshot(animations='disabled')
            png_old=old.locator('#cards').screenshot(animations='disabled')
            check(png_new==png_old,f'v1.5.0 {mode} card pixel-identical screenshot')
        old.close()
    if artifacts:
        artifacts.mkdir(parents=True,exist_ok=True)
        for mode in ['dark','light']:
            ev("mode=>{document.body.classList.toggle('light',mode==='light');mount(mode==='light'?{text_color:'#21252b',background_color:'#ffffff',background_opacity:100,border_width:1,border_color:'#bbbbbb',show_shadow:false}:{background_color:'#242932',background_opacity:100},makeHass('en','65','30'));document.querySelector('#editor').replaceChildren()}",mode)
            page.wait_for_timeout(450)
            page.locator('#cards').screenshot(path=str(artifacts/f'preview-{mode}.png'),animations='disabled')
        ev("()=>{document.body.classList.remove('light');mountEditor({humidity_color_mode:'gradient'},makeHass('en'));}")
        for idx,name in enumerate(['sensors','ventilation','humidity-colors','appearance','icons']):
            page.locator('ha-room-temp-humidity-card-editor').locator('fieldset').nth(idx).screenshot(path=str(artifacts/f'editor-{name}.png'),animations='disabled')
        page.locator('ha-room-temp-humidity-card-editor').locator('.editor-header').screenshot(path=str(artifacts/'editor-header.png'),animations='disabled')
    check(not errors, f'No JavaScript runtime errors ({errors})')
    check(not requests, f'No external HTTP requests ({requests})')
    native.close();page.close()


def main():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--baseline',type=Path)
    parser.add_argument('--artifacts',type=Path)
    args=parser.parse_args()
    with sync_playwright() as pw:
        options={'headless':True}
        if os.environ.get('CHROMIUM_EXECUTABLE'):
            options['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
        browser=pw.chromium.launch(**options)
        try:
            run(browser,args.baseline,args.artifacts)
        finally:
            browser.close()
    print(f'{COUNT} browser checks passed')


if __name__=='__main__':
    main()
