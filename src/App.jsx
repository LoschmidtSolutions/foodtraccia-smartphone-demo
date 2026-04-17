import { useState } from "react";

// ─── PALETTE da screenshot reali ──────────────
const BG    = "#0D0D0D";
const CARD  = "#1A1A1A";
const CARD2 = "#222222";
const ACC   = "#B71C1C";
const ACC2  = "#C62828";
const TX    = "#FFFFFF";
const TM    = "#9E9E9E";
const TD    = "#555555";
const BD    = "#2C2C2C";
const WARN  = "#FF8F00";
const GRN   = "#388E3C";
const ER    = "#EF5350";

const TODAY = new Date("2026-04-09");
const fmt   = iso => { const [y,m,d]=iso.split("-"); return `${d}/${m}/${y}`; };
const dTo   = iso => Math.ceil((new Date(iso)-TODAY)/86400000);
const eCol  = d => d<=0?"#EF5350":d<=3?"#FF6B4A":d<=7?"#FF8F00":d<=14?"#FFC107":"#616161";
const eTx   = d => d<=0?"Scaduto":d===1?"1g":`${d}g`;

// ─── DATI ─────────────────────────────────────
const ING = [
  { id:"p2", nome:"Pomodori Pelati", cat:"Conserve", all:[],
    batches:[
      {id:"b3",cod:"Lot-8908",   car:"2026-04-06",sca:"2026-04-12",qI:"24 pz",qR:"18 pz",for:"Conserve Sud",pz:1.40},
      {id:"b4",cod:"LOT-33567",  car:"2026-05-04",sca:"2026-09-30",qI:"12 pz",qR:"12 pz",for:"Conserve Sud",pz:1.35},
      {id:"b5",cod:"57492",      car:"2026-02-28",sca:"2026-05-03",qI:"9 L",  qR:"9 L",  for:"Conserve Sud",pz:1.30},
    ]},
  { id:"p3", nome:"Provola Affumicata", cat:"Latticini", all:["Latte"],
    batches:[
      {id:"b6",cod:"PA-2026-0441",car:"2026-03-20",sca:"2026-04-20",qI:"8 kg",qR:"5.5 kg",for:"Caseificio Di Marzo",pz:9.80},
      {id:"b7",cod:"PA-2026-0389",car:"2026-03-01",sca:"2026-04-11",qI:"6 kg",qR:"1.8 kg",for:"Caseificio Di Marzo",pz:9.60},
    ]},
  { id:"p4", nome:"Pangrattato", cat:"Farine", all:["Glutine"],
    batches:[
      {id:"b8",cod:"PG-2026-1102",car:"2026-03-15",sca:"2026-09-15",qI:"10 kg",qR:"7.5 kg",for:"Molino Barese",pz:1.20},
    ]},
  { id:"p5", nome:"Uova Fresche", cat:"Latticini", all:["Uova"],
    batches:[
      {id:"b9",cod:"UF-2026-0881",car:"2026-04-03",sca:"2026-04-24",qI:"120 pz",qR:"84 pz",for:"Agriuova Puglia",pz:0.28},
    ]},
  { id:"p6", nome:"Olio EVO", cat:"Condimenti", all:[],
    batches:[
      {id:"b10",cod:"OE-2026-0078",car:"2026-01-10",sca:"2027-01-10",qI:"50 L",qR:"38 L",for:"Oleificio Fasano",pz:5.80},
    ]},
  { id:"p7", nome:"Sale Fino", cat:"Condimenti", all:[],
    batches:[
      {id:"b11",cod:"SF-2026-0044",car:"2026-02-01",sca:"2027-02-01",qI:"25 kg",qR:"21 kg",for:"Salinas Italia",pz:0.40},
    ]},
];

const PREP = [
  { id:"pr1", nome:"Polpette di Provola", desc:"Polpette fritte con provola affumicata",
    instances:[
      { id:"i1", lotto:"POLP-28022026-1", dataProd:"2026-02-28", dataScad:"2026-05-03",
        qP:"20 kg", qR:"14 kg", temp:"+4°C", note:"Cottura 180° x 35 min",
        ings:[
          {bid:"b6",nome:"Provola Affumicata",cod:"PA-2026-0441",for:"Caseificio Di Marzo",sca:"2026-04-20",qU:"6 kg",all:["Latte"]},
          {bid:"b8",nome:"Pangrattato",cod:"PG-2026-1102",for:"Molino Barese",sca:"2026-09-15",qU:"0.5 kg",all:["Glutine"]},
          {bid:"b9",nome:"Uova Fresche",cod:"UF-2026-0881",for:"Agriuova Puglia",sca:"2026-04-24",qU:"6 pz",all:["Uova"]},
        ]},
    ]},
  { id:"pr2", nome:"Sugo Pomodoro", desc:"Sugo base con pomodori pelati e olio EVO",
    instances:[
      { id:"i2", lotto:"SUGO-09042026-1", dataProd:"2026-04-09", dataScad:"2026-04-16",
        qP:"15 kg", qR:"15 kg", temp:"+4°C", note:"",
        ings:[
          {bid:"b3",nome:"Pomodori Pelati",cod:"Lot-8908",for:"Conserve Sud",sca:"2026-04-12",qU:"10 pz",all:[]},
          {bid:"b10",nome:"Olio EVO",cod:"OE-2026-0078",for:"Oleificio Fasano",sca:"2027-01-10",qU:"0.5 L",all:[]},
        ]},
    ]},
];

// ─── CSS ──────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{background:${BG};color:${TX};font-family:'Roboto',sans-serif;-webkit-font-smoothing:antialiased}
  button,input,select,textarea{font-family:inherit;outline:none;color:${TX}}
  ::-webkit-scrollbar{width:0}
  input::placeholder,textarea::placeholder{color:${TD}}
  @keyframes fi{from{opacity:0}to{opacity:1}}
  .fi{animation:fi .15s ease}
  @media(max-width:500px){.phone-shell{width:100vw!important;height:100svh!important;border-radius:0!important;box-shadow:none!important;}}
