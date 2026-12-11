/* Miele WT2790 – Digital Twin card 1.14; read-only, no dependencies. */
(() => {
  const fields = {
    program: ['sensor','Miele Waschprogramm'], mode: ['sensor','Miele Gewählte Betriebsart'],
    remaining: ['sensor','Miele Restlaufzeit Sekunden'], codes: ['sensor','Miele Programmstatus Rohcodes'],
    phase: ['sensor','Miele Programmstatus Kandidat'], motor: ['binary_sensor','Miele Trommelbewegung (Kandidat)'], motor_raw: ['sensor','Miele Kandidat Statusbits 334E'], door: ['binary_sensor','Miele Tür'],
    temperature: ['sensor','Miele Solltemperatur'], spin: ['sensor','Miele Soll-Schleuderdrehzahl'],
    pump: ['binary_sensor','Miele Abwasserpumpe'], water: ['sensor','Miele Wasserstand Rohwert'],
    dry_time: ['sensor','Miele Eingestellte Trockenzeit'], dry_stage: ['sensor','Miele Trockenstufe (teils Kandidat)'],
    stains: ['sensor','Miele Fleckenarten'], soak: ['sensor','Miele Einweichzeit'],
    short: ['binary_sensor','Miele Kurz'], water_plus: ['binary_sensor','Miele Wasser plus'],
    gentle: ['binary_sensor','Miele Schonen beim Trocknen'], quiet: ['binary_sensor','Miele Extra leise'],
    rinse: ['binary_sensor','Miele Zusätzlicher Spülgang'], prewash: ['binary_sensor','Miele Vorwäsche'],
    hold: ['binary_sensor','Miele Spülstop']
  };
  const norm = s => String(s || '').toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  const valid = s => s != null && !['','unknown','unavailable','nan','none','keine aktuellen daten'].includes(String(s).toLowerCase());
  const number = s => valid(s) && Number.isFinite(Number(s)) ? Number(s) : null;
  const time = s => s===null || s<0 ? '--:--:--' : [Math.floor(s/3600), Math.floor(s%3600/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':');
  // Each fabric has its own outline, folded-over panels, creases and hems.
  // The paths share a deformation field, so the folds bend with the cloth.
  const textiles=[
    // A broad, loosely folded towel with a rolled edge and layered folds.
    {size:1.55,colors:['#ead7ad','#c9a677','#74583d'],paths:[
      ['base','M -36 -13 C -33 -23 -22 -23 -12 -18 C -3 -12 7 -20 20 -22 C 30 -24 37 -17 35 -7 C 31 6 40 14 29 21 C 17 29 9 17 -1 22 C -13 29 -21 19 -33 19 C -42 15 -31 2 -36 -13 Z'],
      ['shadow','M -36 -13 C -26 -20 -19 -15 -19 -4 C -17 9 -9 16 -1 22 C -13 29 -21 19 -33 19 C -42 15 -31 2 -36 -13 Z'],
      ['light','M -31 -15 C -20 -21 -13 -14 -12 -2 C -10 8 -6 15 3 19 C -12 16 -19 9 -19 -4 C -20 -12 -25 -15 -31 -15 Z'],
      ['shadow','M -10 -17 C 2 -10 13 -24 25 -19 C 14 -13 7 -8 6 3 C 5 11 11 16 21 20 C 8 19 -1 12 -1 4 C -1 -6 -5 -12 -10 -17 Z'],
      ['light','M 3 4 C 11 -7 18 -15 30 -17 C 22 -6 16 -1 17 8 C 18 14 25 15 30 18 C 18 22 9 16 3 4 Z'],
      ['shadow','M -32 13 C -19 8 -15 18 -3 18 C 8 17 10 13 17 15 C 25 19 29 14 34 10 C 37 18 29 22 23 23 C 11 24 7 19 -1 22 C -13 29 -21 19 -33 19 Z'],
      ['hem','M -33 14 C -21 10 -16 21 -3 20 C 8 17 10 16 17 18 C 25 23 30 17 34 13 M -32 17 C -21 13 -16 24 -3 23 C 8 20 10 19 17 21 C 25 26 30 20 33 16'],
      ['hem','M -29 -9 Q -26 -2 -29 3 M -24 0 Q -23 6 -19 8 M 9 -7 Q 12 -14 18 -16']]},
    // Crumpled blue shirt, with bent sleeves and a draped bottom hem.
    {size:1.55,colors:['#afd3eb','#6294b7','#2d4d70'],paths:[
      ['base','M -11 -24 Q -4 -16 8 -24 C 17 -24 25 -18 31 -12 Q 39 -5 33 1 L 23 7 Q 18 5 17 0 C 13 6 23 17 20 24 C 8 30 -1 19 -13 25 Q -24 30 -25 20 C -23 8 -18 5 -19 -3 Q -23 7 -29 4 L -37 -6 Q -34 -13 -25 -18 Z'],
      ['shadow','M -11 -24 Q -4 -16 8 -24 Q 8 -11 -2 -12 Q -11 -13 -11 -24 Z'],
      ['shadow','M -25 -18 C -23 -10 -16 -12 -19 -3 Q -23 7 -29 4 L -37 -6 Q -34 -13 -25 -18 Z'],
      ['light','M -16 -17 C -6 -14 -9 -5 -5 1 C 1 10 -5 17 -13 25 C -7 14 -11 9 -12 2 Q -16 -10 -16 -17 Z'],
      ['shadow','M 13 -14 C 6 -4 5 3 13 11 Q 18 17 20 24 C 8 30 5 17 4 11 Q -2 0 13 -14 Z'],
      ['light','M 17 -19 Q 28 -15 33 -7 Q 26 -6 23 0 Q 22 -11 17 -19 Z'],
      ['light','M -22 18 Q -15 13 -7 19 C 4 25 12 23 18 20 L 20 24 C 8 30 -1 19 -13 25 Q -24 30 -25 20 Z'],
      ['hem','M -11 -23 Q -2 -11 8 -23 M -35 -7 Q -30 -1 -26 2 M 24 4 Q 29 2 34 -2 M -23 22 Q -19 25 -13 22 Q -4 19 4 24 Q 12 28 19 22']]},
    // Folded denim: bent, overlapping trouser legs rather than a flat icon.
    {size:1.65,colors:['#91a7cb','#47638e','#253c5d'],paths:[
      ['base','M -22 -27 C -7 -23 6 -28 19 -26 Q 25 -17 20 -6 C 18 4 30 9 34 20 Q 27 30 15 26 C 7 15 4 12 -1 4 C -9 8 -10 18 -18 27 Q -28 29 -34 21 C -27 8 -25 5 -23 -7 Q -20 -18 -22 -27 Z'],
      ['shadow','M -23 -7 Q -8 -13 -1 4 C -9 8 -10 18 -18 27 Q -28 29 -34 21 C -27 8 -25 5 -23 -7 Z'],
      ['light','M -21 -4 Q -16 3 -18 9 L -26 24 L -31 22 C -24 10 -24 3 -21 -4 Z'],
      ['shadow','M 11 -16 C 14 -3 9 2 19 13 Q 25 21 34 20 Q 27 30 15 26 C 7 15 4 12 -1 4 Q 7 -2 11 -16 Z'],
      ['light','M 17 -5 C 18 7 28 10 30 20 Q 23 16 18 11 Q 13 4 17 -5 Z'],
      ['light','M -21 -26 Q -5 -22 19 -26 L 21 -21 Q -3 -16 -22 -21 Z'],
      ['hem','M -20 -18 Q -9 -18 -10 -8 L -22 -5 M 17 -18 Q 6 -18 7 -9 L 21 -6 M 0 -21 Q 1 -11 -2 -5 M -32 20 Q -25 25 -18 24 M 14 23 Q 25 27 32 19 M -20 -2 Q -17 6 -23 16'],
      ['ink','M 0 -24 C 3 -24 3 -20 0 -20 C -3 -20 -3 -24 0 -24 Z','#d9bd7d']]},
    // Soft terracotta sock with curled cuff and curved toe.
    {size:1.3,colors:['#f5ac91','#c85d48','#803d38'],paths:[
      ['base','M -15 -23 Q -4 -28 12 -23 C 14 -16 6 -5 13 2 C 19 6 32 6 31 17 C 31 26 17 29 7 23 Q -1 17 -11 15 C -23 13 -20 3 -17 -5 Q -13 -12 -15 -23 Z'],
      ['shadow','M -17 -5 C -11 4 -7 9 -11 15 C -23 13 -20 3 -17 -5 Z'],
      ['light','M -15 -23 Q -4 -28 12 -23 L 11 -16 Q -2 -19 -15 -15 Z'],
      ['light','M 23 7 C 30 10 34 16 29 22 Q 21 27 12 23 C 22 21 25 14 23 7 Z'],
      ['hem','M -14 -21 Q -3 -24 11 -21 M -14 -18 Q -3 -21 11 -18 M 22 9 Q 20 18 12 23']]},
    // A second sock, in muted teal, with contrasting knitted stripes.
    {size:1.28,colors:['#b8d5bc','#64978b','#375f5c'],paths:[
      ['base','M -14 -21 Q -3 -24 10 -20 Q 13 -10 8 -1 C 2 5 -7 7 -16 8 Q -28 9 -28 18 C -27 26 -18 26 -10 23 Q 2 17 12 13 C 21 8 15 -1 14 -12 L 13 -19 Z'],
      ['light','M -14 -21 Q -3 -24 10 -20 L 13 -19 L 14 -12 Q 0 -15 -14 -12 Z'],
      ['shadow','M 8 -1 Q 19 3 17 9 Q 15 12 12 13 C 7 12 5 7 2 5 Z'],
      ['hem','M -12 -18 Q -1 -20 11 -17 M -12 -15 Q -1 -17 12 -14 M -15 9 Q -10 16 -11 22'],
      ['ink','M -10 -9 Q -1 -11 12 -8 L 11 -4 Q -1 -6 -10 -5 Z','#efe7ce'],['ink','M -4 3 Q 5 1 15 3 L 16 6 Q 6 5 -6 7 Z','#efe7ce']]},
    // Plush bear: ears, head, paws, embroidered eyes, muzzle and red bow.
    {bear:true,colors:['#efc18d','#bb8550','#765033'],paths:[
      ['base','M -12 -5 Q -25 -13 -28 -3 Q -31 7 -18 12 L -12 10 Q -21 19 -20 28 Q -16 35 -7 29 L -1 23 L 5 30 Q 14 35 19 26 Q 19 20 12 11 Q 29 13 28 2 Q 27 -9 13 -5 Z'],
      ['base','M -15 0 C -22 9 -15 23 0 25 C 16 24 21 11 13 1 Q 0 -7 -15 0 Z'],
      ['light','M -9 5 C -18 13 -9 23 1 22 C 12 22 16 11 7 5 Q 0 1 -9 5 Z'],
      ['base','M -20 -17 C -32 -24 -22 -35 -14 -31 Q -7 -30 -9 -22 Z'],
      ['base','M 11 -22 C 7 -32 23 -36 26 -25 Q 28 -19 20 -16 Z'],
      ['ink','M -20 -23 C -25 -29 -15 -30 -15 -25 Q -15 -21 -20 -23 Z','#e0aa81'],
      ['ink','M 16 -25 C 17 -30 24 -28 22 -23 Q 20 -20 16 -25 Z','#e0aa81'],
      ['base','M -18 -20 C -15 -34 15 -34 19 -19 C 27 -6 17 4 0 4 C -18 4 -25 -7 -18 -20 Z'],
      ['ink','M -11 -15 C -7 -17 -5 -12 -8 -10 C -12 -9 -14 -13 -11 -15 Z','#392c25'],
      ['ink','M 8 -15 C 12 -17 14 -12 11 -10 C 7 -9 5 -13 8 -15 Z','#392c25'],
      ['ink','M -8 -7 C -17 0 -6 5 0 2 C 9 5 17 -2 8 -7 Q 0 -11 -8 -7 Z','#f2d5a5'],
      ['ink','M -4 -7 Q 0 -9 4 -7 Q 4 -3 0 -2 Q -4 -3 -4 -7 Z','#493227'],
      ['inkline','M 0 -2 Q 0 1 -4 0 M 0 -2 Q 0 1 4 0','#493227'],
      ['ink','M -2 5 L -12 1 Q -15 8 -11 12 L -2 8 L 10 12 Q 14 6 11 2 L 2 5 Z','#a83c46'],
      ['ink','M -3 4 Q 0 2 3 5 L 3 9 Q 0 11 -3 8 Z','#e47773'],
      ['hem','M -17 25 Q -13 28 -9 25 M 9 25 Q 13 28 16 24 M -12 15 Q 0 20 12 15']]}
  ];
  const fabricDefs=textiles.map((f,i)=>`<linearGradient id="fabric${i}" x1="15%" y1="0%" x2="85%" y2="100%"><stop stop-color="${f.colors[0]}"/><stop offset="${f.bear?'.40':'.56'}" stop-color="${f.colors[1]}"/><stop offset="${f.bear?'.72':'.86'}" stop-color="${f.bear?f.colors[0]:f.colors[1]}"/><stop offset="1" stop-color="${f.colors[2]}"/></linearGradient>
      <linearGradient id="foldDark${i}" x1="0%" y1="0%" x2="100%" y2="85%"><stop stop-color="${f.colors[2]}" stop-opacity=".05"/><stop offset=".55" stop-color="${f.colors[2]}" stop-opacity=".75"/><stop offset="1" stop-color="${f.colors[2]}" stop-opacity=".18"/></linearGradient>
      <linearGradient id="foldLight${i}" x1="0%" y1="0%" x2="70%" y2="100%"><stop stop-color="${f.colors[0]}" stop-opacity=".95"/><stop offset=".48" stop-color="${f.colors[0]}" stop-opacity=".62"/><stop offset="1" stop-color="${f.colors[0]}" stop-opacity=".05"/></linearGradient>`).join('');
  const fabricSVG=textiles.map((f,i)=>`<g id="cloth${i}">${f.paths.map(([type,d,ink],j)=>`<path id="fabric${i}p${j}" d="${d}" ${type==='ink'?`fill="${ink}"`:type==='inkline'?`fill="none" stroke="${ink}" stroke-width="1.1" stroke-linecap="round"`:type==='base'?`fill="url(#fabric${i})" stroke="${f.colors[2]}" stroke-opacity=".55" stroke-width=".65" stroke-linejoin="round"`:type==='hem'?`fill="none" stroke="${f.colors[0]}" stroke-opacity=".62" stroke-width=".85" stroke-linecap="round"`: `fill="url(#fold${type==='light'?'Light':'Dark'}${i})"`}/>`).join('')}</g>`).join('');
  // Parse once; only numeric coordinates are recomputed while moving.
  const fabricPaths=textiles.map(f=>f.paths.map(([type,d])=>d.split(/(-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?)/g).map((token,i)=>i%2?token.trim().split(/\s+/).map(Number):token)));
  const svg = `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bullauge mit simulierter Trommel">
    <defs>
      ${fabricDefs}
      <linearGradient id="steel" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f9faf9"/><stop offset=".24" stop-color="#a4abb0"/><stop offset=".48" stop-color="#fcfcfb"/><stop offset=".7" stop-color="#687077"/><stop offset="1" stop-color="#d6dbdd"/></linearGradient>
      <radialGradient id="glass"><stop stop-color="#4e5e68"/><stop offset=".7" stop-color="#283842"/><stop offset="1" stop-color="#101b23"/></radialGradient>
      <linearGradient id="shine" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ffffff" stop-opacity=".35"/><stop offset=".5" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#a6c5dc" stop-opacity=".12"/></linearGradient>
      <clipPath id="inside"><circle cx="150" cy="150" r="106"/></clipPath>
      <linearGradient id="waterfill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#69d8f3" stop-opacity=".6"/><stop offset="1" stop-color="#126baf" stop-opacity=".83"/></linearGradient>
      <linearGradient id="foamFill" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#f9ffff" stop-opacity=".87"/><stop offset=".5" stop-color="#e0f7ff" stop-opacity=".74"/><stop offset="1" stop-color="#d4eff5" stop-opacity=".08"/></linearGradient>
      <radialGradient id="soapBubble" cx="33%" cy="26%" r="78%"><stop stop-color="#ffffff" stop-opacity=".92"/><stop offset=".32" stop-color="#f1fcff" stop-opacity=".32"/><stop offset=".72" stop-color="#bbd9e8" stop-opacity=".14"/><stop offset="1" stop-color="#f5fdff" stop-opacity=".77"/></radialGradient>
      <radialGradient id="warmglow" cx="50%" cy="76%" r="85%"><stop stop-color="#ffc375" stop-opacity=".65"/><stop offset=".48" stop-color="#e7652b" stop-opacity=".48"/><stop offset="1" stop-color="#a42c19" stop-opacity=".2"/></radialGradient>
      <linearGradient id="warmrim" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#ffad63" stop-opacity=".72"/><stop offset="1" stop-color="#e66239" stop-opacity=".15"/></linearGradient>
      <filter id="vaporSoft" x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter>
      <linearGradient id="vapor" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff0cb" stop-opacity=".12"/><stop offset=".48" stop-color="#fff0d6" stop-opacity=".66"/><stop offset="1" stop-color="#fff4e2" stop-opacity="0"/></linearGradient>
      <pattern id="holes" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.7" fill="#9cabb2" opacity=".55"/><circle cx="10" cy="10" r="1.3" fill="#090f14" opacity=".7"/></pattern>
    </defs>
    <circle cx="150" cy="153" r="143" fill="#253038" opacity=".14"/>
    <circle cx="150" cy="150" r="141" fill="url(#steel)" stroke="#a6aaac" stroke-width="1"/>
    <circle cx="150" cy="150" r="128" fill="#20272b" stroke="#e9e9e5" stroke-width="2"/>
    <circle cx="150" cy="150" r="116" fill="#69747a"/><circle cx="150" cy="150" r="107" fill="url(#glass)"/>
    <g clip-path="url(#inside)"><g id="rotor">
      <circle cx="150" cy="150" r="106" fill="url(#holes)"/>
      <circle cx="150" cy="150" r="83" fill="#364751" stroke="#778992" stroke-width="2"/>
      <circle cx="150" cy="150" r="78" fill="url(#holes)"/>
      ${[0,120,240].map(a=>`<path d="M140 47 Q150 40 160 47 L159 79 Q150 87 141 79Z" fill="#9aa5aa" stroke="#c1c9ca" stroke-width="1" transform="rotate(${a} 150 150)"/>`).join('')}
    </g>
      <path id="waterback" fill="url(#waterfill)" opacity=".8"/>
      <g id="laundry">${fabricSVG}</g>
      <path id="waterfront" fill="#46b9e8" fill-opacity=".25"/>
      <path id="watersurface" fill="none" stroke="#9be8f9" stroke-width="1.7" stroke-opacity=".85"/>
      <g id="bubbles" fill="#d1f6ff" fill-opacity=".12" stroke="#d1f6ff" stroke-opacity=".58" stroke-width=".8">${Array.from({length:9},(_,i)=>`<circle id="bubble${i}" r="${1.4+(i%3)*.65}"/>`).join('')}</g>
      <g id="soapFoam" opacity="0" pointer-events="none">
        <path id="foamBand" fill="url(#foamFill)"/>
        <g fill="url(#soapBubble)" stroke="#effcff" stroke-opacity=".72" stroke-width=".45">
          ${Array.from({length:42},(_,i)=>`<circle id="sud${i}"/>`).join('')}
          ${Array.from({length:12},(_,i)=>`<circle id="soap${i}"/>`).join('')}
        </g>
      </g>
      <g id="dryGlow" pointer-events="none">
        <circle cx="150" cy="150" r="106" fill="url(#warmglow)"/>
        <circle cx="150" cy="150" r="103" fill="none" stroke="url(#warmrim)" stroke-width="5"/>
      </g>
      <g id="warmAir" fill="none" stroke="url(#vapor)" stroke-linecap="round" pointer-events="none">
        ${[0,1,2,3,4].map((i)=>`<g class="wisp" style="--delay:${-i*1.35}s;--duration:${5.4+(i%3)*.65}s"><path d="M${92+i*29} 246 q-14 -22 0 -43 t0 -43 t0 -43" stroke-width="13" filter="url(#vaporSoft)" opacity=".68"/><path d="M${92+i*29} 246 q-14 -22 0 -43 t0 -43 t0 -43" stroke-width="3" opacity=".22"/></g>`).join('')}
      </g>
    </g>
    <circle cx="150" cy="150" r="106" fill="url(#shine)"/>
    <path d="M70 111 A88 88 0 0 1 173 64" stroke="#e4f3fc" stroke-opacity=".42" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M261 117 Q272 150 261 183" stroke="#d7dce0" stroke-width="8" stroke-linecap="round" fill="none"/>
  </svg>`;
  class MieleDigitalTwinCard extends HTMLElement {
    static getStubConfig(){return {type:'custom:miele-digital-twin-card'};}
    setConfig(config){this._stopFrame();this._config=config||{};this._ids={};this._chips=null;if(!this.shadowRoot)this.attachShadow({mode:'open'});this._build();this._initMotion();this._update();}
    set hass(hass){this._hass=hass;this._update();}
    connectedCallback(){this._update();this._scheduleFrame();}
    disconnectedCallback(){this._stopFrame();}
    _stopFrame(){if(this._raf!=null)cancelAnimationFrame(this._raf);this._raf=null;this._lastFrame=null;}
    _initMotion(){
      this._angle=0;this._cycle=0;this._wave=0;this._depth=0;this._targetDepth=0;this._active=false;this._fast=false;this._profile='idle';this._omega=0;this._spinBraking=false;this._settle=0;this._lastFrame=null;
      this._foam=0;this._targetFoam=0;this._creaseLast=null;this._creaseDir=-1;
      this._particles=[[-38,49,39],[3,58,40],[43,38,40],[-50,28,21],[50,15,20],[0,30,27]].map(([x,y,r],i)=>({x,y,r,vx:0,vy:0,rot:i*13-18,spin:0,lift:false,theta:0,cool:i*.23,press:0,spinLocked:false}));
      this._drawMotion(0);
    }
    _setMotion(active,profile,raw,door,mainWash=false){
      // Foam is a visual effect, not a sensor value. Only a recognized main wash creates it.
      this._targetFoam=active&&mainWash&&door==='off'&&raw!==null?1:0;
      if(!active||!['wash','rinse','drain'].includes(profile)||door!=='off'||raw===null)this._foam=0;
      const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      active=active&&!reduce&&this._config.animate!==false;
      profile=active?profile:'idle';
      const configured=Number(this._config.water_raw_full??1000);
      const scale=Number.isFinite(configured)&&configured>0?configured:1000;
      const target=raw===null||door==='on'?0:Math.min(96,Math.max(0,raw/scale*82));
      if(this._profile!==profile){
        if(profile==='crease')this._creaseDir*=-1;
        this._cycle=0;this._settle=1.8;
        this._particles.forEach(p=>{p.lift=false;p.cool=.15;p.vx=0;p.vy=0;});
        this._spinBraking=this._profile==='spin'&&Math.abs(this._omega)>2.8&&door==='off'&&raw!==null;
        if(!this._spinBraking&&(profile==='idle'||profile==='drain'||door!=='off'))this._omega=0;
      }
      this._active=active;this._profile=profile;this._fast=profile==='spin';this._targetDepth=target;
      if(reduce||this._config.animate===false){this._foam=this._targetFoam;this._depth=target;this._settle=0;this._omega=0;this._spinBraking=false;this._particles.forEach(p=>{p.press=0;p.spinLocked=false;});this._drawMotion(0);this._stopFrame();return;}
      this._scheduleFrame();
    }
    _scheduleFrame(){
      if(!this.isConnected||!this._particles||this._raf!=null)return;
      if((!this._active||this._profile==='drain')&&this._settle<=0&&Math.abs(this._targetDepth-this._depth)<.15&&!(this._profile==='drain'&&this._depth>.5)&&!this._spinBraking&&this._particles.every(p=>p.press<.01)&&Math.abs(this._targetFoam-this._foam)<.005)return;
      this._raf=requestAnimationFrame(t=>this._frame(t));
    }
    _frame(t){
      this._raf=null;
      if(!this.isConnected)return;
      const dt=this._lastFrame===null?1/60:Math.min(.045,Math.max(.001,(t-this._lastFrame)/1000));this._lastFrame=t;
      let goal=0;
      this._settle=Math.max(0,this._settle-dt);
      if(this._active){
        const profiles={wash:[6,4.8,1.48],rinse:[6,4.8,1.48],flush:[7,6.6,3.2],dry:[10,8.5,1.12],cool:[8,3.8,.78]};
        if(this._profile==='spin')goal=10.4;
        else if(this._profile==='crease')goal=this._creaseDir*1.12;
        else if(profiles[this._profile]){
          const [legLength,runLength,speed]=profiles[this._profile];
          this._cycle=(this._cycle+dt)%(legLength*2);
          const leg=this._cycle%legLength;
          const ramp=Math.min(1,leg/.5,Math.max(0,(runLength-leg)/.65));
          goal=(this._cycle<legLength?1:-1)*speed*ramp;
        }
      }
      if(this._spinBraking)goal=0;
      this._omega+=(goal-this._omega)*Math.min(1,dt*(this._spinBraking?1.8:this._fast?.85:9));
      if(this._spinBraking&&Math.abs(this._omega)<2.5){this._spinBraking=false;this._settle=Math.max(this._settle,1.8);}
      if(Math.abs(this._omega)<.02&&goal===0)this._omega=0;
      const omega=this._omega;
      this._angle=(this._angle+omega*dt)%(Math.PI*2);this._wave=(this._wave+dt) % 10000;
      this._depth+=(this._targetDepth-this._depth)*Math.min(1,dt*3.1);
      if(Math.abs(this._targetDepth-this._depth)<.15)this._depth=this._targetDepth;
      const foamRate=this._targetFoam>this._foam?.40:this._profile==='drain'?1.5:.38;
      this._foam+=(this._targetFoam-this._foam)*Math.min(1,dt*foamRate);
      if(Math.abs(this._targetFoam-this._foam)<.005)this._foam=this._targetFoam;
      const moving=this._active||this._settle>0||this._spinBraking;
      if((this._fast||this._spinBraking)&&Math.abs(omega)>2.5){
        // Radial compression with increasing simulated speed. Once settled,
        // each garment stays at a fixed angular offset relative to the rotor.
        const force=Math.max(0,Math.min(1,(Math.abs(omega)-2.5)/4.5));
        for(const [i,p] of this._particles.entries()){
          if(!p.spinLocked){p.theta=Math.atan2(p.y,p.x);p.offset=p.theta-this._angle;p.spinLocked=true;p.lift=false;}
          const desired=i*2*Math.PI/this._particles.length+.5;
          const delta=Math.atan2(Math.sin(desired-p.offset),Math.cos(desired-p.offset));
          p.offset+=delta*Math.min(1,dt*1.6*force);
          p.theta=this._angle+p.offset;
          p.press+=(force-p.press)*Math.min(1,dt*4);
          const R=105-p.r*(1-(textiles[i].bear?.23:.53)*p.press)-2;
          const radius=Math.hypot(p.x,p.y)+(R-Math.hypot(p.x,p.y))*Math.min(1,dt*6);
          p.x=radius*Math.cos(p.theta);p.y=radius*Math.sin(p.theta);
          p.rot=p.theta*180/Math.PI+90;
          p.vx=0;p.vy=0;p.spin=0;
        }
      }else if(moving){
        this._particles.forEach(p=>{if(p.spinLocked){p.spinLocked=false;p.lift=false;p.cool=.7;p.vx=-Math.sin(p.theta)*Math.min(55,Math.abs(omega)*18);p.vy=Math.cos(p.theta)*Math.min(55,Math.abs(omega)*18);}p.press=Math.max(0,p.press-dt*2.7);});
        const dir=Math.abs(omega)>.08?Math.sign(omega):0;
        for(const p of this._particles){
          const R=105-p.r;p.cool=Math.max(0,p.cool-dt);
          if(p.lift){
            // A lifter carries a garment up ONE side, then gravity takes over.
            if(!dir||dir!==p.dir){p.lift=false;p.cool=.35;}
            else {p.theta+=omega*dt;p.x=R*Math.cos(p.theta);p.y=R*Math.sin(p.theta);p.rot+=omega*dt*57.3;
              p.vx=-Math.sin(p.theta)*R*omega;p.vy=Math.cos(p.theta)*R*omega;
              if(p.y<(-R*.43-Math.min(14,(p.r-20)*1.7))){p.lift=false;p.cool=.65+(p.r%4)*.12;p.vx*=.42;p.vy*=.2;p.spin=dir*95;}
            }
          }
          if(!p.lift){
            p.vy+=255*dt;p.vx*=Math.exp(-dt*.75);p.spin*=Math.exp(-dt*1.6);p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.spin*dt;
            const d=Math.hypot(p.x,p.y);
            if(d>R){const nx=p.x/d,ny=p.y/d;p.x=nx*R;p.y=ny*R;const out=p.vx*nx+p.vy*ny;if(out>0){p.vx-=1.12*out*nx;p.vy-=1.12*out*ny;}
              p.vx*=Math.exp(-dt*4);p.vy*=Math.exp(-dt*4);
              if(dir&&p.cool===0&&p.y>R*.45){p.lift=true;p.dir=dir;p.theta=Math.atan2(p.y,p.x);p.spin=0;}
            }
          }
        }
        // Soft garment-to-garment contacts. No hard coupling to the rotor.
        for(let i=0;i<this._particles.length;i++)for(let j=i+1;j<this._particles.length;j++){
          const a=this._particles[i],b=this._particles[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=(a.r+b.r)*.61;
          if(d>.001&&d<min&&!(a.lift&&b.lift)){const nx=dx/d,ny=dy/d,over=min-d,wa=a.lift?0:b.lift?1:.5,wb=1-wa;a.x-=nx*over*wa;a.y-=ny*over*wa;b.x+=nx*over*wb;b.y+=ny*over*wb;}
        }
        for(const p of this._particles){const R=105-p.r,d=Math.hypot(p.x,p.y);if(d>R){p.x*=R/d;p.y*=R/d;}}
      }
      this._drawMotion(omega);
      this._scheduleFrame();if(this._raf===null)this._lastFrame=null;
    }
    _drawMotion(omega){
      const el=id=>this.shadowRoot?.getElementById(id);if(!el('rotor'))return;
      el('rotor').setAttribute('transform',`rotate(${this._angle*180/Math.PI} 150 150)`);
      const flutter=this._profile==='dry'?1.35:['wash','rinse','flush'].includes(this._profile)?.85:.7;
      this._particles.forEach((p,i)=>{
        const press=p.press||0, speed=Math.hypot(p.vx,p.vy),
          motion=this._active||this._settle>0||this._spinBraking,
          flex=(motion?Math.min(1,.12+speed/105+(p.lift?.22:0)+Math.abs(omega)*.16):0)*(1-press),
          t=this._wave*(2.5+i*.14)+i*2.7,
          // Flatten when landed; lengthen and lag behind when lifted or falling.
          grounded=Math.max(0,Math.min(1,(p.y-34)/40))*(p.lift?0:1)*(1-press),
          angle=p.rot*Math.PI/180,
          gx=Math.sin(angle),gy=Math.cos(angle),
          drag=Math.min(1,speed/150)*flex;
        const bear=textiles[i].bear;
        const size=textiles[i].size||1;
        const stretch=bear?0:flex*.13*Math.sin(t*.77);
        const sx=1+(bear?.08:.16)*press+(bear?.13:.24)*grounded-stretch,
          sy=1-(bear?.25:.62)*press-(bear?.12:.23)*grounded+stretch;
        el('cloth'+i).setAttribute('transform',`translate(${(150+p.x).toFixed(2)} ${(150+p.y).toFixed(2)}) rotate(${p.rot.toFixed(2)}) scale(${(sx*size).toFixed(3)} ${(sy*size).toFixed(3)})`);
        const warp=(x,y)=>{
          const edge=Math.min(1,Math.hypot(x/35,y/25)),
            wave=Math.sin(x*.11+y*.07+t)*3.1+Math.sin(y*.19-t*.8)*1.8,
            sag=(1-press)*(1.6+Math.abs(x)*.085)*edge,
            // Bend the flattened strip along the circular wall at full speed.
            arc=(bear?.4:1)*press*x*x*sx*sx*size/(2*96*sy),
            dx=x+gx*sag*(bear?.4:1)+flex*flutter*(bear?.42:1.30)*(wave+drag*gx*y*.18),
            dy=y+gy*sag*(bear?.4:1)+arc+flex*flutter*(bear?.42:1.30)*(Math.sin(x*.14-t)*3.8+Math.cos(y*.18+t*.63)*1.4+drag*gy*x*.18);
          return `${dx.toFixed(1)} ${dy.toFixed(1)}`;
        };
        for(const [j,path] of fabricPaths[i].entries()){
          const d=path.map(v=>Array.isArray(v)?warp(v[0],v[1]):v).join('');
          el(`fabric${i}p${j}`).setAttribute('d',d);
        }
      });
      const depth=this._depth, svg=el('rotor').ownerSVGElement;
      svg.classList.toggle('has-water',depth>.5);
      const foam=Math.max(0,Math.min(1,this._foam))*Math.min(1,Math.max(0,(depth-3)/17));
      el('soapFoam').setAttribute('opacity',foam.toFixed(3));
      if(depth<=.5)return;
      const y=256-depth, amp=this._active?Math.min(depth*.2,this._profile==='drain'?1.1:2.4+Math.min(3,Math.abs(omega))*2.1):0;
      const wave=(x,phase)=>y+amp*(Math.sin(x*.043+phase)+.28*Math.sin(x*.088-phase*1.4));
      const curve=(phase)=>Array.from({length:39},(_,i)=>`${i?'L':'M'}${36+i*6} ${wave(36+i*6,phase).toFixed(2)}`).join(' ');
      const ph=this._wave*3.4,front=curve(ph),back=curve(-ph*.72+1.6);
      el('waterback').setAttribute('d',back+' L264 270 L36 270 Z');el('waterfront').setAttribute('d',front+' L264 270 L36 270 Z');el('watersurface').setAttribute('d',front);
      if(foam>.005){
        // Surface foam follows the waterline, never rotates with the drum.
        const t=this._wave, drift=Math.sin(t*1.1)*4+omega*2.6;
        const crest=x=>wave(x,ph)-foam*(4.5+3*Math.sin(x*.068+t*1.6)+1.5*Math.sin(x*.21-t*1.2));
        const upper=Array.from({length:39},(_,i)=>{const x=36+i*6;return `${i?'L':'M'}${x} ${crest(x).toFixed(2)}`;}).join(' ');
        const lower=Array.from({length:39},(_,i)=>{const x=264-i*6;return `L${x} ${(wave(x,ph)+foam*3).toFixed(2)}`;}).join(' ');
        el('foamBand').setAttribute('d',upper+' '+lower+' Z');
        for(let i=0;i<42;i++){
          const x=43+i*5.2+drift+2.6*Math.sin(t*1.7+i*2.39),
            yy=crest(x)+((i*7)%11-5)*.8*foam+1.9*Math.sin(t*2.1+i*1.7),
            r=(1.15+((i*13)%11)*.29)*(0.65+foam*.35);
          const b=el('sud'+i);b.setAttribute('cx',x.toFixed(1));b.setAttribute('cy',yy.toFixed(1));b.setAttribute('r',r.toFixed(2));
        }
        // Small detached bubbles rise from the waterline; they dissolve before reaching the top.
        for(let i=0;i<12;i++){
          const f=(t*(.09+(i%4)*.024)+i*.381966)%1,
            x=72+(i*47)%155+Math.sin(t*1.25+i*1.9)*11+drift*f*2,
            yy=wave(x,ph)-3-f*(12+Math.min(29,depth*.53)),
            r=(1.2+(i*7%5)*.65)*(1+f*.23),
            b=el('soap'+i);
          b.setAttribute('cx',x.toFixed(1));b.setAttribute('cy',yy.toFixed(1));b.setAttribute('r',r.toFixed(2));
          b.setAttribute('opacity',(Math.min(1,f*7,(1-f)*5)*(.48+Math.min(1,Math.abs(omega))*.32)).toFixed(2));
        }
      }
      el('bubbles').style.visibility=this._active&&depth>9?'visible':'hidden';
      for(let i=0;i<9;i++){const f=(this._wave*(.22+i*.021)+i*.371)%1,x=75+i*18+Math.sin(this._wave*1.7+i)*5,by=255-f*depth;const b=el('bubble'+i);b.setAttribute('cx',x.toFixed(2));b.setAttribute('cy',by.toFixed(2));b.setAttribute('opacity',Math.min(1,f*5,(1-f)*7).toFixed(2));}
    }
    getCardSize(){return 8;}
    getGridOptions(){return {columns:12,rows:'auto',min_columns:6};}
    _resolve(key){
      const states=this._hass?.states||{}, override=this._config?.entities?.[key];
      if(override)return states[override];
      if(this._ids[key] && states[this._ids[key]])return states[this._ids[key]];
      const [domain,name]=fields[key], target=norm(name), short=target.replace(/^miele/,'');
      const candidates=Object.entries(states).filter(([id,s])=>{
        if(!id.startsWith(domain+'.'))return false;
        const f=norm(s.attributes?.friendly_name), i=norm(id.split('.')[1]);
        return (f.endsWith(target)||i.endsWith(target)||((f.includes('miele')||i.includes('miele'))&&(f.endsWith(short)||i.endsWith(short))));
      });
      if(candidates.length===1){this._ids[key]=candidates[0][0];return candidates[0][1];}
      return undefined;
    }
    _state(key){return this._resolve(key)?.state;}
    _build(){
      this.shadowRoot.innerHTML=`<style>
      :host{display:block;color:#202627;font-family:var(--primary-font-family,system-ui,sans-serif)}
      ha-card{color:#263238;overflow:hidden;background:linear-gradient(145deg,#fbfaf6,#e1e3e1);border:1px solid #c8ccca;border-radius:20px;box-shadow:0 6px 20px #00000014;display:block}
      .machine{padding:12px;box-sizing:border-box;max-width:430px;margin:auto;container-type:inline-size}
      .brand{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 2px 10px}.brand strong{color:#555f62;font-family:Georgia,serif;font-size:19px;letter-spacing:-.6px}.brand span{font-size:10px;color:#596265;letter-spacing:.08em}
      .display{background:radial-gradient(ellipse at 40% 15%,#4a2d0b,#291a08 85%);border:4px solid #252622;box-shadow:inset 0 0 14px #0008,0 1px 2px #fff;outline:1px solid #888c89;border-radius:10px;color:#ffbd45;padding:8px 11px 7px;text-shadow:0 0 7px #ffb13a45;overflow:hidden}
      .program{display:flex;gap:8px;align-items:center;justify-content:space-between;border-bottom:1px solid #b17c32;padding-bottom:4px}.program strong{font-size:16px;font-weight:650;overflow-wrap:anywhere}.program span{font-size:11px;font-weight:650;text-transform:uppercase;letter-spacing:.11em;text-align:right;overflow-wrap:anywhere}
      #status{color:#ffd082;transition:color .35s;text-shadow:0 0 6px currentColor;letter-spacing:.06em}
      #status[data-phase="wash"]{color:#9edbff}#status[data-phase="rinse"]{color:#79e0e6}#status[data-phase="spin"]{color:#d5c2ff}#status[data-phase="drain"]{color:#91dfe4}#status[data-phase="dry"]{color:#ff9970}#status[data-phase="cool"]{color:#b6d2fb}#status[data-phase="done"],#status[data-phase="crease"]{color:#b8ebac}#status[data-phase="unknown"]{color:#d8cab7;text-shadow:none}
      .clock-label{font-size:10px;text-transform:uppercase;letter-spacing:.14em;text-align:center;margin-top:5px;color:#ffd082}.clock{font-family:ui-monospace,'Courier New',monospace;font-size:clamp(22px,13.4cqw,53px);font-weight:700;letter-spacing:-.065em;font-variant-numeric:tabular-nums;line-height:1.03;text-align:center;margin:1px 0 2px;white-space:nowrap}.mode{text-align:center;font-size:10px;color:#f0b968;margin-top:3px;overflow-wrap:anywhere}
      .specs{display:grid;grid-template-columns:1fr 1fr;gap:4px;border-top:1px solid #b17c32;margin-top:4px;padding-top:3px}.specs .specline{display:flex;align-items:center;justify-content:center;gap:6px;min-width:0;padding:1px 0}.specs .specline+ .specline{border-left:1px solid #b17c3266}.specs b{font-size:15px;display:block;font-weight:600;line-height:1.1}.specs ha-icon{--mdc-icon-size:15px;color:#ffcf77;filter:drop-shadow(0 0 4px #ffb13a33);flex:none}
      .controls{display:flex;align-items:center;justify-content:center;gap:10px;margin:6px 0 0}.controls i{display:block;width:31px;height:6px;border-radius:5px;background:linear-gradient(#fff,#d0d2cf);box-shadow:0 1px 2px #0004}.led{width:7px;height:7px;border-radius:50%;background:#a5aaa7;display:inline-block;margin-right:5px}.running .led{background:#e5a331;box-shadow:0 0 6px #f4a32b}.runlabel{font-size:10px;color:#4f5657;white-space:nowrap}
      .door{max-width:350px;width:96%;margin:2px auto 0}.door svg{width:100%;display:block;filter:drop-shadow(0 2px 3px #0002)}#rotor{will-change:transform;transition:filter .6s}.fast #rotor{filter:blur(.65px)}.open .door svg{opacity:.6;transform:perspective(550px) rotateY(-20deg);transform-origin:left center}
      .door svg #waterback,.door svg #waterfront,.door svg #watersurface,.door svg #bubbles{visibility:hidden}.door svg.has-water #waterback,.door svg.has-water #waterfront,.door svg.has-water #watersurface,.door svg.has-water #bubbles{visibility:visible}
      #dryGlow,#warmAir{opacity:0;transition:opacity 1.8s ease;pointer-events:none}
      .open #dryGlow,.open #warmAir,.no-live #dryGlow,.no-live #warmAir{transition:none;opacity:0!important}
      .heat-dry #dryGlow{opacity:.95}.heat-cool #dryGlow{opacity:.19;transition-duration:6s}
      .heat-dry #warmAir{opacity:.78}.heat-cool #warmAir{opacity:.12;transition-duration:5s}
      .wisp{opacity:0;transform:translateY(25px);animation:none}
      .heat-dry.motion-enabled .wisp,.heat-cool.motion-enabled .wisp{animation:mieleWarmAir var(--duration) linear var(--delay) infinite}
      @keyframes mieleWarmAir{0%{transform:translateY(30px);opacity:0}22%{opacity:.9}68%{opacity:.7}100%{transform:translate(8px,-76px);opacity:0}}
      @media(prefers-reduced-motion:reduce){#dryGlow,#warmAir{transition:none}.wisp{animation:none!important;opacity:0!important}}
      .motion{text-align:center;color:#646b6b;font-size:9px;margin:0 0 4px;line-height:1.1}.details{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:1px solid #c4c9c6;border-bottom:1px solid #c4c9c6;padding:4px 0;gap:0;width:100%;margin:0 auto}.details div{display:flex;align-items:center;justify-content:center;gap:4px;min-width:0;padding:0 2px;white-space:nowrap}.details div+div{border-left:1px solid #c4c9c6}.details span{font-size:10px;color:#646b6b}.details b{color:#263238;font-size:11px;font-weight:650}.details ha-icon{--mdc-icon-size:15px;color:#5e696d;flex:none}.details .is-on b,.details .is-on ha-icon{color:#a46b16}.extras{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.extras.compact{justify-content:center;margin:6px 0 1px}.extras:empty{display:none}.chip{padding:3px 7px;border-radius:7px;background:#d7dcda;color:#384448;font-size:10px;line-height:1.2}.chip.on{background:#fff0d4;color:#74470d;border:1px solid #dfb56b}.footer{display:flex;justify-content:space-between;gap:8px;color:#697171;font-size:9px;margin-top:5px}.warning{font-size:10px;color:#894f14;line-height:1.35;margin-top:6px;overflow-wrap:anywhere}.warning:empty{display:none}@container (max-width: 420px){.machine{padding:10px}.door{width:96%;max-width:340px}.clock{font-size:clamp(21px,13.4cqw,49px)}}
      </style><ha-card><div class="machine" id="machine"><div class="brand"><strong>Miele</strong><span>WT 2790 WPM</span></div>
      <div class="display"><div class="program"><strong id="program">—</strong><span id="status">—</span></div><div class="clock-label" id="clocklabel">Restlaufzeit</div><div class="clock" id="remaining">--:--:--</div><div class="mode" id="mode">—</div><div class="specs"><div class="specline"><ha-icon icon="mdi:thermometer"></ha-icon><b id="temperature">—</b></div><div class="specline"><ha-icon icon="mdi:rotate-right"></ha-icon><b id="spin">—</b></div></div></div><div class="extras compact" id="extras"></div>
      <div class="controls"><i></i><i></i><i></i><div class="runlabel"><span class="led"></span><span id="runlabel">Betriebsanzeige</span></div></div><div class="door">${svg}</div><div class="motion" id="motion">Trommelanimation · Simulation</div>
      <div class="details"><div id="doorrow"><ha-icon icon="mdi:door"></ha-icon><span>Tür:</span><b id="door">—</b></div><div id="pumprow"><ha-icon icon="mdi:pump"></ha-icon><span>Pumpe:</span><b id="pump">—</b></div></div>
      <div class="footer"><span> DIGITAL TWIN / V1.14</span><span id="connection">Daten werden gesucht</span></div><div class="warning" id="warning"></div></div></ha-card>`;
    }
    _update(){
      if(!this.shadowRoot||!this._config||!this._hass)return;
      const el=id=>this.shadowRoot.getElementById(id), put=(id,t)=>{const e=el(id);if(e&&e.textContent!==String(t))e.textContent=t;};
      const s=k=>this._state(k), n=k=>number(s(k)), txt=(k,fb='—')=>valid(s(k))?s(k):fb;
      const remaining=n('remaining'), raw=s('codes'), parsed={};
      if(valid(raw))for(const m of raw.matchAll(/(30E2|334D|336A|336E|32F2|311D|311E|334E)\s*=\s*(\d+)/gi))parsed[m[1].toUpperCase()]=Number(m[2]);
      const code=parsed['334D'], state=parsed['30E2'], step=parsed['336A'], sub=parsed['336E'];
      const door=s('door'), live=remaining!==null&&valid(raw)&&Number.isFinite(code)&&Number.isFinite(step)&&Number.isFinite(state);
      let status='Offline', active=false, profile='idle';
      const motorRaw=Number.isFinite(parsed['334E'])?parsed['334E']:n('motor_raw');
      const motorOn=motorRaw!==null?Boolean(motorRaw&8):s('motor')==='on';
      const flusen=s('program')==='Flusen ausspülen';
      const flusenDone=flusen&&code===8&&remaining===0;
      const endPhase=live&&!flusenDone&&state===1&&remaining===0&&door==='off';
      const now=performance.now();
      if(!endPhase)this._creaseLast=null;
      else if(motorOn)this._creaseLast=now;
      const crease=endPhase&&(motorOn||s('phase')==='Knitterschutz'||(this._creaseLast!==null&&now-this._creaseLast<30000));
      const mainwash=parsed['32F2']===31&&parsed['311D']===0&&parsed['311E']===0;
      const rinse=parsed['32F2']===40&&parsed['311D']===144&&parsed['311E']===51;
      if(live){
        if(flusenDone){status='Fertig';}
        else if(flusen&&code===17&&remaining>0){status='Flusen ausspülen';profile=motorOn?'flush':s('pump')==='on'?'drain':'idle';}
        else if(state===1&&remaining===0){status=crease?'Knitterschutz':'Fertig';if(crease&&motorOn)profile='crease';}
        else if(door==='on'){status='Tür offen';}
        else if(state===0&&(code===2||code===3)&&step===0){status='Bereit';}
        else if(code===17&&step===38&&sub===230){
          if(state===30){status='Abkühlen';profile='cool';}
          else if(state>=32&&state<=36){status='Trocknen';profile='dry';}
          else if(remaining>0&&[0,1,3].includes(state)){status='Trocknen startet';profile='idle';}
          else status='Unklar';
        }else if(code===5&&remaining>0){
          if(step===4&&sub===50){status='Programmstart';profile='idle';}
          else if(step===12&&sub===110){status=mainwash?'Waschen / Zulauf':rinse?'Spülen / Zulauf':'Zulaufphase';profile=rinse?'rinse':'wash';}
          else if(step===16&&sub===120){status=mainwash?'Hauptwäsche':rinse?'Spülen':'Waschen';profile=rinse?'rinse':'wash';}
          else if(step===19&&sub===130&&mainwash){status='Hauptwäsche / Nachlauf';profile='wash';}
          else if(step===32&&sub===210){status='Abpumpen';profile='drain';}
          else if(step===36&&sub===210){status='Schleudern startet';profile='idle';}
          else if(step===36&&sub===230){status='Schleudern';profile='spin';}
          else {status='Waschen';profile='wash';}
        }else status='Unklar';
        active=door==='off'&&profile!=='idle';
        if(door!=='off'&&door!=='on'&&profile!=='idle'){status='Türstatus unklar';profile='idle';active=false;}
      }
      this._setMotion(active,profile,n('water'),door,status==='Hauptwäsche'||status==='Hauptwäsche / Nachlauf');
      el('machine').classList.toggle('running',active);el('machine').classList.toggle('fast',active&&profile==='spin');el('machine').classList.toggle('open',door==='on');
      const machine=el('machine');
      machine.classList.toggle('no-live',!live);
      machine.classList.toggle('heat-dry',active&&profile==='dry');
      machine.classList.toggle('heat-cool',active&&profile==='cool');
      machine.classList.toggle('motion-enabled',this._config.animate!==false);
      put('program',txt('program','Miele WT2790'));put('status',status);put('remaining',time(remaining));put('clocklabel',(status==='Bereit'||status==='Tür offen')?'Programmdauer':'Restlaufzeit');put('mode',txt('mode','Betriebsart unbekannt'));
      put('temperature',n('temperature')===null?'—':n('temperature')===0?'Kalt':`${n('temperature')} °C`);put('spin',n('spin')===null?'—':`${n('spin')} U/min`);
      put('door',door==='on'?'Offen':door==='off'?'Geschlossen':'—');put('pump',s('pump')==='on'?'Ein':s('pump')==='off'?'Aus':'—');el('doorrow').classList.toggle('is-on',door==='on');el('pumprow').classList.toggle('is-on',s('pump')==='on');
      el('status').dataset.phase=status==='Fertig'?'done':status==='Knitterschutz'?'crease':active?profile:status==='Bereit'||status==='Tür offen'?'idle':'unknown';
      put('runlabel','Betriebsanzeige');put('motion',status==='Flusen ausspülen'?(motorOn?'Motorbit aktiv · Drehzahl simuliert':s('pump')==='on'?'Abpumpen':'Trommelpause'):status==='Knitterschutz'?(motorOn?'Knitterschutz · Motorbit aktiv':'Knitterschutz · Trommelpause'):active&&['dry','cool'].includes(profile)?'Wärme und Bewegung simuliert':active&&profile==='spin'?'Schleuderbewegung simuliert':active&&(status==='Hauptwäsche'||status==='Hauptwäsche / Nachlauf')?'Wäsche und Schaum simuliert':'Trommelanimation · Simulation');put('connection',live?'RAM-Daten verfügbar':'Keine aktuellen RAM-Daten');
      const chips=[];for(const [k,v] of [['short','Kurz'],['water_plus','Wasser plus'],['gentle','Schonen'],['quiet','Extra leise'],['rinse','Extra spülen'],['prewash','Vorwäsche'],['hold','Spülstop']])if(s(k)==='on')chips.push(v);
      if(n('soak')>0)chips.push(`Einweichen ${n('soak')} min`);
      if(/Trocknen/.test(txt('mode',''))){if(n('dry_time')!==null)chips.push(`Trockenzeit ${n('dry_time')} min`);else if(valid(s('dry_stage'))&&!/Nicht gewählt|Zeittrocknen/.test(s('dry_stage')))chips.push(s('dry_stage'));}
      if(valid(s('stains'))&&!['Keine','Nicht gewählt','Unbekannt'].includes(s('stains')))chips.push(`Flecken: ${s('stains')}`);
      const signature=JSON.stringify(chips);if(signature!==this._chips){this._chips=signature;el('extras').replaceChildren(...chips.map(t=>{const x=document.createElement('span');x.className='chip on';x.textContent=t;return x;}));}
      const missing=['remaining','codes','door'].filter(k=>!this._resolve(k));put('warning',missing.length?`Entitäten nicht eindeutig gefunden: ${missing.join(', ')}. In der Karten-YAML unter entities zuordnen.`:'');
    }
  }
  if(!customElements.get('miele-digital-twin-card'))customElements.define('miele-digital-twin-card',MieleDigitalTwinCard);
  window.customCards=window.customCards||[];if(!window.customCards.some(c=>c.type==='miele-digital-twin-card'))window.customCards.push({type:'miele-digital-twin-card',name:'Miele Digital Twin',description:'Animierte WT2790 mit orangefarbenem Display, rein lesend.'});
})();