`;

// ─── ICONE SVG Material (path reali) ──────────
const I = ({ p, s=22, c=TX, style={} }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={c} style={{flexShrink:0,...style}}>
    <path d={p}/>
  </svg>
);
const ICONS = {
  home:    "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
  box:     "M20 7H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zm-9 11H7v-2h4v2zm6 0h-4v-2h4v2zM20 9H4V7h16v2z",
  fork:    "M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z",
  chart:   "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z",
  add:     "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
  back:    "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  down:    "M7 10l5 5 5-5z",
  up:      "M7 14l5-5 5 5z",
  warn:    "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
  close:   "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  doc:     "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
  scan:    "M9.5 6.5v3h-3v-3h3M11 5H5v6h6V5zm-1.5 9.5v3h-3v-3h3M11 13H5v6h6v-6zm6.5-6.5v3h-3v-3h3M19 5h-6v6h6V5zm-6 8h1.5v1.5H13V13zm1.5 1.5H16V16h-1.5v-1.5zM16 13h1.5v1.5H16V13zm-3 3h1.5v1.5H13V16zm1.5 1.5H16V19h-1.5v-1.5zM16 16h1.5v1.5H16V16zm1.5-1.5H19V16h-1.5v-1.5zm0 3H19V19h-1.5v-1.5z",
  check:   "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  person:  "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  email:   "M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z",
  biz:     "M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z",
  logout:  "M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z",
  cal:     "M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z",
  hash:    "M17 7h-4v1.5h4c.83 0 1.5.67 1.5 1.5v7c0 .83-.67 1.5-1.5 1.5h-4V20h4c1.66 0 3-1.34 3-3v-7c0-1.66-1.34-3-3-3zM7 7H3c-1.66 0-3 1.34-3 3v7c0 1.66 1.34 3 3 3h4v-1.5H3c-.83 0-1.5-.67-1.5-1.5v-7c0-.83.67-1.5 1.5-1.5h4V7z",
  sync:    "M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z",
  scale:   "M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5c-.49 0-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8z",
};

// ─── STATUS BAR ───────────────────────────────
const SBar = () => (
  <div style={{height:28,background:BG,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 18px",fontSize:12,color:TX,fontWeight:500}}>
    <span>15:42</span>
    <div style={{display:"flex",gap:5,alignItems:"center",fontSize:11}}>
      <span>✦</span><span>▲</span><span>■ 53%</span>
    </div>
  </div>
);

// ─── TOP APP BAR ──────────────────────────────
const TopBar = ({ title, back, right }) => (
  <div style={{height:52,display:"flex",alignItems:"center",padding:"0 4px",gap:4}}>
    {back && (
      <button onClick={back} style={{w:40,h:40,background:"none",border:"none",cursor:"pointer",padding:8,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center"}}>
        <I p={ICONS.back} s={24}/>
      </button>
    )}
    <span style={{flex:1,fontSize:18,fontWeight:500,paddingLeft:back?4:14}}>{title}</span>
    {right}
  </div>
);

// ─── BOTTOM NAV — 4 icone, nessun testo, linea attivo
const NAV = [
  {id:"home", p:ICONS.home},
  {id:"ing",  p:ICONS.box},
  {id:"prep", p:ICONS.fork},
  {id:"rep",  p:ICONS.chart},
];
const BotNav = ({tab,setTab}) => (
  <div style={{position:"sticky",bottom:0,background:BG,borderTop:`1px solid ${BD}`,display:"flex",zIndex:30,paddingBottom:8}}>
    {NAV.map(n=>{
      const on=tab===n.id;
      return (
        <button key={n.id} onClick={()=>setTab(n.id)} style={{flex:1,background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",padding:"10px 0 4px",position:"relative",gap:0}}>
          <I p={n.p} s={22} c={on?ACC2:TD}/>
          {on&&<div style={{position:"absolute",bottom:0,left:"30%",right:"30%",height:2,background:TX,borderRadius:1}}/>}
        </button>
      );
    })}
  </div>
);

// ─── FAB ─────────────────────────────────────
const FAB = ({onClick}) => (
  <button onClick={onClick} style={{position:"absolute",bottom:68,right:16,width:52,height:52,borderRadius:"50%",background:ACC,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 16px rgba(183,28,28,.6)",zIndex:20}}>
    <I p={ICONS.add} s={26}/>
  </button>
);

// ─── HOME ─────────────────────────────────────
function HomeScr({goTab,goBatch}) {
  const allB = ING.flatMap(p=>p.batches.map(b=>({...b,pNome:p.nome,pId:p.id})));
  const exp  = allB.filter(b=>dTo(b.sca)<=7&&dTo(b.sca)>0).sort((a,b)=>dTo(a.sca)-dTo(b.sca));
  const rec  = PREP.flatMap(p=>p.instances.map(i=>({...i,pNome:p.nome}))).slice(0,4);

  return (
    <div className="fi" style={{paddingBottom:80}}>
      {/* Search */}
      <div style={{margin:"0 16px 18px",background:CARD,borderRadius:10,border:`1px solid ${BD}`,display:"flex",alignItems:"center",padding:"10px 14px",gap:8}}>
        <I p={ICONS.scan} s={18} c={TD}/>
        <span style={{color:TD,fontSize:14}}>Cerca ingrediente...</span>
      </div>

      {/* Quick actions — 2 card rosse */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,margin:"0 16px 20px"}}>
        {[{ico:ICONS.box,l:"Nuovo\nIngrediente",nav:"nuovo-ing"},{ico:ICONS.fork,l:"Nuovo\nPreparato",nav:"nuovo-prep"}].map((a,i)=>(
          <button key={i} onClick={()=>goTab(a.nav)} style={{background:ACC,borderRadius:14,border:"none",cursor:"pointer",padding:"18px 14px",textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
            <I p={a.ico} s={30} c={TX}/>
            <span style={{color:TX,fontWeight:500,fontSize:14,whiteSpace:"pre-line",lineHeight:1.3}}>{a.l}</span>
          </button>
        ))}
      </div>

      {/* Ingredienti in scadenza */}
      {exp.length>0&&<>
        <div style={{display:"flex",justifyContent:"space-between",padding:"0 16px",marginBottom:8}}>
          <span style={{fontWeight:500,fontSize:15}}>Ingredienti in Scadenza</span>
          <button onClick={()=>goTab("ing")} style={{background:"none",border:"none",color:ACC2,fontSize:13,cursor:"pointer"}}>Vedi tutti</button>
        </div>
        {exp.map(b=>{
          const d=dTo(b.sca); const c=eCol(d);
          const prod=ING.find(p=>p.id===b.pId);
          return (
            <button key={b.id} onClick={()=>goBatch(b,prod)} style={{width:"100%",background:"none",border:"none",cursor:"pointer",padding:"0 16px 2px"}}>
              <div style={{background:CARD,borderRadius:10,padding:"12px 14px",display:"flex",alignItems:"center",gap:12,borderLeft:`3px solid ${c}`,marginBottom:8}}>
                <div style={{width:38,height:38,borderRadius:8,background:CARD2,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <I p={ICONS.box} s={20} c={ACC}/>
                </div>
                <div style={{flex:1,textAlign:"left"}}>
                  <div style={{fontWeight:500,fontSize:14}}>{b.pNome}</div>
                  <div style={{color:TM,fontSize:12,marginTop:1}}>Lotto: {b.cod}</div>
                </div>
                <span style={{color:c,fontWeight:700,fontSize:13}}>{eTx(d)}</span>
              </div>
            </button>
          );
        })}
      </>}

      {/* Preparati recenti */}
      {rec.length>0&&<>
        <div style={{display:"flex",justifyContent:"space-between",padding:"8px 16px",marginBottom:8}}>
          <span style={{fontWeight:500,fontSize:15}}>Preparati Recenti</span>
          <button onClick={()=>goTab("prep")} style={{background:"none",border:"none",color:ACC2,fontSize:13,cursor:"pointer"}}>Vedi tutti</button>
        </div>
        <div style={{display:"flex",gap:10,padding:"0 16px",overflowX:"auto"}}>
          {rec.map(i=>(
            <div key={i.id} style={{background:CARD,borderRadius:12,padding:"12px",minWidth:148,flexShrink:0,border:`1px solid ${BD}`}}>
              <I p={ICONS.fork} s={22} c={ACC} style={{marginBottom:8}}/>
              <div style={{fontWeight:500,fontSize:13,marginBottom:2}}>{i.pNome}</div>
              <div style={{color:TD,fontSize:11,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{i.lotto}</div>
            </div>
          ))}
        </div>
      </>}
    </div>
  );
}

// ─── INGREDIENTI ──────────────────────────────
function IngScr({goBatch}) {
  const [exp,setExp]=useState({});
  const toggle=id=>setExp(e=>({...e,[id]:!e[id]}));
  return (
    <div className="fi" style={{padding:"8px 16px 80px",display:"flex",flexDirection:"column",gap:10}}>
      {ING.map(p=>{
        const sorted=[...p.batches].sort((a,b)=>new Date(a.sca)-new Date(b.sca));
        const warn=p.batches.some(b=>dTo(b.sca)<=7&&dTo(b.sca)>0);
        const open=exp[p.id];
        return (
          <div key={p.id} style={{background:CARD,borderRadius:12}}>
            {/* Header card — esattamente come screenshot */}
            <button onClick={()=>toggle(p.id)} style={{width:"100%",background:"none",border:"none",cursor:"pointer",padding:"12px 14px",display:"flex",alignItems:"center",gap:10,textAlign:"left"}}>
              <div style={{width:36,height:36,borderRadius:8,background:CARD2,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <I p={ICONS.box} s={20} c={ACC}/>
              </div>
              <div style={{flex:1}}>
                <div style={{fontWeight:500,fontSize:14}}>{p.nome}</div>
                <div style={{color:TM,fontSize:12}}>{sorted.length} lotti attivi</div>
              </div>
              {/* icone dx: settings + warning + chevron */}
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                {warn&&<div style={{width:8,height:8,borderRadius:"50%",background:WARN}}/>}
                {p.all.length>0&&<div style={{width:8,height:8,borderRadius:"50%",background:WARN}}/>}
                <I p={ICONS.scan} s={16} c={TD}/>
                <I p={open?ICONS.up:ICONS.down} s={22} c={TM}/>
              </div>
            </button>

            {open&&<>
              {/* Aggiungi Lotto button */}
              <div style={{padding:"0 12px 10px"}}>
                <button style={{width:"100%",background:CARD2,border:`1px solid ${ACC}`,borderRadius:8,padding:"10px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                  <I p={ICONS.add} s={16} c={ACC}/>
                  <span style={{color:ACC,fontSize:13,fontWeight:500}}>Aggiungi Lotto</span>
                </button>
              </div>

              {/* Lista lotti */}
              <div style={{padding:"0 12px 4px"}}>
                <div style={{color:TM,fontSize:11,fontWeight:500,paddingBottom:6}}>Lotti Attivi (FIFO)</div>
                {sorted.map((b,i)=>{
                  const d=dTo(b.sca); const c=eCol(d);
                  return (
                    <button key={b.id} onClick={()=>goBatch(b,p)} style={{width:"100%",background:CARD2,borderRadius:8,marginBottom:8,border:"none",cursor:"pointer",padding:"10px 12px",textAlign:"left"}}>
                      {/* Riga top: codice lotto + badge scadenza */}
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                        <span style={{fontSize:13,fontWeight:500}}>Lotto: {b.cod}</span>
                        <span style={{fontSize:11,fontWeight:700,color:c,background:c+"22",borderRadius:6,padding:"1px 7px"}}>{eTx(d)}</span>
                      </div>
                      {/* Riga mid: Carico + Scad */}
                      <div style={{display:"flex",gap:12,marginBottom:3}}>
                        <span style={{fontSize:11,color:TM}}>Carico: {fmt(b.car)}</span>
                        <span style={{fontSize:11,color:c,fontWeight:500}}>Scad: {fmt(b.sca)}</span>
                      </div>
                      {/* Riga bot: Disponibile + azioni */}
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <span style={{fontSize:11,color:TM}}>Disponibile: {b.qR}</span>
                        <div style={{display:"flex",gap:8}}>
                          <I p={ICONS.doc} s={14} c={TD}/>
                          <I p={ICONS.close} s={14} c={TD}/>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>}
          </div>
        );
      })}
    </div>
  );
}

// ─── BATCH DETAIL ─────────────────────────────
function BatchScr({batch,prod,back}) {
  const d=dTo(batch.sca); const c=eCol(d);
  const inPrep=PREP.flatMap(p=>p.instances.flatMap(i=>i.ings.filter(g=>g.bid===batch.id).map(g=>({...i,pNome:p.nome,qU:g.qU}))));
  return (
    <div className="fi" style={{padding:"8px 16px 40px",display:"flex",flexDirection:"column",gap:12}}>
      {/* header */}
      <div style={{background:CARD,borderRadius:12,padding:"16px"}}>
        <div style={{color:TM,fontSize:12,marginBottom:2}}>{prod.nome}</div>
        <div style={{fontWeight:700,fontSize:19,marginBottom:10}}>Lotto: {batch.cod}</div>
        <div style={{display:"flex",gap:8}}>
          <span style={{background:ACC+"33",color:ACC2,borderRadius:6,padding:"2px 10px",fontSize:12,fontWeight:700}}>APERTO</span>
          <span style={{background:c+"22",color:c,borderRadius:6,padding:"2px 10px",fontSize:12,fontWeight:700}}>{eTx(d)}</span>
        </div>
      </div>
      {/* info */}
      <div style={{background:CARD,borderRadius:12,padding:"14px"}}>
        {[["Carico",fmt(batch.car),null],["Scadenza",fmt(batch.sca),c],["Fornitore",batch.for,null],["Prezzo","€"+batch.pz.toFixed(2),null]].map(([l,v,vc],i)=>(
          <div key={i}>
            {i>0&&<div style={{height:1,background:BD,margin:"8px 0"}}/>}
            <div style={{display:"flex",justifyContent:"space-between"}}>
              <span style={{color:TM,fontSize:13}}>{l}</span>
              <span style={{color:vc||TX,fontSize:13,fontWeight:500}}>{v}</span>
            </div>
          </div>
        ))}
      </div>
      {/* quantità */}
      <div style={{background:CARD,borderRadius:12,padding:"14px"}}>
        <div style={{fontWeight:500,fontSize:14,marginBottom:10}}>Quantità</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {[["INIZIALE",batch.qI],["RESIDUA",batch.qR]].map(([l,v],i)=>(
            <div key={i} style={{background:CARD2,borderRadius:8,padding:"10px",textAlign:"center"}}>
              <div style={{fontSize:10,color:TM,marginBottom:3}}>{l}</div>
              <div style={{fontWeight:700,fontSize:16}}>{v}</div>
            </div>
          ))}
        </div>
      </div>
      {/* storico */}
      <div style={{fontWeight:500,fontSize:15}}>Storico Utilizzi</div>
      {inPrep.length>0?inPrep.map((u,i)=>(
        <div key={i} style={{background:CARD,borderRadius:10,padding:"12px 14px",display:"flex",alignItems:"center",gap:12}}>
          <I p={ICONS.fork} s={20} c={ACC}/>
          <div style={{flex:1}}>
            <div style={{fontWeight:500,fontSize:13}}>{u.pNome}</div>
            <div style={{color:TM,fontSize:11}}>{fmt(u.dataProd)} · {u.lotto}</div>
          </div>
          <span style={{color:ACC,fontWeight:700,fontSize:13}}>{u.qU}</span>
        </div>
      )):(
        <div style={{background:CARD,borderRadius:10,padding:"14px",color:TM,textAlign:"center",fontSize:13}}>
          Nessun utilizzo registrato
        </div>
      )}
    </div>
  );
}

// ─── PREPARATI ────────────────────────────────
function PrepScr({goIst,goTracc}) {
  const [exp,setExp]=useState({});
  const toggle=id=>setExp(e=>({...e,[id]:!e[id]}));
  return (
    <div className="fi" style={{padding:"8px 16px 80px",display:"flex",flexDirection:"column",gap:10}}>
      {PREP.map(p=>{
        const sorted=[...p.instances].sort((a,b)=>new Date(a.dataScad)-new Date(b.dataScad));
        const warn=p.instances.some(i=>dTo(i.dataScad)<=7);
        const open=exp[p.id];
        return (
          <div key={p.id} style={{background:CARD,borderRadius:12}}>
            <button onClick={()=>toggle(p.id)} style={{width:"100%",background:"none",border:"none",cursor:"pointer",padding:"12px 14px",display:"flex",alignItems:"center",gap:10,textAlign:"left"}}>
              <div style={{width:36,height:36,borderRadius:8,background:CARD2,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <I p={ICONS.fork} s={20} c={ACC}/>
              </div>
              <div style={{flex:1}}>
                <div style={{fontWeight:500,fontSize:14}}>{p.nome}</div>
                <div style={{color:TM,fontSize:12}}>{p.instances.length} lott{p.instances.length===1?"o":"i"} attivi</div>
              </div>
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                {warn&&<div style={{width:8,height:8,borderRadius:"50%",background:WARN}}/>}
                <I p={ICONS.scan} s={16} c={TD}/>
                <I p={open?ICONS.up:ICONS.down} s={22} c={TM}/>
              </div>
            </button>

            {open&&<>
              <div style={{padding:"0 12px 10px"}}>
                <button style={{width:"100%",background:CARD2,border:`1px solid ${ACC}`,borderRadius:8,padding:"10px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                  <I p={ICONS.add} s={16} c={ACC}/>
                  <span style={{color:ACC,fontSize:13,fontWeight:500}}>Aggiungi Lotto</span>
                </button>
              </div>
              <div style={{padding:"0 12px 4px"}}>
                <div style={{color:TM,fontSize:11,fontWeight:500,paddingBottom:6}}>Lotti Attivi (FIFO)</div>
                {sorted.map((ist,i)=>{
                  const d=dTo(ist.dataScad); const c=eCol(d);
                  const alg=[...new Set(ist.ings.flatMap(g=>g.all))];
                  return (
                    <div key={ist.id} style={{background:CARD2,borderRadius:8,marginBottom:8}}>
                      <button onClick={()=>goIst(ist,p)} style={{width:"100%",background:"none",border:"none",cursor:"pointer",padding:"10px 12px",textAlign:"left"}}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                          <span style={{fontSize:12,color:TM,fontFamily:"monospace"}}>{ist.lotto}</span>
                          <span style={{fontSize:11,fontWeight:700,color:c,background:c+"22",borderRadius:6,padding:"1px 7px"}}>{eTx(d)}</span>
                        </div>
                        <div style={{display:"flex",gap:12,marginBottom:2}}>
                          <span style={{fontSize:11,color:TM}}>Prep: {fmt(ist.dataProd)}</span>
                          <span style={{fontSize:11,color:c,fontWeight:500}}>Scad: {fmt(ist.dataScad)}</span>
                        </div>
                        <div style={{display:"flex",justifyContent:"space-between"}}>
                          <span style={{fontSize:11,color:TM}}>Quantità: {ist.qR}</span>
                          {alg.length>0&&<span style={{fontSize:10,color:WARN}}>⚠ {alg.join(", ")}</span>}
                        </div>
                      </button>
                      <div style={{borderTop:`1px solid ${BD}`,display:"flex",gap:8,padding:"7px 10px"}}>
                        <button onClick={()=>goIst(ist,p)} style={{flex:1,padding:"6px",background:"none",border:`1px solid ${BD}`,borderRadius:8,color:TM,fontSize:12,cursor:"pointer"}}>Dettaglio</button>
                        <button onClick={()=>goTracc(ist,p)} style={{flex:1,padding:"6px",background:ACC,border:"none",borderRadius:8,color:"#fff",fontSize:12,fontWeight:500,cursor:"pointer"}}>Report HACCP</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>}
          </div>
        );
      })}
    </div>
  );
}

// ─── ISTANZA DETAIL ───────────────────────────
function IstScr({ist,prep,back,goTracc}) {
  const d=dTo(ist.dataScad); const c=eCol(d);
  const alg=[...new Set(ist.ings.flatMap(i=>i.all))];
  return (
    <div className="fi" style={{padding:"8px 16px 40px",display:"flex",flexDirection:"column",gap:12}}>
      <div style={{background:CARD,borderRadius:12,padding:"16px"}}>
        <div style={{color:TM,fontSize:12,marginBottom:2}}>{prep.nome}</div>
        <div style={{fontFamily:"monospace",fontWeight:700,fontSize:15,marginBottom:10}}>{ist.lotto}</div>
        <div style={{display:"flex",gap:8}}>
          <span style={{background:ACC+"33",color:ACC2,borderRadius:6,padding:"2px 10px",fontSize:12,fontWeight:700}}>APERTO</span>
          <span style={{background:c+"22",color:c,borderRadius:6,padding:"2px 10px",fontSize:12,fontWeight:700}}>{eTx(d)}</span>
        </div>
      </div>
      <div style={{background:CARD,borderRadius:12,padding:"14px"}}>
        {[["Data produzione",fmt(ist.dataProd),null],["Data scadenza",fmt(ist.dataScad),c],["Quantità prodotta",ist.qP,null],["Quantità residua",ist.qR,null],["Temperatura",ist.temp,null]].map(([l,v,vc],i)=>(
          <div key={i}>
            {i>0&&<div style={{height:1,background:BD,margin:"8px 0"}}/>}
            <div style={{display:"flex",justifyContent:"space-between"}}>
              <span style={{color:TM,fontSize:13}}>{l}</span>
              <span style={{color:vc||TX,fontSize:13,fontWeight:500}}>{v}</span>
            </div>
          </div>
        ))}
      </div>
      {alg.length>0&&(
        <div style={{background:ER+"15",borderRadius:10,padding:"12px 14px",display:"flex",gap:10}}>
          <I p={ICONS.warn} s={18} c={ER}/>
          <div>
            <div style={{color:ER,fontWeight:500,fontSize:13,marginBottom:3}}>Allergeni</div>
            <div style={{color:TM,fontSize:12}}>{alg.join(", ")}</div>
          </div>
        </div>
      )}
      <div style={{fontWeight:500,fontSize:15,marginTop:4}}>Ingredienti ({ist.ings.length})</div>
      {ist.ings.map((g,i)=>(
        <div key={i} style={{background:CARD,borderRadius:10,padding:"12px 14px",display:"flex",alignItems:"center",gap:12}}>
          <I p={ICONS.box} s={18} c={ACC}/>
          <div style={{flex:1}}>
            <div style={{fontWeight:500,fontSize:13}}>{g.nome}</div>
            <div style={{color:TM,fontSize:11}}>Lotto: {g.cod} · Scad: {fmt(g.sca)}</div>
          </div>
          <span style={{color:ACC,fontWeight:700,fontSize:13}}>{g.qU}</span>
        </div>
      ))}
      <button onClick={()=>goTracc(ist,prep)} style={{width:"100%",background:ACC,border:"none",borderRadius:10,padding:"13px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginTop:4}}>
        <I p={ICONS.doc} s={18}/>
        <span style={{fontWeight:500,fontSize:14}}>Report Tracciabilità ASL</span>
      </button>
    </div>
  );
}

// ─── REPORT SCREEN (tab principale) ───────────
function RepScr({goTracc}) {
  const allI=PREP.flatMap(p=>p.instances.map(i=>({...i,pNome:p.nome})));
  const [filter,setFilter]=useState("ALL");
  const [sel,setSel]=useState({});
  const nSel=Object.values(sel).filter(Boolean).length;
  return (
    <div className="fi" style={{padding:"8px 16px 80px"}}>
      {/* Header card rossa */}
      <div style={{background:ACC,borderRadius:14,padding:"20px",marginBottom:16,display:"flex",flexDirection:"column",alignItems:"center",gap:8}}>
        <I p={ICONS.chart} s={32}/>
        <div style={{fontWeight:700,fontSize:16}}>Report Tracciabilità HACCP</div>
        <div style={{fontSize:13,opacity:.8}}>Seleziona le produzioni da esportare</div>
      </div>
      {/* Stats 3 col */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
        {[{l:"Produzioni",v:allI.length},{l:"Attive",v:allI.filter(i=>dTo(i.dataScad)>0).length},{l:"Selezionate",v:nSel}].map((s,i)=>(
          <div key={i} style={{background:CARD,borderRadius:10,padding:"12px",textAlign:"center"}}>
            <div style={{fontSize:22,fontWeight:700,color:i===2?ACC2:TX}}>{s.v}</div>
            <div style={{fontSize:11,color:TM,marginTop:2}}>{s.l}</div>
          </div>
        ))}
      </div>
      {/* Filtri pill */}
      <div style={{display:"flex",gap:8,marginBottom:12,overflowX:"auto"}}>
        {[{id:"7",l:"7 GIORNI"},{id:"30",l:"30 GIORNI"},{id:"60",l:"30 GIORNI"},{id:"ALL",l:"TUTTE"}].map(f=>(
          <button key={f.id} onClick={()=>setFilter(f.id)} style={{padding:"5px 14px",borderRadius:8,border:"none",cursor:"pointer",background:filter===f.id?ACC:CARD,color:filter===f.id?TX:TM,fontSize:12,fontWeight:filter===f.id?700:400,whiteSpace:"nowrap"}}>
            {f.l}
          </button>
        ))}
      </div>
      {/* Seleziona tutto */}
      <button onClick={()=>{const ns={};allI.forEach(i=>{ns[i.id]=true;});setSel(ns);}} style={{background:"none",border:"none",color:TM,fontSize:13,cursor:"pointer",textAlign:"right",display:"block",marginLeft:"auto",marginBottom:8}}>Seleziona tutto</button>
      {/* Lista */}
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {allI.map(i=>{
          const d=dTo(i.dataScad); const c=eCol(d);
          return (
            <div key={i.id} style={{background:CARD,borderRadius:10,padding:"12px 14px",display:"flex",alignItems:"center",gap:12}}>
              <button onClick={()=>setSel(s=>({...s,[i.id]:!s[i.id]}))} style={{width:22,height:22,borderRadius:4,background:sel[i.id]?ACC:"none",border:`1.5px solid ${sel[i.id]?ACC:BD}`,cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                {sel[i.id]&&<I p={ICONS.check} s={14}/>}
              </button>
              <div style={{flex:1}}>
                <div style={{fontWeight:500,fontSize:13,marginBottom:1}}>Lotto: {i.lotto}</div>
                <div style={{color:TM,fontSize:11}}>Prod: {fmt(i.dataProd)} · Scad: {fmt(i.dataScad)}</div>
                <div style={{color:TM,fontSize:11}}>{i.pNome}</div>
              </div>
              <span style={{color:c,fontWeight:700,fontSize:11,background:c+"22",borderRadius:6,padding:"1px 7px"}}>{eTx(d)}</span>
            </div>
          );
        })}
      </div>
      {nSel>0&&(
        <button style={{width:"100%",background:ACC,border:"none",borderRadius:10,padding:"13px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginTop:14}}>
          <I p={ICONS.doc} s={18}/>
          <span style={{fontWeight:700,fontSize:14}}>Esporta {nSel} Report PDF</span>
        </button>
      )}
    </div>
  );
}

// ─── TRACCIABILITÀ REPORT ─────────────────────
function TraccScr({ist,prep}) {
  const [pdf,setPdf]=useState("idle");
  const alg=[...new Set(ist.ings.flatMap(i=>i.all))];
  return (
    <div className="fi" style={{padding:"8px 16px 100px"}}>
      <div style={{background:ACC,borderRadius:14,padding:"16px",marginBottom:12,textAlign:"center"}}>
        <I p={ICONS.chart} s={28} style={{margin:"0 auto 6px",display:"block"}}/>
        <div style={{fontWeight:700,fontSize:16}}>Report Tracciabilità HACCP</div>
      </div>
      <div style={{background:CARD,borderRadius:12,padding:"14px",marginBottom:12}}>
        <div style={{fontWeight:500,fontSize:15,marginBottom:10}}>{prep.nome}</div>
        <div style={{fontFamily:"monospace",fontSize:12,color:TM,marginBottom:12}}>{ist.lotto}</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {[["PRODUZIONE",fmt(ist.dataProd)],["SCADENZA",fmt(ist.dataScad)],["QUANTITÀ",ist.qP],["TEMPERATURA",ist.temp],["AZIENDA","Macelleria San Nicola"],["OPERATORE","Tonino Esposito"]].map(([l,v],i)=>(
            <div key={i}><div style={{fontSize:9,color:TD,marginBottom:1}}>{l}</div><div style={{fontSize:13,fontWeight:500}}>{v}</div></div>
          ))}
        </div>
      </div>
      {alg.length>0&&(
        <div style={{background:ER+"15",borderRadius:10,padding:"12px 14px",marginBottom:12,display:"flex",gap:10}}>
          <I p={ICONS.warn} s={18} c={ER}/>
          <div><div style={{color:ER,fontWeight:500,fontSize:13,marginBottom:3}}>Allergeni presenti</div><div style={{color:TM,fontSize:12}}>{alg.join(", ")}</div></div>
        </div>
      )}
      <div style={{background:CARD,borderRadius:12,padding:"14px",marginBottom:12}}>
        <div style={{fontSize:12,color:TM,fontWeight:500,marginBottom:10}}>INGREDIENTI ({ist.ings.length})</div>
        {ist.ings.map((g,i)=>(
          <div key={i} style={{borderRadius:8,border:`1px solid ${BD}`,marginBottom:8,overflow:"hidden"}}>
            <div style={{background:CARD2,padding:"8px 12px",display:"flex",justifyContent:"space-between"}}>
              <span style={{fontWeight:500,fontSize:13}}>{g.nome}</span>
              <span style={{color:eCol(dTo(g.sca)),fontSize:11,fontWeight:700}}>{eTx(dTo(g.sca))}</span>
            </div>
            <div style={{padding:"8px 12px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
              <div><div style={{fontSize:9,color:TD}}>LOTTO</div><div style={{fontSize:11,fontFamily:"monospace",fontWeight:600}}>{g.cod}</div></div>
              <div><div style={{fontSize:9,color:TD}}>SCADENZA</div><div style={{fontSize:11,fontWeight:600,color:eCol(dTo(g.sca))}}>{fmt(g.sca)}</div></div>
              <div><div style={{fontSize:9,color:TD}}>QTÀ USATA</div><div style={{fontSize:11,fontWeight:700,color:ACC2}}>{g.qU}</div></div>
              <div><div style={{fontSize:9,color:TD}}>FORNITORE</div><div style={{fontSize:10,color:TM}}>{g.for}</div></div>
            </div>
          </div>
        ))}
      </div>
      <div style={{background:CARD,borderRadius:12,padding:"14px",marginBottom:12}}>
        <div style={{fontSize:12,color:TM,fontWeight:500,marginBottom:8}}>CONFORMITÀ HACCP</div>
        {["Tracciabilità completa ingredienti","Lotti conformi (non scaduti)","Temperatura conservazione registrata","Conforme Reg. CE 852/2004","Conforme Reg. CE 178/2002"].map((v,i)=>(
          <div key={i} style={{display:"flex",gap:8,alignItems:"center",marginBottom:5}}>
            <I p={ICONS.check} s={13} c={GRN}/>
            <span style={{fontSize:12,color:TM}}>{v}</span>
          </div>
        ))}
      </div>
      {/* bottom bar */}
      <div style={{position:"sticky",bottom:0,background:CARD,borderTop:`1px solid ${BD}`,padding:"12px 16px 18px",display:"flex",gap:10}}>
        <button onClick={()=>{setPdf("gen");setTimeout(()=>setPdf("done"),1600);}} style={{flex:1,padding:"11px",background:pdf==="done"?GRN:CARD2,border:`1px solid ${pdf==="done"?GRN:BD}`,borderRadius:10,color:TX,fontWeight:500,fontSize:13,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
          <I p={ICONS.doc} s={16} c={TX}/>
          {pdf==="idle"?"Genera PDF":pdf==="gen"?"Generazione…":"✓ PDF Generato"}
        </button>
        <button disabled={pdf!=="done"} style={{flex:1,padding:"11px",background:pdf==="done"?ACC:CARD2,border:"none",borderRadius:10,color:pdf==="done"?TX:TD,fontWeight:500,fontSize:13,cursor:pdf==="done"?"pointer":"not-allowed",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
          <I p={ICONS.doc} s={16} c={pdf==="done"?TX:TD}/>
          Condividi
        </button>
      </div>
    </div>
  );
}

// ─── PROFILO ──────────────────────────────────
function ProfScr() {
  return (
    <div className="fi" style={{padding:"8px 16px 40px",display:"flex",flexDirection:"column",gap:14}}>
      {/* Avatar + nome */}
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10,padding:"16px 0"}}>
        <div style={{width:88,height:88,borderRadius:"50%",background:CARD2,border:`3px solid ${ACC}`,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <I p={ICONS.person} s={48} c={TM}/>
        </div>
        <div style={{fontWeight:700,fontSize:20}}>Tonino Esposito</div>
        <div style={{color:TM,fontSize:14}}>tonino.esposito@macelleriasannicola.it</div>
      </div>
      {/* Info account */}
      <div style={{background:CARD,borderRadius:12,padding:"14px"}}>
        {[{ico:ICONS.email,l:"Email",v:"tonino.esposito@macelleriasannicola.it"},{ico:ICONS.person,l:"Provider",v:"Google"}].map((r,i)=>(
          <div key={i}>
            {i>0&&<div style={{height:1,background:BD,margin:"10px 0"}}/>}
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <I p={r.ico} s={18} c={ACC}/>
              <span style={{flex:1,color:TM,fontSize:14}}>{r.l}</span>
              <span style={{fontSize:13,fontWeight:500,maxWidth:220,textAlign:"right"}}>{r.v}</span>
            </div>
          </div>
        ))}
      </div>
      {/* Dati azienda — compilati */}
      <div style={{background:CARD,borderRadius:12,padding:"14px"}}>
        <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:12}}>
          <I p={ICONS.biz} s={18} c={ACC}/>
          <div>
            <div style={{fontWeight:500,fontSize:14}}>Dati Azienda</div>
            <div style={{fontSize:11,color:TM}}>Per i report PDF HACCP</div>
          </div>
          <div style={{marginLeft:"auto",background:GRN+"22",borderRadius:6,padding:"2px 8px"}}>
            <span style={{fontSize:11,color:GRN,fontWeight:700}}>✓ Completo</span>
          </div>
        </div>
        {[
          ["Ragione sociale","Macelleria San Nicola di Esposito T."],
          ["Indirizzo","Via Roma 14, 70126 Bari (BA)"],
          ["P. IVA","IT04821730723"],
          ["Telefono","+39 080 554 3291"],
          ["Operatore","Tonino Esposito"],
          ["Reg. HACCP","ASL BA/2021-0447"],
        ].map(([l,v],i)=>(
          <div key={i}>
            {i>0&&<div style={{height:1,background:BD,margin:"8px 0"}}/>}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{color:TM,fontSize:12}}>{l}</span>
              <span style={{fontSize:12,fontWeight:500,textAlign:"right",maxWidth:200}}>{v}</span>
            </div>
          </div>
        ))}
      </div>
      {/* Sync */}
      <button style={{background:CARD,border:`1px solid ${BD}`,borderRadius:10,padding:"13px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
        <I p={ICONS.sync} s={18} c={TX}/>
        <span style={{fontSize:14,fontWeight:500}}>Sincronizza Dati</span>
      </button>
      {/* Logout */}
      <button style={{background:ACC,border:"none",borderRadius:10,padding:"14px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
        <I p={ICONS.logout} s={18}/>
        <span style={{fontWeight:700,fontSize:14}}>Esci</span>
      </button>
    </div>
  );
}

// ─── NUOVO PREPARATO ──────────────────────────
function NuovoPrepScr({back}) {
  const [nome,setNome]=useState("");
  const [selP,setSelP]=useState(null); // preparato selezionato
  const [ings,setIngs]=useState([]);
  const [qta,setQta]=useState("");
  const [done,setDone]=useState(false);

  if(done) return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:32,gap:16,textAlign:"center"}}>
      <I p={ICONS.check} s={56} c={GRN}/>
      <div style={{fontWeight:700,fontSize:18}}>Preparato salvato!</div>
      <button onClick={back} style={{padding:"12px 28px",background:ACC,border:"none",borderRadius:10,color:TX,fontWeight:700,fontSize:14,cursor:"pointer"}}>Torna ai preparati</button>
    </div>
  );

  // Form flat come nello screenshot
  return (
    <div className="fi" style={{padding:"8px 16px 40px",display:"flex",flexDirection:"column",gap:0}}>
      {/* Sezione Preparato */}
      <div style={{display:"flex",alignItems:"center",gap:8,padding:"12px 0 8px"}}>
        <I p={ICONS.fork} s={16} c={ACC}/>
        <span style={{fontWeight:500,fontSize:14,color:ACC}}>Preparato</span>
      </div>
      {/* Selezione preparato esistente o nuovo */}
      {PREP.map(p=>(
        <button key={p.id} onClick={()=>setSelP(p.id===selP?null:p.id)} style={{background:"none",border:"none",cursor:"pointer",padding:"10px 0",display:"flex",alignItems:"center",gap:10,textAlign:"left"}}>
          <I p={ICONS.fork} s={18} c={selP===p.id?ACC:TM}/>
          <span style={{fontSize:14,color:selP===p.id?TX:TM,fontWeight:selP===p.id?500:400}}>{p.nome}</span>
        </button>
      ))}
      <div style={{height:1,background:BD,margin:"8px 0"}}/>

      {/* Sezione Ingredienti */}
      <div style={{display:"flex",alignItems:"center",gap:8,padding:"10px 0 6px"}}>
        <I p={ICONS.hash} s={16} c={ACC}/>
        <span style={{fontWeight:500,fontSize:14,color:ACC}}>Ingredienti ({ings.length})</span>
      </div>
      <button onClick={()=>{}} style={{width:"100%",background:CARD2,border:`1px solid ${ACC}`,borderRadius:8,padding:"10px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6,marginBottom:8}}>
        <I p={ICONS.add} s={15} c={ACC}/>
        <span style={{color:ACC,fontSize:13}}>Aggiungi Ingrediente</span>
      </button>
      <div style={{height:1,background:BD,margin:"4px 0 8px"}}/>

      {/* Dati Produzione */}
      <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0 10px"}}>
        <I p={ICONS.scale} s={16} c={TM}/>
        <span style={{fontWeight:500,fontSize:14,color:TM}}>Dati Produzione</span>
      </div>
      <input value={qta} onChange={e=>setQta(e.target.value)} placeholder="Quantità Prodotta"
        style={{width:"100%",background:CARD2,border:`1px solid ${BD}`,borderRadius:8,padding:"11px 14px",fontSize:14,marginBottom:10}}/>

      {/* Salva */}
      <button onClick={()=>setDone(true)} style={{width:"100%",background:CARD2,border:`1px solid ${BD}`,borderRadius:10,padding:"13px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,opacity:.7}}>
        <I p={ICONS.doc} s={18} c={TM}/>
        <span style={{color:TM,fontWeight:500,fontSize:14}}>Salva Preparato</span>
      </button>
    </div>
  );
}

// ─── AGGIUNGI LOTTO (schermata dedicata) ──────
function AggiungiLottoScr({prod,back}) {
  const [lotto,setLotto]=useState("");
  const [scad,setScad]=useState("");
  const [qta,setQta]=useState("");
  const [uni,setUni]=useState("kg");
  const [done,setDone]=useState(false);
  const ok=lotto.trim()&&scad;

  if(done) return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:32,gap:16,textAlign:"center"}}>
      <I p={ICONS.check} s={56} c={GRN}/>
      <div style={{fontWeight:700,fontSize:18}}>Lotto salvato!</div>
      <button onClick={back} style={{padding:"12px 28px",background:ACC,border:"none",borderRadius:10,color:TX,fontWeight:700,fontSize:14,cursor:"pointer"}}>Torna agli ingredienti</button>
    </div>
  );

  return (
    <div className="fi" style={{padding:"8px 16px 40px",display:"flex",flexDirection:"column",gap:14}}>
      {/* Header prodotto */}
      <div style={{background:CARD,borderRadius:12,padding:"12px 14px",display:"flex",alignItems:"center",gap:10}}>
        <div style={{width:34,height:34,borderRadius:8,background:CARD2,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <I p={ICONS.box} s={18} c={ACC}/>
        </div>
        <span style={{fontWeight:500,fontSize:15}}>{prod?.nome||"Ingrediente"}</span>
      </div>
      {/* Campo Lotto */}
      <div>
        <div style={{background:CARD,borderRadius:12,border:`1px solid ${BD}`,padding:"12px 14px",display:"flex",alignItems:"center",gap:10}}>
          <I p={ICONS.hash} s={18} c={TM}/>
          <input value={lotto} onChange={e=>setLotto(e.target.value)} placeholder="Lotto *"
            style={{flex:1,background:"none",border:"none",fontSize:14,color:TX}}/>
          <I p={ICONS.scan} s={18} c={TM}/>
        </div>
      </div>
      {/* Campo Data Scadenza */}
      <div>
        <div style={{background:CARD,borderRadius:12,border:`1px solid ${BD}`,padding:"12px 14px",display:"flex",alignItems:"center",gap:10}}>
          <I p={ICONS.cal} s={18} c={TM}/>
          <input type="date" value={scad} onChange={e=>setScad(e.target.value)} placeholder="Data di Scadenza *"
            style={{flex:1,background:"none",border:"none",fontSize:14,color:scad?TX:TD}}/>
          <I p={ICONS.scan} s={18} c={TM}/>
        </div>
      </div>
      {/* Unità + Quantità */}
      <div style={{display:"flex",gap:10}}>
        <div style={{background:CARD,borderRadius:12,border:`1px solid ${BD}`,padding:"10px 14px",display:"flex",alignItems:"center",gap:6,flex:"0 0 110px"}}>
          <select value={uni} onChange={e=>setUni(e.target.value)}
            style={{background:"none",border:"none",fontSize:14,color:TX,flex:1}}>
            {["kg","g","L","mL","pz"].map(u=><option key={u} style={{background:CARD}}>{u}</option>)}
          </select>
          <I p={ICONS.down} s={18} c={TM}/>
        </div>
        <div style={{background:CARD,borderRadius:12,border:`1px solid ${BD}`,padding:"10px 14px",flex:1}}>
          <input value={qta} onChange={e=>setQta(e.target.value)} placeholder="Quantità"
            style={{width:"100%",background:"none",border:"none",fontSize:14,color:TX}}/>
        </div>
      </div>
      {/* Salva */}
      <button onClick={()=>ok&&setDone(true)} style={{width:"100%",background:ok?ACC:CARD2,border:`1px solid ${ok?ACC:BD}`,borderRadius:10,padding:"13px",cursor:ok?"pointer":"not-allowed",display:"flex",alignItems:"center",justifyContent:"center",gap:8,opacity:ok?1:.6}}>
        <I p={ICONS.doc} s={18} c={ok?TX:TM}/>
        <span style={{fontWeight:500,fontSize:14,color:ok?TX:TM}}>Salva Lotto</span>
      </button>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────
export default function FoodTracciaDemo() {
  const [tab,setTab]  = useState("home");
  const [det,setDet]  = useState(null); // {type, ...data}

  const expN = ING.flatMap(p=>p.batches).filter(b=>dTo(b.sca)<=7&&dTo(b.sca)>0).length;

  const title = () => {
    if(!det) return {home:null,ing:"Ingredienti",prep:"Preparati",rep:"Report Tracciabilità"}[tab];
    return {batch:"Ingredienti",istanza:"Preparati",tracc:"Report Tracciabilità",prof:"Profilo","n-ing":"Aggiungi Lotto","n-prep":"Nuovo Preparato","add-lotto":"Aggiungi Lotto"}[det.type]||"";
  };

  const back = () => {
    if(det?.type==="tracc") setDet({type:"istanza",ist:det.ist,prep:det.prep});
    else setDet(null);
  };

  return (
    <div style={{minHeight:"100vh",background:"#050505",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <style>{CSS}</style>
      <div className="phone-shell" style={{width:390,height:844,flexShrink:0,background:BG,borderRadius:40,overflow:"hidden",position:"relative",boxShadow:"0 0 0 8px #1a1a1a, 0 0 0 10px #2a2a2a, 0 40px 100px rgba(0,0,0,.9)",display:"flex",flexDirection:"column"}}>
      <SBar/>
      {/* Top bar — solo se non home */}
      {(det||tab!=="home")&&(
        <TopBar
          title={title()}
          back={det?back:null}
          right={
            !det&&tab==="ing" ? (
              <button style={{background:"none",border:"none",cursor:"pointer",padding:8}}>
                <I p={ICONS.scan} s={22} c={TX}/>
              </button>
            ) : !det&&tab==="home" ? null : null
          }
        />
      )}
      {/* Home header inline */}
      {!det&&tab==="home"&&(
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 16px 0"}}>
          <span style={{fontSize:20,fontWeight:400}}>Ciao, <strong>Tonino!</strong></span>
          <button onClick={()=>setDet({type:"prof"})} style={{background:"none",border:"none",cursor:"pointer"}}>
            <div style={{width:34,height:34,borderRadius:"50%",background:CARD2,border:`2px solid ${ACC}`,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <I p={ICONS.person} s={20} c={ACC}/>
            </div>
          </button>
        </div>
      )}

      {/* Schermate — area scrollabile */}
      <div style={{flex:1,overflowY:"auto",overflowX:"hidden",position:"relative"}}>
      {!det&&tab==="home" && <HomeScr goTab={id=>{ if(id.startsWith("n-")||id==="n-prep"||id==="n-ing"||id==="nuovo-ing"||id==="nuovo-prep") setDet({type:id==="nuovo-ing"||id==="n-ing"?"n-ing":"n-prep"}); else setTab(id);}} goBatch={(b,p)=>setDet({type:"batch",batch:b,prod:p})}/>}
      {!det&&tab==="ing"  && <IngScr goBatch={(b,p)=>setDet({type:"batch",batch:b,prod:p})}/>}
      {!det&&tab==="prep" && <PrepScr goIst={(i,p)=>setDet({type:"istanza",ist:i,prep:p})} goTracc={(i,p)=>setDet({type:"tracc",ist:i,prep:p})}/>}
      {!det&&tab==="rep"  && <RepScr goTracc={(i,p)=>setDet({type:"tracc",ist:i,prep:p})}/>}

      {det?.type==="batch"    && <BatchScr batch={det.batch} prod={det.prod} back={back}/>}
      {det?.type==="istanza"  && <IstScr ist={det.ist} prep={det.prep} back={back} goTracc={(i,p)=>setDet({type:"tracc",ist:i,prep:p})}/>}
      {det?.type==="tracc"    && <TraccScr ist={det.ist} prep={det.prep}/>}
      {det?.type==="prof"     && <ProfScr/>}
      {det?.type==="n-prep"   && <NuovoPrepScr back={back}/>}
      {det?.type==="n-ing"    && <AggiungiLottoScr prod={null} back={back}/>}
      {det?.type==="add-lotto"&& <AggiungiLottoScr prod={det.prod} back={back}/>}
      </div>

      {!det&&<BotNav tab={tab} setTab={setTab}/>}
      {!det&&(tab==="ing"||tab==="prep")&&<FAB onClick={()=>setDet({type:tab==="ing"?"add-lotto":"n-prep"})}/>}
      </div>
    </div>
  );
}