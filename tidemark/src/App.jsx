import { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ── COLOURS & FONTS ──────────────────────────────────────────────────────────
// Bimodal palette: warm cream/coral for hero/landing ↔ deep ocean teal for data
const C = {
  // Light "sand & lagoon" system shared with the landing page
  bg:"#F7F1E6", surf:"#FFFFFF", surfHi:"#F4EFE6",
  b:"rgba(6,42,58,0.09)", bHi:"rgba(14,138,126,0.38)",
  cream:"#F7F1E6", creamD:"#EFE6D6", creamSurf:"rgba(6,42,58,0.92)", bCream:"rgba(6,42,58,0.10)",
  teal:"#0E8A7E", tealD:"rgba(14,138,126,0.08)", tealG:"rgba(14,138,126,0.16)",
  coral:"#FF6A2B", coralD:"rgba(255,106,43,0.10)", coralHi:"rgba(255,106,43,0.18)",
  ink:"#062A3A", inkMut:"rgba(6,42,58,0.62)", inkFaint:"rgba(6,42,58,0.36)",
  white:"#062A3A",            // primary text (name kept for compatibility)
  sand:"rgba(6,42,58,0.86)", sandD:"rgba(6,42,58,0.70)",
  mut:"rgba(6,42,58,0.56)", mutD:"rgba(6,42,58,0.38)",
  red:"#D4453B", amber:"#C9780E", green:"#1E9A62", blue:"#2B78BD", purple:"#7457D1", gold:"#A9821C",
  shallows:"#7FE0D6",
};
const F = {
  display:"'Bricolage Grotesque','Space Grotesk',system-ui,sans-serif",
  sans:"'Manrope','Inter',system-ui,sans-serif",
  mono:"'Bricolage Grotesque','Manrope',system-ui,sans-serif",
  // Keep a serif only for italic accents/taglines
  serif:"'Lora','Georgia',serif",
};
const risk = v => v>=80?{l:"Critical",c:C.red}:v>=65?{l:"High",c:C.amber}:v>=50?{l:"Elevated",c:"#B8930F"}:{l:"Moderate",c:C.green};
const avg = obj => Math.round(Object.values(obj).reduce((a,b)=>a+b,0)/Object.values(obj).length);

// ── PERSONAS ─────────────────────────────────────────────────────────────────
const PERSONAS = [
  { id:"insurer",    icon:"🛡️", label:"Insurance & Reinsurance",    color:C.blue,
    tag:"Underwriting exposure, catastrophe modelling, and nature-related liability",
    kpis:["Probable Maximum Loss (PML)","Annual Average Loss (AAL)","Combined Ratio Impact","NatCat Reserve Adequacy"],
    cta:"View Underwriting Exposure", lang:"underwriting" },
  { id:"dfi",        icon:"🏦", label:"Development Finance",         color:C.purple,
    tag:"Blended finance structures, concessional capital, and SDG-aligned portfolio risk",
    kpis:["Portfolio at Risk (PaR)","Blended Finance Readiness","SDG Additionality Score","First-Loss Tranche Sizing"],
    cta:"View Portfolio Risk", lang:"investment" },
  { id:"foundation", icon:"🌱", label:"Philanthropic Foundation",    color:C.green,
    tag:"Grant due diligence, framework alignment, and resilience investment strategy",
    kpis:["Theory of Change Robustness","GBF Target Alignment","Co-funding Leverage Ratio","Impact Permanence Score"],
    cta:"View Funding Landscape", lang:"grantmaking" },
  { id:"port",       icon:"⚓", label:"Port & Infrastructure",       color:C.amber,
    tag:"Asset vulnerability, operational continuity, and coastal infrastructure resilience",
    kpis:["Days Disrupted per Year","Asset Stranding Risk","Adaptation CAPEX Estimate","Critical Threshold Exceedance"],
    cta:"View Asset Exposure", lang:"operations" },
  { id:"corporate",  icon:"🏢", label:"Corporate Sustainability",    color:C.teal,
    tag:"CSRD/TNFD disclosure, nature dependency mapping, and value chain risk",
    kpis:["TNFD LEAP Exposure Score","CSRD ESRS E3/E4 Gap","Scope 3 Nature Dependency","Biodiversity Footprint Index"],
    cta:"View Disclosure Exposure", lang:"disclosure" },
  { id:"government", icon:"🏛️", label:"Policy & Government",         color:"#e06090",
    tag:"Coastal adaptation planning, ecosystem service valuation, and regulatory design",
    kpis:["Ecosystem Service Value at Risk","Coastal Population Exposed","Adaptation Finance Gap","Policy Alignment Score"],
    cta:"View Policy Risk Landscape", lang:"policy" },
];

// ── RISK DIMENSIONS ───────────────────────────────────────────────────────────
const DIMS = {
  cf:{ name:"Coastal Flood Risk", icon:"🌊",
    def:"Exposure to sea-level rise, storm surge, and extreme coastal flooding events that inundate assets, displace populations, and damage infrastructure.",
    drivers:[
      "Sea-level rise: IPCC AR6 projects 0.44–0.76m median rise by 2100 under SSP2-4.5, with low-probability scenarios exceeding 1m.",
      "Tropical cyclone intensification: Peak intensity strengthening 1–10% per degree of warming (Knutson et al., 2020).",
      "Land subsidence: Coastal cities sinking 2–10cm/year from groundwater extraction, compounding flood exposure.",
      "Surge nonlinearity: A 10cm sea-level rise can 2–3× the frequency of extreme surge events above historical thresholds.",
    ],
    frameworks:[
      {n:"IPCC AR6 WG2 Ch.15",t:"Science",d:"Authoritative sea-level rise projections and coastal flood risk assessment"},
      {n:"TNFD LEAP v1.1",t:"Disclosure",d:"Physical risk identification for nature-related financial disclosures"},
      {n:"WorldRiskIndex 2023",t:"Index",d:"UNU-EHS composite exposure and vulnerability index for 193 countries"},
      {n:"NOAA Sea Level Rise Technical Report 2022",t:"Data",d:"U.S. interagency SLR scenarios, widely applied globally for infrastructure planning"},
    ],
    sources:["NASA/CNES Jason satellite altimetry (1993–present)","NOAA CO-OPS tidal gauge network (200+ stations)","EU Copernicus Land Monitoring Service (CLMS)","GEBCO 2025 bathymetry — UNESCO/IHO/Seabed 2030"],
    persona:{
      insurer:"Drives PML in coastal property lines. Flood zones repricing 10–15% annually. Parametric triggers tied to sea-level thresholds are growing fastest.",
      dfi:"First-loss tranche sizing for coastal infrastructure must account for 20+ year asset life where SLR exposure is material. IFC PS6 requires physical climate risk disclosure.",
      foundation:"Most fundable: nature-based coastal protection (mangroves, oyster reefs) delivering 50–70% wave energy reduction at <10% cost of hard infrastructure. GBF Target 11 leverage.",
      port:"Infrastructure designed to 1-in-100 year return periods will face 1-in-10 year events by 2050 under SSP2-4.5. Site-specific storm surge scenarios are essential.",
      corporate:"CSRD ESRS E1-7 requires disclosure of physical climate risks to own operations and Scope 3 supplier coastal geography mapping.",
      government:"Adaptation financing gap: $50–100B/year globally (GCA 2023). Nature-based solutions deliver 2–10x higher benefit-cost ratios than engineered alternatives.",
    }},
  bio:{ name:"Biodiversity Loss Risk", icon:"🐠",
    def:"Exposure to ecosystem degradation, species loss, and decline in marine natural capital underpinning fisheries, coastal protection, pharmaceuticals, and tourism.",
    drivers:[
      "Ocean warming: SST increases bleaching 50–70% of surveyed coral reefs globally (GCRMN, 2022).",
      "Ocean acidification: pH dropped 0.1 units since industrialisation — 26% increase in acidity — disrupting marine food webs.",
      "Overfishing: 35.4% of global fish stocks at biologically unsustainable levels (FAO, 2022).",
      "Habitat loss: Mangroves lost at 0.3–0.6%/year; seagrass declining at 7%/year — critical carbon sinks and nursery habitats.",
    ],
    frameworks:[
      {n:"Kunming-Montreal GBF (2022)",t:"Policy",d:"30×30 target, ecosystem restoration, and biodiversity impact disclosure"},
      {n:"IPBES Global Assessment 2019",t:"Science",d:"IPCC-equivalent for biodiversity; planetary boundary thresholds"},
      {n:"TNFD LEAP v1.1",t:"Disclosure",d:"Nature-related financial disclosure — dependencies, impacts, risks, opportunities"},
      {n:"ENCORE Tool (UNEP-WCMC/NHB)",t:"Analytics",d:"Sector-ecosystem dependency and natural capital exposure mapping"},
    ],
    sources:["IUCN Red List (157,000+ species assessed)","UNEP-WCMC Ocean+ (MPAs, mangroves, coral reefs, seagrass)","Global Coral Reef Monitoring Network (12,000+ sites)","GBIF Ocean — 100M+ marine species occurrence records"],
    persona:{
      insurer:"Coral reef loss removes $4B/year in coastal protection value (Beck et al., 2018). Nature-related liability is an emerging but fast-growing line.",
      dfi:"Nature dependency is a material IFC/World Bank risk category. High biodiversity footprint requires mitigation hierarchy compliance under IFC PS6 and EBRD PR6.",
      foundation:"Core grant territory: GBF Target 3 (30×30), Target 14 (ecosystem services), Target 2 (restoration). Marine grants are underfunded relative to terrestrial.",
      port:"Dredging, vessel strikes, antifouling biocides, and ballast water invasives are key port-specific pressures. EU Biodiversity Strategy 2030 mandates habitat restoration.",
      corporate:"CSRD ESRS E4 mandates biodiversity impact and dependency disclosure. TNFD LEAP Evaluate step requires ENCORE or equivalent sector-ecosystem assessment.",
      government:"Blue carbon valuation ($120–280/tonne CO₂ for mangroves) and SEEA Ocean accounting provide tools for regulatory incentive design.",
    }},
  reg:{ name:"Regulatory & Transition Risk", icon:"⚖️",
    def:"Exposure to policy shifts, mandatory disclosure requirements, legal liability, and market repricing driven by ocean and biodiversity regulation.",
    drivers:[
      "EU CSRD & ESRS E3/E4: Mandatory nature disclosure for 50,000+ EU companies from 2024–2028 — largest disclosure expansion in history.",
      "TNFD adoption: 400+ financial institutions (>$4T AUM) committed to TNFD-aligned disclosures as of 2024.",
      "GBF implementation: 196 nations committed to 30×30 ocean protection by 2030, triggering marine spatial planning and use restrictions.",
      "Litigation risk: 230+ climate and nature-related legal cases filed against governments and companies in 2023 (Sabin Center).",
    ],
    frameworks:[
      {n:"EU CSRD / ESRS E3-E4 (2024)",t:"Regulation",d:"Corporate Sustainability Reporting Directive — mandatory nature and water disclosure"},
      {n:"TNFD Final Recommendations v1.1",t:"Disclosure",d:"Taskforce on Nature-related Financial Disclosures — TCFD-equivalent for nature"},
      {n:"GBF Global Biodiversity Framework",t:"Policy",d:"Kunming-Montreal 2022 — 23 targets including 30×30 and harmful subsidy reform"},
      {n:"EU Taxonomy / DNSH Criteria",t:"Regulation",d:"Do No Significant Harm criteria include marine ecosystem impact thresholds"},
    ],
    sources:["Sabin Center Climate Litigation Database","UNEP FI Principles for Responsible Banking — nature modules","Ocean Health Index (OHI) — annual country-level governance scores","World Bank RISE regulatory indicators"],
    persona:{
      insurer:"D&O exposure growing as boards face liability for inadequate nature disclosure. Lloyd's Market Association has issued biodiversity risk model guidance. Regulatory capital treatment under review at PRA/ECB.",
      dfi:"MDB Environmental and Social Standards increasingly require TNFD-aligned assessment. Green bond frameworks adding biodiversity covenants. MDB joint paper (2023) commits to nature mainstreaming.",
      foundation:"Regulatory tailwinds make funded interventions viable at scale. Grantmaking on TNFD/CSRD capacity building in high-exposure sectors can leverage 10–100x private capital.",
      port:"IMO 2030/2050 targets, ballast water conventions, and EU maritime spatial planning create material compliance CAPEX. Early regulator engagement reduces stranded asset risk.",
      corporate:"Companies with >500 employees in EU or listed on EU markets face mandatory ESRS E3/E4 reporting by 2026. Non-compliance carries financial penalties and reputational exposure.",
      government:"Reforming harmful ocean subsidies ($22B/year, OECD) and establishing blue carbon credit frameworks can unlock $50–100B/year in private conservation finance.",
    }},
  sc:{ name:"Supply Chain & Dependency Risk", icon:"🔗",
    def:"Exposure arising from dependence on ocean ecosystems and marine services — including fisheries, shipping lanes, coastal processing, and marine ingredient sourcing.",
    drivers:[
      "Fisheries collapse: 1.2 billion people depend on seafood as primary protein; stock collapse affects $150B+ in annual fish trade.",
      "Shipping concentration: 80% of global trade by volume moves by sea; 15% transits straits with material flood or cyclone exposure.",
      "Climate range shifts: Fish stocks moving poleward at 70km/decade (Poloczanska et al., 2016), destabilising supply contracts.",
      "Marine ingredient dependencies: Pharma, cosmetics, food, and aquaculture sectors have unquantified wild marine species dependencies.",
    ],
    frameworks:[
      {n:"TNFD LEAP v1.1 — Locate & Evaluate",t:"Disclosure",d:"Value chain mapping against biomes and nature-sensitive area identification"},
      {n:"ENCORE Tool (UNEP-WCMC)",t:"Analytics",d:"Industry-level natural capital dependency and ecosystem service mapping"},
      {n:"FAO FishStat Database",t:"Data",d:"Global capture and aquaculture production statistics — 1950 to present"},
      {n:"UNCTAD Maritime Transport Review",t:"Research",d:"Annual seaborne trade, port performance, and climate exposure assessment"},
    ],
    sources:["FAO FishStat — global fisheries production and trade","Global Fishing Watch — AIS fishing vessel tracking (2012–present)","Copernicus Marine Service — ocean productivity and chlorophyll-a","UN Comtrade — marine product trade flows by HS code"],
    persona:{
      insurer:"Marine cargo and trade credit exposed to fisheries disruption, shipping lane volatility, and port flood events. Catch variability increasing commodity price volatility in food underwriting.",
      dfi:"Coastal processing, aquaculture, and blue economy projects require supply chain resilience assessment. EU Blue Economy Report identifies circular diversification opportunities.",
      foundation:"Funding sustainable fisheries governance, community rights, and marine spatial planning protects $150B+ in seafood trade while delivering SDG 14.4 (currently off-track).",
      port:"Operational continuity depends on fishing and aquaculture throughput beyond container volumes. Cold chain, ice supply, and fish landing infrastructure disruptions are undermodelled.",
      corporate:"ESRS E3 requires supply chain marine dependency disclosure. Seafood sector exposure is highest; pharma and cosmetics face emerging marine ingredient sourcing obligations.",
      government:"WTO Agreement on Fisheries Subsidies (2022) creates just transition risk for fishing communities. Alternative livelihood programmes are a policy design priority.",
    }},
  pc:{ name:"Physical Climate Risk", icon:"🌡️",
    def:"Acute and chronic physical risks from climate change impacting marine systems — ocean warming, marine heatwaves, deoxygenation, and extreme weather intensification.",
    drivers:[
      "Ocean heat content: Ocean absorbed 90% of excess warming heat. OHC reached a new record in 2023 (Cheng et al., 2024).",
      "Marine heatwaves: Frequency increased 50% since 1925, projected to double again by 2041–2060 under SSP2-4.5.",
      "Deoxygenation: Oxygen minimum zones expanded ~4.5M km² since 1960 (IPCC SROCC), threatening deep-sea fisheries.",
      "Compound events: Simultaneous marine heatwave, low oxygen, and high acidity is increasing — stressing species beyond single thresholds.",
    ],
    frameworks:[
      {n:"IPCC SROCC 2019",t:"Science",d:"Special Report on Ocean and Cryosphere — definitive physical risk baseline"},
      {n:"IPCC AR6 WG1 Ch.9 (2021)",t:"Science",d:"Ocean, cryosphere and sea level — updated projections under SSP scenarios"},
      {n:"TCFD Physical Risk Framework",t:"Disclosure",d:"Acute and chronic physical risk categories for ocean-dependent sectors"},
      {n:"NOAA Coral Reef Watch DHW",t:"Monitoring",d:"Real-time Degree Heating Week satellite monitoring — bleaching risk tool"},
    ],
    sources:["NOAA ERSSTv5 sea surface temperature record","Copernicus C3S ERA5 ocean reanalysis (1940–present)","CMIP6 climate model ensemble (SSP1-1.9 to SSP5-8.5)","Argo Float Programme — 4,000 autonomous profiling floats globally"],
    persona:{
      insurer:"1.5°C commits 70–90% of coral reefs to annual severe bleaching; 2°C commits >99%. NatCat models require marine heatwave peril integration.",
      dfi:"CMIP6 scenario analysis now required for MDB climate risk screening. Projects with 20+ year horizons must be stress-tested under SSP2-4.5 and SSP3-7.0.",
      foundation:"Marine climate resilience is the most undercapitalised area of ocean philanthropy. Thermal tolerance research, assisted evolution, and deep-water refuge identification are high-leverage.",
      port:"Ocean warming affects port infrastructure through thermal expansion, increased storm closures, and desalination plant disruption from algal blooms.",
      corporate:"TCFD physical risk disclosure requires acute and chronic scenario analysis. Ocean-dependent sectors must include SST trends, MHW frequency, and cyclone intensity projections.",
      government:"Many national adaptation plans still use IPCC AR5 (2013) baselines — a material planning gap. ICZM frameworks must be updated to AR6 projections.",
    }},
};

// ── STATIC RISK DATA ──────────────────────────────────────────────────────────
const SECTORS = [
  {id:"shipping",    label:"Shipping & Logistics",       icon:"🚢"},
  {id:"insurance",   label:"Insurance & Reinsurance",    icon:"🛡️"},
  {id:"aquaculture", label:"Aquaculture & Fisheries",    icon:"🐟"},
  {id:"coastal_re",  label:"Coastal Real Estate",        icon:"🏗️"},
  {id:"tourism",     label:"Coastal Tourism",            icon:"🏖️"},
  {id:"finance",     label:"Investment & Finance",       icon:"📈"},
];
const REGIONS = [
  {id:"sea",          label:"Southeast Asia"},
  {id:"pacific",      label:"Pacific Islands"},
  {id:"caribbean",    label:"Caribbean"},
  {id:"indian",       label:"Indian Ocean Coast"},
  {id:"west_africa",  label:"West Africa"},
  {id:"north_atlantic",label:"North Atlantic"},
];
const RISK_DATA = {
  shipping:    {sea:{cf:72,bio:68,reg:55,sc:81,pc:76},pacific:{cf:85,bio:74,reg:42,sc:63,pc:88},caribbean:{cf:78,bio:71,reg:60,sc:59,pc:82},indian:{cf:69,bio:65,reg:48,sc:74,pc:71},west_africa:{cf:61,bio:58,reg:38,sc:66,pc:65},north_atlantic:{cf:44,bio:52,reg:78,sc:48,pc:51}},
  insurance:   {sea:{cf:83,bio:61,reg:66,sc:55,pc:79},pacific:{cf:91,bio:77,reg:52,sc:44,pc:93},caribbean:{cf:88,bio:69,reg:71,sc:41,pc:90},indian:{cf:75,bio:63,reg:57,sc:48,pc:78},west_africa:{cf:67,bio:55,reg:44,sc:37,pc:68},north_atlantic:{cf:58,bio:60,reg:85,sc:35,pc:55}},
  aquaculture: {sea:{cf:65,bio:89,reg:58,sc:71,pc:74},pacific:{cf:77,bio:91,reg:46,sc:65,pc:82},caribbean:{cf:71,bio:85,reg:64,sc:60,pc:78},indian:{cf:68,bio:80,reg:51,sc:69,pc:72},west_africa:{cf:59,bio:74,reg:41,sc:61,pc:63},north_atlantic:{cf:42,bio:66,reg:79,sc:44,pc:47}},
  coastal_re:  {sea:{cf:88,bio:62,reg:49,sc:38,pc:85},pacific:{cf:94,bio:71,reg:38,sc:31,pc:96},caribbean:{cf:91,bio:67,reg:66,sc:34,pc:92},indian:{cf:82,bio:59,reg:44,sc:36,pc:80},west_africa:{cf:73,bio:51,reg:37,sc:28,pc:70},north_atlantic:{cf:55,bio:58,reg:82,sc:26,pc:52}},
  tourism:     {sea:{cf:70,bio:83,reg:52,sc:47,pc:73},pacific:{cf:82,bio:88,reg:43,sc:39,pc:86},caribbean:{cf:79,bio:84,reg:68,sc:42,pc:83},indian:{cf:67,bio:78,reg:48,sc:44,pc:70},west_africa:{cf:58,bio:69,reg:39,sc:35,pc:60},north_atlantic:{cf:46,bio:63,reg:77,sc:30,pc:48}},
  finance:     {sea:{cf:77,bio:74,reg:71,sc:68,pc:79},pacific:{cf:86,bio:80,reg:60,sc:55,pc:89},caribbean:{cf:82,bio:76,reg:76,sc:52,pc:85},indian:{cf:73,bio:70,reg:65,sc:62,pc:75},west_africa:{cf:62,bio:62,reg:55,sc:54,pc:64},north_atlantic:{cf:50,bio:65,reg:88,sc:42,pc:53}},
};

const ECOSYSTEMS   = ["Coral Reef","Mangrove","Seagrass Meadow","Kelp Forest","Salt Marsh","Open Ocean","Coastal Wetland","Estuary"];
const INTERVENTIONS= ["Restoration & Rehabilitation","Conservation & Protection","Sustainable Use","Research & Monitoring","Community Stewardship","Policy & Governance","Finance & Investment Mobilisation"];
const BUDGETS      = ["< $250K","$250K – $1M","$1M – $5M","$5M – $25M","$25M+"];
const DURATIONS    = ["1–2 years","3–5 years","6–10 years","10+ years"];

// ── SHARED UI ─────────────────────────────────────────────────────────────────
const S = {
  card:{ background:C.surf, border:`1px solid ${C.b}`, borderRadius:20, padding:26, boxShadow:"0 1px 2px rgba(6,42,58,0.04), 0 12px 32px -24px rgba(6,42,58,0.30)" },
  cardWarm:{ background:"rgba(6,42,58,0.07)", border:`1px solid rgba(6,42,58,0.1)`, borderRadius:16, padding:24 },
};

function Pill({children, color=C.teal}){
  return <span style={{fontSize:11.5,padding:"3px 9px",borderRadius:20,fontWeight:700,
    background:`${color}15`,color,border:`1px solid ${color}25`}}>{children}</span>;
}

function AnimNum({to}){
  const [v,setV]=useState(0);
  useEffect(()=>{
    let cur=0; const step=to/40;
    const id=setInterval(()=>{ cur+=step; if(cur>=to){setV(to);clearInterval(id);}else setV(Math.floor(cur)); },20);
    return ()=>clearInterval(id);
  },[to]);
  return <>{v}</>;
}

function Gauge({score, label}){
  const {l,c}=risk(score);
  const r=36, circ=2*Math.PI*r, off=circ-(score/100)*circ;
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:7}}>
      <div style={{position:"relative",width:90,height:90}}>
        <svg width="90" height="90" style={{transform:"rotate(-90deg)"}}>
          <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(6,42,58,0.05)" strokeWidth="5"/>
          <circle cx="45" cy="45" r={r} fill="none" stroke={c} strokeWidth="5"
            strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round"
            style={{transition:"stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)"}}/>
        </svg>
        <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
          <span style={{fontSize:19,fontWeight:700,fontFamily:F.mono,color:C.white,lineHeight:1}}><AnimNum to={score}/></span>
        </div>
      </div>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:11.5,color:C.mut,marginBottom:2,maxWidth:80,lineHeight:1.3}}>{label}</div>
        <div style={{fontSize:11.5,fontWeight:700,color:c}}>{l}</div>
      </div>
    </div>
  );
}

function Sel({label,value,onChange,options,placeholder="Select…"}){
  return (
    <div style={{marginBottom:12}}>
      <div style={{fontSize:11,color:C.mut,marginBottom:5}}>{label}</div>
      <select value={value} onChange={e=>onChange(e.target.value)}
        style={{width:"100%",padding:"10px 13px",background:C.surfHi,border:`1px solid ${C.b}`,
          borderRadius:8,color:value?C.white:C.mut,fontSize:13,outline:"none",fontFamily:F.sans,
          cursor:"pointer"}}>
        <option value="">{placeholder}</option>
        {options.map(o=>{
          const label=typeof o==="string"?o:o.label;
          const val=typeof o==="string"?o:(o.id||o.value||o.label);
          return <option key={val} value={val}>{label}</option>;
        })}
      </select>
    </div>
  );
}

function Inp({label,value,onChange,placeholder,multiline=false}){
  const style={width:"100%",padding:"10px 13px",background:"rgba(6,42,58,0.04)",
    border:`1px solid ${C.b}`,borderRadius:8,color:C.white,fontSize:13,
    outline:"none",fontFamily:F.sans,boxSizing:"border-box"};
  return (
    <div style={{marginBottom:12}}>
      <div style={{fontSize:11,color:C.mut,marginBottom:5}}>{label}</div>
      {multiline
        ? <textarea rows={3} value={value} onChange={e=>onChange(e.target.value)}
            placeholder={placeholder} style={{...style,resize:"vertical"}}/>
        : <input value={value} onChange={e=>onChange(e.target.value)}
            placeholder={placeholder} style={style}/>}
    </div>
  );
}

function Btn({children,onClick,disabled,variant="primary",small=false}){
  const styles = {
    primary:{ background:disabled?"rgba(6,42,58,0.08)":C.coral, color:disabled?C.mut:"#fff", border:"none",
      boxShadow:disabled?"none":"0 10px 26px -10px rgba(255,106,43,0.65)" },
    outline:{ background:"#fff", color:C.ink, border:`1.5px solid rgba(6,42,58,0.18)`, boxShadow:"none" },
    ghost:{ background:"transparent", color:C.mut, border:`1px solid ${C.b}`, boxShadow:"none" },
  };
  const s = styles[variant] || styles.primary;
  return (
    <button onClick={onClick} disabled={disabled}
      style={{padding:small?"8px 16px":"13px 24px",borderRadius:999,...s,fontSize:small?13:14.5,fontWeight:700,
        fontFamily:F.sans,cursor:disabled?"default":"pointer",transition:"transform .15s, background .2s"}}
      onMouseEnter={e=>{ if(!disabled&&variant==="primary") e.currentTarget.style.background="#E8551A"; }}
      onMouseLeave={e=>{ if(!disabled&&variant==="primary") e.currentTarget.style.background=C.coral; }}>
      {children}
    </button>
  );
}

// ── PAGE HERO (photo banner shared by every app page) ────────────────────────
function PageHero({img,title,children}){
  return (
    <div style={{position:"relative",borderRadius:28,overflow:"hidden",minHeight:280,marginBottom:22,
      display:"flex",alignItems:"flex-end",color:"#F7F1E6",background:`#0a3347 url(${img}) center/cover no-repeat`}}>
      <div style={{position:"absolute",inset:0,background:"linear-gradient(100deg,rgba(3,30,44,.9) 0%,rgba(3,30,44,.6) 48%,rgba(3,30,44,.12) 100%)"}}/>
      <div style={{position:"relative",padding:"44px 40px 36px",maxWidth:720}}>
        <h1 style={{fontFamily:F.display,fontSize:"clamp(34px,4.6vw,58px)",lineHeight:1,letterSpacing:"-0.035em",fontWeight:600,margin:"0 0 14px",color:"#F7F1E6"}}>{title}</h1>
        <div style={{fontSize:15.5,lineHeight:1.65,color:"rgba(247,241,230,.86)"}}>{children}</div>
      </div>
    </div>
  );
}

// ── DIMENSION CARD ────────────────────────────────────────────────────────────
function DimCard({dimKey, score, personaId}){
  const [open,setOpen]=useState(false);
  const {l,c}=risk(score);
  const d=DIMS[dimKey];
  const ptext=d.persona[personaId]||d.persona.foundation;
  const typeCol={Science:C.blue,Disclosure:C.purple,Policy:C.green,Data:C.teal,Analytics:C.amber,Regulation:C.red,Monitoring:C.green,Index:C.blue,Research:C.sand};
  return (
    <div style={{border:`1px solid ${open?C.bHi:C.b}`,borderRadius:12,overflow:"hidden",background:C.surf}}>
      <button onClick={()=>setOpen(o=>!o)}
        style={{width:"100%",padding:"15px 18px",background:"none",border:"none",cursor:"pointer",
          display:"flex",alignItems:"center",gap:12,textAlign:"left"}}>
        <span style={{fontSize:20,flexShrink:0}}>{d.icon}</span>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:13,fontWeight:700,color:C.white,marginBottom:2}}>{d.name}</div>
          <div style={{fontSize:11,color:C.mut,lineHeight:1.4,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.def.slice(0,85)}…</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:22,fontWeight:800,fontFamily:F.mono,color:c}}>{score}</div>
            <div style={{fontSize:11.5,color:c,fontWeight:700}}>{l}</div>
          </div>
          <div style={{color:C.mut,fontSize:12}}>{open?"▲":"▼"}</div>
        </div>
      </button>
      <div style={{height:3,background:"rgba(6,42,58,0.04)"}}>
        <div style={{height:"100%",width:`${score}%`,background:c,boxShadow:`0 0 5px ${c}40`,transition:"width 1s"}}/>
      </div>
      {open && (
        <div style={{padding:"18px 20px",borderTop:`1px solid ${C.b}`}}>
          <p style={{fontSize:13,color:C.sand,lineHeight:1.75,marginBottom:16}}>{d.def}</p>
          {dimKey==="bio"&&(
            <div style={{padding:"12px 14px",borderRadius:10,background:C.tealD,border:`1px solid ${C.bHi}`,fontSize:13,color:C.sand,lineHeight:1.6,marginBottom:16}}>
              <strong style={{color:C.teal}}>Computed from data.</strong> This score averages the Nature risk tab's sector score across the countries in this region, built from Ocean Health Index data. The other dimensions on this page are still placeholders.
            </div>
          )}
          {/* Persona lens */}
          <div style={{padding:"13px 15px",background:C.tealD,borderRadius:9,border:`1px solid ${C.bHi}`,marginBottom:16}}>
            <div style={{fontSize:11.5,color:C.teal,marginBottom:6,fontWeight:700}}>
              What this means for {PERSONAS.find(p=>p.id===personaId)?.label}
            </div>
            <div style={{fontSize:13,color:C.sand,lineHeight:1.7}}>{ptext}</div>
          </div>
          {/* Drivers */}
          <div style={{marginBottom:16}}>
            <div style={{fontSize:11.5,color:C.mut,marginBottom:10,fontWeight:700}}>Key Risk Drivers</div>
            {d.drivers.map((dr,i)=>(
              <div key={i} style={{display:"flex",gap:9,marginBottom:9,alignItems:"flex-start"}}>
                <div style={{width:5,height:5,borderRadius:"50%",background:c,marginTop:6,flexShrink:0}}/>
                <div style={{fontSize:12,color:C.sandD,lineHeight:1.65}}>{dr}</div>
              </div>
            ))}
          </div>
          {/* Frameworks */}
          <div style={{marginBottom:14}}>
            <div style={{fontSize:11.5,color:C.mut,marginBottom:10,fontWeight:700}}>Scientific & Regulatory Basis</div>
            <div style={{display:"flex",flexDirection:"column",gap:7}}>
              {d.frameworks.map((f,i)=>(
                <div key={i} style={{display:"flex",gap:9,alignItems:"flex-start",padding:"9px 11px",background:C.surfHi,borderRadius:7}}>
                  <span style={{fontSize:11.5,padding:"2px 7px",borderRadius:4,background:`${typeCol[f.t]||C.mut}18`,color:typeCol[f.t]||C.mut,fontWeight:700,whiteSpace:"nowrap",flexShrink:0}}>{f.t}</span>
                  <div>
                    <div style={{fontSize:12,fontWeight:700,color:C.white,marginBottom:1}}>{f.n}</div>
                    <div style={{fontSize:11,color:C.mut,lineHeight:1.5}}>{f.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Sources */}
          <div>
            <div style={{fontSize:11.5,color:C.mut,marginBottom:8,fontWeight:700}}>Data Sources</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
              {d.sources.map((s,i)=>(
                <span key={i} style={{fontSize:11.5,padding:"3px 9px",borderRadius:4,background:C.surfHi,color:C.mut,border:`1px solid ${C.b}`}}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── NAV ───────────────────────────────────────────────────────────────────────
function Nav({page, setPage, pipeCount, persona, resetPersona}){
  const p=PERSONAS.find(x=>x.id===persona);
  const Icon=p?PersonaIcons[p.id]:null;
  const tabs=[{id:"flood",label:"Coastal flood"},{id:"nature",label:"Nature risk"},{id:"screen",label:"Risk screener"},{id:"score",label:"Project scorer"},{id:"pipe",label:"Pipeline"}];
  return (
    <nav style={{position:"sticky",top:0,zIndex:200,background:"rgba(247,241,230,0.9)",
      backdropFilter:"blur(14px)",WebkitBackdropFilter:"blur(14px)",borderBottom:"1px solid rgba(6,42,58,0.08)"}}>
      <div className="tm-appnav" style={{maxWidth:1180,margin:"0 auto",padding:"0 28px",display:"flex",alignItems:"center",gap:18,height:68}}>
        <button onClick={resetPersona} title="Back to the home page"
          style={{display:"flex",alignItems:"center",gap:9,background:"none",border:0,cursor:"pointer",padding:0,flexShrink:0,
            fontFamily:F.display,fontWeight:700,fontSize:21,letterSpacing:"-0.03em",color:C.ink}}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M2 14c3 0 3-3 6-3s3 3 6 3 3-3 6-3 2 1.5 2 1.5" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round"/>
            <path d="M2 19c3 0 3-3 6-3s3 3 6 3 3-3 6-3 2 1.5 2 1.5" stroke={C.coral} strokeWidth="2.2" strokeLinecap="round"/>
            <path d="M12 3v7" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round"/>
          </svg>
          Tidemark
        </button>
        <div className="tm-apptabs" style={{display:"flex",gap:4,overflowX:"auto",flex:1,scrollbarWidth:"none"}}>
          {tabs.map(t=>{
            const on=page===t.id;
            return (
              <button key={t.id} onClick={()=>setPage(t.id)} style={{position:"relative",flexShrink:0,
                padding:"9px 16px",borderRadius:999,border:0,cursor:"pointer",fontFamily:F.sans,fontSize:14,fontWeight:600,
                background:on?C.ink:"transparent",color:on?"#F7F1E6":"rgba(6,42,58,0.66)",transition:"background .2s,color .2s"}}>
                {t.label}
                {t.id==="pipe"&&pipeCount>0&&(
                  <span style={{marginLeft:7,minWidth:20,height:20,borderRadius:10,background:C.coral,color:"#fff",
                    fontSize:11.5,fontWeight:700,display:"inline-flex",alignItems:"center",justifyContent:"center",padding:"0 6px"}}>{pipeCount}</span>
                )}
              </button>
            );
          })}
        </div>
        {p && (
          <button onClick={resetPersona} title="Change role" className="tm-rolebtn"
            style={{display:"flex",alignItems:"center",gap:8,flexShrink:0,padding:"7px 14px 7px 8px",borderRadius:999,
              border:"1px solid rgba(6,42,58,0.12)",background:"#fff",cursor:"pointer",fontFamily:F.sans}}>
            <span style={{width:28,height:28,borderRadius:"50%",display:"grid",placeItems:"center",background:`${p.color}18`}}>
              <Icon color={p.color} size={17}/>
            </span>
            <span className="tm-rolelabel" style={{fontSize:13,fontWeight:600,color:C.ink}}>{p.label}</span>
          </button>
        )}
      </div>
    </nav>
  );
}

// ── PERSONA SVG ICONS ─────────────────────────────────────────────────────────
const PersonaIcons = {
  insurer: ({color="currentColor",size=36})=>(
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 3L6 8v10c0 7 5.4 13.5 12 15 6.6-1.5 12-8 12-15V8L18 3z"/>
      <path d="M10 20c1.5 2 4 3.5 8 4 4-0.5 6.5-2 8-4"/>
      <path d="M10 16c1.5 2 4 3 8 3.5 4-0.5 6.5-1.5 8-3.5"/>
    </svg>
  ),
  dfi: ({color="currentColor",size=36})=>(
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="28" width="30" height="3" rx="1"/>
      <rect x="3" y="14" width="30" height="2"/>
      <line x1="8" y1="16" x2="8" y2="28"/><line x1="14" y1="16" x2="14" y2="28"/>
      <line x1="20" y1="16" x2="20" y2="28"/><line x1="26" y1="16" x2="26" y2="28"/>
      <path d="M3 14L18 5l15 9"/>
      <path d="M26 6l3-4" strokeWidth="1.4"/><path d="M26 6l4 1" strokeWidth="1.4"/>
    </svg>
  ),
  foundation: ({color="currentColor",size=36})=>(
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 32C18 32 7 24 7 14a11 11 0 0 1 11-11 11 11 0 0 1 11 11c0 10-11 18-11 18z"/>
      <path d="M18 20V11"/>
      <path d="M14 15l4-4 4 4"/>
      <path d="M13 20h10"/>
    </svg>
  ),
  port: ({color="currentColor",size=36})=>(
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="8" r="3"/>
      <line x1="18" y1="11" x2="18" y2="28"/>
      <line x1="9" y1="17" x2="27" y2="17"/>
      <path d="M9 28c0 0 2-4 9-4s9 4 9 4"/>
      <path d="M5 31c2-1 5-2 13-2s11 1 13 2"/>
    </svg>
  ),
  corporate: ({color="currentColor",size=36})=>(
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6a12 12 0 0 1 12 12"/>
      <path d="M30 18a12 12 0 0 1-12 12"/>
      <path d="M18 30a12 12 0 0 1-12-12"/>
      <path d="M6 18a12 12 0 0 1 12-12"/>
      <path d="M26 10l4-4m0 4h-4"/>
      <path d="M10 26l-4 4m0-4h4"/>
      <circle cx="18" cy="18" r="4"/>
    </svg>
  ),
  government: ({color="currentColor",size=36})=>(
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="30" width="30" height="2.5" rx="1"/>
      <rect x="3" y="15" width="30" height="2"/>
      <line x1="7" y1="17" x2="7" y2="30"/><line x1="12" y1="17" x2="12" y2="30"/>
      <line x1="18" y1="17" x2="18" y2="30"/>
      <line x1="24" y1="17" x2="24" y2="30"/><line x1="29" y1="17" x2="29" y2="30"/>
      <path d="M3 15L18 5l15 10"/>
      <circle cx="18" cy="10" r="2" fill={color} stroke="none"/>
    </svg>
  ),
};

// ── ANIMATED OCEAN CANVAS ─────────────────────────────────────────────────────
function OceanCanvas(){
  const canvasRef = useRef(null);
  useEffect(()=>{
    const canvas = canvasRef.current;
    if(!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId, t = 0;

    const resize = () => {
      canvas.width  = canvas.offsetWidth  * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    // Particles
    const W = ()=>canvas.offsetWidth, H = ()=>canvas.offsetHeight;
    const particles = Array.from({length:55},()=>({
      x: Math.random()*1400, y: Math.random()*400,
      r: Math.random()*2+0.5, vx: (Math.random()-.5)*0.3,
      vy: (Math.random()-.5)*0.2, alpha: Math.random()*0.4+0.1,
    }));

    const draw = () => {
      t += 0.008;
      const w = W(), h = H();
      ctx.clearRect(0,0,w,h);

      // Wave layers — teal hues on cream
      const waves = [
        {amp:18, freq:0.008, phase:0,     speed:0.6,  y:h*0.55, color:"rgba(14,138,126,0.13)", width:3},
        {amp:12, freq:0.012, phase:1.2,   speed:0.9,  y:h*0.62, color:"rgba(14,138,126,0.09)", width:2},
        {amp:22, freq:0.006, phase:2.1,   speed:0.4,  y:h*0.48, color:"rgba(14,138,126,0.07)", width:4},
        {amp:8,  freq:0.018, phase:0.7,   speed:1.2,  y:h*0.70, color:"rgba(224,107,66,0.07)", width:2},
        {amp:30, freq:0.005, phase:3.0,   speed:0.3,  y:h*0.40, color:"rgba(14,138,126,0.05)", width:5},
      ];

      waves.forEach(wv=>{
        ctx.beginPath();
        ctx.moveTo(0, wv.y + Math.sin(wv.phase + t*wv.speed)*wv.amp);
        for(let x=0; x<=w; x+=4){
          const y = wv.y + Math.sin(wv.freq*x + wv.phase + t*wv.speed)*wv.amp
                        + Math.sin(wv.freq*1.7*x + t*wv.speed*0.7)*wv.amp*0.4;
          ctx.lineTo(x,y);
        }
        ctx.strokeStyle = wv.color;
        ctx.lineWidth = wv.width;
        ctx.stroke();
      });

      // Floating particles
      particles.forEach(p=>{
        p.x += p.vx; p.y += p.vy;
        if(p.x<0) p.x=w; if(p.x>w) p.x=0;
        if(p.y<0) p.y=h; if(p.y>h) p.y=0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = `rgba(14,138,126,${p.alpha})`;
        ctx.fill();
      });

      // Subtle grid lines (north.io-style)
      ctx.strokeStyle = "rgba(14,138,126,0.05)";
      ctx.lineWidth = 1;
      for(let x=0; x<w; x+=80){
        ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke();
      }
      for(let y=0; y<h; y+=80){
        ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke();
      }

      animId = requestAnimationFrame(draw);
    };
    draw();
    return ()=>{ cancelAnimationFrame(animId); window.removeEventListener("resize",resize); };
  },[]);

  return <canvas ref={canvasRef} style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}/>;
}

// ── PERSONA SELECTOR ──────────────────────────────────────────────────────────
// ── LANDING PAGE ─────────────────────────────────────────────────────────────
// Photos live in /public/images (Vite serves them at /images/...). Unsplash licence.
const IMG = {
  hero:"/images/hero-shallows.jpg",
  sea:"/images/layer-sea-level.jpg",
  surge:"/images/layer-storm-surge.jpg",
  exposure:"/images/layer-exposure.jpg",
  defence:"/images/layer-defences.jpg",
  capacity:"/images/layer-capacity.jpg",
  reef:"/images/why-reef.jpg",
  deep:"/images/band-underwater.jpg",
  calm:"/images/how-calm.jpg",
  dusk:"/images/roles-dusk.jpg",
};
const L = { sand:"#F7F1E6", sandD:"#EFE6D6", ink:"#062A3A", inkSoft:"rgba(6,42,58,0.68)", shallows:"#7FE0D6", signal:"#FF6A2B", signalD:"#E8551A" };

const LANDING_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..800&family=Manrope:wght@300..800&family=JetBrains+Mono:wght@400;500&display=swap');
*{box-sizing:border-box}
.tm{font-family:Manrope,Inter,system-ui,sans-serif;color:${L.ink};background:${L.sand};-webkit-font-smoothing:antialiased;overflow-x:hidden}
.tm h1,.tm h2,.tm h3,.tm .d{font-family:'Bricolage Grotesque','Space Grotesk',system-ui,sans-serif;font-optical-sizing:auto}
.tm a,.tm button{font-family:inherit}
.tm :focus-visible{outline:3px solid ${L.shallows};outline-offset:3px;border-radius:6px}
.tm-wrap{width:100%;max-width:1240px;margin:0 auto;padding:0 40px}
@media(max-width:640px){.tm-wrap{padding:0 20px}}

/* nav */
.tm-nav{position:fixed;top:0;left:0;right:0;z-index:20;transition:background .3s,box-shadow .3s}
.tm-nav.on{background:rgba(247,241,230,.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 1px 0 rgba(6,42,58,.08)}
.tm-nav-in{display:flex;align-items:center;justify-content:space-between;height:74px}
.tm-logo{font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:24px;letter-spacing:-.03em;color:${L.sand};background:none;border:0;cursor:pointer;padding:0;display:flex;align-items:center;gap:9px}
.tm-nav.on .tm-logo{color:${L.ink}}
.tm-links{display:flex;gap:30px;align-items:center}
.tm-links button.l{background:none;border:0;cursor:pointer;font-size:14.5px;font-weight:500;color:rgba(247,241,230,.86);padding:6px 0}
.tm-nav.on .tm-links button.l{color:${L.inkSoft}}
.tm-links button.l:hover{color:${L.shallows}}
.tm-nav.on .tm-links button.l:hover{color:${L.ink}}
@media(max-width:820px){.tm-links button.l{display:none}}

/* buttons */
.tm-btn{display:inline-flex;align-items:center;gap:10px;border:0;cursor:pointer;border-radius:999px;font-weight:700;font-size:15px;padding:15px 26px;transition:transform .15s,background .2s}
.tm-btn.pri{background:${L.signal};color:#fff;box-shadow:0 10px 30px -8px rgba(255,106,43,.6)}
.tm-btn.pri:hover{background:${L.signalD};transform:translateY(-1px)}
.tm-btn.ghost{background:rgba(247,241,230,.12);color:${L.sand};box-shadow:inset 0 0 0 1.5px rgba(247,241,230,.45)}
.tm-btn.ghost:hover{background:rgba(247,241,230,.2)}
.tm-btn.sm{padding:10px 18px;font-size:14px}

/* hero */
.tm-hero{position:relative;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;color:${L.sand};background:#04263a}
.tm-hero-flip{position:absolute;inset:0;transform:scaleX(-1)}
.tm-hero-img{position:absolute;inset:0;background:url(${IMG.hero}) center/cover no-repeat;animation:tmZoom 22s cubic-bezier(.2,.6,.2,1) both}
@keyframes tmZoom{from{transform:scale(1.12)}to{transform:scale(1)}}
@media(prefers-reduced-motion:reduce){.tm-hero-img{animation:none}}
.tm-hero-shade{position:absolute;inset:0;background:
  linear-gradient(98deg,rgba(3,30,44,.9) 0%,rgba(3,30,44,.62) 40%,rgba(3,30,44,.08) 72%,rgba(3,30,44,0) 100%),
  linear-gradient(0deg,rgba(3,30,44,.7) 0%,rgba(3,30,44,0) 38%),
  linear-gradient(180deg,rgba(3,30,44,.55) 0%,rgba(3,30,44,0) 18%)}
@media(max-width:980px){.tm-hero-shade{background:linear-gradient(180deg,rgba(3,30,44,.7) 0%,rgba(3,30,44,.55) 45%,rgba(3,30,44,.85) 100%)}}
.tm-hero-grid{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:48px;align-items:end;padding-top:140px;padding-bottom:64px}
@media(max-width:980px){.tm-hero-grid{grid-template-columns:1fr;gap:36px}}
.tm-h1{font-size:clamp(44px,6.6vw,96px);line-height:.94;letter-spacing:-.034em;font-weight:600;margin:0 0 26px;max-width:12ch;font-variation-settings:"opsz" 96}
.tm-lede{font-size:clamp(16px,1.5vw,19px);line-height:1.6;max-width:34em;color:rgba(247,241,230,.84);margin:0 0 34px}
.tm-credit{position:relative;font-size:11.5px;color:rgba(247,241,230,.5);padding-bottom:22px}

/* live readout */
.tm-read{background:rgba(5,36,52,.5);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(247,241,230,.16);border-radius:22px;padding:24px 24px 20px}
.tm-read-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.tm-read small{display:block;font-size:12.5px;color:rgba(247,241,230,.62)}
.tm-read .d{font-size:26px;font-weight:650;letter-spacing:-.02em;margin:4px 0 0}
.tm-read .num{font-family:'Bricolage Grotesque',sans-serif;font-size:58px;line-height:.9;font-weight:700;letter-spacing:-.04em;color:${L.shallows}}
.tm-bar{display:grid;grid-template-columns:118px 1fr 30px;gap:10px;align-items:center;font-size:12.5px;color:rgba(247,241,230,.78);margin-top:9px}
.tm-bar i{display:block;height:6px;border-radius:6px;background:rgba(247,241,230,.14);overflow:hidden}
.tm-bar i b{display:block;height:100%;border-radius:6px;background:${L.shallows}}
.tm-bar span:last-child{text-align:right;font-variant-numeric:tabular-nums}

/* stats band */
.tm-band{position:relative;color:${L.sand};background:${L.ink}}

.tm-stats{position:relative;display:grid;grid-template-columns:repeat(4,1fr);padding-top:48px;padding-bottom:48px}
.tm-stats div{padding:0 28px;border-left:1px solid rgba(247,241,230,.16)}
.tm-stats div:first-child{padding-left:0;border-left:0}
.tm-stats strong{display:block;font-family:'Bricolage Grotesque',sans-serif;font-size:clamp(34px,4vw,52px);font-weight:650;letter-spacing:-.04em;line-height:1}
.tm-stats span{display:block;margin-top:8px;font-size:14px;color:rgba(247,241,230,.66)}
@media(max-width:820px){.tm-stats{grid-template-columns:1fr 1fr;row-gap:28px}.tm-stats div:nth-child(3){padding-left:0;border-left:0}}

/* section heads */
.tm-sec{padding:120px 0}
@media(max-width:640px){.tm-sec{padding:80px 0}}
.tm-h2{font-size:clamp(34px,4.4vw,60px);line-height:1.02;letter-spacing:-.032em;font-weight:600;margin:0}
.tm-head{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:end;margin-bottom:52px}
.tm-head p{margin:0;font-size:17px;line-height:1.7;color:${L.inkSoft};max-width:32em}
@media(max-width:900px){.tm-head{grid-template-columns:1fr;gap:20px}}

/* layer tiles */
.tm-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.tm-tile{position:relative;height:360px;border-radius:24px;overflow:hidden;color:${L.sand};isolation:isolate}
.tm-tile .img{position:absolute;inset:0;background-size:cover;background-position:center;transition:transform 1.2s cubic-bezier(.2,.6,.2,1);z-index:-2}
.tm-tile:hover .img{transform:scale(1.05)}
.tm-tile:after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(3,30,44,0) 35%,rgba(3,30,44,.88) 100%)}
.tm-tile .t{position:absolute;left:22px;right:22px;bottom:22px}
.tm-tile h3{font-size:24px;letter-spacing:-.03em;font-weight:650;margin:0 0 8px}
.tm-tile p{font-size:13.5px;line-height:1.55;margin:0;color:rgba(247,241,230,.82)}
@media(max-width:1100px){.tm-tile{height:320px}}
@media(max-width:760px){.tm-tiles{grid-template-columns:1fr 1fr}.tm-tile{height:280px}}
@media(max-width:460px){.tm-tiles{grid-template-columns:1fr}}

/* why split */
.tm-why{display:grid;grid-template-columns:1fr 1fr;gap:72px;align-items:center}
.tm-why-img{border-radius:28px;min-height:620px;background:url(${IMG.deep}) center/cover no-repeat}
.tm-why p.lead{font-size:18px;line-height:1.7;color:${L.inkSoft};margin:24px 0 40px;max-width:31em}
.tm-val{display:grid;grid-template-columns:150px 1fr;gap:20px;padding:22px 0;border-top:1px solid rgba(6,42,58,.12)}
.tm-val h3{font-size:20px;letter-spacing:-.02em;margin:0;font-weight:650}
.tm-val p{margin:0;font-size:15px;line-height:1.65;color:${L.inkSoft}}
@media(max-width:900px){.tm-why{grid-template-columns:1fr;gap:40px}.tm-why-img{min-height:380px}}
@media(max-width:520px){.tm-val{grid-template-columns:1fr;gap:6px}}

/* how */
.tm-how{position:relative;color:${L.sand};background:#0a3347 url(${IMG.calm}) center 30%/cover no-repeat;padding:140px 0 72px}
.tm-how:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,32,46,.15) 0%,rgba(4,32,46,.55) 45%,rgba(4,32,46,.94) 100%)}
.tm-how .tm-h2{position:relative;max-width:13ch;margin-bottom:64px}
.tm-steps{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.tm-step{padding:28px 26px 30px;border-radius:22px;background:rgba(247,241,230,.08);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(247,241,230,.14)}
.tm-step b{font-family:'Bricolage Grotesque',sans-serif;font-size:64px;line-height:1;font-weight:300;letter-spacing:-.05em;color:${L.shallows};display:block;margin-bottom:22px}
.tm-step h3{font-size:22px;letter-spacing:-.02em;margin:0 0 8px;font-weight:650}
.tm-step p{margin:0;font-size:15px;line-height:1.6;color:rgba(247,241,230,.78)}
@media(max-width:820px){.tm-steps{grid-template-columns:1fr}}

/* roles */
.tm-dusk{position:relative;height:460px;background:#3b1d4a url(${IMG.dusk}) center 45%/cover no-repeat;color:#fff}
.tm-dusk:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(30,12,40,.2),rgba(30,12,40,.55))}
.tm-dusk .tm-wrap{position:relative;padding-top:110px}
.tm-dusk p{font-size:18px;line-height:1.6;color:rgba(255,255,255,.86);max-width:30em;margin:18px 0 0}
.tm-roles{position:relative;margin-top:-120px;padding-bottom:110px}
.tm-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.tm-card{text-align:left;cursor:pointer;background:#fff;border:0;border-radius:22px;padding:28px 26px 26px;box-shadow:0 1px 2px rgba(6,42,58,.06),0 18px 40px -24px rgba(6,42,58,.35);transition:transform .2s,box-shadow .2s;display:flex;flex-direction:column;min-height:236px}
.tm-card:hover{transform:translateY(-4px);box-shadow:0 1px 2px rgba(6,42,58,.06),0 26px 50px -22px rgba(6,42,58,.45)}
.tm-card .ic{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;margin-bottom:22px}
.tm-card h3{font-size:21px;letter-spacing:-.025em;margin:0 0 8px;font-weight:650;color:${L.ink}}
.tm-card p{margin:0 0 20px;font-size:14px;line-height:1.6;color:${L.inkSoft};flex:1}
.tm-card .go{font-size:14px;font-weight:700}
@media(max-width:980px){.tm-cards{grid-template-columns:1fr 1fr}}
@media(max-width:620px){.tm-cards{grid-template-columns:1fr}.tm-dusk{height:380px}.tm-dusk .tm-wrap{padding-top:80px}}

/* footer */
.tm-foot{background:${L.ink};color:rgba(247,241,230,.7);padding:64px 0 40px;font-size:13.5px;line-height:1.7}
.tm-foot-grid{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:40px}
.tm-foot h4{font-family:'Bricolage Grotesque',sans-serif;color:${L.sand};font-size:15px;font-weight:600;margin:0 0 10px}
@media(max-width:820px){.tm-foot-grid{grid-template-columns:1fr}}
`;

function PersonaSelect({onSelect}){
  const [scrolled,setScrolled]=useState(false);
  useEffect(()=>{
    const f=()=>setScrolled(window.scrollY>60);
    f(); window.addEventListener("scroll",f,{passive:true});
    return ()=>window.removeEventListener("scroll",f);
  },[]);
  const go=id=>document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"start"});
  const iconMap={insurer:PersonaIcons.insurer,dfi:PersonaIcons.dfi,foundation:PersonaIcons.foundation,
    port:PersonaIcons.port,corporate:PersonaIcons.corporate,government:PersonaIcons.government};

  const K="ssp585_2100";
  const sample=useMemo(()=>{
    const sorted=[...COASTAL].sort((a,b)=>b.s[K].sc-a.s[K].sc);
    const c=COASTAL.find(x=>x.i==="PHL")||sorted[0];
    return {c,rank:sorted.indexOf(c)+1};
  },[]);
  const people=Math.round(COASTAL.reduce((a,c)=>a+c.pp,0)/1e6);
  const points=COASTAL.reduce((a,c)=>a+c.k,0);
  const sc=sample.c.s[K];
  const nat=NATURE.c.find(x=>x.i===sample.c.i);
  const bars=[["Coastal flood by 2100",sc.sc,"High-emissions scenario"],
    ...(nat?[["Risk to nature",nat.to,"Pressure on habitats and species"],["Risk from nature loss",nat.fr,"Exposure if those habitats degrade"]]:[])];
  const habKm2=Math.round(NATURE.c.reduce((a,c)=>a+Object.values(c.hab).reduce((x,y)=>x+(y||0),0),0)/1000);

  const layers=[
    {img:IMG.sea,     t:"Rising seas",          d:"IPCC projections to 2050 and 2100, with sinking land included."},
    {img:IMG.surge,   t:"Storm surge",          d:"How high the worst storm tides climb, tropical cyclones included."},
    {img:IMG.exposure,t:"People exposed",       d:"Who lives less than five metres above the sea, and who earns a living from it."},
    {img:IMG.defence, t:"Living and built defences", d:"Reefs, mangroves, seagrass and sea walls, and whether they keep pace as the water rises."},
    {img:IMG.reef,    t:"Nature under pressure",d:"Fishing, pollution, warming and habitat loss, and how much of the sea is protected."},
    {img:IMG.capacity,t:"Capacity to adapt",    d:"The money and institutions a country has to respond."},
  ];

  return (
    <div className="tm">
      <style>{LANDING_CSS}</style>

      <nav className={`tm-nav${scrolled?" on":""}`} aria-label="Main">
        <div className="tm-wrap tm-nav-in">
          <button className="tm-logo" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M2 14c3 0 3-3 6-3s3 3 6 3 3-3 6-3 2 1.5 2 1.5" stroke={scrolled?L.ink:L.shallows} strokeWidth="2.2" strokeLinecap="round"/>
              <path d="M2 19c3 0 3-3 6-3s3 3 6 3 3-3 6-3 2 1.5 2 1.5" stroke={L.signal} strokeWidth="2.2" strokeLinecap="round"/>
              <path d="M12 3v7" stroke={scrolled?L.ink:L.sand} strokeWidth="2.2" strokeLinecap="round"/>
            </svg>
            Tidemark
          </button>
          <div className="tm-links">
            <button className="l" onClick={()=>go("tm-data")}>The data</button>
            <button className="l" onClick={()=>go("tm-why")}>Why it matters</button>
            <button className="l" onClick={()=>go("tm-how")}>How it works</button>
            <button className="tm-btn pri sm" onClick={()=>go("tm-roles")}>Explore the data</button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header className="tm-hero">
        <div className="tm-hero-flip"><div className="tm-hero-img" role="img" aria-label="Aerial view of a boat crossing from turquoise shallows into deep ocean"/></div>
        <div className="tm-hero-shade"/>
        <div className="tm-wrap tm-hero-grid">
          <div>
            <h1 className="tm-h1">Make ocean risk visible to the capital that can change it.</h1>
            <p className="tm-lede">Climate and nature risk along the world’s coasts is rising, but insurers, development banks, funders and governments each see a different piece of it, in different numbers. Tidemark turns open science into one shared, traceable view of that risk, so capital can move together, and move before the loss instead of after it.</p>
            <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
              <button className="tm-btn pri" onClick={()=>go("tm-roles")}>Explore the data</button>
              <button className="tm-btn ghost" onClick={()=>go("tm-why")}>Why it matters</button>
            </div>
          </div>
          <aside className="tm-read" aria-label="Example scores from the live data">
            <small>Example from the data</small>
            <div className="d">{sample.c.n}</div>
            <div style={{height:1,background:"rgba(247,241,230,.14)",margin:"16px 0 4px"}}/>
            {bars.map(([l,v,sub])=>(
              <div key={l} style={{padding:"12px 0",borderBottom:"1px solid rgba(247,241,230,.1)"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:12}}>
                  <span style={{fontSize:14.5,fontWeight:600}}>{l}</span>
                  <span style={{fontFamily:"'Bricolage Grotesque',sans-serif",fontSize:30,fontWeight:700,letterSpacing:"-0.03em",color:L.shallows,lineHeight:1}}>{Math.round(v)}</span>
                </div>
                <small style={{marginTop:2}}>{sub}</small>
                <i style={{display:"block",height:5,borderRadius:5,background:"rgba(247,241,230,.14)",marginTop:8,overflow:"hidden"}}><b style={{display:"block",height:"100%",width:`${Math.round(v)}%`,background:L.shallows,borderRadius:5}}/></i>
              </div>
            ))}
            <small style={{marginTop:12,lineHeight:1.5}}>Scores out of 100, relative to every other coastal country. Higher means more risk.</small>
          </aside>
        </div>
        <div className="tm-wrap tm-credit">Photo: Ishan, Unsplash</div>
      </header>

      {/* STATS */}
      <section className="tm-band" aria-label="Coverage">
        <div className="tm-wrap tm-stats">
          <div><strong>{COASTAL.length}</strong><span>coastal countries scored</span></div>
          <div><strong>{people}M</strong><span>people living below five metres</span></div>
          <div><strong>{(habKm2/1000).toFixed(1)}M km²</strong><span>of reef, mangrove, seagrass and other key habitat tracked</span></div>
          <div><strong>6</strong><span>sectors screened, from fisheries to insurance</span></div>
        </div>
      </section>

      {/* LAYERS */}
      <section id="tm-data" className="tm-sec">
        <div className="tm-wrap">
          <div className="tm-head">
            <h2 className="tm-h2">One view across climate, nature and people.</h2>
            <p>Risk on the coast is a system: the hazard, the ecosystems that buffer it, the people and economies exposed, and the capacity to respond all act on each other. Tidemark joins them in one evidence base, built from public data you can check, and lets you decide how much each part counts.</p>
          </div>
          <div className="tm-tiles">
            {layers.map(x=>(
              <article className="tm-tile" key={x.t}>
                <div className="img" style={{backgroundImage:`url(${x.img})`}}/>
                <div className="t"><h3>{x.t}</h3><p>{x.d}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* WHY */}
      <section id="tm-why" className="tm-sec" style={{paddingTop:0}}>
        <div className="tm-wrap tm-why">
          <div className="tm-why-img" role="img" aria-label="Sunlight falling through clear blue water below the surface"/>
          <div>
            <h2 className="tm-h2">Resilience needs every kind of capital pulling the same way.</h2>
            <p className="lead">Insurers, development banks, philanthropies and governments each hold part of the answer, but they work from different numbers. Tidemark gives them one shared evidence base: market infrastructure for ocean and coastal risk, not another siloed dashboard.</p>
            <div className="tm-val"><h3>The evidence</h3><p>Flood and nature risk side by side for every coastal country. Every number links back to its open source.</p></div>
            <div className="tm-val"><h3>The trade-offs</h3><p>Rank countries, switch climate scenarios, compare sectors by region and weight what matters to your mandate.</p></div>
            <div className="tm-val" style={{borderBottom:"1px solid rgba(6,42,58,.12)"}}><h3>The return</h3><p>Avoided losses are worth more than recovery spending. Find where protection, nature and finance prevent the most damage, and move capital there first.</p></div>
          </div>
        </div>
      </section>

      {/* HOW */}
      <section id="tm-how" className="tm-how">
        <div className="tm-wrap">
          <h2 className="tm-h2">From shared evidence to a decision in three moves.</h2>
          <div className="tm-steps">
            <div className="tm-step"><b>1</b><h3>Pick your role</h3><p>The language, metrics and actions adapt to how you make decisions.</p></div>
            <div className="tm-step"><b>2</b><h3>Explore a country</h3><p>See its flood and nature scores, the evidence behind each, and how flood risk shifts by 2050 and 2100.</p></div>
            <div className="tm-step"><b>3</b><h3>Screen and save</h3><p>Compare sectors by region, score a project, and save a shortlist you can share.</p></div>
          </div>
        </div>
      </section>

      {/* ROLES */}
      <section id="tm-roles">
        <div className="tm-dusk">
          <div className="tm-wrap">
            <h2 className="tm-h2" style={{maxWidth:"14ch"}}>Start from where you sit.</h2>
            <p>Choose your role and Tidemark opens with the measures you already report on.</p>
          </div>
        </div>
        <div className="tm-wrap tm-roles">
          <div className="tm-cards">
            {PERSONAS.map(p=>{
              const Icon=iconMap[p.id];
              return (
                <button key={p.id} className="tm-card" onClick={()=>onSelect(p.id)}>
                  <span className="ic" style={{background:`${p.color}18`}}><Icon color={p.color} size={28}/></span>
                  <h3>{p.label}</h3>
                  <p>{p.tag}</p>
                  <span className="go" style={{color:p.color}}>{p.cta}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="tm-foot">
        <div className="tm-wrap">
          <div className="tm-foot-grid">
            <div>
              <h4>Tidemark</h4>
              <p style={{margin:0,maxWidth:"30em"}}>Shared risk intelligence for the ocean economy, built on open science. Scores are relative country rankings, not forecasts.</p>
            </div>
            <div>
              <h4>Data</h4>
              <p style={{margin:0}}>IPCC AR6 sea-level projections, COAST-RP storm tides (VU Amsterdam), FLOPROS flood protection (Tiggeloven et al. 2020), Ocean Health Index, World Bank and CIESIN elevation data, Worldwide Governance Indicators.</p>
            </div>
            <div>
              <h4>Photography</h4>
              <p style={{margin:0}}>Ishan, Joseph Corl, Cristian Palmer, Rowan Heuvel, Hugh Whyte, Aleksandra Boguslawska, Hiroko Yoshii, Andrzej Kryszpiniuk, Matt Hardy and Yousef Espanioly, via Unsplash.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ── COASTAL FLOOD: DATA-BASED SCORING ────────────────────────────────────────
// Country-level snapshot built 11 Dec 2026 from open datasets (see sources panel).
// Fields per country: i=ISO3, n=name, k=storm-tide points, dk=defence data found,
// sh=% pop below 5 m, pp=people below 5 m, A=surge amplitude (100y−2y storm tide, m),
// P=protection standard (yr), M=protected storm margin (m), g=GDP/cap PPP, ge=WGI gov. effectiveness,
// pA/pE/pV = percentile ranks (0–1); s[scenario] = sea-level rise (lo/md/hi, m), defence deficit df (m), pS/pD percentiles, sc default score.
const COASTAL = [{"i":"ABW","n":"Aruba","k":2,"dk":true,"sh":5.0,"pp":5393,"A":0.084,"P":40.5,"M":0.051,"g":42783,"ge":0.59,"pA":0.3026,"pE":0.3125,"pV":0.2928,"s":{"ssp245_2050":{"lo":0.09,"md":0.26,"hi":0.46,"df":0.205,"pS":0.9605,"pD":0.7895,"sc":52.0},"ssp245_2100":{"lo":0.27,"md":0.65,"hi":1.19,"df":0.603,"pS":0.9539,"pD":0.8684,"sc":56.6},"ssp585_2050":{"lo":0.11,"md":0.28,"hi":0.49,"df":0.23,"pS":0.9539,"pD":0.7829,"sc":49.3},"ssp585_2100":{"lo":0.46,"md":0.86,"hi":1.5,"df":0.813,"pS":0.9211,"pD":0.8487,"sc":54.6}}},{"i":"AGO","n":"Angola","k":55,"dk":true,"sh":1.53,"pp":431674,"A":0.066,"P":18.3,"M":0.061,"g":8598,"ge":-0.79,"pA":0.1842,"pE":0.398,"pV":0.7697,"s":{"ssp245_2050":{"lo":0.11,"md":0.24,"hi":0.4,"df":0.176,"pS":0.852,"pD":0.625,"sc":66.4},"ssp245_2100":{"lo":0.3,"md":0.61,"hi":1.09,"df":0.551,"pS":0.8059,"pD":0.6776,"sc":65.8},"ssp585_2050":{"lo":0.14,"md":0.28,"hi":0.45,"df":0.215,"pS":0.9342,"pD":0.6776,"sc":69.7},"ssp585_2100":{"lo":0.52,"md":0.87,"hi":1.43,"df":0.804,"pS":0.9474,"pD":0.8355,"sc":69.7}}},{"i":"ALB","n":"Albania","k":33,"dk":true,"sh":9.15,"pp":249943,"A":0.135,"P":30.0,"M":0.135,"g":20502,"ge":0.36,"pA":0.5526,"pE":0.6414,"pV":0.4375,"s":{"ssp245_2050":{"lo":0.06,"md":0.2,"hi":0.38,"df":0.07,"pS":0.3651,"pD":0.2961,"sc":65.1},"ssp245_2100":{"lo":0.2,"md":0.53,"hi":1.0,"df":0.399,"pS":0.2467,"pD":0.2829,"sc":55.9},"ssp585_2050":{"lo":0.08,"md":0.23,"hi":0.42,"df":0.096,"pS":0.3487,"pD":0.2895,"sc":61.8},"ssp585_2100":{"lo":0.37,"md":0.73,"hi":1.3,"df":0.6,"pS":0.227,"pD":0.25,"sc":50.7}}},{"i":"ARE","n":"United Arab Emirates","k":54,"dk":true,"sh":26.72,"pp":2272584,"A":0.214,"P":257.9,"M":0.306,"g":70240,"ge":1.13,"pA":0.7171,"pE":0.9013,"pV":0.1184,"s":{"ssp245_2050":{"lo":0.07,"md":0.19,"hi":0.35,"df":-0.112,"pS":0.227,"pD":0.1842,"sc":38.2},"ssp245_2100":{"lo":0.2,"md":0.5,"hi":0.94,"df":0.194,"pS":0.1513,"pD":0.1908,"sc":31.6},"ssp585_2050":{"lo":0.09,"md":0.23,"hi":0.4,"df":-0.078,"pS":0.2697,"pD":0.1908,"sc":44.7},"ssp585_2100":{"lo":0.37,"md":0.75,"hi":1.32,"df":0.446,"pS":0.2763,"pD":0.2039,"sc":43.4}}},{"i":"ARG","n":"Argentina","k":157,"dk":true,"sh":1.03,"pp":447503,"A":0.401,"P":17.9,"M":0.336,"g":27230,"ge":0.19,"pA":0.8816,"pE":0.3717,"pV":0.4375,"s":{"ssp245_2050":{"lo":0.07,"md":0.17,"hi":0.29,"df":-0.171,"pS":0.0592,"pD":0.1382,"sc":13.2},"ssp245_2100":{"lo":0.24,"md":0.47,"hi":0.83,"df":0.114,"pS":0.0855,"pD":0.1316,"sc":15.8},"ssp585_2050":{"lo":0.1,"md":0.2,"hi":0.33,"df":-0.14,"pS":0.0757,"pD":0.1382,"sc":14.5},"ssp585_2100":{"lo":0.39,"md":0.67,"hi":1.1,"df":0.302,"pS":0.0921,"pD":0.1316,"sc":18.4}}},{"i":"ATG","n":"Antigua and Barb.","k":13,"dk":true,"sh":12.19,"pp":10901,"A":0.492,"P":39.0,"M":0.344,"g":28712,"ge":0.44,"pA":0.9342,"pE":0.4638,"pV":0.3783,"s":{"ssp245_2050":{"lo":0.04,"md":0.17,"hi":0.35,"df":-0.173,"pS":0.0822,"pD":0.125,"sc":18.4},"ssp245_2100":{"lo":0.17,"md":0.5,"hi":1.0,"df":0.152,"pS":0.1414,"pD":0.1579,"sc":28.9},"ssp585_2050":{"lo":0.06,"md":0.19,"hi":0.37,"df":-0.154,"pS":0.0592,"pD":0.1316,"sc":16.4},"ssp585_2100":{"lo":0.33,"md":0.69,"hi":1.3,"df":0.344,"pS":0.1118,"pD":0.1513,"sc":24.3}}},{"i":"AUS","n":"Australia","k":846,"dk":true,"sh":3.6,"pp":857694,"A":0.249,"P":41.7,"M":0.242,"g":60685,"ge":1.72,"pA":0.7434,"pE":0.6118,"pV":0.0987,"s":{"ssp245_2050":{"lo":0.1,"md":0.2,"hi":0.35,"df":-0.034,"pS":0.3487,"pD":0.2105,"sc":31.6},"ssp245_2100":{"lo":0.31,"md":0.57,"hi":1.01,"df":0.33,"pS":0.4868,"pD":0.2237,"sc":42.1},"ssp585_2050":{"lo":0.13,"md":0.23,"hi":0.39,"df":-0.005,"pS":0.3618,"pD":0.2105,"sc":32.2},"ssp585_2100":{"lo":0.47,"md":0.78,"hi":1.35,"df":0.527,"pS":0.4868,"pD":0.2171,"sc":34.2}}},{"i":"BEL","n":"Belgium","k":27,"dk":true,"sh":5.48,"pp":618166,"A":0.739,"P":150.1,"M":0.937,"g":63042,"ge":1.28,"pA":0.9803,"pE":0.6546,"pV":0.1283,"s":{"ssp245_2050":{"lo":0.12,"md":0.25,"hi":0.43,"df":-0.687,"pS":0.9342,"pD":0.0197,"sc":20.4},"ssp245_2100":{"lo":0.33,"md":0.61,"hi":1.05,"df":-0.328,"pS":0.7829,"pD":0.0329,"sc":24.3},"ssp585_2050":{"lo":0.12,"md":0.27,"hi":0.46,"df":-0.666,"pS":0.8914,"pD":0.0197,"sc":20.4},"ssp585_2100":{"lo":0.46,"md":0.82,"hi":1.39,"df":-0.12,"pS":0.7007,"pD":0.0329,"sc":23.0}}},{"i":"BEN","n":"Benin","k":6,"dk":true,"sh":7.25,"pp":824135,"A":0.058,"P":2.0,"M":0.016,"g":3721,"ge":-0.21,"pA":0.0921,"pE":0.7171,"pV":0.7632,"s":{"ssp245_2050":{"lo":0.11,"md":0.23,"hi":0.39,"df":0.217,"pS":0.8092,"pD":0.8618,"sc":82.9},"ssp245_2100":{"lo":0.29,"md":0.6,"hi":1.07,"df":0.587,"pS":0.7237,"pD":0.8355,"sc":75.7},"ssp585_2050":{"lo":0.14,"md":0.26,"hi":0.43,"df":0.247,"pS":0.8092,"pD":0.8684,"sc":82.2},"ssp585_2100":{"lo":0.5,"md":0.83,"hi":1.4,"df":0.817,"pS":0.8092,"pD":0.8618,"sc":80.3}}},{"i":"BGD","n":"Bangladesh","k":35,"dk":true,"sh":8.38,"pp":13359239,"A":1.662,"P":2.4,"M":0.093,"g":8242,"ge":-0.57,"pA":0.9934,"pE":0.8322,"pV":0.7401,"s":{"ssp245_2050":{"lo":-0.05,"md":0.17,"hi":0.42,"df":0.103,"pS":0.0921,"pD":0.3816,"sc":73.7},"ssp245_2100":{"lo":-0.0,"md":0.5,"hi":1.11,"df":0.412,"pS":0.1776,"pD":0.3355,"sc":84.2},"ssp585_2050":{"lo":-0.02,"md":0.2,"hi":0.45,"df":0.13,"pS":0.0921,"pD":0.3684,"sc":74.3},"ssp585_2100":{"lo":0.19,"md":0.72,"hi":1.42,"df":0.636,"pS":0.1974,"pD":0.3355,"sc":85.5}}},{"i":"BGR","n":"Bulgaria","k":29,"dk":false,"sh":1.34,"pp":93566,"A":0.091,"P":1.0,"M":0.0,"g":33074,"ge":0.12,"pA":0.3421,"pE":0.25,"pV":0.4276,"s":{"ssp245_2050":{"lo":0.03,"md":0.17,"hi":0.35,"df":0.171,"pS":0.0822,"pD":0.5724,"sc":11.8},"ssp245_2100":{"lo":-0.02,"md":0.44,"hi":1.01,"df":0.44,"pS":0.0592,"pD":0.3816,"sc":9.9},"ssp585_2050":{"lo":-0.01,"md":0.19,"hi":0.42,"df":0.192,"pS":0.0658,"pD":0.5329,"sc":11.2},"ssp585_2100":{"lo":0.07,"md":0.61,"hi":1.3,"df":0.61,"pS":0.0592,"pD":0.2763,"sc":9.9}}},{"i":"BHR","n":"Bahrain","k":9,"dk":true,"sh":32.98,"pp":451997,"A":0.148,"P":42.9,"M":0.151,"g":57820,"ge":0.42,"pA":0.5724,"pE":0.7796,"pV":0.2599,"s":{"ssp245_2050":{"lo":0.07,"md":0.19,"hi":0.35,"df":0.043,"pS":0.2434,"pD":0.2632,"sc":50.7},"ssp245_2100":{"lo":0.2,"md":0.5,"hi":0.94,"df":0.345,"pS":0.1612,"pD":0.2368,"sc":42.8},"ssp585_2050":{"lo":0.09,"md":0.23,"hi":0.4,"df":0.077,"pS":0.3026,"pD":0.2632,"sc":52.6},"ssp585_2100":{"lo":0.37,"md":0.75,"hi":1.32,"df":0.598,"pS":0.3026,"pD":0.2434,"sc":53.9}}},{"i":"BHS","n":"Bahamas","k":121,"dk":true,"sh":12.86,"pp":49544,"A":0.186,"P":39.1,"M":0.095,"g":35221,"ge":0.65,"pA":0.6711,"pE":0.5526,"pV":0.3224,"s":{"ssp245_2050":{"lo":0.06,"md":0.25,"hi":0.46,"df":0.143,"pS":0.9408,"pD":0.4671,"sc":84.2},"ssp245_2100":{"lo":0.25,"md":0.66,"hi":1.19,"df":0.539,"pS":0.9605,"pD":0.5921,"sc":86.8},"ssp585_2050":{"lo":0.07,"md":0.27,"hi":0.5,"df":0.165,"pS":0.8783,"pD":0.4474,"sc":84.2},"ssp585_2100":{"lo":0.41,"md":0.83,"hi":1.47,"df":0.715,"pS":0.8026,"pD":0.4934,"sc":81.6}}},{"i":"BLZ","n":"Belize","k":19,"dk":false,"sh":33.86,"pp":120641,"A":0.349,"P":1.0,"M":0.0,"g":12371,"ge":-0.24,"pA":0.8421,"pE":0.6678,"pV":0.6447,"s":{"ssp245_2050":{"lo":0.23,"md":0.39,"hi":0.58,"df":0.392,"pS":0.9934,"pD":0.9934,"sc":99.3},"ssp245_2100":{"lo":0.56,"md":0.93,"hi":1.46,"df":0.93,"pS":0.9934,"pD":0.9934,"sc":99.3},"ssp585_2050":{"lo":0.26,"md":0.42,"hi":0.62,"df":0.416,"pS":0.9934,"pD":0.9934,"sc":99.3},"ssp585_2100":{"lo":0.74,"md":1.14,"hi":1.77,"df":1.142,"pS":0.9934,"pD":0.9934,"sc":99.3}}},{"i":"BMU","n":"Bermuda","k":9,"dk":false,"sh":7.23,"pp":4588,"A":0.141,"P":1.0,"M":0.0,"g":102269,"ge":1.46,"pA":0.5592,"pE":0.3586,"pV":0.0625,"s":{"ssp245_2050":{"lo":0.09,"md":0.21,"hi":0.38,"df":0.21,"pS":0.4046,"pD":0.8026,"sc":24.3},"ssp245_2100":{"lo":0.26,"md":0.56,"hi":1.05,"df":0.56,"pS":0.4276,"pD":0.7632,"sc":26.3},"ssp585_2050":{"lo":0.1,"md":0.23,"hi":0.41,"df":0.232,"pS":0.3618,"pD":0.7961,"sc":23.7},"ssp585_2100":{"lo":0.34,"md":0.69,"hi":1.32,"df":0.695,"pS":0.125,"pD":0.4605,"sc":11.2}}},{"i":"BRA","n":"Brazil","k":306,"dk":true,"sh":2.23,"pp":4503463,"A":0.12,"P":25.1,"M":0.116,"g":19080,"ge":-0.19,"pA":0.4868,"pE":0.6151,"pV":0.5559,"s":{"ssp245_2050":{"lo":0.11,"md":0.22,"hi":0.36,"df":0.102,"pS":0.4901,"pD":0.375,"sc":74.3},"ssp245_2100":{"lo":0.3,"md":0.58,"hi":1.03,"df":0.476,"pS":0.5592,"pD":0.4408,"sc":80.9},"ssp585_2050":{"lo":0.13,"md":0.24,"hi":0.39,"df":0.129,"pS":0.4507,"pD":0.3553,"sc":73.7},"ssp585_2100":{"lo":0.48,"md":0.79,"hi":1.33,"df":0.684,"pS":0.4934,"pD":0.4276,"sc":77.6}}},{"i":"BRB","n":"Barbados","k":5,"dk":false,"sh":2.21,"pp":6156,"A":0.048,"P":1.0,"M":0.0,"g":20865,"ge":0.48,"pA":0.0132,"pE":0.1941,"pV":0.4112,"s":{"ssp245_2050":{"lo":0.03,"md":0.21,"hi":0.43,"df":0.214,"pS":0.4572,"pD":0.8322,"sc":7.2},"ssp245_2100":{"lo":0.15,"md":0.59,"hi":1.17,"df":0.593,"pS":0.6349,"pD":0.8553,"sc":7.9},"ssp585_2050":{"lo":0.05,"md":0.23,"hi":0.46,"df":0.234,"pS":0.375,"pD":0.8092,"sc":5.3},"ssp585_2100":{"lo":0.32,"md":0.78,"hi":1.44,"df":0.776,"pS":0.4211,"pD":0.7467,"sc":6.6}}},{"i":"BRN","n":"Brunei","k":7,"dk":true,"sh":20.87,"pp":88120,"A":0.077,"P":146.0,"M":0.109,"g":76617,"ge":0.8,"pA":0.25,"pE":0.6118,"pV":0.1513,"s":{"ssp245_2050":{"lo":0.11,"md":0.2,"hi":0.34,"df":0.091,"pS":0.3191,"pD":0.3355,"sc":25.7},"ssp245_2100":{"lo":0.32,"md":0.57,"hi":1.02,"df":0.457,"pS":0.4638,"pD":0.4145,"sc":38.8},"ssp585_2050":{"lo":0.13,"md":0.23,"hi":0.38,"df":0.119,"pS":0.3026,"pD":0.3355,"sc":25.0},"ssp585_2100":{"lo":0.5,"md":0.78,"hi":1.34,"df":0.67,"pS":0.4474,"pD":0.4079,"sc":33.6}}},{"i":"CAN","n":"Canada","k":1013,"dk":true,"sh":1.44,"pp":514562,"A":0.307,"P":43.1,"M":0.311,"g":58088,"ge":1.74,"pA":0.8026,"pE":0.4211,"pV":0.102,"s":{"ssp245_2050":{"lo":-0.01,"md":0.14,"hi":0.38,"df":-0.172,"pS":0.0526,"pD":0.1316,"sc":7.9},"ssp245_2100":{"lo":0.02,"md":0.38,"hi":0.92,"df":0.05,"pS":0.0526,"pD":0.0921,"sc":6.6},"ssp585_2050":{"lo":-0.02,"md":0.16,"hi":0.42,"df":-0.16,"pS":0.0526,"pD":0.125,"sc":7.9},"ssp585_2100":{"lo":0.12,"md":0.55,"hi":1.25,"df":0.219,"pS":0.0461,"pD":0.0855,"sc":5.9}}},{"i":"CHL","n":"Chile","k":275,"dk":true,"sh":0.96,"pp":172981,"A":0.218,"P":42.2,"M":0.228,"g":29600,"ge":1.01,"pA":0.7237,"pE":0.2796,"pV":0.2862,"s":{"ssp245_2050":{"lo":0.01,"md":0.1,"hi":0.22,"df":-0.129,"pS":0.0197,"pD":0.1711,"sc":3.9},"ssp245_2100":{"lo":0.1,"md":0.34,"hi":0.69,"df":0.106,"pS":0.0395,"pD":0.125,"sc":7.2},"ssp585_2050":{"lo":0.03,"md":0.12,"hi":0.25,"df":-0.106,"pS":0.0263,"pD":0.1645,"sc":6.6},"ssp585_2100":{"lo":0.22,"md":0.49,"hi":0.9,"df":0.259,"pS":0.0395,"pD":0.1053,"sc":7.2}}},{"i":"CHN","n":"China","k":366,"dk":true,"sh":4.88,"pp":67320642,"A":0.691,"P":29.2,"M":0.46,"g":22687,"ge":0.7,"pA":0.9671,"pE":0.7763,"pV":0.3586,"s":{"ssp245_2050":{"lo":-0.03,"md":0.2,"hi":0.45,"df":-0.254,"pS":0.2895,"pD":0.0921,"sc":49.3},"ssp245_2100":{"lo":0.04,"md":0.56,"hi":1.17,"df":0.096,"pS":0.4079,"pD":0.1118,"sc":61.8},"ssp585_2050":{"lo":0.01,"md":0.23,"hi":0.48,"df":-0.22,"pS":0.3618,"pD":0.0921,"sc":52.0},"ssp585_2100":{"lo":0.27,"md":0.8,"hi":1.49,"df":0.353,"pS":0.5658,"pD":0.1645,"sc":71.7}}},{"i":"CIV","n":"C\u00f4te d'Ivoire","k":16,"dk":true,"sh":3.27,"pp":824550,"A":0.055,"P":6.3,"M":0.036,"g":6521,"ge":-0.35,"pA":0.0493,"pE":0.5888,"pV":0.7303,"s":{"ssp245_2050":{"lo":0.1,"md":0.23,"hi":0.39,"df":0.191,"pS":0.6711,"pD":0.7105,"sc":51.3},"ssp245_2100":{"lo":0.29,"md":0.6,"hi":1.07,"df":0.562,"pS":0.6809,"pD":0.7763,"sc":54.6},"ssp585_2050":{"lo":0.13,"md":0.26,"hi":0.42,"df":0.219,"pS":0.7237,"pD":0.7237,"sc":50.0},"ssp585_2100":{"lo":0.49,"md":0.82,"hi":1.39,"df":0.782,"pS":0.7237,"pD":0.7697,"sc":55.9}}},{"i":"CMR","n":"Cameroon","k":21,"dk":true,"sh":2.29,"pp":521482,"A":0.068,"P":6.2,"M":0.042,"g":4875,"ge":-0.82,"pA":0.1974,"pE":0.4967,"pV":0.8421,"s":{"ssp245_2050":{"lo":0.11,"md":0.23,"hi":0.39,"df":0.186,"pS":0.7138,"pD":0.6842,"sc":77.6},"ssp245_2100":{"lo":0.29,"md":0.59,"hi":1.05,"df":0.545,"pS":0.6118,"pD":0.6447,"sc":69.1},"ssp585_2050":{"lo":0.14,"md":0.27,"hi":0.43,"df":0.22,"pS":0.8454,"pD":0.7368,"sc":82.9},"ssp585_2100":{"lo":0.5,"md":0.83,"hi":1.39,"df":0.787,"pS":0.8224,"pD":0.7895,"sc":82.2}}},{"i":"COD","n":"Dem. Rep. Congo","k":1,"dk":false,"sh":0.01,"pp":10352,"A":0.092,"P":1.0,"M":0.0,"g":1559,"ge":-1.72,"pA":0.3618,"pE":0.0559,"pV":0.9737,"s":{"ssp245_2050":{"lo":0.11,"md":0.24,"hi":0.4,"df":0.24,"pS":0.8783,"pD":0.9474,"sc":19.7},"ssp245_2100":{"lo":0.3,"md":0.62,"hi":1.09,"df":0.616,"pS":0.8257,"pD":0.9079,"sc":17.8},"ssp585_2050":{"lo":0.15,"md":0.28,"hi":0.45,"df":0.28,"pS":0.9474,"pD":0.9671,"sc":21.7},"ssp585_2100":{"lo":0.53,"md":0.88,"hi":1.45,"df":0.878,"pS":0.9605,"pD":0.9605,"sc":21.7}}},{"i":"COG","n":"Congo","k":7,"dk":false,"sh":0.94,"pp":48124,"A":0.064,"P":1.0,"M":0.0,"g":6172,"ge":-1.15,"pA":0.1579,"pE":0.1809,"pV":0.8618,"s":{"ssp245_2050":{"lo":0.11,"md":0.23,"hi":0.4,"df":0.235,"pS":0.8388,"pD":0.9408,"sc":43.4},"ssp245_2100":{"lo":0.3,"md":0.6,"hi":1.08,"df":0.605,"pS":0.7467,"pD":0.8783,"sc":40.8},"ssp585_2050":{"lo":0.14,"md":0.28,"hi":0.45,"df":0.275,"pS":0.9342,"pD":0.9572,"sc":46.1},"ssp585_2100":{"lo":0.52,"md":0.86,"hi":1.43,"df":0.864,"pS":0.9211,"pD":0.9441,"sc":42.8}}},{"i":"COL","n":"Colombia","k":93,"dk":true,"sh":2.34,"pp":1099593,"A":0.079,"P":16.4,"M":0.044,"g":18407,"ge":-0.04,"pA":0.2664,"pE":0.5757,"pV":0.5263,"s":{"ssp245_2050":{"lo":0.13,"md":0.26,"hi":0.43,"df":0.219,"pS":0.9671,"pD":0.8684,"sc":89.5},"ssp245_2100":{"lo":0.35,"md":0.66,"hi":1.16,"df":0.616,"pS":0.9671,"pD":0.9013,"sc":89.5},"ssp585_2050":{"lo":0.15,"md":0.29,"hi":0.47,"df":0.245,"pS":0.9671,"pD":0.8487,"sc":90.1},"ssp585_2100":{"lo":0.53,"md":0.87,"hi":1.47,"df":0.828,"pS":0.9539,"pD":0.8882,"sc":87.5}}},{"i":"COM","n":"Comoros","k":12,"dk":true,"sh":3.22,"pp":23395,"A":0.112,"P":4.4,"M":0.074,"g":3508,"ge":-1.11,"pA":0.4276,"pE":0.2796,"pV":0.9046,"s":{"ssp245_2050":{"lo":0.11,"md":0.24,"hi":0.41,"df":0.165,"pS":0.8783,"pD":0.5461,"sc":69.7},"ssp245_2100":{"lo":0.3,"md":0.63,"hi":1.13,"df":0.556,"pS":0.9079,"pD":0.7237,"sc":72.4},"ssp585_2050":{"lo":0.14,"md":0.27,"hi":0.45,"df":0.193,"pS":0.8651,"pD":0.5461,"sc":70.4},"ssp585_2100":{"lo":0.48,"md":0.86,"hi":1.46,"df":0.784,"pS":0.9013,"pD":0.7763,"sc":77.0}}},{"i":"CPV","n":"Cabo Verde","k":32,"dk":true,"sh":6.45,"pp":33058,"A":0.055,"P":7.1,"M":0.036,"g":9228,"ge":0.52,"pA":0.0493,"pE":0.4079,"pV":0.5066,"s":{"ssp245_2050":{"lo":0.11,"md":0.23,"hi":0.4,"df":0.196,"pS":0.7862,"pD":0.75,"sc":36.8},"ssp245_2100":{"lo":0.3,"md":0.61,"hi":1.1,"df":0.578,"pS":0.8158,"pD":0.8224,"sc":39.5},"ssp585_2050":{"lo":0.13,"md":0.26,"hi":0.43,"df":0.219,"pS":0.7237,"pD":0.7303,"sc":34.9},"ssp585_2100":{"lo":0.48,"md":0.81,"hi":1.41,"df":0.779,"pS":0.6842,"pD":0.7566,"sc":31.6}}},{"i":"CRI","n":"Costa Rica","k":40,"dk":true,"sh":2.0,"pp":96475,"A":0.068,"P":16.5,"M":0.066,"g":26379,"ge":0.39,"pA":0.2039,"pE":0.3059,"pV":0.4013,"s":{"ssp245_2050":{"lo":0.15,"md":0.23,"hi":0.37,"df":0.163,"pS":0.7138,"pD":0.5329,"sc":39.5},"ssp245_2100":{"lo":0.34,"md":0.61,"hi":1.08,"df":0.54,"pS":0.7697,"pD":0.6118,"sc":44.1},"ssp585_2050":{"lo":0.18,"md":0.26,"hi":0.41,"df":0.192,"pS":0.7632,"pD":0.5263,"sc":41.4},"ssp585_2100":{"lo":0.53,"md":0.82,"hi":1.4,"df":0.75,"pS":0.7171,"pD":0.6053,"sc":39.5}}},{"i":"CYM","n":"Cayman Is.","k":6,"dk":false,"sh":17.62,"pp":10859,"A":0.282,"P":1.0,"M":0.0,"g":79581,"ge":1.06,"pA":0.7763,"pE":0.4967,"pV":0.1151,"s":{"ssp245_2050":{"lo":0.13,"md":0.25,"hi":0.41,"df":0.248,"pS":0.9243,"pD":0.9671,"sc":76.3},"ssp245_2100":{"lo":0.36,"md":0.65,"hi":1.14,"df":0.648,"pS":0.9342,"pD":0.9605,"sc":71.7},"ssp585_2050":{"lo":0.14,"md":0.27,"hi":0.45,"df":0.272,"pS":0.9079,"pD":0.9441,"sc":76.3},"ssp585_2100":{"lo":0.52,"md":0.85,"hi":1.45,"df":0.848,"pS":0.8947,"pD":0.9342,"sc":70.4}}},{"i":"CYP","n":"Cyprus","k":25,"dk":false,"sh":4.04,"pp":49326,"A":0.118,"P":1.0,"M":0.0,"g":51675,"ge":0.8,"pA":0.4704,"pE":0.375,"pV":0.2171,"s":{"ssp245_2050":{"lo":0.07,"md":0.23,"hi":0.42,"df":0.23,"pS":0.7138,"pD":0.9112,"sc":61.2},"ssp245_2100":{"lo":0.24,"md":0.58,"hi":1.04,"df":0.576,"pS":0.5132,"pD":0.8059,"sc":51.3},"ssp585_2050":{"lo":0.1,"md":0.26,"hi":0.46,"df":0.264,"pS":0.8224,"pD":0.9342,"sc":63.2},"ssp585_2100":{"lo":0.42,"md":0.8,"hi":1.37,"df":0.798,"pS":0.5724,"pD":0.8289,"sc":55.3}}},{"i":"DEU","n":"Germany","k":215,"dk":true,"sh":1.99,"pp":1625587,"A":0.41,"P":87.9,"M":0.511,"g":63140,"ge":1.51,"pA":0.9013,"pE":0.5559,"pV":0.0987,"s":{"ssp245_2050":{"lo":0.1,"md":0.25,"hi":0.43,"df":-0.263,"pS":0.9145,"pD":0.0789,"sc":30.9},"ssp245_2100":{"lo":0.31,"md":0.6,"hi":1.04,"df":0.065,"pS":0.7138,"pD":0.1053,"sc":34.2},"ssp585_2050":{"lo":0.1,"md":0.27,"hi":0.46,"df":-0.243,"pS":0.8651,"pD":0.0855,"sc":30.9},"ssp585_2100":{"lo":0.42,"md":0.8,"hi":1.38,"df":0.275,"pS":0.5789,"pD":0.1184,"sc":28.9}}},{"i":"DJI","n":"Djibouti","k":12,"dk":true,"sh":11.07,"pp":112995,"A":0.101,"P":6.1,"M":0.063,"g":6511,"ge":-0.51,"pA":0.3816,"pE":0.5757,"pV":0.7566,"s":{"ssp245_2050":{"lo":0.09,"md":0.21,"hi":0.36,"df":0.143,"pS":0.375,"pD":0.4737,"sc":73.0},"ssp245_2100":{"lo":0.25,"md":0.54,"hi":0.99,"df":0.479,"pS":0.3257,"pD":0.4474,"sc":67.1},"ssp585_2050":{"lo":0.11,"md":0.24,"hi":0.4,"df":0.173,"pS":0.398,"pD":0.4803,"sc":75.7},"ssp585_2100":{"lo":0.44,"md":0.78,"hi":1.33,"df":0.715,"pS":0.4375,"pD":0.5,"sc":76.3}}},{"i":"DMA","n":"Dominica","k":4,"dk":false,"sh":12.86,"pp":9053,"A":0.132,"P":1.0,"M":0.0,"g":18278,"ge":0.15,"pA":0.5395,"pE":0.4638,"pV":0.5066,"s":{"ssp245_2050":{"lo":0.03,"md":0.18,"hi":0.36,"df":0.178,"pS":0.1118,"pD":0.6513,"sc":44.7},"ssp245_2100":{"lo":0.15,"md":0.51,"hi":1.04,"df":0.512,"pS":0.2204,"pD":0.5132,"sc":55.3},"ssp585_2050":{"lo":0.05,"md":0.2,"hi":0.39,"df":0.196,"pS":0.0757,"pD":0.5592,"sc":36.2},"ssp585_2100":{"lo":0.31,"md":0.69,"hi":1.32,"df":0.694,"pS":0.1184,"pD":0.4474,"sc":36.2}}},{"i":"DNK","n":"Denmark","k":330,"dk":true,"sh":12.57,"pp":714433,"A":0.449,"P":48.7,"M":0.501,"g":68994,"ge":1.89,"pA":0.9276,"pE":0.7763,"pV":0.0559,"s":{"ssp245_2050":{"lo":0.06,"md":0.23,"hi":0.42,"df":-0.277,"pS":0.7138,"pD":0.0724,"sc":27.0},"ssp245_2100":{"lo":0.26,"md":0.55,"hi":0.99,"df":0.021,"pS":0.3421,"pD":0.0789,"sc":18.4},"ssp585_2050":{"lo":0.07,"md":0.25,"hi":0.45,"df":-0.259,"pS":0.5461,"pD":0.0724,"sc":23.0},"ssp585_2100":{"lo":0.36,"md":0.75,"hi":1.33,"df":0.222,"pS":0.2632,"pD":0.0921,"sc":19.7}}},{"i":"DOM","n":"Dominican Rep.","k":42,"dk":true,"sh":1.84,"pp":192416,"A":0.161,"P":31.2,"M":0.073,"g":23282,"ge":0.08,"pA":0.5987,"pE":0.3586,"pV":0.4803,"s":{"ssp245_2050":{"lo":0.05,"md":0.23,"hi":0.44,"df":0.157,"pS":0.7533,"pD":0.5066,"sc":68.4},"ssp245_2100":{"lo":0.19,"md":0.62,"hi":1.19,"df":0.546,"pS":0.8421,"pD":0.6645,"sc":73.7},"ssp585_2050":{"lo":0.07,"md":0.25,"hi":0.47,"df":0.177,"pS":0.6349,"pD":0.5,"sc":64.5},"ssp585_2100":{"lo":0.35,"md":0.81,"hi":1.47,"df":0.731,"pS":0.6217,"pD":0.5526,"sc":63.8}}},{"i":"DZA","n":"Algeria","k":29,"dk":true,"sh":1.25,"pp":498511,"A":0.088,"P":33.9,"M":0.1,"g":15159,"ge":-0.21,"pA":0.3355,"pE":0.398,"pV":0.6053,"s":{"ssp245_2050":{"lo":0.07,"md":0.22,"hi":0.41,"df":0.123,"pS":0.6349,"pD":0.4145,"sc":57.9},"ssp245_2100":{"lo":0.23,"md":0.56,"hi":1.04,"df":0.464,"pS":0.4507,"pD":0.4211,"sc":52.6},"ssp585_2050":{"lo":0.1,"md":0.25,"hi":0.43,"df":0.148,"pS":0.5461,"pD":0.4145,"sc":53.9},"ssp585_2100":{"lo":0.41,"md":0.77,"hi":1.34,"df":0.674,"pS":0.3882,"pD":0.4145,"sc":49.3}}},{"i":"ECU","n":"Ecuador","k":96,"dk":true,"sh":7.22,"pp":1173676,"A":0.062,"P":32.0,"M":0.069,"g":14321,"ge":-0.15,"pA":0.1447,"pE":0.7467,"pV":0.5822,"s":{"ssp245_2050":{"lo":0.12,"md":0.21,"hi":0.35,"df":0.139,"pS":0.3882,"pD":0.4605,"sc":56.6},"ssp245_2100":{"lo":0.28,"md":0.57,"hi":1.05,"df":0.5,"pS":0.4737,"pD":0.5,"sc":63.8},"ssp585_2050":{"lo":0.15,"md":0.24,"hi":0.39,"df":0.172,"pS":0.4507,"pD":0.4737,"sc":61.2},"ssp585_2100":{"lo":0.48,"md":0.79,"hi":1.37,"df":0.721,"pS":0.5033,"pD":0.5263,"sc":63.2}}},{"i":"EGY","n":"Egypt","k":79,"dk":true,"sh":16.34,"pp":16279092,"A":0.107,"P":10.9,"M":0.077,"g":16691,"ge":-0.17,"pA":0.4079,"pE":0.9046,"pV":0.5724,"s":{"ssp245_2050":{"lo":0.08,"md":0.21,"hi":0.4,"df":0.138,"pS":0.4276,"pD":0.4539,"sc":88.2},"ssp245_2100":{"lo":0.23,"md":0.53,"hi":1.0,"df":0.467,"pS":0.2697,"pD":0.4276,"sc":77.0},"ssp585_2050":{"lo":0.1,"md":0.25,"hi":0.44,"df":0.171,"pS":0.5461,"pD":0.4605,"sc":92.8},"ssp585_2100":{"lo":0.41,"md":0.77,"hi":1.33,"df":0.699,"pS":0.3783,"pD":0.4671,"sc":86.2}}},{"i":"ESP","n":"Spain","k":507,"dk":true,"sh":4.0,"pp":1856162,"A":0.134,"P":56.9,"M":0.146,"g":47323,"ge":1.16,"pA":0.5461,"pE":0.6743,"pV":0.1974,"s":{"ssp245_2050":{"lo":0.08,"md":0.23,"hi":0.41,"df":0.067,"pS":0.7533,"pD":0.2895,"sc":64.5},"ssp245_2100":{"lo":0.26,"md":0.58,"hi":1.05,"df":0.402,"pS":0.5592,"pD":0.2961,"sc":59.2},"ssp585_2050":{"lo":0.11,"md":0.25,"hi":0.43,"df":0.091,"pS":0.7072,"pD":0.2763,"sc":59.2},"ssp585_2100":{"lo":0.44,"md":0.79,"hi":1.35,"df":0.609,"pS":0.5033,"pD":0.2697,"sc":53.3}}},{"i":"EST","n":"Estonia","k":168,"dk":true,"sh":2.61,"pp":34347,"A":0.448,"P":39.6,"M":0.472,"g":41285,"ge":1.32,"pA":0.9211,"pE":0.2862,"pV":0.2007,"s":{"ssp245_2050":{"lo":0.01,"md":0.14,"hi":0.3,"df":-0.345,"pS":0.0461,"pD":0.0526,"sc":2.6},"ssp245_2100":{"lo":0.05,"md":0.34,"hi":0.78,"df":-0.114,"pS":0.0461,"pD":0.0461,"sc":3.3},"ssp585_2050":{"lo":0.01,"md":0.15,"hi":0.33,"df":-0.331,"pS":0.0461,"pD":0.0526,"sc":2.6},"ssp585_2100":{"lo":0.17,"md":0.55,"hi":1.12,"df":0.095,"pS":0.0526,"pD":0.0526,"sc":4.6}}},{"i":"FIN","n":"Finland","k":279,"dk":true,"sh":4.56,"pp":249655,"A":0.35,"P":47.6,"M":0.41,"g":56052,"ge":1.81,"pA":0.8487,"pE":0.5362,"pV":0.0987,"s":{"ssp245_2050":{"lo":-0.17,"md":-0.06,"hi":0.09,"df":-0.459,"pS":0.0132,"pD":0.0329,"sc":1.3},"ssp245_2100":{"lo":-0.36,"md":-0.08,"hi":0.36,"df":-0.354,"pS":0.0132,"pD":0.0197,"sc":2.0},"ssp585_2050":{"lo":-0.17,"md":-0.05,"hi":0.12,"df":-0.443,"pS":0.0132,"pD":0.0329,"sc":1.3},"ssp585_2100":{"lo":-0.24,"md":0.12,"hi":0.7,"df":-0.152,"pS":0.0132,"pD":0.0263,"sc":2.0}}},{"i":"FJI","n":"Fiji","k":121,"dk":false,"sh":18.26,"pp":167775,"A":0.117,"P":1.0,"M":0.0,"g":13195,"ge":0.5,"pA":0.4605,"pE":0.6612,"pV":0.4737,"s":{"ssp245_2050":{"lo":0.12,"md":0.22,"hi":0.37,"df":0.222,"pS":0.5987,"pD":0.8849,"sc":94.1},"ssp245_2100":{"lo":0.3,"md":0.61,"hi":1.1,"df":0.606,"pS":0.7599,"pD":0.8914,"sc":95.4},"ssp585_2050":{"lo":0.14,"md":0.25,"hi":0.42,"df":0.252,"pS":0.6579,"pD":0.9013,"sc":94.1},"ssp585_2100":{"lo":0.51,"md":0.85,"hi":1.44,"df":0.846,"pS":0.8882,"pD":0.9276,"sc":96.7}}},{"i":"FRA","n":"France","k":553,"dk":true,"sh":2.08,"pp":1385124,"A":0.341,"P":53.4,"M":0.364,"g":54297,"ge":1.2,"pA":0.8289,"pE":0.5625,"pV":0.1546,"s":{"ssp245_2050":{"lo":0.09,"md":0.21,"hi":0.37,"df":-0.154,"pS":0.3882,"pD":0.1447,"sc":35.5},"ssp245_2100":{"lo":0.27,"md":0.53,"hi":0.98,"df":0.17,"pS":0.2599,"pD":0.1776,"sc":30.9},"ssp585_2050":{"lo":0.11,"md":0.23,"hi":0.4,"df":-0.132,"pS":0.3289,"pD":0.1447,"sc":28.3},"ssp585_2100":{"lo":0.41,"md":0.73,"hi":1.3,"df":0.366,"pS":0.2105,"pD":0.1776,"sc":26.3}}},{"i":"FSM","n":"Micronesia","k":67,"dk":false,"sh":23.22,"pp":25244,"A":0.052,"P":1.0,"M":0.0,"g":3841,"ge":-0.27,"pA":0.0263,"pE":0.5329,"pV":0.7796,"s":{"ssp245_2050":{"lo":0.12,"md":0.21,"hi":0.37,"df":0.214,"pS":0.4572,"pD":0.8322,"sc":34.9},"ssp245_2100":{"lo":0.3,"md":0.61,"hi":1.11,"df":0.606,"pS":0.7599,"pD":0.8914,"sc":45.4},"ssp585_2050":{"lo":0.14,"md":0.24,"hi":0.41,"df":0.24,"pS":0.4507,"pD":0.8322,"sc":33.6},"ssp585_2100":{"lo":0.5,"md":0.83,"hi":1.45,"df":0.829,"pS":0.7829,"pD":0.898,"sc":44.7}}},{"i":"GAB","n":"Gabon","k":26,"dk":true,"sh":9.53,"pp":194451,"A":0.064,"P":16.6,"M":0.058,"g":18701,"ge":-0.64,"pA":0.1579,"pE":0.6217,"pV":0.6382,"s":{"ssp245_2050":{"lo":0.11,"md":0.24,"hi":0.4,"df":0.181,"pS":0.8618,"pD":0.6711,"sc":80.9},"ssp245_2100":{"lo":0.3,"md":0.61,"hi":1.09,"df":0.554,"pS":0.8059,"pD":0.7171,"sc":77.6},"ssp585_2050":{"lo":0.15,"md":0.27,"hi":0.45,"df":0.217,"pS":0.9211,"pD":0.6974,"sc":81.6},"ssp585_2100":{"lo":0.52,"md":0.86,"hi":1.43,"df":0.805,"pS":0.9079,"pD":0.8421,"sc":83.6}}},{"i":"GBR","n":"United Kingdom","k":983,"dk":true,"sh":2.75,"pp":1786715,"A":0.441,"P":69.3,"M":0.497,"g":53423,"ge":1.2,"pA":0.9145,"pE":0.6151,"pV":0.1645,"s":{"ssp245_2050":{"lo":0.04,"md":0.2,"hi":0.39,"df":-0.303,"pS":0.3651,"pD":0.0592,"sc":23.0},"ssp245_2100":{"lo":0.18,"md":0.48,"hi":0.95,"df":-0.029,"pS":0.1184,"pD":0.0724,"sc":13.8},"ssp585_2050":{"lo":0.04,"md":0.22,"hi":0.42,"df":-0.285,"pS":0.2434,"pD":0.0592,"sc":19.1},"ssp585_2100":{"lo":0.29,"md":0.66,"hi":1.26,"df":0.146,"pS":0.0789,"pD":0.0658,"sc":11.8}}},{"i":"GEO","n":"Georgia","k":23,"dk":false,"sh":3.85,"pp":143507,"A":0.178,"P":1.0,"M":0.0,"g":22591,"ge":0.31,"pA":0.6447,"pE":0.4408,"pV":0.4276,"s":{"ssp245_2050":{"lo":0.02,"md":0.19,"hi":0.39,"df":0.189,"pS":0.1875,"pD":0.7039,"sc":53.9},"ssp245_2100":{"lo":-0.01,"md":0.48,"hi":1.07,"df":0.48,"pS":0.1053,"pD":0.4605,"sc":38.2},"ssp585_2050":{"lo":0.06,"md":0.22,"hi":0.41,"df":0.222,"pS":0.2237,"pD":0.7566,"sc":57.9},"ssp585_2100":{"lo":0.34,"md":0.68,"hi":1.23,"df":0.684,"pS":0.0987,"pD":0.4342,"sc":32.2}}},{"i":"GHA","n":"Ghana","k":21,"dk":true,"sh":2.13,"pp":610877,"A":0.058,"P":9.0,"M":0.043,"g":6809,"ge":0.09,"pA":0.1053,"pE":0.5,"pV":0.6316,"s":{"ssp245_2050":{"lo":0.11,"md":0.23,"hi":0.39,"df":0.188,"pS":0.7138,"pD":0.6974,"sc":55.9},"ssp245_2100":{"lo":0.3,"md":0.6,"hi":1.07,"df":0.557,"pS":0.6974,"pD":0.7434,"sc":59.9},"ssp585_2050":{"lo":0.14,"md":0.26,"hi":0.43,"df":0.218,"pS":0.7763,"pD":0.7105,"sc":58.6},"ssp585_2100":{"lo":0.51,"md":0.83,"hi":1.39,"df":0.784,"pS":0.7664,"pD":0.7829,"sc":60.5}}},{"i":"GIN","n":"Guinea","k":15,"dk":true,"sh":2.35,"pp":276157,"A":0.104,"P":2.6,"M":0.043,"g":3905,"ge":-0.91,"pA":0.4013,"pE":0.4474,"pV":0.8717,"s":{"ssp245_2050":{"lo":0.09,"md":0.22,"hi":0.38,"df":0.174,"pS":0.5033,"pD":0.5855,"sc":78.9},"ssp245_2100":{"lo":0.27,"md":0.58,"hi":1.05,"df":0.535,"pS":0.5395,"pD":0.5789,"sc":76.3},"ssp585_2050":{"lo":0.12,"md":0.24,"hi":0.41,"df":0.198,"pS":0.4704,"pD":0.5789,"sc":77.0},"ssp585_2100":{"lo":0.45,"md":0.78,"hi":1.36,"df":0.739,"pS":0.4704,"pD":0.5921,"sc":72.4}}},{"i":"GMB","n":"Gambia","k":4,"dk":true,"sh":4.31,"pp":95880,"A":0.074,"P":2.8,"M":0.028,"g":2964,"ge":-0.44,"pA":0.2303,"pE":0.4243,"pV":0.8322,"s":{"ssp245_2050":{"lo":0.1,"md":0.22,"hi":0.39,"df":0.192,"pS":0.5987,"pD":0.7237,"sc":71.7},"ssp245_2100":{"lo":0.28,"md":0.59,"hi":1.07,"df":0.559,"pS":0.5954,"pD":0.7566,"sc":68.4},"ssp585_2050":{"lo":0.13,"md":0.25,"hi":0.42,"df":0.218,"pS":0.5592,"pD":0.7171,"sc":68.4},"ssp585_2100":{"lo":0.46,"md":0.79,"hi":1.38,"df":0.764,"pS":0.5559,"pD":0.6711,"sc":64.5}}},{"i":"GNB","n":"Guinea-Bissau","k":29,"dk":true,"sh":4.54,"pp":81098,"A":0.098,"P":2.0,"M":0.026,"g":2661,"ge":-1.47,"pA":0.3684,"pE":0.4211,"pV":0.9474,"s":{"ssp245_2050":{"lo":0.09,"md":0.22,"hi":0.38,"df":0.193,"pS":0.5033,"pD":0.7303,"sc":81.6},"ssp245_2100":{"lo":0.27,"md":0.58,"hi":1.05,"df":0.557,"pS":0.5263,"pD":0.7368,"sc":78.9},"ssp585_2050":{"lo":0.12,"md":0.24,"hi":0.41,"df":0.217,"pS":0.4836,"pD":0.7039,"sc":79.6},"ssp585_2100":{"lo":0.45,"md":0.78,"hi":1.36,"df":0.762,"pS":0.4704,"pD":0.6513,"sc":71.1}}},{"i":"GNQ","n":"Eq. Guinea","k":18,"dk":true,"sh":5.66,"pp":82332,"A":0.06,"P":41.7,"M":0.067,"g":15302,"ge":-1.23,"pA":0.125,"pE":0.4605,"pV":0.75,"s":{"ssp245_2050":{"lo":0.11,"md":0.23,"hi":0.39,"df":0.165,"pS":0.7862,"pD":0.5395,"sc":57.2},"ssp245_2100":{"lo":0.29,"md":0.6,"hi":1.06,"df":0.529,"pS":0.6612,"pD":0.5461,"sc":57.2},"ssp585_2050":{"lo":0.14,"md":0.27,"hi":0.43,"df":0.199,"pS":0.8454,"pD":0.5921,"sc":60.5},"ssp585_2100":{"lo":0.5,"md":0.84,"hi":1.39,"df":0.77,"pS":0.852,"pD":0.7105,"sc":62.5}}},{"i":"GRC","n":"Greece","k":771,"dk":true,"sh":5.11,"pp":552752,"A":0.118,"P":40.8,"M":0.128,"g":36701,"ge":0.26,"pA":0.4704,"pE":0.6349,"pV":0.3783,"s":{"ssp245_2050":{"lo":0.06,"md":0.21,"hi":0.39,"df":0.073,"pS":0.3882,"pD":0.3092,"sc":58.6},"ssp245_2100":{"lo":0.2,"md":0.54,"hi":1.01,"df":0.404,"pS":0.2829,"pD":0.3092,"sc":53.3},"ssp585_2050":{"lo":0.07,"md":0.24,"hi":0.43,"df":0.1,"pS":0.398,"pD":0.3092,"sc":57.2},"ssp585_2100":{"lo":0.36,"md":0.73,"hi":1.3,"df":0.601,"pS":0.227,"pD":0.2566,"sc":46.1}}},{"i":"GRD","n":"Grenada","k":8,"dk":false,"sh":5.85,"pp":6714,"A":0.052,"P":1.0,"M":0.0,"g":17093,"ge":0.01,"pA":0.0329,"pE":0.3454,"pV":0.5329,"s":{"ssp245_2050":{"lo":0.04,"md":0.23,"hi":0.46,"df":0.234,"pS":0.8224,"pD":0.9342,"sc":26.3},"ssp245_2100":{"lo":0.17,"md":0.62,"hi":1.2,"df":0.62,"pS":0.8421,"pD":0.9145,"sc":27.6},"ssp585_2050":{"lo":0.06,"md":0.26,"hi":0.49,"df":0.257,"pS":0.75,"pD":0.9211,"sc":25.7},"ssp585_2100":{"lo":0.36,"md":0.82,"hi":1.49,"df":0.821,"pS":0.7303,"pD":0.8684,"sc":25.0}}},{"i":"GRL","n":"Greenland","k":157,"dk":false,"sh":59.86,"pp":33591,"A":0.289,"P":1.0,"M":0.0,"g":71038,"ge":1.31,"pA":0.7829,"pE":0.5921,"pV":0.0921,"s":{"ssp245_2050":{"lo":-0.35,"md":-0.07,"hi":0.24,"df":-0.072,"pS":0.0066,"pD":0.1974,"sc":2.0},"ssp245_2100":{"lo":-1.05,"md":-0.34,"hi":0.45,"df":-0.34,"pS":0.0066,"pD":0.0263,"sc":0.7},"ssp585_2050":{"lo":-0.4,"md":-0.09,"hi":0.24,"df":-0.093,"pS":0.0066,"pD":0.1842,"sc":2.0},"ssp585_2100":{"lo":-1.27,"md":-0.41,"hi":0.54,"df":-0.415,"pS":0.0066,"pD":0.0066,"sc":0.7}}},{"i":"GTM","n":"Guatemala","k":16,"dk":true,"sh":0.21,"pp":32949,"A":0.072,"P":8.8,"M":0.046,"g":12380,"ge":-0.75,"pA":0.2171,"pE":0.1118,"pV":0.727,"s":{"ssp245_2050":{"lo":0.14,"md":0.22,"hi":0.37,"df":0.177,"pS":0.5987,"pD":0.6316,"sc":17.8},"ssp245_2100":{"lo":0.33,"md":0.6,"hi":1.07,"df":0.551,"pS":0.6711,"pD":0.6711,"sc":19.1},"ssp585_2050":{"lo":0.16,"md":0.25,"hi":0.41,"df":0.207,"pS":0.6875,"pD":0.6513,"sc":19.7},"ssp585_2100":{"lo":0.51,"md":0.81,"hi":1.39,"df":0.759,"pS":0.6118,"pD":0.6447,"sc":20.4}}},{"i":"GUY","n":"Guyana","k":16,"dk":true,"sh":78.48,"pp":595515,"A":0.086,"P":7.3,"M":0.06,"g":49312,"ge":0.01,"pA":0.3224,"pE":0.8454,"pV":0.3684,"s":{"ssp245_2050":{"lo":0.04,"md":0.23,"hi":0.46,"df":0.174,"pS":0.8224,"pD":0.5789,"sc":92.1},"ssp245_2100":{"lo":0.17,"md":0.62,"hi":1.18,"df":0.556,"pS":0.8257,"pD":0.7303,"sc":91.4},"ssp585_2050":{"lo":0.06,"md":0.26,"hi":0.48,"df":0.196,"pS":0.7401,"pD":0.5526,"sc":87.5},"ssp585_2100":{"lo":0.36,"md":0.82,"hi":1.48,"df":0.762,"pS":0.7401,"pD":0.6579,"sc":88.8}}},{"i":"HKG","n":"Hong Kong","k":11,"dk":true,"sh":7.29,"pp":531307,"A":0.637,"P":222.6,"M":0.882,"g":64388,"ge":1.38,"pA":0.9474,"pE":0.6809,"pV":0.1053,"s":{"ssp245_2050":{"lo":0.07,"md":0.2,"hi":0.35,"df":-0.73,"pS":0.2895,"pD":0.0132,"sc":8.6},"ssp245_2100":{"lo":0.23,"md":0.56,"hi":1.03,"df":-0.418,"pS":0.4276,"pD":0.0132,"sc":11.8},"ssp585_2050":{"lo":0.1,"md":0.23,"hi":0.39,"df":-0.702,"pS":0.2697,"pD":0.0132,"sc":9.2},"ssp585_2100":{"lo":0.43,"md":0.78,"hi":1.34,"df":-0.198,"pS":0.4572,"pD":0.0197,"sc":14.5}}},{"i":"HND","n":"Honduras","k":41,"dk":true,"sh":1.82,"pp":168329,"A":0.203,"P":6.1,"M":0.04,"g":6468,"ge":-0.58,"pA":0.6842,"pE":0.3355,"pV":0.7763,"s":{"ssp245_2050":{"lo":0.17,"md":0.35,"hi":0.56,"df":0.307,"pS":0.9868,"pD":0.9868,"sc":95.4},"ssp245_2100":{"lo":0.42,"md":0.84,"hi":1.4,"df":0.795,"pS":0.9868,"pD":0.9868,"sc":93.4},"ssp585_2050":{"lo":0.19,"md":0.37,"hi":0.59,"df":0.331,"pS":0.9868,"pD":0.9868,"sc":94.7},"ssp585_2100":{"lo":0.61,"md":1.05,"hi":1.7,"df":1.009,"pS":0.9868,"pD":0.9868,"sc":92.8}}},{"i":"HRV","n":"Croatia","k":139,"dk":true,"sh":4.31,"pp":179092,"A":0.219,"P":40.7,"M":0.213,"g":41320,"ge":0.74,"pA":0.7303,"pE":0.4836,"pV":0.273,"s":{"ssp245_2050":{"lo":0.05,"md":0.19,"hi":0.36,"df":-0.034,"pS":0.1776,"pD":0.2039,"sc":28.3},"ssp245_2100":{"lo":0.21,"md":0.5,"hi":0.94,"df":0.268,"pS":0.1414,"pD":0.2105,"sc":25.0},"ssp585_2050":{"lo":0.08,"md":0.21,"hi":0.39,"df":-0.009,"pS":0.1743,"pD":0.2039,"sc":26.3},"ssp585_2100":{"lo":0.35,"md":0.69,"hi":1.24,"df":0.459,"pS":0.1053,"pD":0.2105,"sc":22.4}}},{"i":"HTI","n":"Haiti","k":30,"dk":true,"sh":4.07,"pp":428711,"A":0.207,"P":4.0,"M":0.022,"g":2939,"ge":-2.03,"pA":0.6908,"pE":0.5461,"pV":0.9671,"s":{"ssp245_2050":{"lo":0.08,"md":0.25,"hi":0.45,"df":0.226,"pS":0.9243,"pD":0.9013,"sc":98.7},"ssp245_2100":{"lo":0.24,"md":0.65,"hi":1.21,"df":0.628,"pS":0.9441,"pD":0.9342,"sc":98.7},"ssp585_2050":{"lo":0.09,"md":0.27,"hi":0.49,"df":0.247,"pS":0.8783,"pD":0.8618,"sc":98.7},"ssp585_2100":{"lo":0.39,"md":0.84,"hi":1.51,"df":0.821,"pS":0.8816,"pD":0.875,"sc":98.7}}},{"i":"IDN","n":"Indonesia","k":1421,"dk":true,"sh":8.82,"pp":23084571,"A":0.079,"P":6.6,"M":0.054,"g":13890,"ge":0.27,"pA":0.2664,"pE":0.8487,"pV":0.5066,"s":{"ssp245_2050":{"lo":0.09,"md":0.2,"hi":0.37,"df":0.145,"pS":0.3191,"pD":0.4803,"sc":71.1},"ssp245_2100":{"lo":0.28,"md":0.57,"hi":1.07,"df":0.519,"pS":0.4803,"pD":0.5329,"sc":79.6},"ssp585_2050":{"lo":0.11,"md":0.23,"hi":0.4,"df":0.174,"pS":0.3026,"pD":0.4868,"sc":71.1},"ssp585_2100":{"lo":0.45,"md":0.79,"hi":1.4,"df":0.735,"pS":0.5197,"pD":0.5592,"sc":82.9}}},{"i":"IND","n":"India","k":268,"dk":true,"sh":1.88,"pp":24967022,"A":0.167,"P":6.7,"M":0.059,"g":8871,"ge":0.51,"pA":0.6184,"pE":0.6118,"pV":0.5164,"s":{"ssp245_2050":{"lo":-0.04,"md":0.18,"hi":0.43,"df":0.119,"pS":0.1447,"pD":0.4079,"sc":53.3},"ssp245_2100":{"lo":0.01,"md":0.51,"hi":1.12,"df":0.448,"pS":0.1941,"pD":0.3947,"sc":61.2},"ssp585_2050":{"lo":-0.01,"md":0.21,"hi":0.46,"df":0.147,"pS":0.1579,"pD":0.4013,"sc":54.6},"ssp585_2100":{"lo":0.21,"md":0.74,"hi":1.45,"df":0.683,"pS":0.2566,"pD":0.4211,"sc":65.1}}},{"i":"IRL","n":"Ireland","k":232,"dk":true,"sh":2.8,"pp":131589,"A":0.377,"P":41.8,"M":0.37,"g":117660,"ge":1.61,"pA":0.875,"pE":0.3816,"pV":0.0428,"s":{"ssp245_2050":{"lo":0.08,"md":0.22,"hi":0.4,"df":-0.146,"pS":0.5263,"pD":0.1513,"sc":12.5},"ssp245_2100":{"lo":0.25,"md":0.54,"hi":1.0,"df":0.172,"pS":0.2961,"pD":0.1842,"sc":12.5},"ssp585_2050":{"lo":0.09,"md":0.24,"hi":0.43,"df":-0.128,"pS":0.4145,"pD":0.1513,"sc":12.5},"ssp585_2100":{"lo":0.38,"md":0.72,"hi":1.3,"df":0.35,"pS":0.1546,"pD":0.1579,"sc":9.2}}},{"i":"IRN","n":"Iran","k":81,"dk":true,"sh":0.93,"pp":767212,"A":0.092,"P":19.6,"M":0.086,"g":17045,"ge":-0.73,"pA":0.352,"pE":0.4211,"pV":0.6612,"s":{"ssp245_2050":{"lo":0.07,"md":0.19,"hi":0.35,"df":0.101,"pS":0.1974,"pD":0.3553,"sc":38.8},"ssp245_2100":{"lo":0.19,"md":0.49,"hi":0.93,"df":0.402,"pS":0.125,"pD":0.3026,"sc":27.0},"ssp585_2050":{"lo":0.09,"md":0.22,"hi":0.39,"df":0.133,"pS":0.2171,"pD":0.3816,"sc":43.4},"ssp585_2100":{"lo":0.36,"md":0.73,"hi":1.3,"df":0.645,"pS":0.2368,"pD":0.375,"sc":41.4}}},{"i":"IRQ","n":"Iraq","k":4,"dk":true,"sh":4.59,"pp":1724066,"A":0.363,"P":21.2,"M":0.294,"g":13202,"ge":-1.13,"pA":0.8684,"pE":0.7007,"pV":0.7566,"s":{"ssp245_2050":{"lo":0.06,"md":0.19,"hi":0.35,"df":-0.108,"pS":0.1612,"pD":0.1908,"sc":62.5},"ssp245_2100":{"lo":0.16,"md":0.46,"hi":0.9,"df":0.17,"pS":0.0789,"pD":0.1711,"sc":46.7},"ssp585_2050":{"lo":0.08,"md":0.22,"hi":0.39,"df":-0.076,"pS":0.2007,"pD":0.1974,"sc":67.8},"ssp585_2100":{"lo":0.33,"md":0.72,"hi":1.28,"df":0.422,"pS":0.1447,"pD":0.1908,"sc":59.2}}},{"i":"ISL","n":"Iceland","k":421,"dk":false,"sh":11.31,"pp":37427,"A":0.269,"P":1.0,"M":0.0,"g":69268,"ge":1.57,"pA":0.7566,"pE":0.5132,"pV":0.0822,"s":{"ssp245_2050":{"lo":-0.03,"md":0.11,"hi":0.28,"df":0.11,"pS":0.0296,"pD":0.3882,"sc":9.9},"ssp245_2100":{"lo":-0.1,"md":0.22,"hi":0.71,"df":0.216,"pS":0.0197,"pD":0.1974,"sc":5.9},"ssp585_2050":{"lo":-0.05,"md":0.11,"hi":0.3,"df":0.109,"pS":0.0197,"pD":0.3224,"sc":8.6},"ssp585_2100":{"lo":-0.17,"md":0.27,"hi":0.92,"df":0.274,"pS":0.0197,"pD":0.1118,"sc":3.3}}},{"i":"ISR","n":"Israel","k":8,"dk":true,"sh":1.7,"pp":142670,"A":0.108,"P":69.7,"M":0.121,"g":47671,"ge":1.28,"pA":0.4145,"pE":0.3092,"pV":0.1776,"s":{"ssp245_2050":{"lo":0.06,"md":0.22,"hi":0.41,"df":0.1,"pS":0.5625,"pD":0.3487,"sc":23.7},"ssp245_2100":{"lo":0.23,"md":0.55,"hi":1.01,"df":0.432,"pS":0.3717,"pD":0.3684,"sc":21.1},"ssp585_2050":{"lo":0.09,"md":0.26,"hi":0.45,"df":0.135,"pS":0.7401,"pD":0.3882,"sc":29.6},"ssp585_2100":{"lo":0.41,"md":0.78,"hi":1.34,"df":0.662,"pS":0.4803,"pD":0.4013,"sc":25.7}}},{"i":"ITA","n":"Italy","k":701,"dk":true,"sh":3.82,"pp":2298688,"A":0.125,"P":54.1,"M":0.14,"g":52843,"ge":0.84,"pA":0.5164,"pE":0.6743,"pV":0.2105,"s":{"ssp245_2050":{"lo":0.07,"md":0.21,"hi":0.4,"df":0.077,"pS":0.4276,"pD":0.3158,"sc":52.6},"ssp245_2100":{"lo":0.22,"md":0.55,"hi":1.03,"df":0.415,"pS":0.3553,"pD":0.3421,"sc":52.0},"ssp585_2050":{"lo":0.09,"md":0.24,"hi":0.42,"df":0.103,"pS":0.4243,"pD":0.3158,"sc":51.3},"ssp585_2100":{"lo":0.4,"md":0.75,"hi":1.32,"df":0.614,"pS":0.2862,"pD":0.2895,"sc":44.1}}},{"i":"JAM","n":"Jamaica","k":22,"dk":true,"sh":9.15,"pp":256568,"A":0.326,"P":49.0,"M":0.211,"g":11399,"ge":0.19,"pA":0.8224,"pE":0.648,"pV":0.5691,"s":{"ssp245_2050":{"lo":0.07,"md":0.23,"hi":0.43,"df":0.024,"pS":0.8388,"pD":0.2434,"sc":91.4},"ssp245_2100":{"lo":0.22,"md":0.62,"hi":1.17,"df":0.411,"pS":0.8421,"pD":0.3289,"sc":92.1},"ssp585_2050":{"lo":0.09,"md":0.26,"hi":0.47,"df":0.048,"pS":0.7763,"pD":0.2368,"sc":88.8},"ssp585_2100":{"lo":0.39,"md":0.82,"hi":1.48,"df":0.611,"pS":0.7533,"pD":0.2829,"sc":89.5}}},{"i":"JPN","n":"Japan","k":533,"dk":true,"sh":12.44,"pp":15819626,"A":0.212,"P":71.4,"M":0.216,"g":47387,"ge":2.07,"pA":0.7039,"pE":0.8882,"pV":0.1217,"s":{"ssp245_2050":{"lo":0.08,"md":0.23,"hi":0.43,"df":-0.004,"pS":0.6579,"pD":0.2237,"sc":63.2},"ssp245_2100":{"lo":0.23,"md":0.61,"hi":1.17,"df":0.371,"pS":0.7895,"pD":0.25,"sc":66.4},"ssp585_2050":{"lo":0.1,"md":0.26,"hi":0.48,"df":0.031,"pS":0.7928,"pD":0.2237,"sc":65.8},"ssp585_2100":{"lo":0.44,"md":0.87,"hi":1.52,"df":0.628,"pS":0.9375,"pD":0.3158,"sc":73.0}}},{"i":"KEN","n":"Kenya","k":16,"dk":true,"sh":0.41,"pp":192928,"A":0.121,"P":2.1,"M":0.043,"g":5692,"ge":-0.19,"pA":0.4934,"pE":0.273,"pV":0.7072,"s":{"ssp245_2050":{"lo":0.11,"md":0.22,"hi":0.37,"df":0.175,"pS":0.5263,"pD":0.5921,"sc":55.3},"ssp245_2100":{"lo":0.29,"md":0.58,"hi":1.04,"df":0.535,"pS":0.5395,"pD":0.5724,"sc":58.6},"ssp585_2050":{"lo":0.13,"md":0.24,"hi":0.41,"df":0.201,"pS":0.5066,"pD":0.6118,"sc":55.9},"ssp585_2100":{"lo":0.47,"md":0.8,"hi":1.37,"df":0.757,"pS":0.5888,"pD":0.6382,"sc":59.9}}},{"i":"KHM","n":"Cambodia","k":17,"dk":true,"sh":2.0,"pp":313200,"A":0.193,"P":2.8,"M":0.064,"g":6695,"ge":-0.4,"pA":0.6776,"pE":0.4243,"pV":0.7434,"s":{"ssp245_2050":{"lo":-0.03,"md":0.2,"hi":0.45,"df":0.135,"pS":0.3026,"pD":0.4408,"sc":67.1},"ssp245_2100":{"lo":0.05,"md":0.56,"hi":1.18,"df":0.498,"pS":0.4507,"pD":0.4868,"sc":73.0},"ssp585_2050":{"lo":-0.0,"md":0.23,"hi":0.48,"df":0.163,"pS":0.3026,"pD":0.4408,"sc":66.4},"ssp585_2100":{"lo":0.24,"md":0.78,"hi":1.49,"df":0.714,"pS":0.4572,"pD":0.4868,"sc":73.7}}},{"i":"KIR","n":"Kiribati","k":28,"dk":false,"sh":33.53,"pp":39166,"A":0.044,"P":1.0,"M":0.0,"g":3175,"ge":-0.52,"pA":0.0066,"pE":0.5921,"pV":0.8322,"s":{"ssp245_2050":{"lo":0.12,"md":0.21,"hi":0.37,"df":0.212,"pS":0.4276,"pD":0.8125,"sc":16.4},"ssp245_2100":{"lo":0.31,"md":0.59,"hi":1.1,"df":0.593,"pS":0.625,"pD":0.8487,"sc":21.7},"ssp585_2050":{"lo":0.14,"md":0.24,"hi":0.4,"df":0.238,"pS":0.4243,"pD":0.8224,"sc":17.8},"ssp585_2100":{"lo":0.42,"md":0.79,"hi":1.44,"df":0.794,"pS":0.5559,"pD":0.8092,"sc":21.1}}},{"i":"KNA","n":"St. Kitts and Nevis","k":4,"dk":false,"sh":7.45,"pp":3507,"A":0.342,"P":1.0,"M":0.0,"g":30617,"ge":0.69,"pA":0.8355,"pE":0.3553,"pV":0.3322,"s":{"ssp245_2050":{"lo":0.04,"md":0.19,"hi":0.37,"df":0.186,"pS":0.1612,"pD":0.6776,"sc":44.1},"ssp245_2100":{"lo":0.19,"md":0.53,"hi":1.05,"df":0.53,"pS":0.2368,"pD":0.5526,"sc":47.4},"ssp585_2050":{"lo":0.07,"md":0.21,"hi":0.39,"df":0.206,"pS":0.125,"pD":0.6447,"sc":38.8},"ssp585_2100":{"lo":0.35,"md":0.72,"hi":1.34,"df":0.72,"pS":0.1743,"pD":0.5164,"sc":37.5}}},{"i":"KOR","n":"South Korea","k":85,"dk":true,"sh":2.13,"pp":1088492,"A":0.267,"P":43.1,"M":0.21,"g":54029,"ge":1.4,"pA":0.75,"pE":0.5526,"pV":0.1349,"s":{"ssp245_2050":{"lo":0.08,"md":0.2,"hi":0.35,"df":-0.032,"pS":0.3191,"pD":0.2171,"sc":32.9},"ssp245_2100":{"lo":0.24,"md":0.55,"hi":1.02,"df":0.305,"pS":0.3717,"pD":0.2171,"sc":36.8},"ssp585_2050":{"lo":0.11,"md":0.24,"hi":0.4,"df":0.004,"pS":0.398,"pD":0.2171,"sc":38.2},"ssp585_2100":{"lo":0.47,"md":0.81,"hi":1.38,"df":0.566,"pS":0.6711,"pD":0.2237,"sc":48.0}}},{"i":"KWT","n":"Kuwait","k":11,"dk":true,"sh":4.76,"pp":182415,"A":0.272,"P":113.2,"M":0.322,"g":47790,"ge":0.16,"pA":0.7632,"pE":0.5066,"pV":0.3553,"s":{"ssp245_2050":{"lo":0.06,"md":0.19,"hi":0.35,"df":-0.131,"pS":0.2138,"pD":0.1645,"sc":36.2},"ssp245_2100":{"lo":0.18,"md":0.48,"hi":0.92,"df":0.158,"pS":0.1053,"pD":0.1645,"sc":23.0},"ssp585_2050":{"lo":0.09,"md":0.22,"hi":0.4,"df":-0.098,"pS":0.2434,"pD":0.1776,"sc":40.1},"ssp585_2100":{"lo":0.35,"md":0.73,"hi":1.3,"df":0.412,"pS":0.2434,"pD":0.1842,"sc":36.8}}},{"i":"LBN","n":"Lebanon","k":13,"dk":true,"sh":2.95,"pp":191166,"A":0.114,"P":215.8,"M":0.15,"g":11330,"ge":-1.15,"pA":0.4408,"pE":0.4243,"pV":0.7961,"s":{"ssp245_2050":{"lo":0.06,"md":0.22,"hi":0.4,"df":0.066,"pS":0.4901,"pD":0.2829,"sc":59.9},"ssp245_2100":{"lo":0.21,"md":0.54,"hi":1.0,"df":0.392,"pS":0.3257,"pD":0.2632,"sc":48.7},"ssp585_2050":{"lo":0.08,"md":0.25,"hi":0.45,"df":0.1,"pS":0.6184,"pD":0.3026,"sc":65.1},"ssp585_2100":{"lo":0.39,"md":0.77,"hi":1.33,"df":0.618,"pS":0.3783,"pD":0.3092,"sc":57.2}}},{"i":"LBR","n":"Liberia","k":16,"dk":true,"sh":11.73,"pp":546638,"A":0.06,"P":2.3,"M":0.021,"g":1617,"ge":-1.15,"pA":0.1184,"pE":0.7401,"pV":0.9441,"s":{"ssp245_2050":{"lo":0.1,"md":0.23,"hi":0.39,"df":0.208,"pS":0.6809,"pD":0.7961,"sc":84.9},"ssp245_2100":{"lo":0.29,"md":0.6,"hi":1.08,"df":0.581,"pS":0.7138,"pD":0.8289,"sc":86.2},"ssp585_2050":{"lo":0.13,"md":0.25,"hi":0.42,"df":0.232,"pS":0.6875,"pD":0.8026,"sc":85.5},"ssp585_2100":{"lo":0.48,"md":0.81,"hi":1.39,"df":0.793,"pS":0.6546,"pD":0.8026,"sc":84.9}}},{"i":"LBY","n":"Libya","k":47,"dk":true,"sh":6.83,"pp":446369,"A":0.179,"P":25.3,"M":0.151,"g":12477,"ge":-1.5,"pA":0.6513,"pE":0.625,"pV":0.7928,"s":{"ssp245_2050":{"lo":0.07,"md":0.22,"hi":0.41,"df":0.072,"pS":0.6447,"pD":0.3026,"sc":90.1},"ssp245_2100":{"lo":0.23,"md":0.56,"hi":1.03,"df":0.4,"pS":0.4276,"pD":0.2895,"sc":80.3},"ssp585_2050":{"lo":0.09,"md":0.25,"hi":0.44,"df":0.096,"pS":0.5757,"pD":0.2961,"sc":86.2},"ssp585_2100":{"lo":0.41,"md":0.77,"hi":1.34,"df":0.614,"pS":0.4046,"pD":0.2961,"sc":78.3}}},{"i":"LCA","n":"Saint Lucia","k":6,"dk":false,"sh":3.18,"pp":5558,"A":0.058,"P":1.0,"M":0.0,"g":23636,"ge":0.28,"pA":0.1118,"pE":0.2336,"pV":0.4227,"s":{"ssp245_2050":{"lo":0.02,"md":0.2,"hi":0.4,"df":0.196,"pS":0.2664,"pD":0.7566,"sc":14.5},"ssp245_2100":{"lo":0.14,"md":0.55,"hi":1.12,"df":0.554,"pS":0.3914,"pD":0.7039,"sc":17.1},"ssp585_2050":{"lo":0.04,"md":0.22,"hi":0.43,"df":0.216,"pS":0.1908,"pD":0.6842,"sc":11.8},"ssp585_2100":{"lo":0.3,"md":0.74,"hi":1.39,"df":0.736,"pS":0.25,"pD":0.5724,"sc":13.8}}},{"i":"LKA","n":"Sri Lanka","k":35,"dk":false,"sh":3.83,"pp":803716,"A":0.051,"P":1.0,"M":0.0,"g":13065,"ge":-0.24,"pA":0.0197,"pE":0.6053,"pV":0.6349,"s":{"ssp245_2050":{"lo":-0.03,"md":0.2,"hi":0.45,"df":0.2,"pS":0.3191,"pD":0.7763,"sc":22.4},"ssp245_2100":{"lo":0.04,"md":0.55,"hi":1.18,"df":0.554,"pS":0.3914,"pD":0.7039,"sc":23.7},"ssp585_2050":{"lo":0.0,"md":0.23,"hi":0.48,"df":0.23,"pS":0.3388,"pD":0.7895,"sc":22.4},"ssp585_2100":{"lo":0.25,"md":0.79,"hi":1.51,"df":0.792,"pS":0.5395,"pD":0.7961,"sc":30.3}}},{"i":"LTU","n":"Lithuania","k":14,"dk":true,"sh":1.54,"pp":44881,"A":0.707,"P":40.8,"M":0.701,"g":46334,"ge":1.06,"pA":0.9737,"pE":0.2237,"pV":0.2138,"s":{"ssp245_2050":{"lo":0.13,"md":0.27,"hi":0.44,"df":-0.439,"pS":0.9737,"pD":0.0395,"sc":11.2},"ssp245_2100":{"lo":0.35,"md":0.62,"hi":1.04,"df":-0.085,"pS":0.8651,"pD":0.0592,"sc":15.1},"ssp585_2050":{"lo":0.13,"md":0.28,"hi":0.47,"df":-0.423,"pS":0.9605,"pD":0.0395,"sc":13.8},"ssp585_2100":{"lo":0.46,"md":0.84,"hi":1.41,"df":0.131,"pS":0.8618,"pD":0.0592,"sc":16.4}}},{"i":"LVA","n":"Latvia","k":71,"dk":true,"sh":10.23,"pp":202220,"A":0.58,"P":41.0,"M":0.589,"g":37278,"ge":0.79,"pA":0.9408,"pE":0.6382,"pV":0.2862,"s":{"ssp245_2050":{"lo":0.09,"md":0.23,"hi":0.4,"df":-0.365,"pS":0.6809,"pD":0.0461,"sc":42.8},"ssp245_2100":{"lo":0.26,"md":0.54,"hi":0.97,"df":-0.065,"pS":0.2829,"pD":0.0658,"sc":32.9},"ssp585_2050":{"lo":0.09,"md":0.24,"hi":0.43,"df":-0.35,"pS":0.5066,"pD":0.0461,"sc":37.5},"ssp585_2100":{"lo":0.37,"md":0.75,"hi":1.32,"df":0.151,"pS":0.3026,"pD":0.0724,"sc":32.9}}},{"i":"MAC","n":"Macao","k":1,"dk":false,"sh":17.23,"pp":110767,"A":0.914,"P":1.0,"M":0.0,"g":104815,"ge":0.97,"pA":0.9868,"pE":0.6086,"pV":0.1184,"s":{"ssp245_2050":{"lo":0.08,"md":0.17,"hi":0.31,"df":0.17,"pS":0.0691,"pD":0.5658,"sc":28.9},"ssp245_2100":{"lo":0.25,"md":0.5,"hi":0.95,"df":0.5,"pS":0.1776,"pD":0.4934,"sc":44.7},"ssp585_2050":{"lo":0.11,"md":0.2,"hi":0.34,"df":0.198,"pS":0.0855,"pD":0.5724,"sc":32.9},"ssp585_2100":{"lo":0.44,"md":0.72,"hi":1.26,"df":0.719,"pS":0.1645,"pD":0.5066,"sc":40.8}}},{"i":"MAR","n":"Morocco","k":65,"dk":true,"sh":1.45,"pp":500863,"A":0.182,"P":8.3,"M":0.1,"g":8915,"ge":0.18,"pA":0.6645,"pE":0.4178,"pV":0.5888,"s":{"ssp245_2050":{"lo":0.09,"md":0.23,"hi":0.4,"df":0.127,"pS":0.6645,"pD":0.4211,"sc":75.7},"ssp245_2100":{"lo":0.27,"md":0.58,"hi":1.06,"df":0.48,"pS":0.5592,"pD":0.4539,"sc":69.7},"ssp585_2050":{"lo":0.11,"md":0.25,"hi":0.43,"df":0.151,"pS":0.6349,"pD":0.4211,"sc":75.0},"ssp585_2100":{"lo":0.45,"md":0.79,"hi":1.37,"df":0.688,"pS":0.5329,"pD":0.4408,"sc":69.1}}},{"i":"MDG","n":"Madagascar","k":169,"dk":true,"sh":4.29,"pp":1091977,"A":0.123,"P":2.0,"M":0.038,"g":1630,"ge":-0.84,"pA":0.5066,"pE":0.6579,"pV":0.9079,"s":{"ssp245_2050":{"lo":0.09,"md":0.21,"hi":0.37,"df":0.175,"pS":0.4276,"pD":0.5987,"sc":94.7},"ssp245_2100":{"lo":0.26,"md":0.58,"hi":1.07,"df":0.543,"pS":0.5395,"pD":0.6316,"sc":96.1},"ssp585_2050":{"lo":0.11,"md":0.24,"hi":0.41,"df":0.203,"pS":0.4704,"pD":0.625,"sc":95.4},"ssp585_2100":{"lo":0.44,"md":0.79,"hi":1.37,"df":0.753,"pS":0.5461,"pD":0.6184,"sc":95.4}}},{"i":"MDV","n":"Maldives","k":10,"dk":false,"sh":49.17,"pp":210527,"A":0.056,"P":1.0,"M":0.0,"g":22333,"ge":-0.24,"pA":0.0658,"pE":0.7401,"pV":0.5559,"s":{"ssp245_2050":{"lo":0.1,"md":0.22,"hi":0.39,"df":0.222,"pS":0.5987,"pD":0.8849,"sc":63.8},"ssp245_2100":{"lo":0.28,"md":0.59,"hi":1.08,"df":0.595,"pS":0.6513,"pD":0.8618,"sc":64.5},"ssp585_2050":{"lo":0.13,"md":0.25,"hi":0.43,"df":0.253,"pS":0.6875,"pD":0.9145,"sc":67.1},"ssp585_2100":{"lo":0.49,"md":0.83,"hi":1.44,"df":0.835,"pS":0.8388,"pD":0.9178,"sc":67.1}}},{"i":"MEX","n":"Mexico","k":447,"dk":true,"sh":1.05,"pp":1272602,"A":0.1,"P":17.0,"M":0.084,"g":21865,"ge":-0.19,"pA":0.375,"pE":0.4836,"pV":0.5395,"s":{"ssp245_2050":{"lo":0.13,"md":0.24,"hi":0.39,"df":0.152,"pS":0.852,"pD":0.4934,"sc":77.0},"ssp245_2100":{"lo":0.34,"md":0.63,"hi":1.11,"df":0.542,"pS":0.8947,"pD":0.625,"sc":81.6},"ssp585_2050":{"lo":0.15,"md":0.27,"hi":0.43,"df":0.18,"pS":0.8454,"pD":0.5066,"sc":78.3},"ssp585_2100":{"lo":0.5,"md":0.82,"hi":1.42,"df":0.738,"pS":0.7401,"pD":0.5855,"sc":74.3}}},{"i":"MHL","n":"Marshall Is.","k":7,"dk":false,"sh":67.97,"pp":33171,"A":0.064,"P":1.0,"M":0.0,"g":6775,"ge":-0.36,"pA":0.1579,"pE":0.5921,"pV":0.727,"s":{"ssp245_2050":{"lo":0.16,"md":0.24,"hi":0.39,"df":0.244,"pS":0.8947,"pD":0.9572,"sc":85.5},"ssp245_2100":{"lo":0.39,"md":0.67,"hi":1.17,"df":0.67,"pS":0.9737,"pD":0.9737,"sc":88.2},"ssp585_2050":{"lo":0.18,"md":0.28,"hi":0.44,"df":0.275,"pS":0.9342,"pD":0.9572,"sc":88.2},"ssp585_2100":{"lo":0.58,"md":0.9,"hi":1.53,"df":0.903,"pS":0.9737,"pD":0.9737,"sc":86.8}}},{"i":"MLT","n":"Malta","k":19,"dk":false,"sh":2.38,"pp":10559,"A":0.103,"P":1.0,"M":0.0,"g":60460,"ge":0.7,"pA":0.3947,"pE":0.227,"pV":0.2105,"s":{"ssp245_2050":{"lo":0.07,"md":0.2,"hi":0.37,"df":0.202,"pS":0.3388,"pD":0.7829,"sc":21.7},"ssp245_2100":{"lo":0.22,"md":0.52,"hi":0.98,"df":0.519,"pS":0.2303,"pD":0.5263,"sc":14.5},"ssp585_2050":{"lo":0.09,"md":0.23,"hi":0.4,"df":0.228,"pS":0.3026,"pD":0.7763,"sc":21.1},"ssp585_2100":{"lo":0.41,"md":0.73,"hi":1.28,"df":0.73,"pS":0.2105,"pD":0.5461,"sc":15.8}}},{"i":"MMR","n":"Myanmar","k":131,"dk":true,"sh":6.81,"pp":3480053,"A":0.165,"P":2.5,"M":0.047,"g":5364,"ge":-1.64,"pA":0.6118,"pE":0.7697,"pV":0.8947,"s":{"ssp245_2050":{"lo":-0.04,"md":0.18,"hi":0.44,"df":0.137,"pS":0.1513,"pD":0.4474,"sc":79.6},"ssp245_2100":{"lo":0.02,"md":0.54,"hi":1.16,"df":0.482,"pS":0.2829,"pD":0.4671,"sc":90.1},"ssp585_2050":{"lo":-0.01,"md":0.21,"hi":0.47,"df":0.165,"pS":0.1743,"pD":0.4539,"sc":83.6},"ssp585_2100":{"lo":0.21,"md":0.76,"hi":1.46,"df":0.703,"pS":0.3158,"pD":0.4737,"sc":92.1}}},{"i":"MNE","n":"Montenegro","k":12,"dk":false,"sh":4.41,"pp":27524,"A":0.16,"P":1.0,"M":0.0,"g":27243,"ge":0.5,"pA":0.5921,"pE":0.3487,"pV":0.3717,"s":{"ssp245_2050":{"lo":0.1,"md":0.22,"hi":0.39,"df":0.222,"pS":0.5987,"pD":0.8849,"sc":69.1},"ssp245_2100":{"lo":0.28,"md":0.57,"hi":1.0,"df":0.566,"pS":0.4638,"pD":0.7895,"sc":62.5},"ssp585_2050":{"lo":0.12,"md":0.25,"hi":0.42,"df":0.249,"pS":0.5954,"pD":0.8783,"sc":69.1},"ssp585_2100":{"lo":0.44,"md":0.76,"hi":1.3,"df":0.764,"pS":0.3454,"pD":0.6645,"sc":52.0}}},{"i":"MOZ","n":"Mozambique","k":114,"dk":true,"sh":2.8,"pp":743276,"A":0.125,"P":2.1,"M":0.044,"g":1513,"ge":-0.74,"pA":0.5164,"pE":0.5559,"pV":0.898,"s":{"ssp245_2050":{"lo":0.1,"md":0.22,"hi":0.37,"df":0.176,"pS":0.5263,"pD":0.6118,"sc":93.4},"ssp245_2100":{"lo":0.28,"md":0.59,"hi":1.06,"df":0.552,"pS":0.6118,"pD":0.6842,"sc":94.1},"ssp585_2050":{"lo":0.13,"md":0.25,"hi":0.41,"df":0.205,"pS":0.5757,"pD":0.6382,"sc":93.4},"ssp585_2100":{"lo":0.48,"md":0.81,"hi":1.38,"df":0.769,"pS":0.6382,"pD":0.7039,"sc":94.7}}},{"i":"MRT","n":"Mauritania","k":25,"dk":true,"sh":21.0,"pp":833041,"A":0.08,"P":2.0,"M":0.022,"g":6276,"ge":-0.88,"pA":0.2829,"pE":0.8355,"pV":0.8257,"s":{"ssp245_2050":{"lo":0.1,"md":0.22,"hi":0.38,"df":0.196,"pS":0.5263,"pD":0.7434,"sc":97.4},"ssp245_2100":{"lo":0.27,"md":0.57,"hi":1.05,"df":0.554,"pS":0.5,"pD":0.6908,"sc":92.8},"ssp585_2050":{"lo":0.12,"md":0.24,"hi":0.41,"df":0.222,"pS":0.5066,"pD":0.7434,"sc":97.4},"ssp585_2100":{"lo":0.45,"md":0.78,"hi":1.35,"df":0.756,"pS":0.4375,"pD":0.6316,"sc":90.1}}},{"i":"MUS","n":"Mauritius","k":21,"dk":false,"sh":1.71,"pp":21532,"A":0.161,"P":1.0,"M":0.0,"g":26471,"ge":0.91,"pA":0.6053,"pE":0.1809,"pV":0.3158,"s":{"ssp245_2050":{"lo":0.11,"md":0.18,"hi":0.32,"df":0.18,"pS":0.1283,"pD":0.6645,"sc":15.8},"ssp245_2100":{"lo":0.29,"md":0.53,"hi":0.99,"df":0.532,"pS":0.2599,"pD":0.5592,"sc":19.7},"ssp585_2050":{"lo":0.13,"md":0.21,"hi":0.36,"df":0.209,"pS":0.1382,"pD":0.6645,"sc":15.1},"ssp585_2100":{"lo":0.45,"md":0.72,"hi":1.29,"df":0.72,"pS":0.1743,"pD":0.5164,"sc":17.1}}},{"i":"MYS","n":"Malaysia","k":162,"dk":true,"sh":10.13,"pp":3162605,"A":0.102,"P":43.8,"M":0.119,"g":32858,"ge":0.87,"pA":0.3882,"pE":0.8322,"pV":0.2895,"s":{"ssp245_2050":{"lo":0.1,"md":0.19,"hi":0.34,"df":0.064,"pS":0.2039,"pD":0.2763,"sc":46.1},"ssp245_2100":{"lo":0.29,"md":0.55,"hi":1.01,"df":0.423,"pS":0.3618,"pD":0.3618,"sc":63.2},"ssp585_2050":{"lo":0.12,"md":0.22,"hi":0.38,"df":0.092,"pS":0.2007,"pD":0.2829,"sc":46.7},"ssp585_2100":{"lo":0.45,"md":0.76,"hi":1.34,"df":0.635,"pS":0.3355,"pD":0.3289,"sc":58.6}}},{"i":"NAM","n":"Namibia","k":54,"dk":true,"sh":0.19,"pp":4459,"A":0.087,"P":15.8,"M":0.077,"g":10126,"ge":0.18,"pA":0.3289,"pE":0.0263,"pV":0.5822,"s":{"ssp245_2050":{"lo":0.11,"md":0.23,"hi":0.39,"df":0.158,"pS":0.7533,"pD":0.5132,"sc":3.3},"ssp245_2100":{"lo":0.3,"md":0.61,"hi":1.07,"df":0.537,"pS":0.7961,"pD":0.5855,"sc":5.3},"ssp585_2050":{"lo":0.14,"md":0.26,"hi":0.43,"df":0.189,"pS":0.8224,"pD":0.5197,"sc":3.3},"ssp585_2100":{"lo":0.52,"md":0.84,"hi":1.39,"df":0.773,"pS":0.875,"pD":0.7237,"sc":7.9}}},{"i":"NGA","n":"Nigeria","k":35,"dk":true,"sh":3.53,"pp":6722634,"A":0.065,"P":6.1,"M":0.041,"g":7843,"ge":-0.96,"pA":0.1776,"pE":0.6809,"pV":0.8026,"s":{"ssp245_2050":{"lo":0.11,"md":0.23,"hi":0.4,"df":0.194,"pS":0.8224,"pD":0.7368,"sc":90.8},"ssp245_2100":{"lo":0.29,"md":0.6,"hi":1.07,"df":0.565,"pS":0.7336,"pD":0.7829,"sc":87.5},"ssp585_2050":{"lo":0.14,"md":0.26,"hi":0.43,"df":0.225,"pS":0.8224,"pD":0.7697,"sc":92.1},"ssp585_2100":{"lo":0.5,"md":0.84,"hi":1.4,"df":0.797,"pS":0.852,"pD":0.8224,"sc":90.8}}},{"i":"NIC","n":"Nicaragua","k":31,"dk":true,"sh":1.8,"pp":110503,"A":0.086,"P":6.2,"M":0.048,"g":7497,"ge":-1.04,"pA":0.3158,"pE":0.2895,"pV":0.8125,"s":{"ssp245_2050":{"lo":0.13,"md":0.25,"hi":0.41,"df":0.197,"pS":0.9079,"pD":0.7632,"sc":70.4},"ssp245_2100":{"lo":0.31,"md":0.62,"hi":1.11,"df":0.576,"pS":0.8849,"pD":0.8158,"sc":67.8},"ssp585_2050":{"lo":0.15,"md":0.27,"hi":0.45,"df":0.223,"pS":0.9079,"pD":0.7632,"sc":71.7},"ssp585_2100":{"lo":0.5,"md":0.84,"hi":1.43,"df":0.794,"pS":0.8684,"pD":0.8158,"sc":66.4}}},{"i":"NLD","n":"Netherlands","k":94,"dk":true,"sh":53.69,"pp":9094722,"A":0.643,"P":1000.0,"M":1.031,"g":70199,"ge":1.77,"pA":0.9539,"pE":0.9507,"pV":0.0658,"s":{"ssp245_2050":{"lo":0.1,"md":0.24,"hi":0.42,"df":-0.795,"pS":0.8947,"pD":0.0066,"sc":10.5},"ssp245_2100":{"lo":0.3,"md":0.59,"hi":1.04,"df":-0.455,"pS":0.6349,"pD":0.0066,"sc":10.5},"ssp585_2050":{"lo":0.11,"md":0.27,"hi":0.46,"df":-0.774,"pS":0.8454,"pD":0.0066,"sc":10.5},"ssp585_2100":{"lo":0.43,"md":0.8,"hi":1.38,"df":-0.249,"pS":0.5888,"pD":0.0132,"sc":15.1}}},{"i":"NOR","n":"Norway","k":908,"dk":true,"sh":7.15,"pp":371025,"A":0.277,"P":39.2,"M":0.286,"g":94365,"ge":1.84,"pA":0.7697,"pE":0.6217,"pV":0.0329,"s":{"ssp245_2050":{"lo":-0.05,"md":0.13,"hi":0.35,"df":-0.137,"pS":0.0395,"pD":0.1579,"sc":4.6},"ssp245_2100":{"lo":-0.01,"md":0.31,"hi":0.79,"df":0.047,"pS":0.0329,"pD":0.0855,"sc":2.6},"ssp585_2050":{"lo":-0.04,"md":0.14,"hi":0.36,"df":-0.122,"pS":0.0395,"pD":0.1579,"sc":4.6},"ssp585_2100":{"lo":0.11,"md":0.48,"hi":1.07,"df":0.21,"pS":0.0263,"pD":0.0789,"sc":2.6}}},{"i":"NRU","n":"Nauru","k":1,"dk":false,"sh":16.56,"pp":1814,"A":0.07,"P":1.0,"M":0.0,"g":11859,"ge":-0.07,"pA":0.2105,"pE":0.4276,"pV":0.6118,"s":{"ssp245_2050":{"lo":0.13,"md":0.22,"hi":0.37,"df":0.222,"pS":0.5987,"pD":0.8849,"sc":67.8},"ssp245_2100":{"lo":0.36,"md":0.62,"hi":1.11,"df":0.623,"pS":0.875,"pD":0.9276,"sc":71.1},"ssp585_2050":{"lo":0.15,"md":0.25,"hi":0.41,"df":0.246,"pS":0.523,"pD":0.8553,"sc":62.5},"ssp585_2100":{"lo":0.46,"md":0.82,"hi":1.46,"df":0.824,"pS":0.7533,"pD":0.8816,"sc":67.8}}},{"i":"NZL","n":"New Zealand","k":394,"dk":true,"sh":3.29,"pp":151548,"A":0.179,"P":40.1,"M":0.18,"g":49593,"ge":1.84,"pA":0.6579,"pE":0.4211,"pV":0.1151,"s":{"ssp245_2050":{"lo":0.13,"md":0.22,"hi":0.35,"df":0.042,"pS":0.5987,"pD":0.2566,"sc":32.2},"ssp245_2100":{"lo":0.35,"md":0.57,"hi":0.99,"df":0.396,"pS":0.4934,"pD":0.2697,"sc":29.6},"ssp585_2050":{"lo":0.17,"md":0.26,"hi":0.39,"df":0.076,"pS":0.7237,"pD":0.2566,"sc":36.8},"ssp585_2100":{"lo":0.56,"md":0.83,"hi":1.34,"df":0.652,"pS":0.7961,"pD":0.3882,"sc":45.4}}},{"i":"OMN","n":"Oman","k":61,"dk":true,"sh":6.84,"pp":286436,"A":0.086,"P":58.7,"M":0.104,"g":37794,"ge":0.45,"pA":0.3092,"pE":0.6086,"pV":0.3322,"s":{"ssp245_2050":{"lo":0.08,"md":0.19,"hi":0.35,"df":0.087,"pS":0.2434,"pD":0.3224,"sc":40.8},"ssp245_2100":{"lo":0.22,"md":0.51,"hi":0.96,"df":0.399,"pS":0.2204,"pD":0.2763,"sc":35.5},"ssp585_2050":{"lo":0.1,"md":0.22,"hi":0.39,"df":0.117,"pS":0.2434,"pD":0.3289,"sc":40.8},"ssp585_2100":{"lo":0.41,"md":0.75,"hi":1.31,"df":0.641,"pS":0.2697,"pD":0.3487,"sc":40.1}}},{"i":"PAK","n":"Pakistan","k":39,"dk":true,"sh":0.45,"pp":975226,"A":0.142,"P":6.2,"M":0.068,"g":5419,"ge":-0.54,"pA":0.5658,"pE":0.4276,"pV":0.7862,"s":{"ssp245_2050":{"lo":0.07,"md":0.18,"hi":0.34,"df":0.117,"pS":0.1382,"pD":0.4013,"sc":46.7},"ssp245_2100":{"lo":0.2,"md":0.48,"hi":0.92,"df":0.407,"pS":0.0921,"pD":0.3224,"sc":36.2},"ssp585_2050":{"lo":0.09,"md":0.21,"hi":0.37,"df":0.146,"pS":0.1513,"pD":0.3947,"sc":48.0},"ssp585_2100":{"lo":0.37,"md":0.72,"hi":1.27,"df":0.651,"pS":0.1842,"pD":0.3816,"sc":51.3}}},{"i":"PAN","n":"Panama","k":83,"dk":true,"sh":6.0,"pp":237787,"A":0.079,"P":15.9,"M":0.082,"g":35873,"ge":0.25,"pA":0.2763,"pE":0.5691,"pV":0.3849,"s":{"ssp245_2050":{"lo":0.14,"md":0.23,"hi":0.37,"df":0.13,"pS":0.7533,"pD":0.4342,"sc":65.8},"ssp245_2100":{"lo":0.33,"md":0.6,"hi":1.06,"df":0.497,"pS":0.7336,"pD":0.4803,"sc":65.1},"ssp585_2050":{"lo":0.17,"md":0.26,"hi":0.41,"df":0.158,"pS":0.7566,"pD":0.4276,"sc":63.8},"ssp585_2100":{"lo":0.52,"md":0.81,"hi":1.38,"df":0.707,"pS":0.6711,"pD":0.4803,"sc":61.8}}},{"i":"PER","n":"Peru","k":100,"dk":true,"sh":0.66,"pp":201361,"A":0.062,"P":15.9,"M":0.056,"g":15342,"ge":-0.15,"pA":0.1382,"pE":0.2895,"pV":0.5757,"s":{"ssp245_2050":{"lo":0.08,"md":0.17,"hi":0.31,"df":0.115,"pS":0.0691,"pD":0.3947,"sc":9.2},"ssp245_2100":{"lo":0.23,"md":0.49,"hi":0.94,"df":0.44,"pS":0.1316,"pD":0.3882,"sc":13.2},"ssp585_2050":{"lo":0.11,"md":0.2,"hi":0.35,"df":0.148,"pS":0.1086,"pD":0.4079,"sc":9.9},"ssp585_2100":{"lo":0.41,"md":0.71,"hi":1.25,"df":0.656,"pS":0.1382,"pD":0.3947,"sc":12.5}}},{"i":"PHL","n":"Philippines","k":602,"dk":true,"sh":10.52,"pp":11083556,"A":0.112,"P":7.8,"M":0.075,"g":9899,"ge":0.08,"pA":0.4342,"pE":0.8586,"pV":0.602,"s":{"ssp245_2050":{"lo":0.12,"md":0.22,"hi":0.39,"df":0.158,"pS":0.5987,"pD":0.5197,"sc":96.1},"ssp245_2100":{"lo":0.36,"md":0.63,"hi":1.13,"df":0.558,"pS":0.9145,"pD":0.75,"sc":98.0},"ssp585_2050":{"lo":0.15,"md":0.25,"hi":0.42,"df":0.186,"pS":0.6053,"pD":0.5132,"sc":96.1},"ssp585_2100":{"lo":0.51,"md":0.83,"hi":1.45,"df":0.767,"pS":0.8224,"pD":0.6908,"sc":98.0}}},{"i":"PLW","n":"Palau","k":23,"dk":false,"sh":12.29,"pp":2183,"A":0.055,"P":1.0,"M":0.0,"g":16487,"ge":-0.05,"pA":0.0592,"pE":0.4112,"pV":0.5493,"s":{"ssp245_2050":{"lo":0.11,"md":0.21,"hi":0.37,"df":0.212,"pS":0.4276,"pD":0.8125,"sc":30.3},"ssp245_2100":{"lo":0.31,"md":0.6,"hi":1.09,"df":0.605,"pS":0.7467,"pD":0.8783,"sc":43.4},"ssp585_2050":{"lo":0.14,"md":0.24,"hi":0.4,"df":0.24,"pS":0.4507,"pD":0.8322,"sc":31.6},"ssp585_2100":{"lo":0.49,"md":0.83,"hi":1.44,"df":0.829,"pS":0.7829,"pD":0.898,"sc":42.1}}},{"i":"PNG","n":"Papua New Guinea","k":217,"dk":true,"sh":7.56,"pp":661052,"A":0.057,"P":6.1,"M":0.038,"g":4206,"ge":-0.77,"pA":0.0855,"pE":0.7105,"pV":0.8454,"s":{"ssp245_2050":{"lo":0.09,"md":0.19,"hi":0.34,"df":0.15,"pS":0.1875,"pD":0.4868,"sc":42.1},"ssp245_2100":{"lo":0.24,"md":0.55,"hi":1.04,"df":0.511,"pS":0.3487,"pD":0.5066,"sc":53.9},"ssp585_2050":{"lo":0.1,"md":0.21,"hi":0.38,"df":0.172,"pS":0.1447,"pD":0.4671,"sc":35.5},"ssp585_2100":{"lo":0.4,"md":0.76,"hi":1.38,"df":0.722,"pS":0.3224,"pD":0.5329,"sc":52.6}}},{"i":"POL","n":"Poland","k":84,"dk":true,"sh":1.59,"pp":602382,"A":0.305,"P":48.2,"M":0.373,"g":43673,"ge":0.72,"pA":0.7961,"pE":0.4539,"pV":0.2632,"s":{"ssp245_2050":{"lo":0.12,"md":0.25,"hi":0.43,"df":-0.115,"pS":0.9539,"pD":0.1776,"sc":54.6},"ssp245_2100":{"lo":0.33,"md":0.59,"hi":1.02,"df":0.228,"pS":0.6447,"pD":0.2039,"sc":49.3},"ssp585_2050":{"lo":0.11,"md":0.27,"hi":0.47,"df":-0.099,"pS":0.8914,"pD":0.1711,"sc":50.7},"ssp585_2100":{"lo":0.43,"md":0.81,"hi":1.38,"df":0.442,"pS":0.6316,"pD":0.1974,"sc":50.0}}},{"i":"PRI","n":"Puerto Rico","k":41,"dk":true,"sh":8.06,"pp":284834,"A":0.407,"P":249.9,"M":0.53,"g":42838,"ge":-0.37,"pA":0.8882,"pE":0.6349,"pV":0.4901,"s":{"ssp245_2050":{"lo":0.13,"md":0.23,"hi":0.39,"df":-0.292,"pS":0.7862,"pD":0.0658,"sc":60.5},"ssp245_2100":{"lo":0.36,"md":0.62,"hi":1.09,"df":0.105,"pS":0.8849,"pD":0.1184,"sc":70.4},"ssp585_2050":{"lo":0.15,"md":0.25,"hi":0.41,"df":-0.272,"pS":0.6579,"pD":0.0658,"sc":55.3},"ssp585_2100":{"lo":0.51,"md":0.81,"hi":1.41,"df":0.297,"pS":0.6546,"pD":0.125,"sc":65.8}}},{"i":"PRT","n":"Portugal","k":155,"dk":true,"sh":1.29,"pp":133609,"A":0.21,"P":60.4,"M":0.222,"g":41768,"ge":0.98,"pA":0.6974,"pE":0.2796,"pV":0.2401,"s":{"ssp245_2050":{"lo":0.08,"md":0.23,"hi":0.41,"df":0.011,"pS":0.7138,"pD":0.2303,"sc":34.2},"ssp245_2100":{"lo":0.26,"md":0.58,"hi":1.06,"df":0.367,"pS":0.5789,"pD":0.2434,"sc":30.3},"ssp585_2050":{"lo":0.1,"md":0.25,"hi":0.44,"df":0.034,"pS":0.6579,"pD":0.2303,"sc":28.9},"ssp585_2100":{"lo":0.44,"md":0.79,"hi":1.36,"df":0.571,"pS":0.5197,"pD":0.2303,"sc":27.0}}},{"i":"PSE","n":"Palestine","k":1,"dk":false,"sh":0.21,"pp":8762,"A":0.112,"P":1.0,"M":0.0,"g":5562,"ge":-1.34,"pA":0.4211,"pE":0.0592,"pV":0.875,"s":{"ssp245_2050":{"lo":0.06,"md":0.21,"hi":0.4,"df":0.215,"pS":0.477,"pD":0.852,"sc":15.1},"ssp245_2100":{"lo":0.21,"md":0.54,"hi":1.01,"df":0.54,"pS":0.3092,"pD":0.602,"sc":11.2},"ssp585_2050":{"lo":0.09,"md":0.25,"hi":0.44,"df":0.25,"pS":0.6184,"pD":0.8882,"sc":18.4},"ssp585_2100":{"lo":0.39,"md":0.77,"hi":1.34,"df":0.77,"pS":0.3947,"pD":0.7171,"sc":13.2}}},{"i":"QAT","n":"Qatar","k":17,"dk":true,"sh":6.75,"pp":158235,"A":0.153,"P":44.5,"M":0.156,"g":116159,"ge":0.98,"pA":0.5855,"pE":0.5263,"pV":0.1086,"s":{"ssp245_2050":{"lo":0.07,"md":0.19,"hi":0.35,"df":0.038,"pS":0.2434,"pD":0.25,"sc":21.1},"ssp245_2100":{"lo":0.2,"md":0.5,"hi":0.94,"df":0.342,"pS":0.1612,"pD":0.2303,"sc":16.4},"ssp585_2050":{"lo":0.09,"md":0.23,"hi":0.4,"df":0.072,"pS":0.3026,"pD":0.25,"sc":24.3},"ssp585_2100":{"lo":0.37,"md":0.75,"hi":1.32,"df":0.595,"pS":0.3026,"pD":0.2368,"sc":23.7}}},{"i":"ROU","n":"Romania","k":23,"dk":false,"sh":0.33,"pp":65061,"A":0.168,"P":1.0,"M":0.0,"g":40117,"ge":0.4,"pA":0.6316,"pE":0.1645,"pV":0.3355,"s":{"ssp245_2050":{"lo":0.02,"md":0.18,"hi":0.37,"df":0.179,"pS":0.1184,"pD":0.6579,"sc":13.8},"ssp245_2100":{"lo":-0.02,"md":0.46,"hi":1.04,"df":0.455,"pS":0.0724,"pD":0.4079,"sc":8.6},"ssp585_2050":{"lo":0.06,"md":0.2,"hi":0.4,"df":0.204,"pS":0.1086,"pD":0.6316,"sc":13.2},"ssp585_2100":{"lo":0.33,"md":0.64,"hi":1.19,"df":0.638,"pS":0.0658,"pD":0.3421,"sc":8.6}}},{"i":"RUS","n":"Russia","k":1296,"dk":true,"sh":0.96,"pp":1393643,"A":0.408,"P":39.1,"M":0.399,"g":39881,"ge":-0.36,"pA":0.8947,"pE":0.4836,"pV":0.5066,"s":{"ssp245_2050":{"lo":0.0,"md":0.19,"hi":0.43,"df":-0.189,"pS":0.1711,"pD":0.1184,"sc":33.6},"ssp245_2100":{"lo":0.02,"md":0.51,"hi":1.07,"df":0.121,"pS":0.1941,"pD":0.1447,"sc":41.4},"ssp585_2050":{"lo":0.01,"md":0.21,"hi":0.46,"df":-0.169,"pS":0.1743,"pD":0.1184,"sc":34.2},"ssp585_2100":{"lo":0.24,"md":0.72,"hi":1.38,"df":0.341,"pS":0.1908,"pD":0.1447,"sc":34.9}}},{"i":"SAU","n":"Saudi Arabia","k":91,"dk":true,"sh":3.21,"pp":956514,"A":0.115,"P":42.6,"M":0.111,"g":64482,"ge":0.65,"pA":0.4474,"pE":0.5921,"pV":0.2007,"s":{"ssp245_2050":{"lo":0.08,"md":0.2,"hi":0.35,"df":0.09,"pS":0.2664,"pD":0.3289,"sc":37.5},"ssp245_2100":{"lo":0.22,"md":0.51,"hi":0.95,"df":0.407,"pS":0.2039,"pD":0.3158,"sc":32.2},"ssp585_2050":{"lo":0.1,"md":0.23,"hi":0.4,"df":0.121,"pS":0.3026,"pD":0.3421,"sc":42.1},"ssp585_2100":{"lo":0.4,"md":0.75,"hi":1.31,"df":0.643,"pS":0.2862,"pD":0.3553,"sc":38.2}}},{"i":"SDN","n":"Sudan","k":16,"dk":true,"sh":0.51,"pp":203581,"A":0.084,"P":6.1,"M":0.043,"g":2181,"ge":-1.9,"pA":0.2961,"pE":0.2928,"pV":0.9704,"s":{"ssp245_2050":{"lo":0.09,"md":0.2,"hi":0.36,"df":0.161,"pS":0.3553,"pD":0.5263,"sc":47.4},"ssp245_2100":{"lo":0.24,"md":0.53,"hi":0.97,"df":0.488,"pS":0.2467,"pD":0.4737,"sc":40.1},"ssp585_2050":{"lo":0.11,"md":0.24,"hi":0.4,"df":0.192,"pS":0.398,"pD":0.5395,"sc":48.7},"ssp585_2100":{"lo":0.42,"md":0.77,"hi":1.31,"df":0.723,"pS":0.3651,"pD":0.5395,"sc":48.7}}},{"i":"SEN","n":"Senegal","k":20,"dk":true,"sh":7.03,"pp":1025240,"A":0.067,"P":6.1,"M":0.043,"g":4305,"ge":0.24,"pA":0.1908,"pE":0.727,"pV":0.6546,"s":{"ssp245_2050":{"lo":0.1,"md":0.22,"hi":0.38,"df":0.176,"pS":0.5625,"pD":0.6053,"sc":80.3},"ssp245_2100":{"lo":0.28,"md":0.59,"hi":1.06,"df":0.541,"pS":0.5855,"pD":0.6184,"sc":78.3},"ssp585_2050":{"lo":0.13,"md":0.25,"hi":0.41,"df":0.201,"pS":0.5329,"pD":0.6053,"sc":80.3},"ssp585_2100":{"lo":0.46,"md":0.79,"hi":1.37,"df":0.746,"pS":0.5197,"pD":0.5987,"sc":75.0}}},{"i":"SGP","n":"Singapore","k":5,"dk":true,"sh":0.66,"pp":36712,"A":0.233,"P":885.3,"M":0.402,"g":130297,"ge":2.11,"pA":0.7368,"pE":0.1579,"pV":0.0066,"s":{"ssp245_2050":{"lo":0.07,"md":0.19,"hi":0.36,"df":-0.211,"pS":0.2138,"pD":0.1053,"sc":0.7},"ssp245_2100":{"lo":0.24,"md":0.54,"hi":1.03,"df":0.142,"pS":0.3355,"pD":0.1513,"sc":1.3},"ssp585_2050":{"lo":0.1,"md":0.22,"hi":0.39,"df":-0.183,"pS":0.2105,"pD":0.1118,"sc":0.7},"ssp585_2100":{"lo":0.43,"md":0.76,"hi":1.35,"df":0.362,"pS":0.3454,"pD":0.1711,"sc":1.3}}},{"i":"SLB","n":"Solomon Is.","k":96,"dk":false,"sh":17.86,"pp":114224,"A":0.056,"P":1.0,"M":0.0,"g":2340,"ge":-0.92,"pA":0.0789,"pE":0.6316,"pV":0.9145,"s":{"ssp245_2050":{"lo":0.08,"md":0.19,"hi":0.36,"df":0.192,"pS":0.227,"pD":0.7171,"sc":48.0},"ssp245_2100":{"lo":0.23,"md":0.55,"hi":1.06,"df":0.554,"pS":0.3914,"pD":0.7039,"sc":57.9},"ssp585_2050":{"lo":0.09,"md":0.21,"hi":0.39,"df":0.214,"pS":0.1743,"pD":0.6711,"sc":42.8},"ssp585_2100":{"lo":0.33,"md":0.77,"hi":1.43,"df":0.766,"pS":0.3651,"pD":0.6842,"sc":56.6}}},{"i":"SLE","n":"Sierra Leone","k":19,"dk":true,"sh":3.54,"pp":248881,"A":0.078,"P":2.2,"M":0.026,"g":3035,"ge":-0.98,"pA":0.2566,"pE":0.4868,"pV":0.9079,"s":{"ssp245_2050":{"lo":0.1,"md":0.23,"hi":0.39,"df":0.199,"pS":0.6513,"pD":0.7697,"sc":83.6},"ssp245_2100":{"lo":0.29,"md":0.6,"hi":1.07,"df":0.57,"pS":0.6612,"pD":0.7961,"sc":82.9},"ssp585_2050":{"lo":0.13,"md":0.25,"hi":0.42,"df":0.222,"pS":0.5757,"pD":0.75,"sc":80.9},"ssp585_2100":{"lo":0.47,"md":0.8,"hi":1.38,"df":0.776,"pS":0.5987,"pD":0.7368,"sc":79.6}}},{"i":"SLV","n":"El Salvador","k":14,"dk":true,"sh":0.87,"pp":53650,"A":0.073,"P":7.7,"M":0.052,"g":11404,"ge":-0.27,"pA":0.2237,"pE":0.1842,"pV":0.6645,"s":{"ssp245_2050":{"lo":0.15,"md":0.22,"hi":0.36,"df":0.169,"pS":0.6349,"pD":0.5526,"sc":29.6},"ssp245_2100":{"lo":0.34,"md":0.6,"hi":1.06,"df":0.546,"pS":0.6974,"pD":0.6513,"sc":34.9},"ssp585_2050":{"lo":0.17,"md":0.25,"hi":0.4,"df":0.199,"pS":0.6875,"pD":0.5855,"sc":30.3},"ssp585_2100":{"lo":0.53,"md":0.81,"hi":1.38,"df":0.753,"pS":0.6217,"pD":0.6118,"sc":29.6}}},{"i":"SOM","n":"Somalia","k":51,"dk":true,"sh":3.52,"pp":485693,"A":0.092,"P":2.3,"M":0.03,"g":1402,"ge":-1.97,"pA":0.352,"pE":0.5296,"pV":0.9901,"s":{"ssp245_2050":{"lo":0.1,"md":0.22,"hi":0.38,"df":0.187,"pS":0.5493,"pD":0.6908,"sc":88.8},"ssp245_2100":{"lo":0.27,"md":0.58,"hi":1.05,"df":0.544,"pS":0.5132,"pD":0.6382,"sc":85.5},"ssp585_2050":{"lo":0.12,"md":0.25,"hi":0.42,"df":0.217,"pS":0.5757,"pD":0.6908,"sc":91.4},"ssp585_2100":{"lo":0.46,"md":0.81,"hi":1.39,"df":0.779,"pS":0.6447,"pD":0.7632,"sc":91.4}}},{"i":"STP","n":"S\u00e3o Tom\u00e9 and Principe","k":9,"dk":false,"sh":2.03,"pp":4064,"A":0.058,"P":1.0,"M":0.0,"g":5541,"ge":-0.73,"pA":0.0987,"pE":0.1513,"pV":0.8059,"s":{"ssp245_2050":{"lo":0.13,"md":0.25,"hi":0.42,"df":0.252,"pS":0.9474,"pD":0.9737,"sc":27.6},"ssp245_2100":{"lo":0.33,"md":0.64,"hi":1.12,"df":0.642,"pS":0.9276,"pD":0.9539,"sc":28.3},"ssp585_2050":{"lo":0.16,"md":0.29,"hi":0.46,"df":0.288,"pS":0.9737,"pD":0.9737,"sc":27.6},"ssp585_2100":{"lo":0.55,"md":0.89,"hi":1.47,"df":0.891,"pS":0.9671,"pD":0.9671,"sc":27.6}}},{"i":"SUR","n":"Suriname","k":18,"dk":true,"sh":71.28,"pp":414602,"A":0.081,"P":19.3,"M":0.078,"g":19021,"ge":-0.36,"pA":0.2895,"pE":0.7895,"pV":0.5987,"s":{"ssp245_2050":{"lo":0.11,"md":0.23,"hi":0.4,"df":0.154,"pS":0.7862,"pD":0.5,"sc":92.8},"ssp245_2100":{"lo":0.3,"md":0.61,"hi":1.08,"df":0.529,"pS":0.7763,"pD":0.5395,"sc":90.8},"ssp585_2050":{"lo":0.13,"md":0.25,"hi":0.42,"df":0.176,"pS":0.7072,"pD":0.4934,"sc":89.5},"ssp585_2100":{"lo":0.49,"md":0.81,"hi":1.39,"df":0.736,"pS":0.6711,"pD":0.5658,"sc":88.2}}},{"i":"SVN","n":"Slovenia","k":6,"dk":true,"sh":1.38,"pp":28540,"A":0.361,"P":78.1,"M":0.418,"g":47986,"ge":1.11,"pA":0.8618,"pE":0.1776,"pV":0.1908,"s":{"ssp245_2050":{"lo":0.06,"md":0.18,"hi":0.34,"df":-0.238,"pS":0.1283,"pD":0.0987,"sc":5.3},"ssp245_2100":{"lo":0.22,"md":0.48,"hi":0.91,"df":0.062,"pS":0.1053,"pD":0.0987,"sc":4.6},"ssp585_2050":{"lo":0.08,"md":0.2,"hi":0.37,"df":-0.213,"pS":0.1184,"pD":0.0987,"sc":3.9},"ssp585_2100":{"lo":0.35,"md":0.67,"hi":1.21,"df":0.248,"pS":0.0855,"pD":0.0987,"sc":5.3}}},{"i":"SWE","n":"Sweden","k":527,"dk":true,"sh":5.13,"pp":502507,"A":0.314,"P":39.3,"M":0.34,"g":62123,"ge":1.77,"pA":0.8092,"pE":0.6217,"pV":0.0855,"s":{"ssp245_2050":{"lo":-0.06,"md":0.11,"hi":0.28,"df":-0.258,"pS":0.0296,"pD":0.0855,"sc":6.6},"ssp245_2100":{"lo":-0.04,"md":0.29,"hi":0.72,"df":-0.11,"pS":0.0263,"pD":0.0526,"sc":3.9},"ssp585_2050":{"lo":-0.03,"md":0.13,"hi":0.32,"df":-0.246,"pS":0.0329,"pD":0.0789,"sc":5.9},"ssp585_2100":{"lo":0.11,"md":0.49,"hi":1.07,"df":0.093,"pS":0.0329,"pD":0.0461,"sc":3.9}}},{"i":"SYC","n":"Seychelles","k":33,"dk":false,"sh":28.48,"pp":26609,"A":0.075,"P":1.0,"M":0.0,"g":28714,"ge":0.65,"pA":0.2368,"pE":0.5428,"pV":0.3421,"s":{"ssp245_2050":{"lo":0.1,"md":0.24,"hi":0.41,"df":0.244,"pS":0.8947,"pD":0.9572,"sc":78.3},"ssp245_2100":{"lo":0.3,"md":0.64,"hi":1.12,"df":0.635,"pS":0.9211,"pD":0.9474,"sc":74.3},"ssp585_2050":{"lo":0.13,"md":0.27,"hi":0.45,"df":0.272,"pS":0.9079,"pD":0.9441,"sc":78.9},"ssp585_2100":{"lo":0.48,"md":0.86,"hi":1.46,"df":0.864,"pS":0.9211,"pD":0.9441,"sc":75.7}}},{"i":"SYR","n":"Syria","k":16,"dk":false,"sh":0.4,"pp":76853,"A":0.119,"P":1.0,"M":0.0,"g":4579,"ge":-1.73,"pA":0.4803,"pE":0.1776,"pV":0.9112,"s":{"ssp245_2050":{"lo":0.06,"md":0.21,"hi":0.4,"df":0.215,"pS":0.477,"pD":0.852,"sc":50.0},"ssp245_2100":{"lo":0.21,"md":0.54,"hi":1.01,"df":0.54,"pS":0.3092,"pD":0.602,"sc":37.5},"ssp585_2050":{"lo":0.08,"md":0.25,"hi":0.45,"df":0.249,"pS":0.5954,"pD":0.8783,"sc":53.3},"ssp585_2100":{"lo":0.39,"md":0.77,"hi":1.33,"df":0.765,"pS":0.3553,"pD":0.6776,"sc":38.8}}},{"i":"TGO","n":"Togo","k":2,"dk":true,"sh":1.13,"pp":80125,"A":0.056,"P":17.4,"M":0.052,"g":3216,"ge":-0.81,"pA":0.0724,"pE":0.227,"pV":0.875,"s":{"ssp245_2050":{"lo":0.11,"md":0.23,"hi":0.39,"df":0.178,"pS":0.7138,"pD":0.6382,"sc":25.0},"ssp245_2100":{"lo":0.29,"md":0.6,"hi":1.07,"df":0.546,"pS":0.6809,"pD":0.6579,"sc":25.7},"ssp585_2050":{"lo":0.14,"md":0.26,"hi":0.43,"df":0.208,"pS":0.7763,"pD":0.6579,"sc":27.0},"ssp585_2100":{"lo":0.49,"md":0.83,"hi":1.39,"df":0.774,"pS":0.7664,"pD":0.7303,"sc":28.3}}},{"i":"THA","n":"Thailand","k":109,"dk":true,"sh":17.47,"pp":12324210,"A":0.213,"P":18.1,"M":0.179,"g":21245,"ge":0.21,"pA":0.7105,"pE":0.9046,"pV":0.4638,"s":{"ssp245_2050":{"lo":-0.03,"md":0.2,"hi":0.45,"df":0.022,"pS":0.2566,"pD":0.2368,"sc":72.4},"ssp245_2100":{"lo":0.04,"md":0.56,"hi":1.18,"df":0.385,"pS":0.4145,"pD":0.2566,"sc":82.2},"ssp585_2050":{"lo":-0.0,"md":0.22,"hi":0.48,"df":0.05,"pS":0.2434,"pD":0.2434,"sc":73.0},"ssp585_2100":{"lo":0.23,"md":0.78,"hi":1.49,"df":0.603,"pS":0.4211,"pD":0.2632,"sc":84.2}}},{"i":"TLS","n":"Timor-Leste","k":16,"dk":true,"sh":2.97,"pp":35746,"A":0.076,"P":31.8,"M":0.083,"g":4331,"ge":-0.65,"pA":0.2434,"pE":0.3059,"pV":0.8191,"s":{"ssp245_2050":{"lo":0.1,"md":0.21,"hi":0.37,"df":0.13,"pS":0.4046,"pD":0.4276,"sc":41.4},"ssp245_2100":{"lo":0.29,"md":0.59,"hi":1.08,"df":0.513,"pS":0.6118,"pD":0.5197,"sc":50.7},"ssp585_2050":{"lo":0.12,"md":0.24,"hi":0.41,"df":0.159,"pS":0.4342,"pD":0.4342,"sc":44.1},"ssp585_2100":{"lo":0.47,"md":0.82,"hi":1.41,"df":0.737,"pS":0.7007,"pD":0.5789,"sc":57.9}}},{"i":"TON","n":"Tonga","k":29,"dk":false,"sh":17.5,"pp":18563,"A":0.173,"P":1.0,"M":0.0,"g":7031,"ge":-0.06,"pA":0.6382,"pE":0.5033,"pV":0.6546,"s":{"ssp245_2050":{"lo":0.13,"md":0.23,"hi":0.38,"df":0.23,"pS":0.7138,"pD":0.9112,"sc":98.0},"ssp245_2100":{"lo":0.33,"md":0.63,"hi":1.12,"df":0.63,"pS":0.9013,"pD":0.9408,"sc":97.4},"ssp585_2050":{"lo":0.15,"md":0.26,"hi":0.43,"df":0.262,"pS":0.8026,"pD":0.9276,"sc":98.0},"ssp585_2100":{"lo":0.52,"md":0.87,"hi":1.46,"df":0.866,"pS":0.9375,"pD":0.9539,"sc":97.4}}},{"i":"TTO","n":"Trinidad and Tobago","k":14,"dk":true,"sh":4.02,"pp":54225,"A":0.06,"P":39.8,"M":0.061,"g":31197,"ge":0.21,"pA":0.1316,"pE":0.3816,"pV":0.4079,"s":{"ssp245_2050":{"lo":0.04,"md":0.24,"hi":0.46,"df":0.178,"pS":0.8684,"pD":0.6447,"sc":45.4},"ssp245_2100":{"lo":0.17,"md":0.62,"hi":1.2,"df":0.56,"pS":0.8553,"pD":0.7697,"sc":48.0},"ssp585_2050":{"lo":0.06,"md":0.26,"hi":0.49,"df":0.2,"pS":0.7928,"pD":0.5987,"sc":45.4},"ssp585_2100":{"lo":0.36,"md":0.83,"hi":1.49,"df":0.768,"pS":0.7829,"pD":0.6974,"sc":46.7}}},{"i":"TUN","n":"Tunisia","k":51,"dk":true,"sh":8.94,"pp":1019575,"A":0.132,"P":26.5,"M":0.126,"g":12651,"ge":-0.26,"pA":0.5329,"pE":0.7632,"pV":0.6447,"s":{"ssp245_2050":{"lo":0.07,"md":0.22,"hi":0.4,"df":0.099,"pS":0.5263,"pD":0.3421,"sc":86.8},"ssp245_2100":{"lo":0.22,"md":0.55,"hi":1.03,"df":0.438,"pS":0.3914,"pD":0.375,"sc":83.6},"ssp585_2050":{"lo":0.09,"md":0.24,"hi":0.43,"df":0.124,"pS":0.4934,"pD":0.3487,"sc":86.8},"ssp585_2100":{"lo":0.4,"md":0.76,"hi":1.33,"df":0.644,"pS":0.3289,"pD":0.3684,"sc":78.9}}},{"i":"TUR","n":"Turkey","k":429,"dk":true,"sh":2.59,"pp":2022855,"A":0.117,"P":27.3,"M":0.122,"g":35069,"ge":-0.05,"pA":0.4539,"pE":0.6151,"pV":0.4507,"s":{"ssp245_2050":{"lo":0.05,"md":0.2,"hi":0.39,"df":0.102,"pS":0.3388,"pD":0.3618,"sc":61.8},"ssp245_2100":{"lo":0.19,"md":0.51,"hi":1.03,"df":0.421,"pS":0.2105,"pD":0.3487,"sc":50.0},"ssp585_2050":{"lo":0.07,"md":0.23,"hi":0.44,"df":0.133,"pS":0.3388,"pD":0.375,"sc":59.9},"ssp585_2100":{"lo":0.35,"md":0.71,"hi":1.32,"df":0.618,"pS":0.1316,"pD":0.3026,"sc":35.5}}},{"i":"TUV","n":"Tuvalu","k":3,"dk":false,"sh":39.27,"pp":4305,"A":0.065,"P":1.0,"M":0.0,"g":5315,"ge":-0.74,"pA":0.1711,"pE":0.4934,"pV":0.8191,"s":{"ssp245_2050":{"lo":0.12,"md":0.23,"hi":0.39,"df":0.232,"pS":0.7862,"pD":0.9243,"sc":82.2},"ssp245_2100":{"lo":0.37,"md":0.65,"hi":1.14,"df":0.65,"pS":0.9441,"pD":0.9671,"sc":84.9},"ssp585_2050":{"lo":0.13,"md":0.25,"hi":0.43,"df":0.252,"pS":0.6579,"pD":0.9013,"sc":77.6},"ssp585_2100":{"lo":0.44,"md":0.83,"hi":1.48,"df":0.834,"pS":0.8224,"pD":0.9079,"sc":80.9}}},{"i":"TZA","n":"Tanzania","k":59,"dk":true,"sh":0.37,"pp":191437,"A":0.126,"P":2.2,"M":0.049,"g":3621,"ge":-0.28,"pA":0.5263,"pE":0.2599,"pV":0.7928,"s":{"ssp245_2050":{"lo":0.1,"md":0.22,"hi":0.38,"df":0.17,"pS":0.5493,"pD":0.5592,"sc":59.2},"ssp245_2100":{"lo":0.28,"md":0.58,"hi":1.06,"df":0.533,"pS":0.5724,"pD":0.5658,"sc":60.5},"ssp585_2050":{"lo":0.13,"md":0.25,"hi":0.42,"df":0.197,"pS":0.523,"pD":0.5658,"sc":56.6},"ssp585_2100":{"lo":0.47,"md":0.8,"hi":1.38,"df":0.754,"pS":0.6053,"pD":0.625,"sc":61.2}}},{"i":"UKR","n":"Ukraine","k":83,"dk":false,"sh":1.07,"pp":488678,"A":0.297,"P":1.0,"M":0.0,"g":15917,"ge":-0.57,"pA":0.7895,"pE":0.3882,"pV":0.6546,"s":{"ssp245_2050":{"lo":0.01,"md":0.18,"hi":0.37,"df":0.176,"pS":0.1053,"pD":0.6184,"sc":48.7},"ssp245_2100":{"lo":-0.04,"md":0.45,"hi":1.04,"df":0.454,"pS":0.0658,"pD":0.4013,"sc":33.6},"ssp585_2050":{"lo":0.04,"md":0.2,"hi":0.41,"df":0.203,"pS":0.0987,"pD":0.6184,"sc":47.4},"ssp585_2100":{"lo":0.29,"md":0.64,"hi":1.21,"df":0.643,"pS":0.0724,"pD":0.3618,"sc":30.9}}},{"i":"URY","n":"Uruguay","k":16,"dk":true,"sh":2.2,"pp":74189,"A":0.647,"P":39.4,"M":0.689,"g":31101,"ge":0.86,"pA":0.9605,"pE":0.2993,"pV":0.2993,"s":{"ssp245_2050":{"lo":0.1,"md":0.17,"hi":0.29,"df":-0.519,"pS":0.0987,"pD":0.0263,"sc":5.9},"ssp245_2100":{"lo":0.28,"md":0.5,"hi":0.87,"df":-0.201,"pS":0.1776,"pD":0.0395,"sc":9.2},"ssp585_2050":{"lo":0.12,"md":0.21,"hi":0.33,"df":-0.487,"pS":0.1316,"pD":0.0263,"sc":7.2},"ssp585_2100":{"lo":0.47,"md":0.72,"hi":1.17,"df":0.014,"pS":0.1546,"pD":0.0395,"sc":10.5}}},{"i":"USA","n":"United States of America","k":1082,"dk":true,"sh":1.98,"pp":6372956,"A":0.314,"P":51.8,"M":0.338,"g":74352,"ge":1.3,"pA":0.8158,"pE":0.5855,"pV":0.0921,"s":{"ssp245_2050":{"lo":0.1,"md":0.2,"hi":0.47,"df":-0.207,"pS":0.2763,"pD":0.1118,"sc":19.1},"ssp245_2100":{"lo":0.25,"md":0.54,"hi":1.2,"df":0.115,"pS":0.3092,"pD":0.1382,"sc":22.4},"ssp585_2050":{"lo":0.12,"md":0.22,"hi":0.5,"df":-0.187,"pS":0.2434,"pD":0.1053,"sc":17.1},"ssp585_2100":{"lo":0.41,"md":0.73,"hi":1.53,"df":0.303,"pS":0.2105,"pD":0.1382,"sc":19.1}}},{"i":"VCT","n":"St. Vin. and Gren.","k":9,"dk":false,"sh":5.11,"pp":5463,"A":0.054,"P":1.0,"M":0.0,"g":17858,"ge":0.28,"pA":0.0395,"pE":0.3191,"pV":0.4688,"s":{"ssp245_2050":{"lo":0.03,"md":0.21,"hi":0.43,"df":0.214,"pS":0.4572,"pD":0.8322,"sc":17.1},"ssp245_2100":{"lo":0.15,"md":0.59,"hi":1.16,"df":0.589,"pS":0.5954,"pD":0.8421,"sc":20.4},"ssp585_2050":{"lo":0.05,"md":0.23,"hi":0.46,"df":0.235,"pS":0.3816,"pD":0.8158,"sc":15.8},"ssp585_2100":{"lo":0.32,"md":0.78,"hi":1.44,"df":0.776,"pS":0.4211,"pD":0.7467,"sc":17.8}}},{"i":"VIR","n":"U.S. Virgin Is.","k":23,"dk":false,"sh":4.65,"pp":5014,"A":0.437,"P":1.0,"M":0.0,"g":46479,"ge":0.35,"pA":0.9079,"pE":0.2993,"pV":0.3224,"s":{"ssp245_2050":{"lo":0.13,"md":0.23,"hi":0.39,"df":0.232,"pS":0.7862,"pD":0.9243,"sc":75.0},"ssp245_2100":{"lo":0.36,"md":0.62,"hi":1.09,"df":0.622,"pS":0.8651,"pD":0.9211,"sc":75.0},"ssp585_2050":{"lo":0.15,"md":0.25,"hi":0.41,"df":0.252,"pS":0.6579,"pD":0.9013,"sc":72.4},"ssp585_2100":{"lo":0.51,"md":0.82,"hi":1.41,"df":0.816,"pS":0.7007,"pD":0.8553,"sc":68.4}}},{"i":"VNM","n":"Vietnam","k":116,"dk":true,"sh":29.67,"pp":27540486,"A":0.351,"P":8.2,"M":0.135,"g":13535,"ge":-0.13,"pA":0.8553,"pE":0.9572,"pV":0.5888,"s":{"ssp245_2050":{"lo":-0.03,"md":0.2,"hi":0.45,"df":0.061,"pS":0.2895,"pD":0.2697,"sc":87.5},"ssp245_2100":{"lo":0.05,"md":0.56,"hi":1.18,"df":0.423,"pS":0.4408,"pD":0.3553,"sc":96.7},"ssp585_2050":{"lo":-0.0,"md":0.23,"hi":0.48,"df":0.089,"pS":0.2697,"pD":0.2697,"sc":84.9},"ssp585_2100":{"lo":0.24,"md":0.77,"hi":1.48,"df":0.633,"pS":0.4046,"pD":0.3224,"sc":93.4}}},{"i":"VUT","n":"Vanuatu","k":56,"dk":false,"sh":10.11,"pp":26908,"A":0.123,"P":1.0,"M":0.0,"g":3783,"ge":-0.86,"pA":0.5,"pE":0.4638,"pV":0.8717,"s":{"ssp245_2050":{"lo":0.1,"md":0.21,"hi":0.38,"df":0.214,"pS":0.4572,"pD":0.8322,"sc":86.2},"ssp245_2100":{"lo":0.25,"md":0.58,"hi":1.08,"df":0.576,"pS":0.5132,"pD":0.8059,"sc":88.8},"ssp585_2050":{"lo":0.11,"md":0.24,"hi":0.42,"df":0.242,"pS":0.4836,"pD":0.8421,"sc":90.8},"ssp585_2100":{"lo":0.45,"md":0.83,"hi":1.46,"df":0.835,"pS":0.8388,"pD":0.9178,"sc":96.1}}},{"i":"WSM","n":"Samoa","k":11,"dk":false,"sh":8.8,"pp":17764,"A":0.168,"P":1.0,"M":0.0,"g":7385,"ge":0.39,"pA":0.625,"pE":0.4243,"pV":0.5625,"s":{"ssp245_2050":{"lo":0.18,"md":0.28,"hi":0.44,"df":0.285,"pS":0.9803,"pD":0.9803,"sc":96.7},"ssp245_2100":{"lo":0.46,"md":0.75,"hi":1.23,"df":0.746,"pS":0.9803,"pD":0.9803,"sc":94.7},"ssp585_2050":{"lo":0.18,"md":0.31,"hi":0.49,"df":0.313,"pS":0.9803,"pD":0.9803,"sc":96.7},"ssp585_2100":{"lo":0.63,"md":0.96,"hi":1.57,"df":0.964,"pS":0.9803,"pD":0.9803,"sc":94.1}}},{"i":"ZAF","n":"South Africa","k":121,"dk":true,"sh":0.2,"pp":113133,"A":0.152,"P":19.8,"M":0.124,"g":13695,"ge":-0.16,"pA":0.5789,"pE":0.1974,"pV":0.5954,"s":{"ssp245_2050":{"lo":0.1,"md":0.22,"hi":0.37,"df":0.102,"pS":0.5987,"pD":0.3684,"sc":40.1},"ssp245_2100":{"lo":0.29,"md":0.6,"hi":1.05,"df":0.475,"pS":0.6974,"pD":0.4342,"sc":46.1},"ssp585_2050":{"lo":0.13,"md":0.25,"hi":0.41,"df":0.13,"pS":0.6184,"pD":0.3618,"sc":39.5},"ssp585_2100":{"lo":0.5,"md":0.82,"hi":1.36,"df":0.695,"pS":0.7007,"pD":0.4539,"sc":47.4}}}];

const CF_SCEN = [
  {id:"ssp245_2050", l:"SSP2-4.5 · 2050"},
  {id:"ssp245_2100", l:"SSP2-4.5 · 2100"},
  {id:"ssp585_2050", l:"SSP5-8.5 · 2050"},
  {id:"ssp585_2100", l:"SSP5-8.5 · 2100"},
];
const CF_W0 = {A:0.5, S:0.5, E:1, D:0.5, V:0.5};
const CF_WL = {
  A:["Storm surge","How high extreme storm tides rise above normal (100-yr minus 2-yr level)"],
  S:["Sea-level rise","Median AR6 relative sea-level rise at the chosen scenario and year"],
  E:["Exposure","Share of population and absolute number of people living below 5 m"],
  D:["Defence deficit","Sea-level rise minus the storm margin the country's flood defences are built for"],
  V:["Low adaptive capacity","Lower GDP per person and weaker government effectiveness"],
};
const cfNum = n => n>=1e6 ? (n/1e6).toFixed(1)+"M" : n>=1e3 ? Math.round(n/1e3)+"k" : String(Math.round(n));
const cfPct = p => { const v=Math.round(p*100); const s=(v%100>=11&&v%100<=13)?"th":["th","st","nd","rd"][v%10<4?v%10:0]; return v+s; };

function cfScores(scen, w){
  const wsum = Object.values(w).reduce((a,b)=>a+b,0) || 1;
  const raw = COASTAL.map(c=>{
    const s=c.s[scen];
    const z=(w.A*Math.log(c.pA)+w.S*Math.log(s.pS)+w.E*Math.log(c.pE)+w.D*Math.log(s.pD)+w.V*Math.log(c.pV))/wsum;
    return Math.exp(z);
  });
  const order=raw.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]);
  const score=new Array(raw.length), rank=new Array(raw.length);
  order.forEach(([,i],r)=>{ score[i]=100*(r+1)/(raw.length+1); rank[i]=raw.length-r; });
  return {score, rank};
}

function CfBar({p,color}){
  return (
    <div style={{height:5,borderRadius:3,background:"rgba(6,42,58,0.07)",overflow:"hidden",marginTop:6}}>
      <div style={{height:"100%",width:`${Math.round(p*100)}%`,background:color,borderRadius:3}}/>
    </div>
  );
}

function CfLayer({title,tag,p,color,children}){
  return (
    <div style={{padding:"14px 15px",background:C.surfHi,borderRadius:11,border:`1px solid ${C.b}`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:8}}>
        <div style={{fontFamily:F.display,fontSize:13,color:C.white,fontWeight:600}}>{title}</div>
        <div style={{fontFamily:F.mono,fontSize:12,color}}>{cfPct(p)} percentile</div>
      </div>
      <div style={{fontSize:11.5,color:C.mut,marginTop:2}}>{tag}</div>
      <CfBar p={p} color={color}/>
      <div style={{fontSize:12,color:C.sandD,lineHeight:1.65,marginTop:9}}>{children}</div>
    </div>
  );
}

function CoastalFlood({onAdd}){
  const [scen,setScen]=useState("ssp585_2100");
  const [w,setW]=useState(CF_W0);
  const [iso,setIso]=useState("PHL");
  const [showMethod,setShowMethod]=useState(false);
  const {score,rank}=useMemo(()=>cfScores(scen,w),[scen,w]);
  const idx=Math.max(0,COASTAL.findIndex(c=>c.i===iso));
  const c=COASTAL[idx], s=c.s[scen], sc=score[idx];
  const {l:rl,c:rc}=risk(sc);
  const ranked=useMemo(()=>COASTAL.map((x,i)=>({x,i,sc:score[i],r:rank[i]})).sort((a,b)=>a.r-b.r),[score,rank]);
  const byName=useMemo(()=>[...COASTAL].sort((a,b)=>a.n.localeCompare(b.n)),[]);
  const isDefault=Object.keys(CF_W0).every(k=>w[k]===CF_W0[k]);
  const scenLabel=CF_SCEN.find(x=>x.id===scen).l;

  return (
    <div>
      <PageHero img={IMG.surge} title="Coastal flood risk">
        Scores for {COASTAL.length} coastal countries, built from open data on who is exposed, how high storm tides rise, how far the sea will climb, how well defences cope and the capacity to adapt.
        <div style={{fontSize:13.5,marginTop:10,color:"rgba(247,241,230,.7)"}}>Scores are relative: 100 is the highest-risk country in this set, not a probability of flooding. Country level only.</div>
      </PageHero>

      {/* controls */}
      <div style={{...S.card,marginBottom:16}}>
        <div style={{display:"flex",flexWrap:"wrap",gap:18,alignItems:"flex-end"}}>
          <div style={{flex:"1 1 240px"}}>
            <div style={{fontSize:12,color:C.mut,marginBottom:6}}>Country</div>
            <select value={iso} onChange={e=>setIso(e.target.value)}
              style={{width:"100%",padding:"10px 12px",borderRadius:9,background:C.surfHi,color:C.white,border:`1px solid ${C.b}`,fontSize:13,fontFamily:F.sans}}>
              {byName.map(x=><option key={x.i} value={x.i}>{x.n}</option>)}
            </select>
          </div>
          <div style={{flex:"2 1 340px"}}>
            <div style={{fontSize:12,color:C.mut,marginBottom:6}}>Climate scenario and year</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
              {CF_SCEN.map(x=>(
                <button key={x.id} onClick={()=>setScen(x.id)}
                  style={{padding:"9px 13px",borderRadius:20,cursor:"pointer",fontSize:12,fontFamily:F.display,
                    border:`1.5px solid ${scen===x.id?C.teal:C.b}`,background:scen===x.id?C.tealD:"transparent",
                    color:scen===x.id?C.teal:C.sandD,fontWeight:scen===x.id?700:400}}>{x.l}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* result */}
      <div style={{...S.card,marginBottom:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:14,marginBottom:14}}>
          <div>
            <div style={{fontSize:11,color:C.mut,marginBottom:3}}>{scenLabel}</div>
            <h3 style={{fontFamily:F.display,fontSize:26,color:C.white,margin:0,fontWeight:500}}>{c.n}</h3>
            <div style={{fontSize:12,color:C.sandD,marginTop:4}}>Ranked <strong style={{color:C.white}}>#{rank[idx]}</strong> of {COASTAL.length} for coastal flood risk{isDefault?"":" (custom weights)"}</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:42,fontWeight:800,fontFamily:F.mono,color:rc}}>{Math.round(sc)}<span style={{fontSize:13,color:C.mut}}>/100</span></div>
            <div style={{fontSize:11,color:rc,fontWeight:700}}>{rl} · relative score</div>
          </div>
        </div>

        {!c.dk&&(
          <div style={{padding:"10px 13px",borderRadius:9,background:"rgba(224,154,48,0.10)",border:"1px solid rgba(224,154,48,0.30)",fontSize:12,color:C.sand,lineHeight:1.6,marginBottom:14}}>
            <strong style={{color:C.amber}}>No flood-defence data for {c.n}.</strong> The source study has no protection standard here, so this score assumes no defences. It may overstate risk if defences exist.
          </div>
        )}

        <div style={{fontSize:11,color:C.mut,marginBottom:8}}>Each bar shows where {c.n} sits among the {COASTAL.length} countries. A higher percentile means more risk from that layer.</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(310px,100%),1fr))",gap:10}}>
          <CfLayer title="1 · Exposure" tag="Who is in the way" p={c.pE} color={C.blue}>
            <strong style={{color:C.white}}>{c.sh.toFixed(1)}%</strong> of the population (about <strong style={{color:C.white}}>{cfNum(c.pp)}</strong> people) lives below 5 m elevation.
          </CfLayer>
          <CfLayer title="2 · Storm surge" tag="How high extreme tides rise" p={c.pA} color={C.purple}>
            A 100-year storm tide stands <strong style={{color:C.white}}>{c.A.toFixed(2)} m</strong> above the 2-year level (median of {c.k} points along the coast, incl. tropical cyclones).
          </CfLayer>
          <CfLayer title="3 · Sea-level rise" tag="Where the baseline is heading" p={s.pS} color={C.teal}>
            Median <strong style={{color:C.white}}>{s.md.toFixed(2)} m</strong> by {scenLabel.split("· ")[1]} under {scenLabel.split(" ·")[0]} (5–95% range {s.lo.toFixed(2)}–{s.hi.toFixed(2)} m), relative to 1995–2014, including land subsidence.
          </CfLayer>
          <CfLayer title="4 · Flood defences" tag="What stands in the way" p={s.pD} color={C.coral}>
            {c.dk
              ? <>Present protection standard about <strong style={{color:C.white}}>1-in-{c.P>=100?Math.round(c.P):c.P.toFixed(0)} years</strong>, equal to a {c.M.toFixed(2)} m storm margin. Sea-level rise of {s.md.toFixed(2)} m leaves a deficit of <strong style={{color:C.white}}>{s.df.toFixed(2)} m</strong>{s.df<=0?" (defences keep ahead)":""}.</>
              : <>No protection standard found. Deficit assumed equal to sea-level rise: <strong style={{color:C.white}}>{s.df.toFixed(2)} m</strong>.</>}
          </CfLayer>
          <CfLayer title="5 · Adaptive capacity" tag="Ability to respond" p={c.pV} color={C.gold}>
            GDP per person <strong style={{color:C.white}}>${c.g.toLocaleString()}</strong> (PPP), government effectiveness index <strong style={{color:C.white}}>{c.ge.toFixed(2)}</strong> (−2.5 weak to +2.5 strong).
          </CfLayer>
        </div>

        <div style={{display:"flex",gap:9,flexWrap:"wrap",marginTop:16}}>
          <Btn onClick={()=>onAdd({type:"risk",id:Date.now(),sector:"Coastal flood (data-based)",region:c.n,score:Math.round(sc),rating:rl})} variant="outline">+ Add to Pipeline</Btn>
        </div>
      </div>

      {/* weights */}
      <div style={{...S.card,marginBottom:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4,gap:10,flexWrap:"wrap"}}>
          <div style={{fontFamily:F.display,fontSize:14,color:C.white,fontWeight:600}}>How much each layer counts</div>
          <button onClick={()=>setW(CF_W0)} disabled={isDefault}
            style={{fontSize:11,padding:"5px 12px",borderRadius:16,border:`1px solid ${C.b}`,background:"transparent",color:isDefault?C.mutD:C.teal,cursor:isDefault?"default":"pointer"}}>Reset to default</button>
        </div>
        <div style={{fontSize:11.5,color:C.mut,lineHeight:1.6,marginBottom:12}}>Default: hazard, exposure and capacity each count one third (hazard = storm surge + sea-level rise, capacity = defence deficit + adaptive capacity). Scores are recomputed for every country as you move a slider.</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(250px,100%),1fr))",gap:"12px 22px"}}>
          {Object.keys(CF_WL).map(k=>(
            <div key={k}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.sand}}>
                <span>{CF_WL[k][0]}</span><span style={{fontFamily:F.mono,color:C.teal}}>{w[k].toFixed(2)}</span>
              </div>
              <input type="range" min="0" max="2" step="0.05" value={w[k]}
                onChange={e=>setW(prev=>({...prev,[k]:parseFloat(e.target.value)}))}
                style={{width:"100%",accentColor:C.teal}}/>
              <div style={{fontSize:11.5,color:C.mutD,lineHeight:1.45}}>{CF_WL[k][1]}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ranking */}
      <div style={{...S.card,marginBottom:16}}>
        <div style={{fontFamily:F.display,fontSize:14,color:C.white,fontWeight:600,marginBottom:10}}>Highest-risk countries · {scenLabel}</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(260px,100%),1fr))",gap:"4px 24px"}}>
          {ranked.slice(0,20).map(({x,sc:v,r})=>(
            <button key={x.i} onClick={()=>setIso(x.i)}
              style={{display:"flex",alignItems:"center",gap:10,padding:"7px 8px",borderRadius:8,cursor:"pointer",textAlign:"left",
                border:"none",background:x.i===iso?C.tealD:"transparent",color:C.sand,fontFamily:F.sans,fontSize:12.5}}>
              <span style={{fontFamily:F.mono,fontSize:12,color:C.mut,width:22}}>{r}</span>
              <span style={{flex:1}}>{x.n}{!x.dk&&<span title="No defence data" style={{color:C.amber}}> *</span>}</span>
              <span style={{fontFamily:F.mono,color:risk(v).c}}>{Math.round(v)}</span>
            </button>
          ))}
        </div>
        <div style={{fontSize:12,color:C.mut,marginTop:8}}><span style={{color:C.amber}}>*</span> No flood-defence data; assumed no defences.</div>
      </div>

      {/* method & sources */}
      <div style={{...S.card}}>
        <button onClick={()=>setShowMethod(v=>!v)}
          style={{background:"none",border:"none",cursor:"pointer",width:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",padding:0,color:C.white,fontFamily:F.display,fontSize:14,fontWeight:600}}>
          <span>Method, sources and limits</span><span style={{color:C.teal}}>{showMethod?"−":"+"}</span>
        </button>
        {showMethod&&(
          <div style={{fontSize:12.5,color:C.sandD,lineHeight:1.75,marginTop:12}}>
            <p style={{margin:"0 0 10px"}}><strong style={{color:C.white}}>Method.</strong> Each indicator is converted to a percentile rank across the {COASTAL.length} countries. The five ranks are combined with a weighted geometric mean (the approach of the INFORM and WorldRiskIndex frameworks), and the final score is the country's percentile rank on that combined value.</p>
            <p style={{margin:"0 0 10px"}}><strong style={{color:C.white}}>Defence deficit.</strong> Storm margin = the height gap between the level a country's protection standard defends against and the 1-in-1-year storm tide. Deficit = sea-level rise minus that margin. Positive means even yearly storm tides would overtop today's defences by then.</p>
            <div style={{marginBottom:10}}>
              <strong style={{color:C.white}}>Sources</strong>
              <ul style={{margin:"4px 0 0",paddingLeft:18}}>
                <li>Storm tide: COAST-RP v2, Dullaart et al., Vrije Universiteit Amsterdam (CC BY 4.0), 4TU.ResearchData, DOI 10.4121/13392314.</li>
                <li>Sea-level projections: IPCC AR6 regional projections (Fox-Kemper et al. 2021; Garner et al.), medium confidence, total relative sea level (CC BY 4.0), Zenodo 6382554.</li>
                <li>Flood defences: Tiggeloven et al. 2020, NHESS 20:1025, protection standards from FLOPROS (CC BY 4.0), Zenodo 4275517.</li>
                <li>Exposure: World Bank WDI indicator EN.POP.EL5M.ZS, population below 5 m, 2015 (CIESIN LECZ).</li>
                <li>Capacity: World Bank GDP per capita PPP (NY.GDP.PCAP.PP.KD) and Worldwide Governance Indicators, government effectiveness.</li>
                <li>Country boundaries: Natural Earth 1:10m.</li>
              </ul>
            </div>
            <div>
              <strong style={{color:C.white}}>Limits to know about</strong>
              <ul style={{margin:"4px 0 0",paddingLeft:18}}>
                <li>Country level only. Country values are medians across coastal points, so long coastlines weigh more than densely populated stretches.</li>
                <li>Storm-tide levels reflect today's climate. Sea-level rise is added separately, but any change in storm intensity is not.</li>
                <li>Protection standards are modelled estimates, not surveyed. {COASTAL.filter(x=>!x.dk).length} countries have none and are treated as undefended.</li>
                <li>Exposure uses 2015 elevation-zone data and does not project population growth.</li>
                <li>Adaptive capacity uses World Bank indicators. The ND-GAIN index was the intended source, but its server refused automated download.</li>
                <li>Scores are relative. The 47 mostly non-sovereign territories without full data (for example Cuba, Taiwan, North Korea) are not scored.</li>
                <li>Not validated against loss records. Checked for sensible direction and for sensitivity to weights and to the 5–95% sea-level range.</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── NATURE RISK: DATA-BASED SCORING (Ocean Health Index) ─────────────────────
// Snapshot built 11 Dec 2026 from OHI-Science/ohi-global (published branch, scores to 2022).
// c[] per country: p = layer percentiles (0–1, higher = more risk); to/fr = default scores;
// hab = habitat km²; spp = threatened iconic species; bd = OHI biodiversity status; ht = habitat trend;
// pr = pressures 0–1; cw = % coastal waters protected; mpa = offshore protection score 0–1;
// catch = kg per person; ao = small-scale fishing need 0–1; tj = tourism jobs %; pk = protective habitat km² per km coast;
// of = share of fish stocks overfished; pt = protective-habitat trend; ss = nature's services status 0–100; sec = sector scores.
const NATURE = {"c":[{"i":"ABW","n":"Aruba","p":{"stake":0.2179,"cond":0.2635,"press":0.25,"gap":0.9527,"dep":0.7872,"deg":0.2928,"cap":0.2838},"to":26.4,"fr":27.7,"hab":{"coral":70.0,"mangrove":2.0,"seagrass":33.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":2.0},"spp":8,"bd":82.6,"ht":0.035,"pr":{"fishing":0.08,"habitat_destruction":0.333,"pollution":0.296,"climate":0.251,"invasives":0.056},"cw":0.0,"mpa":0.0,"catch":29.2,"ao":0.604,"tj":31.0,"pk":1.394,"of":0.469,"pt":0.036,"ss":80.9,"sec":{"aquaculture":17.0,"tourism":20.0,"coastal_re":20.0,"insurance":18.0,"shipping":30.0,"finance":21.0}},{"i":"AGO","n":"Angola","p":{"stake":0.6115,"cond":0.4223,"press":0.5068,"gap":0.8615,"dep":0.3226,"deg":0.5293,"cap":0.7703},"to":85.8,"fr":68.9,"hab":{"coral":0.0,"mangrove":285.0,"seagrass":1193.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":379.0},"spp":13,"bd":70.5,"ht":0.246,"pr":{"fishing":0.183,"habitat_destruction":0.657,"pollution":0.291,"climate":0.217,"invasives":0.029},"cw":0.2,"mpa":0.0,"catch":13.3,"ao":0.102,"tj":0.9,"pk":0.737,"of":0.458,"pt":0.339,"ss":34.7,"sec":{"aquaculture":84.0,"tourism":44.0,"coastal_re":68.0,"insurance":60.0,"shipping":43.0,"finance":60.0}},{"i":"ALB","n":"Albania","p":{"stake":0.1841,"cond":0.8598,"press":0.7027,"gap":0.5203,"dep":0.4392,"deg":0.7027,"cap":0.4324},"to":67.6,"fr":72.3,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":45.0,"saltmarsh":78.0,"kelp":0.0,"tidal_flat":31.0},"spp":7,"bd":63.9,"ht":-0.059,"pr":{"fishing":0.306,"habitat_destruction":0.631,"pollution":0.27,"climate":0.349,"invasives":0.045},"cw":11.3,"mpa":0.074,"catch":1.7,"ao":0.247,"tj":7.4,"pk":0.243,"of":0.48,"pt":-0.064,"ss":51.6,"sec":{"aquaculture":36.0,"tourism":30.0,"coastal_re":38.0,"insurance":48.0,"shipping":28.0,"finance":36.0}},{"i":"ARE","n":"United Arab Emirates","p":{"stake":0.3868,"cond":0.1791,"press":0.5473,"gap":0.2703,"dep":0.5997,"deg":0.241,"cap":0.1149},"to":22.3,"fr":2.7,"hab":{"coral":112.0,"mangrove":75.0,"seagrass":1028.0,"saltmarsh":77.0,"kelp":0.0,"tidal_flat":703.0},"spp":8,"bd":83.0,"ht":0.088,"pr":{"fishing":0.332,"habitat_destruction":0.498,"pollution":0.284,"climate":0.257,"invasives":0.02},"cw":29.7,"mpa":0.383,"catch":7.4,"ao":1.0,"tj":4.7,"pk":0.731,"of":0.067,"pt":-0.013,"ss":64.8,"sec":{"aquaculture":16.0,"tourism":19.0,"coastal_re":23.0,"insurance":33.0,"shipping":49.0,"finance":28.0}},{"i":"ARG","n":"Argentina","p":{"stake":0.8108,"cond":0.9189,"press":0.7432,"gap":0.2196,"dep":0.4865,"deg":0.6363,"cap":0.4291},"to":87.8,"fr":70.9,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":1316.0,"kelp":45305.0,"tidal_flat":4255.0},"spp":12,"bd":67.0,"ht":-0.415,"pr":{"fishing":0.207,"habitat_destruction":0.721,"pollution":0.115,"climate":0.291,"invasives":0.289},"cw":41.1,"mpa":0.351,"catch":26.6,"ao":0.366,"tj":2.8,"pk":0.193,"of":0.481,"pt":-0.015,"ss":48.9,"sec":{"aquaculture":99.0,"tourism":49.0,"coastal_re":71.0,"insurance":90.0,"shipping":78.0,"finance":77.0}},{"i":"ATG","n":"Antigua and Barb.","p":{"stake":0.3446,"cond":0.3446,"press":0.1486,"gap":0.5338,"dep":0.7331,"deg":0.2838,"cap":0.3716},"to":20.3,"fr":34.5,"hab":{"coral":56.0,"mangrove":10.0,"seagrass":251.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":72.0},"spp":9,"bd":78.2,"ht":0.026,"pr":{"fishing":0.085,"habitat_destruction":0.288,"pollution":0.331,"climate":0.224,"invasives":0.001},"cw":25.2,"mpa":0.01,"catch":32.0,"ao":0.307,"tj":10.7,"pk":1.661,"of":0.444,"pt":0.044,"ss":73.6,"sec":{"aquaculture":23.0,"tourism":72.0,"coastal_re":43.0,"insurance":43.0,"shipping":23.0,"finance":41.0}},{"i":"AUS","n":"Australia","p":{"stake":0.9899,"cond":0.6318,"press":0.6284,"gap":0.103,"dep":0.6588,"deg":0.5518,"cap":0.0946},"to":58.1,"fr":11.5,"hab":{"coral":32034.0,"mangrove":10003.0,"seagrass":63353.0,"saltmarsh":13620.0,"kelp":128003.0,"tidal_flat":9675.0},"spp":23,"bd":74.4,"ht":-0.04,"pr":{"fishing":0.044,"habitat_destruction":0.613,"pollution":0.159,"climate":0.168,"invasives":0.49},"cw":44.6,"mpa":1.0,"catch":10.1,"ao":0.838,"tj":4.1,"pk":2.474,"of":0.362,"pt":-0.049,"ss":54.3,"sec":{"aquaculture":57.0,"tourism":28.0,"coastal_re":42.0,"insurance":22.0,"shipping":95.0,"finance":49.0}},{"i":"BEL","n":"Belgium","p":{"stake":0.2179,"cond":0.7939,"press":0.8986,"gap":0.0524,"dep":0.353,"deg":0.6486,"cap":0.1216},"to":18.9,"fr":7.4,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":4.0,"kelp":1107.0,"tidal_flat":23.0},"spp":4,"bd":71.8,"ht":-0.118,"pr":{"fishing":0.547,"habitat_destruction":0.733,"pollution":0.416,"climate":0.372,"invasives":0.018},"cw":66.9,"mpa":1.0,"catch":0.4,"ao":0.877,"tj":2.3,"pk":0.052,"of":0.525,"pt":-0.015,"ss":50.0,"sec":{"aquaculture":36.0,"tourism":15.0,"coastal_re":21.0,"insurance":26.0,"shipping":32.0,"finance":26.0}},{"i":"BEN","n":"Benin","p":{"stake":0.4172,"cond":0.1182,"press":0.3784,"gap":0.9527,"dep":0.3902,"deg":0.3063,"cap":0.7601},"to":29.7,"fr":42.6,"hab":{"coral":0.0,"mangrove":30.0,"seagrass":2728.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":18.0},"spp":8,"bd":82.5,"ht":0.414,"pr":{"fishing":0.112,"habitat_destruction":0.34,"pollution":0.506,"climate":0.231,"invasives":0.0},"cw":0.0,"mpa":0.0,"catch":5.9,"ao":0.059,"tj":1.4,"pk":21.011,"of":0.316,"pt":0.417,"ss":51.7,"sec":{"aquaculture":14.0,"tourism":39.0,"coastal_re":51.0,"insurance":20.0,"shipping":33.0,"finance":31.0}},{"i":"BGD","n":"Bangladesh","p":{"stake":0.6436,"cond":0.2399,"press":0.4054,"gap":0.4426,"dep":0.3395,"deg":0.3806,"cap":0.7399},"to":46.6,"fr":50.7,"hab":{"coral":5.0,"mangrove":4501.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":2463.0},"spp":11,"bd":87.2,"ht":0.007,"pr":{"fishing":0.281,"habitat_destruction":0.334,"pollution":0.444,"climate":0.167,"invasives":0.015},"cw":11.8,"mpa":0.174,"catch":2.9,"ao":0.102,"tj":1.8,"pk":1.595,"of":0.118,"pt":0.002,"ss":47.8,"sec":{"aquaculture":60.0,"tourism":86.0,"coastal_re":89.0,"insurance":22.0,"shipping":22.0,"finance":56.0}},{"i":"BGR","n":"Bulgaria","p":{"stake":0.022,"cond":0.6909,"press":0.6757,"gap":0.1858,"dep":0.277,"deg":0.8063,"cap":0.4189},"to":4.7,"fr":46.6,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":1.0,"kelp":0.0,"tidal_flat":0.0},"spp":0,"bd":68.0,"ht":-0.015,"pr":{"fishing":0.114,"habitat_destruction":0.599,"pollution":0.387,"climate":0.381,"invasives":0.09},"cw":57.7,"mpa":0.272,"catch":1.7,"ao":0.398,"tj":2.3,"pk":0.002,"of":0.75,"pt":-0.015,"ss":35.9,"sec":{"aquaculture":5.0,"tourism":5.0,"coastal_re":3.0,"insurance":1.0,"shipping":3.0,"finance":4.0}},{"i":"BHR","n":"Bahrain","p":{"stake":0.2551,"cond":0.527,"press":0.9122,"gap":0.9527,"dep":0.7331,"deg":0.4302,"cap":0.2534},"to":86.5,"fr":36.5,"hab":{"coral":210.0,"mangrove":1.0,"seagrass":927.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":20.0},"spp":6,"bd":79.3,"ht":-0.053,"pr":{"fishing":0.589,"habitat_destruction":0.74,"pollution":0.338,"climate":0.271,"invasives":0.179},"cw":0.0,"mpa":0.0,"catch":22.5,"ao":0.703,"tj":4.7,"pk":4.731,"of":0.083,"pt":-0.059,"ss":55.9,"sec":{"aquaculture":52.0,"tourism":45.0,"coastal_re":41.0,"insurance":51.0,"shipping":43.0,"finance":46.0}},{"i":"BHS","n":"Bahamas","p":{"stake":0.6132,"cond":0.4206,"press":0.2027,"gap":0.3682,"dep":0.7905,"deg":0.2173,"cap":0.3142},"to":34.5,"fr":21.6,"hab":{"coral":2250.0,"mangrove":1515.0,"seagrass":2351.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":1496.0},"spp":10,"bd":77.9,"ht":0.002,"pr":{"fishing":0.103,"habitat_destruction":0.224,"pollution":0.302,"climate":0.307,"invasives":0.033},"cw":20.5,"mpa":0.261,"catch":66.9,"ao":0.528,"tj":18.6,"pk":1.154,"of":0.385,"pt":0.015,"ss":82.4,"sec":{"aquaculture":38.0,"tourism":84.0,"coastal_re":46.0,"insurance":89.0,"shipping":71.0,"finance":65.0}},{"i":"BLZ","n":"Belize","p":{"stake":0.5574,"cond":0.4662,"press":0.473,"gap":0.1757,"dep":0.6858,"deg":0.3761,"cap":0.6419},"to":42.6,"fr":83.1,"hab":{"coral":875.0,"mangrove":519.0,"seagrass":5411.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":35.0},"spp":9,"bd":73.8,"ht":0.037,"pr":{"fishing":0.215,"habitat_destruction":0.161,"pollution":0.255,"climate":0.336,"invasives":0.337},"cw":39.9,"mpa":0.627,"catch":21.2,"ao":0.107,"tj":10.6,"pk":7.423,"of":0.484,"pt":0.037,"ss":67.4,"sec":{"aquaculture":65.0,"tourism":82.0,"coastal_re":69.0,"insurance":99.0,"shipping":75.0,"finance":78.0}},{"i":"BMU","n":"Bermuda","p":{"stake":0.5693,"cond":0.4764,"press":0.3108,"gap":0.9054,"dep":0.7635,"deg":0.5619,"cap":0.0608},"to":75.0,"fr":6.1,"hab":{"coral":531.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":2.0},"spp":14,"bd":79.5,"ht":-0.032,"pr":{"fishing":0.009,"habitat_destruction":0.396,"pollution":0.344,"climate":0.346,"invasives":0.014},"cw":0.1,"mpa":0.0,"catch":14.5,"ao":1.0,"tj":5.1,"pk":7.667,"of":0.455,"pt":-0.032,"ss":56.7,"sec":{"aquaculture":9.0,"tourism":64.0,"coastal_re":49.0,"insurance":76.0,"shipping":48.0,"finance":49.0}},{"i":"BRA","n":"Brazil","p":{"stake":0.9324,"cond":0.4257,"press":0.6959,"gap":0.1453,"dep":0.3834,"deg":0.3896,"cap":0.5507},"to":57.4,"fr":37.2,"hab":{"coral":706.0,"mangrove":11497.0,"seagrass":18462.0,"saltmarsh":73.0,"kelp":6715.0,"tidal_flat":5473.0},"spp":17,"bd":75.4,"ht":0.019,"pr":{"fishing":0.07,"habitat_destruction":0.759,"pollution":0.276,"climate":0.188,"invasives":0.308},"cw":40.2,"mpa":0.885,"catch":2.3,"ao":0.248,"tj":2.2,"pk":1.125,"of":0.457,"pt":0.12,"ss":54.4,"sec":{"aquaculture":91.0,"tourism":77.0,"coastal_re":83.0,"insurance":30.0,"shipping":93.0,"finance":75.0}},{"i":"BRB","n":"Barbados","p":{"stake":0.2905,"cond":0.1486,"press":0.0676,"gap":0.7432,"dep":0.6486,"deg":0.295,"cap":0.4054},"to":6.1,"fr":35.1,"hab":{"coral":28.0,"mangrove":0.0,"seagrass":95.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":6.0},"spp":9,"bd":89.0,"ht":0.055,"pr":{"fishing":0.021,"habitat_destruction":0.334,"pollution":0.268,"climate":0.179,"invasives":0.0},"cw":1.6,"mpa":0.005,"catch":20.1,"ao":0.229,"tj":8.4,"pk":1.329,"of":0.412,"pt":0.059,"ss":63.5,"sec":{"aquaculture":11.0,"tourism":32.0,"coastal_re":25.0,"insurance":7.0,"shipping":9.0,"finance":17.0}},{"i":"BRN","n":"Brunei","p":{"stake":0.1943,"cond":0.3615,"press":0.3243,"gap":0.8074,"dep":0.5929,"deg":0.5833,"cap":0.1453},"to":32.4,"fr":20.3,"hab":{"coral":65.0,"mangrove":107.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":36.0},"spp":7,"bd":79.0,"ht":0.01,"pr":{"fishing":0.3,"habitat_destruction":0.366,"pollution":0.302,"climate":0.145,"invasives":0.001},"cw":1.0,"mpa":0.001,"catch":26.4,"ao":1.0,"tj":1.9,"pk":0.826,"of":0.458,"pt":0.011,"ss":39.9,"sec":{"aquaculture":20.0,"tourism":7.0,"coastal_re":11.0,"insurance":2.0,"shipping":14.0,"finance":11.0}},{"i":"CAN","n":"Canada","p":{"stake":0.924,"cond":0.2939,"press":0.5811,"gap":0.4831,"dep":0.549,"deg":0.6126,"cap":0.098},"to":74.3,"fr":10.8,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":429.0,"saltmarsh":1186.0,"kelp":88037.0,"tidal_flat":11016.0},"spp":15,"bd":76.4,"ht":0.15,"pr":{"fishing":0.066,"habitat_destruction":0.577,"pollution":0.079,"climate":0.352,"invasives":0.362},"cw":7.8,"mpa":0.157,"catch":30.0,"ao":0.814,"tj":3.6,"pk":0.009,"of":0.474,"pt":-0.091,"ss":60.8,"sec":{"aquaculture":54.0,"tourism":1.0,"coastal_re":6.0,"insurance":83.0,"shipping":91.0,"finance":47.0}},{"i":"CHL","n":"Chile","p":{"stake":0.8277,"cond":0.8547,"press":0.2703,"gap":0.0963,"dep":0.4628,"deg":0.5428,"cap":0.2804},"to":33.1,"fr":30.4,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":15.0,"kelp":99834.0,"tidal_flat":864.0},"spp":12,"bd":71.6,"ht":-0.57,"pr":{"fishing":0.046,"habitat_destruction":0.501,"pollution":0.098,"climate":0.193,"invasives":0.214},"cw":48.8,"mpa":1.0,"catch":52.6,"ao":0.439,"tj":2.7,"pk":0.0,"of":0.423,"pt":-0.015,"ss":51.5,"sec":{"aquaculture":76.0,"tourism":11.0,"coastal_re":14.0,"insurance":16.0,"shipping":78.0,"finance":39.0}},{"i":"CHN","n":"China","p":{"stake":0.897,"cond":0.598,"press":0.9459,"gap":0.6824,"dep":0.4527,"deg":0.7005,"cap":0.3514},"to":99.3,"fr":59.5,"hab":{"coral":378.0,"mangrove":206.0,"seagrass":7906.0,"saltmarsh":5473.0,"kelp":5136.0,"tidal_flat":14314.0},"spp":16,"bd":76.0,"ht":-0.044,"pr":{"fishing":0.34,"habitat_destruction":0.836,"pollution":0.472,"climate":0.307,"invasives":0.298},"cw":2.3,"mpa":0.016,"catch":4.9,"ao":0.303,"tj":3.4,"pk":0.666,"of":0.462,"pt":-0.062,"ss":49.5,"sec":{"aquaculture":99.0,"tourism":99.0,"coastal_re":99.0,"insurance":95.0,"shipping":99.0,"finance":98.0}},{"i":"CIV","n":"C\u00f4te d'Ivoire","p":{"stake":0.2686,"cond":0.625,"press":0.6419,"gap":0.8818,"dep":0.2711,"deg":0.6216,"cap":0.7297},"to":80.4,"fr":64.9,"hab":{"coral":0.0,"mangrove":55.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":265.0},"spp":8,"bd":57.9,"ht":0.057,"pr":{"fishing":0.159,"habitat_destruction":0.663,"pollution":0.395,"climate":0.234,"invasives":0.029},"cw":0.1,"mpa":0.0,"catch":3.7,"ao":0.092,"tj":3.2,"pk":0.083,"of":0.274,"pt":-0.03,"ss":22.4,"sec":{"aquaculture":26.0,"tourism":47.0,"coastal_re":61.0,"insurance":50.0,"shipping":20.0,"finance":41.0}},{"i":"CMR","n":"Cameroon","p":{"stake":0.3226,"cond":0.7162,"press":0.8581,"gap":0.2331,"dep":0.3277,"deg":0.4167,"cap":0.8412},"to":60.8,"fr":62.2,"hab":{"coral":0.0,"mangrove":1993.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":650.0},"spp":6,"bd":69.1,"ht":-0.028,"pr":{"fishing":0.525,"habitat_destruction":0.724,"pollution":0.502,"climate":0.191,"invasives":0.03},"cw":36.5,"mpa":0.358,"catch":3.4,"ao":0.063,"tj":2.3,"pk":1.398,"of":0.286,"pt":0.001,"ss":49.0,"sec":{"aquaculture":58.0,"tourism":66.0,"coastal_re":82.0,"insurance":56.0,"shipping":38.0,"finance":60.0}},{"i":"COD","n":"Dem. Rep. Congo","p":{"stake":0.1385,"cond":0.7838,"press":0.5608,"gap":0.6588,"dep":0.1943,"deg":0.5676,"cap":0.973},"to":56.8,"fr":57.4,"hab":{"coral":0.0,"mangrove":236.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":84.0},"spp":3,"bd":64.0,"ht":-0.032,"pr":{"fishing":0.244,"habitat_destruction":0.555,"pollution":0.37,"climate":0.242,"invasives":0.001},"cw":8.3,"mpa":0.008,"catch":0.2,"ao":0.019,"tj":0.4,"pk":1.937,"of":0.37,"pt":-0.002,"ss":27.8,"sec":{"aquaculture":1.0,"tourism":16.0,"coastal_re":70.0,"insurance":77.0,"shipping":5.0,"finance":34.0}},{"i":"COG","n":"Congo","p":{"stake":0.0845,"cond":0.8716,"press":0.4392,"gap":0.2297,"dep":0.1824,"deg":0.6025,"cap":0.8649},"to":15.5,"fr":49.3,"hab":{"coral":0.0,"mangrove":20.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":17.0},"spp":5,"bd":59.1,"ht":-0.058,"pr":{"fishing":0.097,"habitat_destruction":0.592,"pollution":0.317,"climate":0.256,"invasives":0.012},"cw":35.0,"mpa":0.482,"catch":4.1,"ao":0.056,"tj":1.6,"pk":0.103,"of":0.385,"pt":-0.006,"ss":19.1,"sec":{"aquaculture":11.0,"tourism":21.0,"coastal_re":24.0,"insurance":30.0,"shipping":3.0,"finance":18.0}},{"i":"COL","n":"Colombia","p":{"stake":0.6385,"cond":0.4831,"press":0.2365,"gap":0.2703,"dep":0.3311,"deg":0.5338,"cap":0.5203},"to":35.1,"fr":44.6,"hab":{"coral":957.0,"mangrove":2847.0,"seagrass":434.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":560.0},"spp":12,"bd":73.9,"ht":0.014,"pr":{"fishing":0.028,"habitat_destruction":0.465,"pollution":0.265,"climate":0.219,"invasives":0.03},"cw":27.3,"mpa":0.443,"catch":1.8,"ao":0.25,"tj":1.6,"pk":0.907,"of":0.417,"pt":0.009,"ss":42.6,"sec":{"aquaculture":31.0,"tourism":64.0,"coastal_re":78.0,"insurance":71.0,"shipping":60.0,"finance":61.0}},{"i":"COM","n":"Comoros","p":{"stake":0.4324,"cond":0.2297,"press":0.3041,"gap":0.4257,"dep":0.473,"deg":0.1993,"cap":0.9054},"to":25.7,"fr":41.2,"hab":{"coral":217.0,"mangrove":1.0,"seagrass":1273.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":26.0},"spp":9,"bd":84.3,"ht":0.048,"pr":{"fishing":0.217,"habitat_destruction":0.331,"pollution":0.362,"climate":0.197,"invasives":0.001},"cw":22.0,"mpa":0.088,"catch":19.7,"ao":0.051,"tj":2.9,"pk":3.891,"of":0.136,"pt":0.05,"ss":61.5,"sec":{"aquaculture":43.0,"tourism":80.0,"coastal_re":68.0,"insurance":57.0,"shipping":13.0,"finance":52.0}},{"i":"CPV","n":"Cabo Verde","p":{"stake":0.2466,"cond":0.3919,"press":0.2095,"gap":0.8953,"dep":0.5,"deg":0.1937,"cap":0.5034},"to":31.1,"fr":18.9,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":18.0},"spp":9,"bd":74.0,"ht":0.075,"pr":{"fishing":0.043,"habitat_destruction":0.391,"pollution":0.289,"climate":0.249,"invasives":0.001},"cw":0.1,"mpa":0.0,"catch":47.3,"ao":0.109,"tj":10.4,"pk":0.0,"of":0.375,"pt":0.075,"ss":76.6,"sec":{"aquaculture":12.0,"tourism":23.0,"coastal_re":2.0,"insurance":4.0,"shipping":11.0,"finance":10.0}},{"i":"CRI","n":"Costa Rica","p":{"stake":0.5794,"cond":0.4155,"press":0.0068,"gap":0.4088,"dep":0.4848,"deg":0.3784,"cap":0.3953},"to":1.4,"fr":31.8,"hab":{"coral":59.0,"mangrove":370.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":249.0},"spp":14,"bd":79.6,"ht":-0.011,"pr":{"fishing":0.033,"habitat_destruction":0.201,"pollution":0.2,"climate":0.096,"invasives":0.044},"cw":22.6,"mpa":0.097,"catch":9.6,"ao":0.361,"tj":4.5,"pk":0.26,"of":0.25,"pt":-0.006,"ss":54.0,"sec":{"aquaculture":4.0,"tourism":34.0,"coastal_re":59.0,"insurance":9.0,"shipping":53.0,"finance":32.0}},{"i":"CYM","n":"Cayman Is.","p":{"stake":0.1706,"cond":0.397,"press":0.2635,"gap":0.7128,"dep":0.7314,"deg":0.4448,"cap":0.1115},"to":25.0,"fr":13.5,"hab":{"coral":135.0,"mangrove":42.0,"seagrass":87.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":8.0},"spp":6,"bd":78.8,"ht":0.002,"pr":{"fishing":0.002,"habitat_destruction":0.316,"pollution":0.386,"climate":0.292,"invasives":0.028},"cw":6.8,"mpa":0.003,"catch":8.0,"ao":1.0,"tj":8.6,"pk":1.462,"of":0.5,"pt":0.003,"ss":60.8,"sec":{"aquaculture":1.0,"tourism":26.0,"coastal_re":18.0,"insurance":26.0,"shipping":18.0,"finance":18.0}},{"i":"CYP","n":"Cyprus","p":{"stake":0.2348,"cond":0.7162,"press":0.723,"gap":0.4257,"dep":0.5642,"deg":0.536,"cap":0.2095},"to":64.9,"fr":26.4,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":116.0,"saltmarsh":20.0,"kelp":0.0,"tidal_flat":14.0},"spp":8,"bd":63.8,"ht":-0.003,"pr":{"fishing":0.095,"habitat_destruction":0.594,"pollution":0.299,"climate":0.33,"invasives":0.292},"cw":11.2,"mpa":0.286,"catch":8.1,"ao":0.694,"tj":6.0,"pk":0.201,"of":0.475,"pt":-0.033,"ss":63.5,"sec":{"aquaculture":24.0,"tourism":24.0,"coastal_re":18.0,"insurance":35.0,"shipping":45.0,"finance":29.0}},{"i":"DEU","n":"Germany","p":{"stake":0.4645,"cond":0.8074,"press":0.9662,"gap":0.0321,"dep":0.5507,"deg":0.795,"cap":0.0946},"to":24.3,"fr":16.2,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":1075.0,"saltmarsh":213.0,"kelp":13630.0,"tidal_flat":4738.0},"spp":6,"bd":71.5,"ht":-0.102,"pr":{"fishing":0.569,"habitat_destruction":0.745,"pollution":0.329,"climate":0.351,"invasives":0.319},"cw":82.8,"mpa":1.0,"catch":1.9,"ao":0.9,"tj":6.0,"pk":0.45,"of":0.529,"pt":-0.322,"ss":51.9,"sec":{"aquaculture":72.0,"tourism":30.0,"coastal_re":49.0,"insurance":67.0,"shipping":83.0,"finance":60.0}},{"i":"DJI","n":"Djibouti","p":{"stake":0.2551,"cond":0.1419,"press":0.2838,"gap":0.9527,"dep":0.4046,"deg":0.1261,"cap":0.7568},"to":20.9,"fr":14.9,"hab":{"coral":243.0,"mangrove":10.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":16.0},"spp":8,"bd":91.0,"ht":0.056,"pr":{"fishing":0.348,"habitat_destruction":0.208,"pollution":0.325,"climate":0.193,"invasives":0.001},"cw":0.0,"mpa":0.0,"catch":4.0,"ao":0.092,"tj":5.5,"pk":0.687,"of":0.071,"pt":0.065,"ss":67.9,"sec":{"aquaculture":10.0,"tourism":51.0,"coastal_re":14.0,"insurance":14.0,"shipping":15.0,"finance":21.0}},{"i":"DMA","n":"Dominica","p":{"stake":0.2551,"cond":0.174,"press":0.0743,"gap":0.7905,"dep":0.6824,"deg":0.3514,"cap":0.5},"to":7.4,"fr":63.5,"hab":{"coral":16.0,"mangrove":1.0,"seagrass":527.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":8.0},"spp":7,"bd":84.8,"ht":0.072,"pr":{"fishing":0.067,"habitat_destruction":0.242,"pollution":0.297,"climate":0.201,"invasives":0.014},"cw":0.5,"mpa":0.004,"catch":20.5,"ao":0.185,"tj":8.9,"pk":3.956,"of":0.524,"pt":0.074,"ss":72.6,"sec":{"aquaculture":16.0,"tourism":56.0,"coastal_re":24.0,"insurance":19.0,"shipping":21.0,"finance":27.0}},{"i":"DNK","n":"Denmark","p":{"stake":0.5017,"cond":0.7939,"press":0.973,"gap":0.1689,"dep":0.5794,"deg":0.9122,"cap":0.0541},"to":70.9,"fr":8.1,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":1214.0,"saltmarsh":304.0,"kelp":31228.0,"tidal_flat":1079.0},"spp":6,"bd":72.4,"ht":-0.127,"pr":{"fishing":0.278,"habitat_destruction":0.746,"pollution":0.297,"climate":0.361,"invasives":0.673},"cw":42.6,"mpa":0.609,"catch":46.5,"ao":0.989,"tj":2.2,"pk":0.363,"of":0.561,"pt":-0.31,"ss":40.2,"sec":{"aquaculture":70.0,"tourism":16.0,"coastal_re":32.0,"insurance":64.0,"shipping":90.0,"finance":54.0}},{"i":"DOM","n":"Dominican Rep.","p":{"stake":0.451,"cond":0.3412,"press":0.2973,"gap":0.1216,"dep":0.5051,"deg":0.3536,"cap":0.473},"to":13.5,"fr":40.5,"hab":{"coral":325.0,"mangrove":190.0,"seagrass":697.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":31.0},"spp":10,"bd":77.0,"ht":0.058,"pr":{"fishing":0.123,"habitat_destruction":0.276,"pollution":0.389,"climate":0.287,"invasives":0.033},"cw":59.0,"mpa":0.554,"catch":4.9,"ao":0.321,"tj":4.6,"pk":0.875,"of":0.45,"pt":0.061,"ss":59.2,"sec":{"aquaculture":34.0,"tourism":57.0,"coastal_re":61.0,"insurance":66.0,"shipping":57.0,"finance":55.0}},{"i":"DZA","n":"Algeria","p":{"stake":0.3125,"cond":0.4561,"press":0.4189,"gap":0.8209,"dep":0.2568,"deg":0.7005,"cap":0.6014},"to":63.5,"fr":58.1,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":41.0,"saltmarsh":0.0,"kelp":556.0,"tidal_flat":12.0},"spp":8,"bd":71.5,"ht":0.077,"pr":{"fishing":0.129,"habitat_destruction":0.316,"pollution":0.46,"climate":0.287,"invasives":0.063},"cw":0.7,"mpa":0.001,"catch":2.1,"ao":0.186,"tj":2.4,"pk":0.03,"of":0.512,"pt":-0.213,"ss":57.7,"sec":{"aquaculture":26.0,"tourism":45.0,"coastal_re":45.0,"insurance":44.0,"shipping":55.0,"finance":43.0}},{"i":"ECU","n":"Ecuador","p":{"stake":0.6639,"cond":0.3834,"press":0.1014,"gap":0.125,"dep":0.4291,"deg":0.3908,"cap":0.5777},"to":9.5,"fr":51.4,"hab":{"coral":121.0,"mangrove":1513.0,"seagrass":0.0,"saltmarsh":13.0,"kelp":15.0,"tidal_flat":641.0},"spp":14,"bd":77.9,"ht":0.01,"pr":{"fishing":0.159,"habitat_destruction":0.246,"pollution":0.23,"climate":0.089,"invasives":0.147},"cw":67.1,"mpa":0.444,"catch":27.7,"ao":0.18,"tj":2.2,"pk":0.427,"of":0.154,"pt":-0.0,"ss":49.1,"sec":{"aquaculture":51.0,"tourism":49.0,"coastal_re":72.0,"insurance":9.0,"shipping":65.0,"finance":49.0}},{"i":"EGY","n":"Egypt","p":{"stake":0.7551,"cond":0.5777,"press":0.6149,"gap":0.3953,"dep":0.424,"deg":0.5518,"cap":0.5676},"to":83.1,"fr":70.3,"hab":{"coral":2312.0,"mangrove":3.0,"seagrass":3866.0,"saltmarsh":1.0,"kelp":0.0,"tidal_flat":266.0},"spp":14,"bd":75.6,"ht":-0.034,"pr":{"fishing":0.106,"habitat_destruction":0.427,"pollution":0.381,"climate":0.305,"invasives":0.251},"cw":22.7,"mpa":0.108,"catch":0.8,"ao":0.206,"tj":3.9,"pk":1.514,"of":0.351,"pt":-0.04,"ss":52.4,"sec":{"aquaculture":59.0,"tourism":94.0,"coastal_re":93.0,"insurance":97.0,"shipping":94.0,"finance":87.0}},{"i":"ESP","n":"Spain","p":{"stake":0.7213,"cond":0.4527,"press":0.6622,"gap":0.1588,"dep":0.647,"deg":0.6081,"cap":0.1926},"to":52.7,"fr":33.8,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":12128.0,"saltmarsh":931.0,"kelp":17648.0,"tidal_flat":269.0},"spp":11,"bd":69.2,"ht":0.223,"pr":{"fishing":0.099,"habitat_destruction":0.671,"pollution":0.288,"climate":0.25,"invasives":0.235},"cw":55.9,"mpa":0.438,"catch":7.9,"ao":0.593,"tj":5.5,"pk":2.263,"of":0.471,"pt":-0.242,"ss":66.1,"sec":{"aquaculture":66.0,"tourism":54.0,"coastal_re":75.0,"insurance":84.0,"shipping":91.0,"finance":74.0}},{"i":"EST","n":"Estonia","p":{"stake":0.2905,"cond":0.6419,"press":0.7905,"gap":0.1419,"dep":0.4747,"deg":0.5597,"cap":0.1926},"to":39.2,"fr":20.9,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":40.0,"kelp":3089.0,"tidal_flat":249.0},"spp":2,"bd":76.1,"ht":-0.079,"pr":{"fishing":0.4,"habitat_destruction":0.504,"pollution":0.276,"climate":0.432,"invasives":0.091},"cw":50.5,"mpa":0.622,"catch":11.6,"ao":0.65,"tj":3.9,"pk":0.021,"of":0.6,"pt":-0.015,"ss":64.3,"sec":{"aquaculture":53.0,"tourism":18.0,"coastal_re":9.0,"insurance":39.0,"shipping":54.0,"finance":35.0}},{"i":"FIN","n":"Finland","p":{"stake":0.402,"cond":0.7196,"press":0.8041,"gap":0.2939,"dep":0.3682,"deg":0.6757,"cap":0.0946},"to":72.3,"fr":4.1,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":133.0,"kelp":12850.0,"tidal_flat":2.0},"spp":2,"bd":73.8,"ht":-0.082,"pr":{"fishing":0.345,"habitat_destruction":0.533,"pollution":0.225,"climate":0.426,"invasives":0.225},"cw":26.3,"mpa":0.38,"catch":4.3,"ao":0.832,"tj":1.8,"pk":0.016,"of":0.619,"pt":-0.015,"ss":53.2,"sec":{"aquaculture":49.0,"tourism":4.0,"coastal_re":10.0,"insurance":45.0,"shipping":72.0,"finance":36.0}},{"i":"FJI","n":"Fiji","p":{"stake":0.7787,"cond":0.2584,"press":0.027,"gap":0.4932,"dep":0.7061,"deg":0.3874,"cap":0.4696},"to":8.1,"fr":67.6,"hab":{"coral":3343.0,"mangrove":500.0,"seagrass":1864.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":435.0},"spp":15,"bd":84.8,"ht":0.013,"pr":{"fishing":0.085,"habitat_destruction":0.21,"pollution":0.134,"climate":0.192,"invasives":0.043},"cw":22.2,"mpa":0.031,"catch":47.3,"ao":0.187,"tj":10.3,"pk":1.872,"of":0.565,"pt":0.012,"ss":78.2,"sec":{"aquaculture":53.0,"tourism":41.0,"coastal_re":52.0,"insurance":40.0,"shipping":55.0,"finance":48.0}},{"i":"FRA","n":"France","p":{"stake":0.7483,"cond":0.3277,"press":0.9527,"gap":0.0422,"dep":0.5051,"deg":0.6284,"cap":0.1486},"to":21.6,"fr":17.6,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":1236.0,"saltmarsh":801.0,"kelp":33863.0,"tidal_flat":2113.0},"spp":11,"bd":74.1,"ht":0.302,"pr":{"fishing":0.175,"habitat_destruction":0.75,"pollution":0.324,"climate":0.317,"invasives":0.696},"cw":71.6,"mpa":1.0,"catch":3.6,"ao":0.768,"tj":4.5,"pk":0.377,"of":0.511,"pt":-0.214,"ss":67.7,"sec":{"aquaculture":81.0,"tourism":38.0,"coastal_re":64.0,"insurance":82.0,"shipping":98.0,"finance":72.0}},{"i":"FSM","n":"Micronesia","p":{"stake":0.6791,"cond":0.4493,"press":0.0878,"gap":0.8007,"dep":0.6875,"deg":0.4752,"cap":0.777},"to":41.9,"fr":97.3,"hab":{"coral":3150.0,"mangrove":91.0,"seagrass":1595.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":34.0},"spp":13,"bd":83.2,"ht":-0.044,"pr":{"fishing":0.046,"habitat_destruction":0.358,"pollution":0.12,"climate":0.245,"invasives":0.087},"cw":1.9,"mpa":0.001,"catch":2174.9,"ao":0.055,"tj":5.8,"pk":10.24,"of":0.467,"pt":-0.043,"ss":76.4,"sec":{"aquaculture":78.0,"tourism":89.0,"coastal_re":95.0,"insurance":96.0,"shipping":61.0,"finance":84.0}},{"i":"GAB","n":"Gabon","p":{"stake":0.3057,"cond":0.5878,"press":0.0946,"gap":0.0878,"dep":0.478,"deg":0.5428,"cap":0.6351},"to":2.0,"fr":82.4,"hab":{"coral":0.0,"mangrove":1788.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":421.0},"spp":6,"bd":74.5,"ht":-0.024,"pr":{"fishing":0.054,"habitat_destruction":0.333,"pollution":0.251,"climate":0.224,"invasives":0.001},"cw":63.9,"mpa":0.87,"catch":50.0,"ao":0.241,"tj":0.9,"pk":1.092,"of":0.398,"pt":-0.002,"ss":43.3,"sec":{"aquaculture":45.0,"tourism":17.0,"coastal_re":29.0,"insurance":51.0,"shipping":8.0,"finance":30.0}},{"i":"GBR","n":"United Kingdom","p":{"stake":0.7483,"cond":0.7736,"press":0.9324,"gap":0.0726,"dep":0.5777,"deg":0.7027,"cap":0.1588},"to":55.4,"fr":27.0,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":153.0,"saltmarsh":826.0,"kelp":111003.0,"tidal_flat":4545.0},"spp":10,"bd":72.1,"ht":-0.083,"pr":{"fishing":0.271,"habitat_destruction":0.769,"pollution":0.237,"climate":0.314,"invasives":0.589},"cw":57.4,"mpa":1.0,"catch":20.8,"ao":0.779,"tj":4.7,"pk":0.068,"of":0.521,"pt":-0.073,"ss":54.6,"sec":{"aquaculture":96.0,"tourism":53.0,"coastal_re":62.0,"insurance":79.0,"shipping":95.0,"finance":77.0}},{"i":"GEO","n":"Georgia","p":{"stake":0.0118,"cond":0.5963,"press":0.4797,"gap":0.6385,"dep":0.4037,"deg":0.5473,"cap":0.4189},"to":5.4,"fr":45.9,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":0.0},"spp":0,"bd":73.4,"ht":-0.015,"pr":{"fishing":0.15,"habitat_destruction":0.449,"pollution":0.351,"climate":0.351,"invasives":0.017},"cw":5.3,"mpa":0.022,"catch":4.2,"ao":0.263,"tj":6.7,"pk":0.001,"of":0.636,"pt":-0.015,"ss":67.8,"sec":{"aquaculture":3.0,"tourism":8.0,"coastal_re":1.0,"insurance":1.0,"shipping":1.0,"finance":3.0}},{"i":"GHA","n":"Ghana","p":{"stake":0.478,"cond":0.2872,"press":0.6216,"gap":0.9527,"dep":0.424,"deg":0.2455,"cap":0.6284},"to":75.7,"fr":28.4,"hab":{"coral":0.0,"mangrove":178.0,"seagrass":5465.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":175.0},"spp":8,"bd":75.2,"ht":0.402,"pr":{"fishing":0.105,"habitat_destruction":0.684,"pollution":0.427,"climate":0.227,"invasives":0.028},"cw":0.0,"mpa":0.0,"catch":6.0,"ao":0.096,"tj":1.8,"pk":8.613,"of":0.25,"pt":0.412,"ss":54.3,"sec":{"aquaculture":35.0,"tourism":41.0,"coastal_re":58.0,"insurance":32.0,"shipping":46.0,"finance":42.0}},{"i":"GIN","n":"Guinea","p":{"stake":0.7145,"cond":0.3412,"press":0.6351,"gap":0.5574,"dep":0.4797,"deg":0.4099,"cap":0.8716},"to":77.0,"fr":85.1,"hab":{"coral":0.0,"mangrove":2150.0,"seagrass":25801.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":561.0},"spp":11,"bd":73.5,"ht":0.383,"pr":{"fishing":0.17,"habitat_destruction":0.682,"pollution":0.405,"climate":0.204,"invasives":0.014},"cw":17.5,"mpa":0.018,"catch":39.3,"ao":0.045,"tj":1.6,"pk":20.728,"of":0.314,"pt":0.389,"ss":39.7,"sec":{"aquaculture":82.0,"tourism":68.0,"coastal_re":90.0,"insurance":68.0,"shipping":59.0,"finance":73.0}},{"i":"GMB","n":"Gambia","p":{"stake":0.3193,"cond":0.5507,"press":0.6486,"gap":0.5946,"dep":0.5304,"deg":0.4527,"cap":0.8311},"to":71.6,"fr":91.9,"hab":{"coral":0.0,"mangrove":615.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":124.0},"spp":8,"bd":73.2,"ht":0.005,"pr":{"fishing":0.15,"habitat_destruction":0.695,"pollution":0.413,"climate":0.247,"invasives":0.0},"cw":12.1,"mpa":0.02,"catch":47.2,"ao":0.038,"tj":5.0,"pk":1.365,"of":0.303,"pt":-0.009,"ss":50.1,"sec":{"aquaculture":63.0,"tourism":70.0,"coastal_re":82.0,"insurance":72.0,"shipping":20.0,"finance":61.0}},{"i":"GNB","n":"Guinea-Bissau","p":{"stake":0.6689,"cond":0.2939,"press":0.5405,"gap":0.1723,"dep":0.5752,"deg":0.3716,"cap":0.9459},"to":31.8,"fr":92.6,"hab":{"coral":0.0,"mangrove":2660.0,"seagrass":38493.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":1236.0},"spp":9,"bd":75.0,"ht":0.385,"pr":{"fishing":0.135,"habitat_destruction":0.709,"pollution":0.341,"climate":0.206,"invasives":0.0},"cw":58.9,"mpa":0.289,"catch":166.0,"ao":0.032,"tj":3.2,"pk":16.272,"of":0.333,"pt":0.395,"ss":47.7,"sec":{"aquaculture":82.0,"tourism":60.0,"coastal_re":63.0,"insurance":47.0,"shipping":32.0,"finance":57.0}},{"i":"GNQ","n":"Eq. Guinea","p":{"stake":0.299,"cond":0.8277,"press":0.2432,"gap":0.5541,"dep":0.5051,"deg":0.4797,"cap":0.75},"to":51.4,"fr":87.8,"hab":{"coral":0.0,"mangrove":256.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":236.0},"spp":8,"bd":66.0,"ht":-0.058,"pr":{"fishing":0.082,"habitat_destruction":0.456,"pollution":0.241,"climate":0.226,"invasives":0.012},"cw":20.8,"mpa":0.014,"catch":34.6,"ao":0.281,"tj":2.5,"pk":0.504,"of":0.306,"pt":-0.002,"ss":45.1,"sec":{"aquaculture":59.0,"tourism":43.0,"coastal_re":26.0,"insurance":36.0,"shipping":12.0,"finance":36.0}},{"i":"GRC","n":"Greece","p":{"stake":0.3564,"cond":0.5338,"press":0.8311,"gap":0.3412,"dep":0.5659,"deg":0.6284,"cap":0.3682},"to":65.5,"fr":68.2,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":627.0,"saltmarsh":9.0,"kelp":679.0,"tidal_flat":132.0},"spp":8,"bd":61.2,"ht":0.194,"pr":{"fishing":0.147,"habitat_destruction":0.733,"pollution":0.308,"climate":0.348,"invasives":0.33},"cw":28.1,"mpa":0.151,"catch":8.7,"ao":0.5,"tj":12.5,"pk":0.059,"of":0.593,"pt":-0.161,"ss":75.8,"sec":{"aquaculture":64.0,"tourism":36.0,"coastal_re":32.0,"insurance":58.0,"shipping":67.0,"finance":51.0}},{"i":"GRD","n":"Grenada","p":{"stake":0.277,"cond":0.4645,"press":0.223,"gap":0.7432,"dep":0.6284,"deg":0.4043,"cap":0.527},"to":39.9,"fr":73.0,"hab":{"coral":53.0,"mangrove":1.0,"seagrass":11.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":4.0},"spp":9,"bd":77.2,"ht":-0.006,"pr":{"fishing":0.088,"habitat_destruction":0.314,"pollution":0.327,"climate":0.218,"invasives":0.033},"cw":2.2,"mpa":0.004,"catch":20.7,"ao":0.258,"tj":12.3,"pk":0.476,"of":0.5,"pt":-0.003,"ss":73.6,"sec":{"aquaculture":39.0,"tourism":74.0,"coastal_re":47.0,"insurance":45.0,"shipping":36.0,"finance":48.0}},{"i":"GRL","n":"Greenland","p":{"stake":0.5118,"cond":0.8243,"press":0.2297,"gap":0.2905,"dep":0.5845,"deg":0.6261,"cap":0.0878},"to":47.3,"fr":10.1,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":1.0,"kelp":28383.0,"tidal_flat":5.0},"spp":7,"bd":69.6,"ht":-0.083,"pr":{"fishing":0.095,"habitat_destruction":0.48,"pollution":0.095,"climate":0.299,"invasives":0.014},"cw":35.8,"mpa":0.165,"catch":4578.2,"ao":0.826,"tj":3.4,"pk":0.0,"of":0.591,"pt":-0.015,"ss":57.8,"sec":{"aquaculture":41.0,"tourism":2.0,"coastal_re":1.0,"insurance":23.0,"shipping":10.0,"finance":15.0}},{"i":"GTM","n":"Guatemala","p":{"stake":0.3767,"cond":0.5811,"press":0.3446,"gap":0.3818,"dep":0.3091,"deg":0.3536,"cap":0.7264},"to":48.6,"fr":35.8,"hab":{"coral":1.0,"mangrove":265.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":61.0},"spp":10,"bd":70.8,"ht":0.008,"pr":{"fishing":0.047,"habitat_destruction":0.241,"pollution":0.376,"climate":0.126,"invasives":0.337},"cw":23.2,"mpa":0.138,"catch":2.4,"ao":0.151,"tj":2.3,"pk":0.613,"of":0.25,"pt":0.015,"ss":51.1,"sec":{"aquaculture":5.0,"tourism":65.0,"coastal_re":50.0,"insurance":5.0,"shipping":61.0,"finance":37.0}},{"i":"GUY","n":"Guyana","p":{"stake":0.3666,"cond":0.5135,"press":0.1824,"gap":0.8277,"dep":0.549,"deg":0.6802,"cap":0.3615},"to":48.0,"fr":73.6,"hab":{"coral":0.0,"mangrove":294.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":1206.0},"spp":8,"bd":71.8,"ht":0.037,"pr":{"fishing":0.118,"habitat_destruction":0.36,"pollution":0.2,"climate":0.19,"invasives":0.083},"cw":0.8,"mpa":0.001,"catch":70.1,"ao":0.379,"tj":3.0,"pk":0.299,"of":0.469,"pt":-0.009,"ss":30.7,"sec":{"aquaculture":45.0,"tourism":13.0,"coastal_re":30.0,"insurance":27.0,"shipping":37.0,"finance":31.0}},{"i":"HND","n":"Honduras","p":{"stake":0.5,"cond":0.1588,"press":0.4865,"gap":0.2939,"dep":0.4409,"deg":0.2995,"cap":0.777},"to":23.6,"fr":54.7,"hab":{"coral":674.0,"mangrove":596.0,"seagrass":3052.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":193.0},"spp":9,"bd":85.0,"ht":0.076,"pr":{"fishing":0.125,"habitat_destruction":0.234,"pollution":0.334,"climate":0.317,"invasives":0.337},"cw":35.9,"mpa":0.157,"catch":2.8,"ao":0.097,"tj":4.1,"pk":2.899,"of":0.39,"pt":0.08,"ss":59.3,"sec":{"aquaculture":21.0,"tourism":71.0,"coastal_re":80.0,"insurance":89.0,"shipping":76.0,"finance":67.0}},{"i":"HRV","n":"Croatia","p":{"stake":0.272,"cond":0.9662,"press":0.8716,"gap":0.2804,"dep":0.527,"deg":0.7151,"cap":0.2635},"to":69.6,"fr":52.7,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":311.0,"saltmarsh":6.0,"kelp":0.0,"tidal_flat":5.0},"spp":8,"bd":55.7,"ht":-0.272,"pr":{"fishing":0.24,"habitat_destruction":0.682,"pollution":0.288,"climate":0.36,"invasives":0.404},"cw":30.0,"mpa":0.302,"catch":4.7,"ao":0.528,"tj":8.5,"pk":0.092,"of":0.5,"pt":-0.275,"ss":56.0,"sec":{"aquaculture":55.0,"tourism":35.0,"coastal_re":20.0,"insurance":49.0,"shipping":56.0,"finance":43.0}},{"i":"HTI","n":"Haiti","p":{"stake":0.353,"cond":0.3716,"press":0.4662,"gap":0.4392,"dep":0.2179,"deg":0.491,"cap":0.9662},"to":45.9,"fr":56.1,"hab":{"coral":343.0,"mangrove":141.0,"seagrass":868.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":26.0},"spp":8,"bd":75.5,"ht":0.059,"pr":{"fishing":0.269,"habitat_destruction":0.301,"pollution":0.442,"climate":0.252,"invasives":0.033},"cw":20.4,"mpa":0.089,"catch":1.7,"ao":0.048,"tj":1.7,"pk":0.782,"of":0.37,"pt":0.061,"ss":38.6,"sec":{"aquaculture":22.0,"tourism":86.0,"coastal_re":77.0,"insurance":80.0,"shipping":42.0,"finance":61.0}},{"i":"IDN","n":"Indonesia","p":{"stake":0.9409,"cond":0.4797,"press":0.9054,"gap":0.4189,"dep":0.4696,"deg":0.527,"cap":0.5},"to":94.6,"fr":65.5,"hab":{"coral":20078.0,"mangrove":29264.0,"seagrass":18036.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":14555.0},"spp":16,"bd":77.6,"ht":-0.016,"pr":{"fishing":0.269,"habitat_destruction":0.667,"pollution":0.303,"climate":0.152,"invasives":0.695},"cw":21.0,"mpa":0.1,"catch":10.9,"ao":0.2,"tj":3.3,"pk":0.936,"of":0.282,"pt":-0.021,"ss":48.1,"sec":{"aquaculture":97.0,"tourism":93.0,"coastal_re":93.0,"insurance":34.0,"shipping":93.0,"finance":82.0}},{"i":"IND","n":"India","p":{"stake":0.8666,"cond":0.4324,"press":0.7095,"gap":0.8716,"dep":0.4189,"deg":0.4437,"cap":0.5135},"to":97.3,"fr":50.0,"hab":{"coral":2024.0,"mangrove":4043.0,"seagrass":10725.0,"saltmarsh":1.0,"kelp":0.0,"tidal_flat":6224.0},"spp":16,"bd":78.4,"ht":-0.009,"pr":{"fishing":0.288,"habitat_destruction":0.6,"pollution":0.406,"climate":0.193,"invasives":0.117},"cw":0.2,"mpa":0.0,"catch":1.3,"ao":0.181,"tj":4.5,"pk":1.261,"of":0.143,"pt":-0.019,"ss":51.9,"sec":{"aquaculture":89.0,"tourism":97.0,"coastal_re":99.0,"insurance":70.0,"shipping":82.0,"finance":87.0}},{"i":"IRL","n":"Ireland","p":{"stake":0.674,"cond":0.8041,"press":0.75,"gap":0.375,"dep":0.5405,"deg":0.7117,"cap":0.0439},"to":91.9,"fr":3.4,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":4.0,"saltmarsh":126.0,"kelp":27700.0,"tidal_flat":944.0},"spp":10,"bd":66.2,"ht":-0.051,"pr":{"fishing":0.159,"habitat_destruction":0.71,"pollution":0.289,"climate":0.21,"invasives":0.263},"cw":32.2,"mpa":0.078,"catch":52.5,"ao":1.0,"tj":2.0,"pk":0.03,"of":0.542,"pt":-0.027,"ss":50.6,"sec":{"aquaculture":70.0,"tourism":22.0,"coastal_re":36.0,"insurance":15.0,"shipping":89.0,"finance":46.0}},{"i":"IRN","n":"Iran","p":{"stake":0.6351,"cond":0.4561,"press":0.7297,"gap":0.6182,"dep":0.3615,"deg":0.4392,"cap":0.6588},"to":89.2,"fr":56.8,"hab":{"coral":103.0,"mangrove":106.0,"seagrass":2888.0,"saltmarsh":1.0,"kelp":0.0,"tidal_flat":1691.0},"spp":12,"bd":75.2,"ht":0.011,"pr":{"fishing":0.345,"habitat_destruction":0.569,"pollution":0.289,"climate":0.273,"invasives":0.146},"cw":7.5,"mpa":0.024,"catch":4.7,"ao":0.264,"tj":1.4,"pk":0.828,"of":0.25,"pt":0.008,"ss":43.1,"sec":{"aquaculture":83.0,"tourism":43.0,"coastal_re":64.0,"insurance":93.0,"shipping":89.0,"finance":74.0}},{"i":"IRQ","n":"Iraq","p":{"stake":0.1571,"cond":0.0709,"press":0.6081,"gap":0.9527,"dep":0.2483,"deg":0.2117,"cap":0.7568},"to":14.2,"fr":15.5,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":75.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":103.0},"spp":6,"bd":88.1,"ht":0.159,"pr":{"fishing":0.544,"habitat_destruction":0.269,"pollution":0.377,"climate":0.232,"invasives":0.045},"cw":0.0,"mpa":0.0,"catch":0.3,"ao":0.161,"tj":1.6,"pk":0.764,"of":0.0,"pt":0.0,"ss":61.6,"sec":{"aquaculture":2.0,"tourism":3.0,"coastal_re":26.0,"insurance":16.0,"shipping":24.0,"finance":14.0}},{"i":"ISL","n":"Iceland","p":{"stake":0.5693,"cond":0.8953,"press":0.6014,"gap":0.5946,"dep":0.6909,"deg":0.6171,"cap":0.0811},"to":95.3,"fr":12.2,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":34.0,"kelp":58951.0,"tidal_flat":0.0},"spp":7,"bd":63.1,"ht":-0.083,"pr":{"fishing":0.293,"habitat_destruction":0.582,"pollution":0.131,"climate":0.246,"invasives":0.208},"cw":13.6,"mpa":0.014,"catch":2660.1,"ao":0.909,"tj":6.2,"pk":0.006,"of":0.651,"pt":-0.015,"ss":59.7,"sec":{"aquaculture":78.0,"tourism":5.0,"coastal_re":4.0,"insurance":28.0,"shipping":68.0,"finance":37.0}},{"i":"ISR","n":"Israel","p":{"stake":0.3395,"cond":0.5642,"press":0.9797,"gap":0.8074,"dep":0.3159,"deg":0.4707,"cap":0.1723},"to":91.2,"fr":5.4,"hab":{"coral":1.0,"mangrove":0.0,"seagrass":18.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":6.0},"spp":11,"bd":65.7,"ht":0.067,"pr":{"fishing":0.17,"habitat_destruction":0.707,"pollution":0.401,"climate":0.354,"invasives":0.759},"cw":0.9,"mpa":0.001,"catch":0.5,"ao":0.707,"tj":1.8,"pk":0.075,"of":0.292,"pt":-0.004,"ss":46.1,"sec":{"aquaculture":24.0,"tourism":29.0,"coastal_re":33.0,"insurance":37.0,"shipping":68.0,"finance":38.0}},{"i":"ITA","n":"Italy","p":{"stake":0.4611,"cond":0.9155,"press":0.9932,"gap":0.2635,"dep":0.5963,"deg":0.7252,"cap":0.2027},"to":84.5,"fr":41.9,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":3764.0,"saltmarsh":480.0,"kelp":633.0,"tidal_flat":253.0},"spp":8,"bd":63.9,"ht":-0.129,"pr":{"fishing":0.158,"habitat_destruction":0.766,"pollution":0.305,"climate":0.321,"invasives":0.892},"cw":36.7,"mpa":0.231,"catch":6.5,"ao":0.713,"tj":6.1,"pk":0.628,"of":0.559,"pt":-0.239,"ss":58.9,"sec":{"aquaculture":80.0,"tourism":52.0,"coastal_re":53.0,"insurance":72.0,"shipping":82.0,"finance":68.0}},{"i":"JAM","n":"Jamaica","p":{"stake":0.603,"cond":0.4155,"press":0.2905,"gap":0.4696,"dep":0.6571,"deg":0.3559,"cap":0.5642},"to":52.0,"fr":69.6,"hab":{"coral":441.0,"mangrove":92.0,"seagrass":4378.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":10.0},"spp":11,"bd":73.6,"ht":0.072,"pr":{"fishing":0.069,"habitat_destruction":0.273,"pollution":0.351,"climate":0.304,"invasives":0.099},"cw":26.7,"mpa":0.026,"catch":14.7,"ao":0.155,"tj":7.9,"pk":6.802,"of":0.452,"pt":0.072,"ss":58.9,"sec":{"aquaculture":32.0,"tourism":95.0,"coastal_re":81.0,"insurance":91.0,"shipping":77.0,"finance":75.0}},{"i":"JPN","n":"Japan","p":{"stake":0.9696,"cond":0.5574,"press":0.8784,"gap":0.1993,"dep":0.473,"deg":0.6622,"cap":0.1182},"to":79.7,"fr":14.2,"hab":{"coral":1053.0,"mangrove":8.0,"seagrass":558.0,"saltmarsh":1.0,"kelp":100416.0,"tidal_flat":898.0},"spp":20,"bd":74.7,"ht":-0.016,"pr":{"fishing":0.178,"habitat_destruction":0.761,"pollution":0.266,"climate":0.307,"invasives":0.496},"cw":55.6,"mpa":0.267,"catch":33.4,"ao":0.693,"tj":1.8,"pk":0.08,"of":0.429,"pt":-0.035,"ss":47.2,"sec":{"aquaculture":93.0,"tourism":67.0,"coastal_re":65.0,"insurance":84.0,"shipping":99.0,"finance":82.0}},{"i":"KEN","n":"Kenya","p":{"stake":0.5912,"cond":0.402,"press":0.277,"gap":0.5676,"dep":0.2855,"deg":0.4707,"cap":0.7061},"to":53.4,"fr":48.6,"hab":{"coral":419.0,"mangrove":547.0,"seagrass":178.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":316.0},"spp":13,"bd":83.7,"ht":-0.029,"pr":{"fishing":0.187,"habitat_destruction":0.25,"pollution":0.343,"climate":0.234,"invasives":0.045},"cw":15.7,"mpa":0.021,"catch":0.4,"ao":0.078,"tj":2.8,"pk":0.972,"of":0.103,"pt":-0.017,"ss":48.1,"sec":{"aquaculture":28.0,"tourism":93.0,"coastal_re":89.0,"insurance":86.0,"shipping":39.0,"finance":67.0}},{"i":"KHM","n":"Cambodia","p":{"stake":0.4713,"cond":0.3243,"press":0.3378,"gap":0.5,"dep":0.5304,"deg":0.473,"cap":0.7432},"to":45.3,"fr":88.5,"hab":{"coral":59.0,"mangrove":623.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":97.0},"spp":11,"bd":86.9,"ht":-0.019,"pr":{"fishing":0.295,"habitat_destruction":0.207,"pollution":0.366,"climate":0.171,"invasives":0.084},"cw":16.4,"mpa":0.059,"catch":10.3,"ao":0.072,"tj":12.5,"pk":0.802,"of":0.469,"pt":-0.022,"ss":72.0,"sec":{"aquaculture":66.0,"tourism":78.0,"coastal_re":60.0,"insurance":52.0,"shipping":63.0,"finance":64.0}},{"i":"KIR","n":"Kiribati","p":{"stake":0.6115,"cond":0.4358,"press":0.0135,"gap":0.4291,"dep":0.6917,"deg":0.4459,"cap":0.8311},"to":3.4,"fr":98.0,"hab":{"coral":1997.0,"mangrove":3.0,"seagrass":543.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":337.0},"spp":12,"bd":85.8,"ht":-0.056,"pr":{"fishing":0.034,"habitat_destruction":0.243,"pollution":0.169,"climate":0.138,"invasives":0.014},"cw":12.4,"mpa":0.218,"catch":2095.5,"ao":0.107,"tj":5.8,"pk":3.436,"of":0.419,"pt":-0.043,"ss":73.7,"sec":{"aquaculture":51.0,"tourism":80.0,"coastal_re":73.0,"insurance":43.0,"shipping":19.0,"finance":53.0}},{"i":"KNA","n":"St. Kitts and Nevis","p":{"stake":0.2838,"cond":0.1622,"press":0.1554,"gap":0.2534,"dep":0.7179,"deg":0.2905,"cap":0.3243},"to":4.1,"fr":29.7,"hab":{"coral":45.0,"mangrove":0.0,"seagrass":60.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":4.0},"spp":9,"bd":87.7,"ht":0.051,"pr":{"fishing":0.124,"habitat_destruction":0.304,"pollution":0.307,"climate":0.197,"invasives":0.001},"cw":55.6,"mpa":0.134,"catch":26.3,"ao":0.406,"tj":15.7,"pk":1.008,"of":0.429,"pt":0.054,"ss":70.4,"sec":{"aquaculture":22.0,"tourism":50.0,"coastal_re":31.0,"insurance":18.0,"shipping":27.0,"finance":29.0}},{"i":"KOR","n":"South Korea","p":{"stake":0.7416,"cond":0.6824,"press":0.9257,"gap":0.3919,"dep":0.3986,"deg":0.6779,"cap":0.1318},"to":95.9,"fr":12.8,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":32356.0,"tidal_flat":2265.0},"spp":11,"bd":70.0,"ht":-0.017,"pr":{"fishing":0.236,"habitat_destruction":0.812,"pollution":0.315,"climate":0.37,"invasives":0.397},"cw":25.5,"mpa":0.093,"catch":26.3,"ao":0.75,"tj":1.1,"pk":0.0,"of":0.429,"pt":-0.023,"ss":40.9,"sec":{"aquaculture":91.0,"tourism":55.0,"coastal_re":47.0,"insurance":68.0,"shipping":96.0,"finance":71.0}},{"i":"KWT","n":"Kuwait","p":{"stake":0.277,"cond":0.3345,"press":0.8378,"gap":0.6081,"dep":0.5135,"deg":0.3311,"cap":0.348},"to":62.2,"fr":23.0,"hab":{"coral":75.0,"mangrove":0.0,"seagrass":1768.0,"saltmarsh":1.0,"kelp":0.0,"tidal_flat":311.0},"spp":5,"bd":77.9,"ht":0.037,"pr":{"fishing":0.561,"habitat_destruction":0.622,"pollution":0.263,"climate":0.281,"invasives":0.179},"cw":6.7,"mpa":0.045,"catch":2.1,"ao":0.743,"tj":2.2,"pk":2.971,"of":0.1,"pt":-0.003,"ss":52.8,"sec":{"aquaculture":30.0,"tourism":18.0,"coastal_re":36.0,"insurance":42.0,"shipping":50.0,"finance":35.0}},{"i":"LBN","n":"Lebanon","p":{"stake":0.0828,"cond":0.5236,"press":0.4595,"gap":0.7061,"dep":0.2736,"deg":0.7365,"cap":0.7973},"to":27.0,"fr":81.8,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":1.0},"spp":6,"bd":60.1,"ht":0.274,"pr":{"fishing":0.167,"habitat_destruction":0.33,"pollution":0.377,"climate":0.37,"invasives":0.052},"cw":2.7,"mpa":0.008,"catch":1.0,"ao":0.165,"tj":5.4,"pk":0.0,"of":0.55,"pt":-0.109,"ss":54.7,"sec":{"aquaculture":7.0,"tourism":36.0,"coastal_re":5.0,"insurance":6.0,"shipping":9.0,"finance":13.0}},{"i":"LBR","n":"Liberia","p":{"stake":0.2618,"cond":0.4865,"press":0.4324,"gap":0.7466,"dep":0.3421,"deg":0.4482,"cap":0.9459},"to":58.8,"fr":77.7,"hab":{"coral":0.0,"mangrove":190.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":84.0},"spp":8,"bd":73.5,"ht":0.029,"pr":{"fishing":0.041,"habitat_destruction":0.633,"pollution":0.345,"climate":0.25,"invasives":0.0},"cw":3.8,"mpa":0.002,"catch":18.3,"ao":0.024,"tj":3.2,"pk":0.266,"of":0.323,"pt":0.008,"ss":47.6,"sec":{"aquaculture":28.0,"tourism":34.0,"coastal_re":39.0,"insurance":36.0,"shipping":7.0,"finance":29.0}},{"i":"LBY","n":"Libya","p":{"stake":0.2111,"cond":0.5642,"press":0.527,"gap":0.9527,"dep":0.2703,"deg":0.8761,"cap":0.7905},"to":68.2,"fr":89.2,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":12.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":45.0},"spp":8,"bd":65.8,"ht":0.062,"pr":{"fishing":0.136,"habitat_destruction":0.491,"pollution":0.326,"climate":0.308,"invasives":0.125},"cw":0.0,"mpa":0.0,"catch":4.8,"ao":0.361,"tj":0.9,"pk":0.006,"of":0.564,"pt":-0.155,"ss":42.0,"sec":{"aquaculture":49.0,"tourism":14.0,"coastal_re":16.0,"insurance":41.0,"shipping":31.0,"finance":30.0}},{"i":"LCA","n":"Saint Lucia","p":{"stake":0.1503,"cond":0.3446,"press":0.2162,"gap":0.7027,"dep":0.5541,"deg":0.4032,"cap":0.4139},"to":16.9,"fr":45.3,"hab":{"coral":24.0,"mangrove":2.0,"seagrass":8.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":12.0},"spp":7,"bd":86.3,"ht":-0.023,"pr":{"fishing":0.093,"habitat_destruction":0.295,"pollution":0.351,"climate":0.225,"invasives":0.014},"cw":4.5,"mpa":0.007,"catch":11.0,"ao":0.217,"tj":13.2,"pk":0.25,"of":0.458,"pt":-0.012,"ss":71.8,"sec":{"aquaculture":13.0,"tourism":46.0,"coastal_re":22.0,"insurance":17.0,"shipping":17.0,"finance":23.0}},{"i":"LKA","n":"Sri Lanka","p":{"stake":0.6943,"cond":0.4324,"press":0.3649,"gap":0.7872,"dep":0.5439,"deg":0.4662,"cap":0.6318},"to":76.4,"fr":80.4,"hab":{"coral":109.0,"mangrove":178.0,"seagrass":2891.0,"saltmarsh":1.0,"kelp":0.0,"tidal_flat":239.0},"spp":14,"bd":80.6,"ht":-0.022,"pr":{"fishing":0.147,"habitat_destruction":0.507,"pollution":0.316,"climate":0.175,"invasives":0.018},"cw":1.1,"mpa":0.002,"catch":8.3,"ao":0.219,"tj":5.1,"pk":1.559,"of":0.13,"pt":-0.025,"ss":50.7,"sec":{"aquaculture":77.0,"tourism":89.0,"coastal_re":95.0,"insurance":65.0,"shipping":45.0,"finance":74.0}},{"i":"LTU","n":"Lithuania","p":{"stake":0.0507,"cond":0.7297,"press":0.8446,"gap":0.0709,"dep":0.3074,"deg":0.7027,"cap":0.2061},"to":6.8,"fr":16.9,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":8.0,"tidal_flat":11.0},"spp":2,"bd":71.8,"ht":-0.054,"pr":{"fishing":0.447,"habitat_destruction":0.521,"pollution":0.366,"climate":0.41,"invasives":0.208},"cw":82.4,"mpa":0.824,"catch":4.5,"ao":0.662,"tj":1.6,"pk":0.001,"of":0.64,"pt":-0.016,"ss":53.6,"sec":{"aquaculture":9.0,"tourism":3.0,"coastal_re":3.0,"insurance":3.0,"shipping":5.0,"finance":5.0}},{"i":"LVA","n":"Latvia","p":{"stake":0.2703,"cond":0.75,"press":0.8243,"gap":0.1216,"dep":0.4493,"deg":0.5878,"cap":0.277},"to":37.2,"fr":32.4,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":4.0,"kelp":2545.0,"tidal_flat":19.0},"spp":2,"bd":72.6,"ht":-0.083,"pr":{"fishing":0.414,"habitat_destruction":0.516,"pollution":0.351,"climate":0.429,"invasives":0.144},"cw":64.0,"mpa":0.538,"catch":13.9,"ao":0.539,"tj":3.2,"pk":0.007,"of":0.625,"pt":-0.015,"ss":60.4,"sec":{"aquaculture":67.0,"tourism":28.0,"coastal_re":19.0,"insurance":38.0,"shipping":51.0,"finance":41.0}},{"i":"MAR","n":"Morocco","p":{"stake":0.7568,"cond":0.5135,"press":0.6689,"gap":0.5574,"dep":0.4257,"deg":0.5788,"cap":0.5845},"to":89.9,"fr":77.0,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":11835.0,"tidal_flat":130.0},"spp":13,"bd":66.3,"ht":0.098,"pr":{"fishing":0.198,"habitat_destruction":0.707,"pollution":0.367,"climate":0.269,"invasives":0.02},"cw":16.0,"mpa":0.023,"catch":18.3,"ao":0.126,"tj":6.4,"pk":0.0,"of":0.484,"pt":-0.015,"ss":55.5,"sec":{"aquaculture":93.0,"tourism":76.0,"coastal_re":55.0,"insurance":53.0,"shipping":79.0,"finance":71.0}},{"i":"MDG","n":"Madagascar","p":{"stake":0.8598,"cond":0.2534,"press":0.5,"gap":0.5507,"dep":0.3767,"deg":0.2421,"cap":0.9088},"to":68.9,"fr":37.8,"hab":{"coral":2435.0,"mangrove":2769.0,"seagrass":7505.0,"saltmarsh":58.0,"kelp":65.0,"tidal_flat":1837.0},"spp":16,"bd":79.8,"ht":0.071,"pr":{"fishing":0.11,"habitat_destruction":0.649,"pollution":0.284,"climate":0.19,"invasives":0.139},"cw":13.3,"mpa":0.035,"catch":4.6,"ao":0.025,"tj":3.3,"pk":1.684,"of":0.154,"pt":0.092,"ss":55.2,"sec":{"aquaculture":69.0,"tourism":92.0,"coastal_re":79.0,"insurance":64.0,"shipping":70.0,"finance":75.0}},{"i":"MDV","n":"Maldives","p":{"stake":0.6301,"cond":0.3345,"press":0.3176,"gap":0.7568,"dep":0.8108,"deg":0.1329,"cap":0.5507},"to":64.2,"fr":23.6,"hab":{"coral":2749.0,"mangrove":3.0,"seagrass":3273.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":96.0},"spp":11,"bd":82.0,"ht":0.007,"pr":{"fishing":0.086,"habitat_destruction":0.5,"pollution":0.335,"climate":0.189,"invasives":0.0},"cw":1.8,"mpa":0.003,"catch":151.5,"ao":0.282,"tj":8.1,"pk":19.576,"of":0.111,"pt":0.007,"ss":80.7,"sec":{"aquaculture":61.0,"tourism":91.0,"coastal_re":74.0,"insurance":47.0,"shipping":14.0,"finance":57.0}},{"i":"MEX","n":"Mexico","p":{"stake":0.9426,"cond":0.3074,"press":0.8514,"gap":0.1723,"dep":0.6672,"deg":0.2793,"cap":0.5338},"to":60.1,"fr":53.4,"hab":{"coral":1027.0,"mangrove":9947.0,"seagrass":29497.0,"saltmarsh":2931.0,"kelp":4117.0,"tidal_flat":2731.0},"spp":19,"bd":80.8,"ht":0.015,"pr":{"fishing":0.071,"habitat_destruction":0.464,"pollution":0.249,"climate":0.236,"invasives":0.949},"cw":37.5,"mpa":0.71,"catch":12.6,"ao":0.315,"tj":7.5,"pk":2.508,"of":0.321,"pt":0.01,"ss":61.8,"sec":{"aquaculture":72.0,"tourism":70.0,"coastal_re":76.0,"insurance":87.0,"shipping":97.0,"finance":81.0}},{"i":"MHL","n":"Marshall Is.","p":{"stake":0.5591,"cond":0.3547,"press":0.2568,"gap":0.6351,"dep":0.685,"deg":0.4358,"cap":0.7264},"to":50.7,"fr":95.3,"hab":{"coral":2006.0,"mangrove":1.0,"seagrass":530.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":181.0},"spp":11,"bd":87.3,"ht":-0.032,"pr":{"fishing":0.042,"habitat_destruction":0.41,"pollution":0.333,"climate":0.207,"invasives":0.029},"cw":11.3,"mpa":0.009,"catch":1062.7,"ao":0.065,"tj":5.8,"pk":8.947,"of":0.455,"pt":-0.024,"ss":73.8,"sec":{"aquaculture":68.0,"tourism":95.0,"coastal_re":86.0,"insurance":81.0,"shipping":25.0,"finance":71.0}},{"i":"MLT","n":"Malta","p":{"stake":0.1774,"cond":0.9122,"press":0.8176,"gap":0.1554,"dep":0.7044,"deg":0.6599,"cap":0.2027},"to":38.5,"fr":47.3,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":114.0,"saltmarsh":0.0,"kelp":22.0,"tidal_flat":0.0},"spp":7,"bd":64.2,"ht":-0.143,"pr":{"fishing":0.14,"habitat_destruction":0.768,"pollution":0.384,"climate":0.345,"invasives":0.202},"cw":88.2,"mpa":0.248,"catch":12.5,"ao":0.755,"tj":11.1,"pk":0.868,"of":0.569,"pt":-0.28,"ss":73.5,"sec":{"aquaculture":42.0,"tourism":37.0,"coastal_re":28.0,"insurance":39.0,"shipping":30.0,"finance":35.0}},{"i":"MMR","n":"Myanmar","p":{"stake":0.7956,"cond":0.4223,"press":0.4527,"gap":0.6588,"dep":0.3733,"deg":0.5766,"cap":0.8919},"to":81.8,"fr":90.5,"hab":{"coral":606.0,"mangrove":5370.0,"seagrass":2951.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":3487.0},"spp":14,"bd":84.0,"ht":-0.034,"pr":{"fishing":0.241,"habitat_destruction":0.484,"pollution":0.344,"climate":0.17,"invasives":0.057},"cw":4.6,"mpa":0.016,"catch":15.9,"ao":0.067,"tj":1.9,"pk":0.908,"of":0.194,"pt":-0.049,"ss":45.1,"sec":{"aquaculture":92.0,"tourism":96.0,"coastal_re":97.0,"insurance":62.0,"shipping":51.0,"finance":80.0}},{"i":"MNE","n":"Montenegro","p":{"stake":0.1909,"cond":0.8243,"press":0.6554,"gap":0.8446,"dep":0.3361,"deg":0.6779,"cap":0.3649},"to":77.7,"fr":38.5,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":1.0,"kelp":0.0,"tidal_flat":20.0},"spp":8,"bd":62.8,"ht":-0.04,"pr":{"fishing":0.217,"habitat_destruction":0.57,"pollution":0.275,"climate":0.376,"invasives":0.071},"cw":0.3,"mpa":0.001,"catch":1.0,"ao":0.35,"tj":4.6,"pk":0.005,"of":0.516,"pt":-0.015,"ss":49.1,"sec":{"aquaculture":32.0,"tourism":24.0,"coastal_re":11.0,"insurance":25.0,"shipping":29.0,"finance":24.0}},{"i":"MOZ","n":"Mozambique","p":{"stake":0.799,"cond":0.6605,"press":0.4122,"gap":0.4291,"dep":0.2838,"deg":0.5845,"cap":0.8986},"to":79.1,"fr":79.1,"hab":{"coral":1705.0,"mangrove":2973.0,"seagrass":737.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":2157.0},"spp":15,"bd":75.2,"ht":-0.07,"pr":{"fishing":0.082,"habitat_destruction":0.657,"pollution":0.307,"climate":0.169,"invasives":0.033},"cw":25.2,"mpa":0.071,"catch":4.6,"ao":0.021,"tj":2.1,"pk":1.026,"of":0.136,"pt":-0.07,"ss":45.0,"sec":{"aquaculture":74.0,"tourism":97.0,"coastal_re":98.0,"insurance":74.0,"shipping":62.0,"finance":81.0}},{"i":"MRT","n":"Mauritania","p":{"stake":0.4932,"cond":0.4358,"press":0.7365,"gap":0.2669,"dep":0.4012,"deg":0.5743,"cap":0.8277},"to":59.5,"fr":89.9,"hab":{"coral":0.0,"mangrove":1.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":523.0},"spp":12,"bd":72.5,"ht":0.075,"pr":{"fishing":0.384,"habitat_destruction":0.646,"pollution":0.313,"climate":0.268,"invasives":0.01},"cw":46.2,"mpa":0.138,"catch":259.8,"ao":0.087,"tj":3.2,"pk":0.001,"of":0.355,"pt":-0.004,"ss":33.8,"sec":{"aquaculture":89.0,"tourism":33.0,"coastal_re":30.0,"insurance":55.0,"shipping":47.0,"finance":51.0}},{"i":"MUS","n":"Mauritius","p":{"stake":0.3361,"cond":0.4696,"press":0.3514,"gap":0.8345,"dep":0.6419,"deg":0.2838,"cap":0.3074},"to":61.5,"fr":22.3,"hab":{"coral":733.0,"mangrove":4.0,"seagrass":348.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":12.0},"spp":8,"bd":76.4,"ht":-0.003,"pr":{"fishing":0.049,"habitat_destruction":0.551,"pollution":0.242,"climate":0.207,"invasives":0.086},"cw":1.2,"mpa":0.0,"catch":14.2,"ao":0.344,"tj":5.1,"pk":3.068,"of":0.179,"pt":-0.003,"ss":59.8,"sec":{"aquaculture":20.0,"tourism":55.0,"coastal_re":39.0,"insurance":32.0,"shipping":28.0,"finance":35.0}},{"i":"MYS","n":"Malaysia","p":{"stake":0.8091,"cond":0.4899,"press":0.6824,"gap":0.4324,"dep":0.674,"deg":0.3784,"cap":0.2804},"to":87.2,"fr":31.1,"hab":{"coral":1703.0,"mangrove":5226.0,"seagrass":1678.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":1734.0},"spp":15,"bd":76.9,"ht":-0.012,"pr":{"fishing":0.39,"habitat_destruction":0.737,"pollution":0.243,"climate":0.161,"invasives":0.06},"cw":19.2,"mpa":0.106,"catch":46.8,"ao":0.458,"tj":5.1,"pk":1.159,"of":0.25,"pt":-0.016,"ss":59.2,"sec":{"aquaculture":97.0,"tourism":69.0,"coastal_re":66.0,"insurance":21.0,"shipping":87.0,"finance":68.0}},{"i":"NAM","n":"Namibia","p":{"stake":0.7872,"cond":0.3986,"press":0.1622,"gap":0.3986,"dep":0.4696,"deg":0.6509,"cap":0.5777},"to":36.5,"fr":87.2,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":25641.0,"tidal_flat":87.0},"spp":13,"bd":70.1,"ht":0.521,"pr":{"fishing":0.108,"habitat_destruction":0.441,"pollution":0.146,"climate":0.156,"invasives":0.084},"cw":34.0,"mpa":0.057,"catch":187.9,"ao":0.152,"tj":4.6,"pk":0.0,"of":0.69,"pt":-0.015,"ss":55.2,"sec":{"aquaculture":85.0,"tourism":11.0,"coastal_re":17.0,"insurance":3.0,"shipping":74.0,"finance":38.0}},{"i":"NGA","n":"Nigeria","p":{"stake":0.5084,"cond":0.1588,"press":0.5743,"gap":0.8277,"dep":0.3395,"deg":0.3086,"cap":0.8041},"to":54.7,"fr":39.9,"hab":{"coral":0.0,"mangrove":8469.0,"seagrass":17754.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":1258.0},"spp":7,"bd":81.3,"ht":0.274,"pr":{"fishing":0.214,"habitat_destruction":0.506,"pollution":0.451,"climate":0.242,"invasives":0.015},"cw":0.7,"mpa":0.001,"catch":1.8,"ao":0.084,"tj":1.3,"pk":9.495,"of":0.211,"pt":0.284,"ss":49.5,"sec":{"aquaculture":33.0,"tourism":59.0,"coastal_re":88.0,"insurance":75.0,"shipping":47.0,"finance":60.0}},{"i":"NIC","n":"Nicaragua","p":{"stake":0.6926,"cond":0.1284,"press":0.3986,"gap":0.1554,"dep":0.4949,"deg":0.277,"cap":0.8142},"to":12.8,"fr":60.1,"hab":{"coral":467.0,"mangrove":754.0,"seagrass":5568.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":188.0},"spp":12,"bd":85.8,"ht":0.102,"pr":{"fishing":0.097,"habitat_destruction":0.21,"pollution":0.31,"climate":0.257,"invasives":0.337},"cw":50.0,"mpa":0.539,"catch":5.4,"ao":0.098,"tj":4.1,"pk":4.58,"of":0.343,"pt":0.105,"ss":58.6,"sec":{"aquaculture":25.0,"tourism":61.0,"coastal_re":76.0,"insurance":88.0,"shipping":86.0,"finance":67.0}},{"i":"NLD","n":"Netherlands","p":{"stake":0.4003,"cond":0.8581,"press":0.9392,"gap":0.0439,"dep":0.5845,"deg":0.7635,"cap":0.0642},"to":27.7,"fr":8.8,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":61.0,"saltmarsh":229.0,"kelp":8483.0,"tidal_flat":1688.0},"spp":4,"bd":68.0,"ht":-0.099,"pr":{"fishing":0.568,"habitat_destruction":0.806,"pollution":0.41,"climate":0.359,"invasives":0.067},"cw":91.8,"mpa":0.898,"catch":8.5,"ao":0.965,"tj":5.6,"pk":0.178,"of":0.507,"pt":-0.093,"ss":49.6,"sec":{"aquaculture":61.0,"tourism":32.0,"coastal_re":43.0,"insurance":46.0,"shipping":66.0,"finance":49.0}},{"i":"NOR","n":"Norway","p":{"stake":0.728,"cond":0.848,"press":0.7635,"gap":0.3243,"dep":0.6622,"deg":0.6464,"cap":0.0304},"to":93.2,"fr":1.4,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":63.0,"saltmarsh":1.0,"kelp":80019.0,"tidal_flat":10.0},"spp":10,"bd":65.3,"ht":-0.064,"pr":{"fishing":0.181,"habitat_destruction":0.652,"pollution":0.183,"climate":0.353,"invasives":0.268},"cw":29.4,"mpa":0.167,"catch":303.0,"ao":1.0,"tj":5.4,"pk":0.002,"of":0.512,"pt":-0.379,"ss":68.7,"sec":{"aquaculture":68.0,"tourism":10.0,"coastal_re":7.0,"insurance":61.0,"shipping":84.0,"finance":46.0}},{"i":"NRU","n":"Nauru","p":{"stake":0.2821,"cond":0.3818,"press":0.1959,"gap":0.9527,"dep":0.6394,"deg":0.5056,"cap":0.6081},"to":35.8,"fr":91.2,"hab":{"coral":6.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":0.0},"spp":10,"bd":85.6,"ht":-0.03,"pr":{"fishing":0.039,"habitat_destruction":0.395,"pollution":0.319,"climate":0.212,"invasives":0.0},"cw":0.0,"mpa":0.0,"catch":3888.5,"ao":0.234,"tj":5.8,"pk":0.408,"of":0.545,"pt":-0.03,"ss":82.4,"sec":{"aquaculture":56.0,"tourism":66.0,"coastal_re":44.0,"insurance":34.0,"shipping":1.0,"finance":40.0}},{"i":"NZL","n":"New Zealand","p":{"stake":0.9071,"cond":0.2348,"press":0.4257,"gap":0.3547,"dep":0.6892,"deg":0.3266,"cap":0.1115},"to":50.0,"fr":4.7,"hab":{"coral":0.0,"mangrove":309.0,"seagrass":0.0,"saltmarsh":197.0,"kelp":108064.0,"tidal_flat":1585.0},"spp":14,"bd":78.8,"ht":0.126,"pr":{"fishing":0.038,"habitat_destruction":0.642,"pollution":0.138,"climate":0.33,"invasives":0.116},"cw":7.6,"mpa":0.991,"catch":122.6,"ao":0.736,"tj":8.5,"pk":0.039,"of":0.429,"pt":-0.01,"ss":81.6,"sec":{"aquaculture":50.0,"tourism":7.0,"coastal_re":28.0,"insurance":73.0,"shipping":73.0,"finance":46.0}},{"i":"OMN","n":"Oman","p":{"stake":0.4831,"cond":0.4054,"press":0.3919,"gap":0.6351,"dep":0.5422,"deg":0.4257,"cap":0.3243},"to":62.8,"fr":33.1,"hab":{"coral":266.0,"mangrove":1.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":168.0},"spp":12,"bd":74.6,"ht":0.058,"pr":{"fishing":0.208,"habitat_destruction":0.511,"pollution":0.203,"climate":0.238,"invasives":0.047},"cw":10.3,"mpa":0.011,"catch":27.9,"ao":0.531,"tj":3.9,"pk":0.106,"of":0.138,"pt":-0.077,"ss":60.6,"sec":{"aquaculture":46.0,"tourism":25.0,"coastal_re":16.0,"insurance":41.0,"shipping":57.0,"finance":37.0}},{"i":"PAK","n":"Pakistan","p":{"stake":0.549,"cond":0.5845,"press":0.5946,"gap":0.6588,"dep":0.2568,"deg":0.5608,"cap":0.7838},"to":88.5,"fr":60.8,"hab":{"coral":0.0,"mangrove":805.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":1737.0},"spp":11,"bd":71.6,"ht":0.006,"pr":{"fishing":0.267,"habitat_destruction":0.469,"pollution":0.436,"climate":0.26,"invasives":0.016},"cw":8.3,"mpa":0.008,"catch":2.8,"ao":0.091,"tj":2.1,"pk":0.374,"of":0.148,"pt":-0.018,"ss":35.9,"sec":{"aquaculture":55.0,"tourism":78.0,"coastal_re":92.0,"insurance":91.0,"shipping":64.0,"finance":76.0}},{"i":"PAN","n":"Panama","p":{"stake":0.8057,"cond":0.1689,"press":0.1081,"gap":0.277,"dep":0.6622,"deg":0.2658,"cap":0.375},"to":10.1,"fr":29.1,"hab":{"coral":624.0,"mangrove":1545.0,"seagrass":9915.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":1033.0},"spp":14,"bd":82.6,"ht":0.138,"pr":{"fishing":0.102,"habitat_destruction":0.301,"pollution":0.284,"climate":0.181,"invasives":0.02},"cw":19.5,"mpa":0.876,"catch":17.1,"ao":0.49,"tj":5.0,"pk":2.781,"of":0.333,"pt":0.152,"ss":58.0,"sec":{"aquaculture":40.0,"tourism":51.0,"coastal_re":54.0,"insurance":29.0,"shipping":66.0,"finance":48.0}},{"i":"PER","n":"Peru","p":{"stake":0.7432,"cond":0.7196,"press":0.1757,"gap":0.5878,"dep":0.4392,"deg":0.5113,"cap":0.5709},"to":66.2,"fr":66.9,"hab":{"coral":0.0,"mangrove":52.0,"seagrass":0.0,"saltmarsh":328.0,"kelp":8090.0,"tidal_flat":390.0},"spp":13,"bd":75.7,"ht":-0.332,"pr":{"fishing":0.151,"habitat_destruction":0.248,"pollution":0.284,"climate":0.101,"invasives":0.153},"cw":15.0,"mpa":0.016,"catch":55.4,"ao":0.215,"tj":2.0,"pk":0.131,"of":0.4,"pt":-0.004,"ss":50.0,"sec":{"aquaculture":87.0,"tourism":75.0,"coastal_re":74.0,"insurance":11.0,"shipping":76.0,"finance":65.0}},{"i":"PHL","n":"Philippines","p":{"stake":0.8936,"cond":0.4493,"press":0.4459,"gap":0.5541,"dep":0.603,"deg":0.4077,"cap":0.598},"to":81.1,"fr":78.4,"hab":{"coral":12074.0,"mangrove":2841.0,"seagrass":15050.0,"saltmarsh":0.0,"kelp":55.0,"tidal_flat":2182.0},"spp":16,"bd":82.2,"ht":-0.034,"pr":{"fishing":0.181,"habitat_destruction":0.361,"pollution":0.362,"climate":0.184,"invasives":0.199},"cw":10.3,"mpa":0.058,"catch":13.5,"ao":0.141,"tj":10.8,"pk":1.251,"of":0.349,"pt":-0.037,"ss":71.0,"sec":{"aquaculture":90.0,"tourism":99.0,"coastal_re":97.0,"insurance":66.0,"shipping":88.0,"finance":88.0}},{"i":"PLW","n":"Palau","p":{"stake":0.5709,"cond":0.4831,"press":0.0541,"gap":0.0186,"dep":0.7711,"deg":0.5113,"cap":0.5439},"to":0.7,"fr":94.6,"hab":{"coral":510.0,"mangrove":58.0,"seagrass":1136.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":42.0},"spp":12,"bd":84.7,"ht":-0.073,"pr":{"fishing":0.045,"habitat_destruction":0.268,"pollution":0.175,"climate":0.249,"invasives":0.028},"cw":98.5,"mpa":1.0,"catch":650.5,"ao":0.303,"tj":5.8,"pk":6.699,"of":0.462,"pt":-0.071,"ss":74.0,"sec":{"aquaculture":57.0,"tourism":73.0,"coastal_re":72.0,"insurance":92.0,"shipping":34.0,"finance":66.0}},{"i":"PNG","n":"Papua New Guinea","p":{"stake":0.8699,"cond":0.4764,"press":0.0608,"gap":0.7534,"dep":0.4341,"deg":0.5811,"cap":0.8446},"to":33.8,"fr":93.9,"hab":{"coral":7370.0,"mangrove":4492.0,"seagrass":18232.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":1330.0},"spp":15,"bd":86.2,"ht":-0.083,"pr":{"fishing":0.105,"habitat_destruction":0.149,"pollution":0.243,"climate":0.201,"invasives":0.071},"cw":1.6,"mpa":0.005,"catch":49.3,"ao":0.069,"tj":0.5,"pk":1.974,"of":0.429,"pt":-0.088,"ss":58.7,"sec":{"aquaculture":79.0,"tourism":82.0,"coastal_re":70.0,"insurance":94.0,"shipping":72.0,"finance":80.0}},{"i":"POL","n":"Poland","p":{"stake":0.3682,"cond":0.9122,"press":0.9189,"gap":0.0743,"dep":0.3041,"deg":0.8176,"cap":0.2534},"to":43.2,"fr":25.7,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":3.0,"saltmarsh":1.0,"kelp":7279.0,"tidal_flat":33.0},"spp":2,"bd":66.6,"ht":-0.355,"pr":{"fishing":0.476,"habitat_destruction":0.657,"pollution":0.33,"climate":0.405,"invasives":0.253},"cw":82.4,"mpa":0.754,"catch":2.0,"ao":0.584,"tj":1.9,"pk":0.005,"of":0.621,"pt":-0.292,"ss":53.8,"sec":{"aquaculture":76.0,"tourism":26.0,"coastal_re":34.0,"insurance":54.0,"shipping":70.0,"finance":52.0}},{"i":"PRI","n":"Puerto Rico","p":{"stake":0.4916,"cond":0.4527,"press":0.1419,"gap":0.473,"dep":0.5625,"deg":0.4707,"cap":0.4831},"to":28.4,"fr":66.2,"hab":{"coral":184.0,"mangrove":90.0,"seagrass":807.0,"saltmarsh":60.0,"kelp":0.0,"tidal_flat":31.0},"spp":11,"bd":77.4,"ht":-0.005,"pr":{"fishing":0.06,"habitat_destruction":0.297,"pollution":0.269,"climate":0.271,"invasives":0.033},"cw":21.9,"mpa":0.055,"catch":1.3,"ao":0.579,"tj":6.5,"pk":1.222,"of":0.476,"pt":-0.004,"ss":59.3,"sec":{"aquaculture":34.0,"tourism":81.0,"coastal_re":66.0,"insurance":78.0,"shipping":64.0,"finance":64.0}},{"i":"PRT","n":"Portugal","p":{"stake":0.826,"cond":0.2027,"press":0.3716,"gap":0.2669,"dep":0.5726,"deg":0.3536,"cap":0.2331},"to":29.1,"fr":18.2,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":280.0,"kelp":12248.0,"tidal_flat":360.0},"spp":15,"bd":77.4,"ht":0.542,"pr":{"fishing":0.044,"habitat_destruction":0.446,"pollution":0.277,"climate":0.307,"invasives":0.111},"cw":44.1,"mpa":0.148,"catch":13.2,"ao":0.534,"tj":7.0,"pk":0.127,"of":0.41,"pt":-0.015,"ss":76.6,"sec":{"aquaculture":30.0,"tourism":53.0,"coastal_re":53.0,"insurance":78.0,"shipping":92.0,"finance":61.0}},{"i":"QAT","n":"Qatar","p":{"stake":0.272,"cond":0.3074,"press":0.5338,"gap":0.4797,"dep":0.6655,"deg":0.2027,"cap":0.1081},"to":41.2,"fr":2.0,"hab":{"coral":148.0,"mangrove":1.0,"seagrass":1205.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":99.0},"spp":6,"bd":82.0,"ht":0.011,"pr":{"fishing":0.324,"habitat_destruction":0.541,"pollution":0.255,"climate":0.271,"invasives":0.0},"cw":17.4,"mpa":0.072,"catch":4.6,"ao":1.0,"tj":5.4,"pk":2.049,"of":0.0,"pt":-0.008,"ss":71.6,"sec":{"aquaculture":14.0,"tourism":12.0,"coastal_re":13.0,"insurance":24.0,"shipping":26.0,"finance":18.0}},{"i":"ROU","n":"Romania","p":{"stake":0.0557,"cond":0.6081,"press":0.7703,"gap":0.0574,"dep":0.3193,"deg":0.7973,"cap":0.3277},"to":2.7,"fr":39.2,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":55.0,"kelp":0.0,"tidal_flat":0.0},"spp":0,"bd":72.8,"ht":-0.015,"pr":{"fishing":0.098,"habitat_destruction":0.538,"pollution":0.334,"climate":0.369,"invasives":0.3},"cw":93.9,"mpa":0.765,"catch":0.2,"ao":0.525,"tj":2.5,"pk":0.108,"of":0.7,"pt":-0.015,"ss":41.5,"sec":{"aquaculture":6.0,"tourism":6.0,"coastal_re":8.0,"insurance":12.0,"shipping":6.0,"finance":8.0}},{"i":"RUS","n":"Russia","p":{"stake":0.8277,"cond":0.723,"press":0.8108,"gap":0.4899,"dep":0.4375,"deg":0.5608,"cap":0.5},"to":98.0,"fr":64.2,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":1353.0,"saltmarsh":12408.0,"kelp":22020.0,"tidal_flat":1704.0},"spp":13,"bd":75.4,"ht":-0.23,"pr":{"fishing":0.17,"habitat_destruction":0.61,"pollution":0.255,"climate":0.38,"invasives":0.405},"cw":16.8,"mpa":0.069,"catch":34.4,"ao":0.476,"tj":1.1,"pk":0.164,"of":0.448,"pt":-0.038,"ss":57.1,"sec":{"aquaculture":98.0,"tourism":47.0,"coastal_re":37.0,"insurance":97.0,"shipping":84.0,"finance":73.0}},{"i":"SAU","n":"Saudi Arabia","p":{"stake":0.7584,"cond":0.6098,"press":0.7162,"gap":0.4966,"dep":0.6301,"deg":0.4842,"cap":0.1959},"to":93.9,"fr":25.0,"hab":{"coral":3417.0,"mangrove":70.0,"seagrass":261172.0,"saltmarsh":1.0,"kelp":0.0,"tidal_flat":775.0},"spp":10,"bd":75.2,"ht":-0.041,"pr":{"fishing":0.443,"habitat_destruction":0.629,"pollution":0.237,"climate":0.239,"invasives":0.058},"cw":12.3,"mpa":0.087,"catch":2.7,"ao":0.767,"tj":3.8,"pk":49.356,"of":0.167,"pt":-0.042,"ss":52.7,"sec":{"aquaculture":88.0,"tourism":61.0,"coastal_re":59.0,"insurance":85.0,"shipping":81.0,"finance":75.0}},{"i":"SDN","n":"Sudan","p":{"stake":0.5338,"cond":0.4493,"press":0.4932,"gap":0.9527,"dep":0.272,"deg":0.5811,"cap":0.9696},"to":85.1,"fr":79.7,"hab":{"coral":630.0,"mangrove":10.0,"seagrass":4833.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":147.0},"spp":9,"bd":85.7,"ht":-0.059,"pr":{"fishing":0.44,"habitat_destruction":0.301,"pollution":0.379,"climate":0.224,"invasives":0.014},"cw":0.0,"mpa":0.0,"catch":0.1,"ao":0.065,"tj":1.2,"pk":5.001,"of":0.0,"pt":-0.064,"ss":39.6,"sec":{"aquaculture":44.0,"tourism":85.0,"coastal_re":86.0,"insurance":95.0,"shipping":44.0,"finance":71.0}},{"i":"SEN","n":"Senegal","p":{"stake":0.5861,"cond":0.4696,"press":0.6892,"gap":0.3784,"dep":0.5287,"deg":0.4054,"cap":0.6486},"to":73.0,"fr":75.0,"hab":{"coral":0.0,"mangrove":1295.0,"seagrass":2982.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":268.0},"spp":11,"bd":68.1,"ht":0.16,"pr":{"fishing":0.14,"habitat_destruction":0.782,"pollution":0.397,"climate":0.251,"invasives":0.029},"cw":35.3,"mpa":0.062,"catch":40.7,"ao":0.058,"tj":3.1,"pk":4.099,"of":0.354,"pt":0.165,"ss":45.9,"sec":{"aquaculture":80.0,"tourism":72.0,"coastal_re":87.0,"insurance":82.0,"shipping":58.0,"finance":76.0}},{"i":"SGP","n":"Singapore","p":{"stake":0.2517,"cond":0.7196,"press":0.8851,"gap":0.9527,"dep":0.5726,"deg":0.6959,"cap":0.0068},"to":92.6,"fr":0.7,"hab":{"coral":3.0,"mangrove":7.0,"seagrass":241.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":13.0},"spp":8,"bd":74.5,"ht":-0.094,"pr":{"fishing":0.565,"habitat_destruction":0.709,"pollution":0.516,"climate":0.224,"invasives":0.005},"cw":0.0,"mpa":0.0,"catch":1.1,"ao":1.0,"tj":4.3,"pk":1.495,"of":0.389,"pt":-0.099,"ss":45.8,"sec":{"aquaculture":7.0,"tourism":9.0,"coastal_re":12.0,"insurance":5.0,"shipping":34.0,"finance":13.0}},{"i":"SLB","n":"Solomon Is.","p":{"stake":0.7179,"cond":0.1993,"press":0.0405,"gap":0.75,"dep":0.478,"deg":0.3919,"cap":0.9155},"to":10.8,"fr":85.8,"hab":{"coral":2865.0,"mangrove":517.0,"seagrass":1262.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":263.0},"spp":14,"bd":81.2,"ht":0.104,"pr":{"fishing":0.051,"habitat_destruction":0.191,"pollution":0.241,"climate":0.217,"invasives":0.015},"cw":2.6,"mpa":0.002,"catch":196.7,"ao":0.041,"tj":3.3,"pk":0.756,"of":0.538,"pt":0.108,"ss":62.9,"sec":{"aquaculture":43.0,"tourism":79.0,"coastal_re":45.0,"insurance":76.0,"shipping":22.0,"finance":53.0}},{"i":"SLE","n":"Sierra Leone","p":{"stake":0.6267,"cond":0.2061,"press":0.5676,"gap":0.348,"dep":0.4172,"deg":0.3761,"cap":0.9088},"to":43.9,"fr":76.4,"hab":{"coral":0.0,"mangrove":1517.0,"seagrass":8891.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":379.0},"spp":10,"bd":78.0,"ht":0.349,"pr":{"fishing":0.167,"habitat_destruction":0.591,"pollution":0.41,"climate":0.25,"invasives":0.0},"cw":44.1,"mpa":0.054,"catch":19.7,"ao":0.028,"tj":1.5,"pk":8.163,"of":0.297,"pt":0.359,"ss":45.1,"sec":{"aquaculture":64.0,"tourism":57.0,"coastal_re":84.0,"insurance":80.0,"shipping":35.0,"finance":64.0}},{"i":"SLV","n":"El Salvador","p":{"stake":0.3514,"cond":0.375,"press":0.3581,"gap":0.4527,"dep":0.3885,"deg":0.527,"cap":0.6622},"to":40.5,"fr":74.3,"hab":{"coral":0.0,"mangrove":375.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":49.0},"spp":9,"bd":81.9,"ht":-0.005,"pr":{"fishing":0.053,"habitat_destruction":0.287,"pollution":0.344,"climate":0.136,"invasives":0.337},"cw":30.1,"mpa":0.024,"catch":4.7,"ao":0.15,"tj":3.5,"pk":0.636,"of":0.35,"pt":-0.004,"ss":42.7,"sec":{"aquaculture":15.0,"tourism":59.0,"coastal_re":67.0,"insurance":14.0,"shipping":53.0,"finance":42.0}},{"i":"SOM","n":"Somalia","p":{"stake":0.5507,"cond":0.4189,"press":0.0811,"gap":0.9527,"dep":0.3404,"deg":0.3063,"cap":0.9899},"to":30.4,"fr":55.4,"hab":{"coral":404.0,"mangrove":36.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":315.0},"spp":13,"bd":77.8,"ht":0.005,"pr":{"fishing":0.165,"habitat_destruction":0.174,"pollution":0.244,"climate":0.229,"invasives":0.033},"cw":0.0,"mpa":0.0,"catch":7.5,"ao":0.02,"tj":5.5,"pk":0.13,"of":0.028,"pt":0.058,"ss":48.9,"sec":{"aquaculture":27.0,"tourism":87.0,"coastal_re":55.0,"insurance":74.0,"shipping":36.0,"finance":56.0}},{"i":"STP","n":"S\u00e3o Tom\u00e9 and Principe","p":{"stake":0.1774,"cond":0.2601,"press":0.1216,"gap":0.7838,"dep":0.5084,"deg":0.2387,"cap":0.8041},"to":11.5,"fr":52.0,"hab":{"coral":0.0,"mangrove":1.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":0.0},"spp":8,"bd":87.3,"ht":0.0,"pr":{"fishing":0.06,"habitat_destruction":0.297,"pollution":0.321,"climate":0.233,"invasives":0.001},"cw":2.2,"mpa":0.001,"catch":85.5,"ao":0.069,"tj":9.2,"pk":0.004,"of":0.295,"pt":0.0,"ss":72.5,"sec":{"aquaculture":19.0,"tourism":40.0,"coastal_re":9.0,"insurance":7.0,"shipping":4.0,"finance":16.0}},{"i":"SUR","n":"Suriname","p":{"stake":0.4358,"cond":0.3666,"press":0.3851,"gap":0.3311,"dep":0.5203,"deg":0.5405,"cap":0.5946},"to":37.8,"fr":83.8,"hab":{"coral":0.0,"mangrove":798.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":781.0},"spp":9,"bd":77.0,"ht":0.039,"pr":{"fishing":0.157,"habitat_destruction":0.5,"pollution":0.184,"climate":0.196,"invasives":0.153},"cw":52.1,"mpa":0.052,"catch":69.0,"ao":0.258,"tj":1.2,"pk":1.343,"of":0.457,"pt":0.031,"ss":44.5,"sec":{"aquaculture":74.0,"tourism":9.0,"coastal_re":48.0,"insurance":55.0,"shipping":52.0,"finance":48.0}},{"i":"SVN","n":"Slovenia","p":{"stake":0.1368,"cond":0.3986,"press":0.7568,"gap":0.625,"dep":0.3885,"deg":0.6836,"cap":0.1858},"to":44.6,"fr":19.6,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":1.0,"saltmarsh":3.0,"kelp":106.0,"tidal_flat":0.0},"spp":6,"bd":69.6,"ht":0.546,"pr":{"fishing":0.3,"habitat_destruction":0.539,"pollution":0.373,"climate":0.294,"invasives":0.131},"cw":2.6,"mpa":0.049,"catch":0.1,"ao":0.68,"tj":3.9,"pk":0.119,"of":0.6,"pt":-0.09,"ss":62.0,"sec":{"aquaculture":8.0,"tourism":1.0,"coastal_re":7.0,"insurance":13.0,"shipping":24.0,"finance":11.0}},{"i":"SWE","n":"Sweden","p":{"stake":0.4797,"cond":0.7838,"press":0.8649,"gap":0.277,"dep":0.4814,"deg":0.7545,"cap":0.0811},"to":78.4,"fr":9.5,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":108.0,"saltmarsh":80.0,"kelp":33604.0,"tidal_flat":110.0},"spp":5,"bd":72.5,"ht":-0.121,"pr":{"fishing":0.407,"habitat_destruction":0.675,"pollution":0.261,"climate":0.423,"invasives":0.208},"cw":25.3,"mpa":0.525,"catch":12.8,"ao":0.902,"tj":3.0,"pk":0.018,"of":0.574,"pt":-0.227,"ss":56.7,"sec":{"aquaculture":71.0,"tourism":14.0,"coastal_re":15.0,"insurance":57.0,"shipping":80.0,"finance":47.0}},{"i":"SYC","n":"Seychelles","p":{"stake":0.522,"cond":0.598,"press":0.1892,"gap":0.0456,"dep":0.8514,"deg":0.3311,"cap":0.3345},"to":8.8,"fr":48.0,"hab":{"coral":1492.0,"mangrove":1.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":90.0},"spp":11,"bd":80.4,"ht":-0.158,"pr":{"fishing":0.049,"habitat_destruction":0.445,"pollution":0.167,"climate":0.217,"invasives":0.083},"cw":69.9,"mpa":1.0,"catch":187.8,"ao":0.462,"tj":20.2,"pk":3.982,"of":0.125,"pt":-0.163,"ss":84.7,"sec":{"aquaculture":47.0,"tourism":76.0,"coastal_re":80.0,"insurance":69.0,"shipping":41.0,"finance":63.0}},{"i":"SYR","n":"Syria","p":{"stake":0.0794,"cond":0.5405,"press":0.7838,"gap":0.9527,"dep":0.2356,"deg":0.795,"cap":0.9088},"to":49.3,"fr":84.5,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":0.0},"spp":6,"bd":52.4,"ht":0.27,"pr":{"fishing":0.214,"habitat_destruction":0.563,"pollution":0.432,"climate":0.345,"invasives":0.133},"cw":0.0,"mpa":0.0,"catch":0.2,"ao":0.575,"tj":1.8,"pk":0.0,"of":0.458,"pt":-0.192,"ss":41.8,"sec":{"aquaculture":18.0,"tourism":20.0,"coastal_re":5.0,"insurance":8.0,"shipping":11.0,"finance":12.0}},{"i":"TGO","n":"Togo","p":{"stake":0.1909,"cond":0.3953,"press":0.5203,"gap":0.9527,"dep":0.3851,"deg":0.3266,"cap":0.875},"to":54.1,"fr":58.8,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":378.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":10.0},"spp":6,"bd":70.4,"ht":0.413,"pr":{"fishing":0.115,"habitat_destruction":0.555,"pollution":0.475,"climate":0.24,"invasives":0.0},"cw":0.0,"mpa":0.0,"catch":4.3,"ao":0.037,"tj":2.6,"pk":7.3,"of":0.291,"pt":0.422,"ss":48.5,"sec":{"aquaculture":3.0,"tourism":22.0,"coastal_re":22.0,"insurance":10.0,"shipping":16.0,"finance":15.0}},{"i":"THA","n":"Thailand","p":{"stake":0.6926,"cond":0.4966,"press":0.5878,"gap":0.3209,"dep":0.5828,"deg":0.4414,"cap":0.4561},"to":70.3,"fr":62.8,"hab":{"coral":170.0,"mangrove":2524.0,"seagrass":1957.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":571.0},"spp":13,"bd":80.1,"ht":-0.044,"pr":{"fishing":0.283,"habitat_destruction":0.689,"pollution":0.302,"climate":0.163,"invasives":0.002},"cw":34.7,"mpa":0.148,"catch":14.4,"ao":0.297,"tj":5.5,"pk":0.935,"of":0.323,"pt":-0.049,"ss":63.0,"sec":{"aquaculture":94.0,"tourism":83.0,"coastal_re":85.0,"insurance":31.0,"shipping":49.0,"finance":69.0}},{"i":"TLS","n":"Timor-Leste","p":{"stake":0.2855,"cond":0.4155,"press":0.1149,"gap":0.5473,"dep":0.4324,"deg":0.4932,"cap":0.8176},"to":16.2,"fr":86.5,"hab":{"coral":35.0,"mangrove":9.0,"seagrass":337.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":39.0},"spp":8,"bd":86.8,"ht":-0.055,"pr":{"fishing":0.267,"habitat_destruction":0.228,"pollution":0.278,"climate":0.131,"invasives":0.007},"cw":13.2,"mpa":0.045,"catch":9.6,"ao":0.083,"tj":5.4,"pk":0.503,"of":0.293,"pt":-0.061,"ss":56.3,"sec":{"aquaculture":41.0,"tourism":62.0,"coastal_re":51.0,"insurance":24.0,"shipping":7.0,"finance":37.0}},{"i":"TON","n":"Tonga","p":{"stake":0.6267,"cond":0.3615,"press":0.0473,"gap":0.7466,"dep":0.7331,"deg":0.5158,"cap":0.652},"to":18.2,"fr":96.6,"hab":{"coral":1015.0,"mangrove":13.0,"seagrass":4827.0,"saltmarsh":0.0,"kelp":6.0,"tidal_flat":52.0},"spp":11,"bd":85.0,"ht":-0.019,"pr":{"fishing":0.013,"habitat_destruction":0.299,"pollution":0.253,"climate":0.197,"invasives":0.001},"cw":4.4,"mpa":0.002,"catch":79.2,"ao":0.112,"tj":7.0,"pk":12.16,"of":0.472,"pt":-0.025,"ss":64.1,"sec":{"aquaculture":48.0,"tourism":84.0,"coastal_re":78.0,"insurance":70.0,"shipping":18.0,"finance":60.0}},{"i":"TTO","n":"Trinidad and Tobago","p":{"stake":0.3429,"cond":0.2196,"press":0.1351,"gap":0.8581,"dep":0.4916,"deg":0.5191,"cap":0.3986},"to":19.6,"fr":54.1,"hab":{"coral":30.0,"mangrove":85.0,"seagrass":11.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":37.0},"spp":10,"bd":87.9,"ht":0.009,"pr":{"fishing":0.128,"habitat_destruction":0.283,"pollution":0.288,"climate":0.192,"invasives":0.033},"cw":0.2,"mpa":0.0,"catch":17.8,"ao":0.416,"tj":3.3,"pk":0.215,"of":0.481,"pt":0.028,"ss":50.9,"sec":{"aquaculture":37.0,"tourism":48.0,"coastal_re":27.0,"insurance":11.0,"shipping":39.0,"finance":33.0}},{"i":"TUN","n":"Tunisia","p":{"stake":0.5304,"cond":0.8885,"press":0.8919,"gap":0.5946,"dep":0.603,"deg":0.795,"cap":0.6419},"to":98.6,"fr":99.3,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":5001.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":388.0},"spp":9,"bd":67.9,"ht":-0.198,"pr":{"fishing":0.316,"habitat_destruction":0.663,"pollution":0.377,"climate":0.298,"invasives":0.371},"cw":10.3,"mpa":0.03,"catch":9.8,"ao":0.179,"tj":6.9,"pk":3.26,"of":0.552,"pt":-0.223,"ss":51.8,"sec":{"aquaculture":95.0,"tourism":91.0,"coastal_re":94.0,"insurance":99.0,"shipping":86.0,"finance":93.0}},{"i":"TUR","n":"Turkey","p":{"stake":0.3328,"cond":0.598,"press":0.9865,"gap":0.7703,"dep":0.337,"deg":0.759,"cap":0.4426},"to":90.5,"fr":61.5,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":1.0,"saltmarsh":256.0,"kelp":644.0,"tidal_flat":97.0},"spp":8,"bd":69.1,"ht":0.013,"pr":{"fishing":0.219,"habitat_destruction":0.726,"pollution":0.314,"climate":0.375,"invasives":0.778},"cw":0.9,"mpa":0.004,"catch":4.3,"ao":0.575,"tj":1.8,"pk":0.04,"of":0.577,"pt":-0.016,"ss":45.5,"sec":{"aquaculture":75.0,"tourism":31.0,"coastal_re":41.0,"insurance":63.0,"shipping":69.0,"finance":56.0}},{"i":"TUV","n":"Tuvalu","p":{"stake":0.5203,"cond":0.1486,"press":0.1689,"gap":0.8176,"dep":0.7365,"deg":0.3367,"cap":0.8176},"to":23.0,"fr":93.2,"hab":{"coral":885.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":26.0},"spp":12,"bd":86.8,"ht":0.071,"pr":{"fishing":0.039,"habitat_destruction":0.379,"pollution":0.283,"climate":0.235,"invasives":0.0},"cw":1.6,"mpa":0.0,"catch":3541.5,"ao":0.079,"tj":7.0,"pk":20.356,"of":0.545,"pt":0.055,"ss":82.9,"sec":{"aquaculture":62.0,"tourism":74.0,"coastal_re":56.0,"insurance":61.0,"shipping":2.0,"finance":51.0}},{"i":"TZA","n":"Tanzania","p":{"stake":0.6976,"cond":0.3159,"press":0.5135,"gap":0.348,"dep":0.3057,"deg":0.2455,"cap":0.7905},"to":56.1,"fr":24.3,"hab":{"coral":1817.0,"mangrove":1100.0,"seagrass":98.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":1274.0},"spp":14,"bd":77.2,"ht":0.071,"pr":{"fishing":0.262,"habitat_destruction":0.515,"pollution":0.349,"climate":0.222,"invasives":0.032},"cw":36.0,"mpa":0.078,"catch":1.4,"ao":0.045,"tj":3.2,"pk":1.148,"of":0.107,"pt":0.131,"ss":52.0,"sec":{"aquaculture":47.0,"tourism":98.0,"coastal_re":96.0,"insurance":86.0,"shipping":40.0,"finance":73.0}},{"i":"UKR","n":"Ukraine","p":{"stake":0.3936,"cond":0.8716,"press":0.9595,"gap":0.2297,"dep":0.3547,"deg":0.9505,"cap":0.652},"to":73.6,"fr":95.9,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":14261.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":0.0},"spp":0,"bd":70.3,"ht":-0.383,"pr":{"fishing":0.124,"habitat_destruction":0.635,"pollution":0.265,"climate":0.347,"invasives":0.926},"cw":41.7,"mpa":0.274,"catch":0.7,"ao":0.22,"tj":1.2,"pk":3.976,"of":0.615,"pt":-0.383,"ss":39.3,"sec":{"aquaculture":73.0,"tourism":27.0,"coastal_re":91.0,"insurance":98.0,"shipping":74.0,"finance":73.0}},{"i":"URY","n":"Uruguay","p":{"stake":0.4865,"cond":0.951,"press":0.5541,"gap":0.4189,"dep":0.5997,"deg":0.5225,"cap":0.2905},"to":83.8,"fr":43.2,"hab":{"coral":0.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":47.0,"kelp":346.0,"tidal_flat":57.0},"spp":12,"bd":63.9,"ht":-0.357,"pr":{"fishing":0.138,"habitat_destruction":0.678,"pollution":0.233,"climate":0.199,"invasives":0.153},"cw":32.7,"mpa":0.048,"catch":38.3,"ao":0.381,"tj":7.6,"pk":0.052,"of":0.531,"pt":-0.015,"ss":62.7,"sec":{"aquaculture":86.0,"tourism":58.0,"coastal_re":40.0,"insurance":20.0,"shipping":59.0,"finance":53.0}},{"i":"USA","n":"United States of America","p":{"stake":0.9831,"cond":0.7973,"press":0.7973,"gap":0.3041,"dep":0.5507,"deg":0.5495,"cap":0.0878},"to":96.6,"fr":6.8,"hab":{"coral":4077.0,"mangrove":2333.0,"seagrass":13958.0,"saltmarsh":18855.0,"kelp":147336.0,"tidal_flat":10108.0},"spp":21,"bd":70.2,"ht":-0.08,"pr":{"fishing":0.098,"habitat_destruction":0.727,"pollution":0.177,"climate":0.359,"invasives":0.362},"cw":18.3,"mpa":0.633,"catch":13.7,"ao":1.0,"tj":2.3,"pk":0.467,"of":0.396,"pt":-0.062,"ss":57.4,"sec":{"aquaculture":86.0,"tourism":39.0,"coastal_re":57.0,"insurance":93.0,"shipping":97.0,"finance":74.0}},{"i":"VCT","n":"St. Vin. and Gren.","p":{"stake":0.201,"cond":0.4122,"press":0.1284,"gap":0.6959,"dep":0.5845,"deg":0.5236,"cap":0.4611},"to":14.9,"fr":75.7,"hab":{"coral":32.0,"mangrove":0.0,"seagrass":0.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":12.0},"spp":8,"bd":86.2,"ht":-0.048,"pr":{"fishing":0.063,"habitat_destruction":0.319,"pollution":0.328,"climate":0.211,"invasives":0.001},"cw":4.6,"mpa":0.007,"catch":21.7,"ao":0.217,"tj":10.8,"pk":0.241,"of":0.5,"pt":-0.047,"ss":74.1,"sec":{"aquaculture":29.0,"tourism":63.0,"coastal_re":35.0,"insurance":28.0,"shipping":16.0,"finance":34.0}},{"i":"VNM","n":"Vietnam","p":{"stake":0.7027,"cond":0.473,"press":0.777,"gap":0.3953,"dep":0.451,"deg":0.5045,"cap":0.5845},"to":82.4,"fr":71.6,"hab":{"coral":424.0,"mangrove":1876.0,"seagrass":135.0,"saltmarsh":3.0,"kelp":0.0,"tidal_flat":3198.0},"spp":13,"bd":76.5,"ht":-0.005,"pr":{"fishing":0.254,"habitat_destruction":0.754,"pollution":0.408,"climate":0.19,"invasives":0.061},"cw":26.9,"mpa":0.083,"catch":19.1,"ao":0.179,"tj":3.7,"pk":0.349,"of":0.364,"pt":-0.016,"ss":53.8,"sec":{"aquaculture":95.0,"tourism":90.0,"coastal_re":91.0,"insurance":49.0,"shipping":80.0,"finance":81.0}},{"i":"VUT","n":"Vanuatu","p":{"stake":0.625,"cond":0.4561,"press":0.0338,"gap":0.8277,"dep":0.5895,"deg":0.5811,"cap":0.8716},"to":17.6,"fr":98.6,"hab":{"coral":696.0,"mangrove":11.0,"seagrass":1364.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":154.0},"spp":13,"bd":80.1,"ht":-0.029,"pr":{"fishing":0.03,"habitat_destruction":0.193,"pollution":0.238,"climate":0.181,"invasives":0.043},"cw":0.1,"mpa":0.003,"catch":57.3,"ao":0.048,"tj":10.7,"pk":0.797,"of":0.684,"pt":-0.033,"ss":76.2,"sec":{"aquaculture":39.0,"tourism":88.0,"coastal_re":57.0,"insurance":59.0,"shipping":41.0,"finance":57.0}},{"i":"WSM","n":"Samoa","p":{"stake":0.5693,"cond":0.4307,"press":0.0203,"gap":0.8885,"dep":0.7061,"deg":0.232,"cap":0.5608},"to":12.2,"fr":43.9,"hab":{"coral":200.0,"mangrove":1.0,"seagrass":2966.0,"saltmarsh":0.0,"kelp":0.0,"tidal_flat":10.0},"spp":11,"bd":77.0,"ht":0.007,"pr":{"fishing":0.044,"habitat_destruction":0.22,"pollution":0.144,"climate":0.217,"invasives":0.029},"cw":0.1,"mpa":0.0,"catch":66.6,"ao":0.099,"tj":7.0,"pk":7.739,"of":0.333,"pt":0.005,"ss":75.3,"sec":{"aquaculture":18.0,"tourism":42.0,"coastal_re":34.0,"insurance":53.0,"shipping":26.0,"finance":35.0}},{"i":"ZAF","n":"South Africa","p":{"stake":0.924,"cond":0.7669,"press":0.3311,"gap":0.2365,"dep":0.4375,"deg":0.6194,"cap":0.5912},"to":66.9,"fr":81.1,"hab":{"coral":2.0,"mangrove":31.0,"seagrass":2495.0,"saltmarsh":62.0,"kelp":40582.0,"tidal_flat":248.0},"spp":16,"bd":74.2,"ht":-0.31,"pr":{"fishing":0.064,"habitat_destruction":0.478,"pollution":0.216,"climate":0.165,"invasives":0.193},"cw":35.6,"mpa":0.432,"catch":9.4,"ao":0.223,"tj":3.1,"pk":0.773,"of":0.397,"pt":-0.121,"ss":53.9,"sec":{"aquaculture":84.0,"tourism":68.0,"coastal_re":84.0,"insurance":59.0,"shipping":85.0,"finance":76.0}}],"regions":{"sea":{"aquaculture":70,"tourism":69,"coastal_re":66,"insurance":35,"shipping":57,"finance":59},"pacific":{"aquaculture":54,"tourism":74,"coastal_re":64,"insurance":67,"shipping":31,"finance":58},"caribbean":{"aquaculture":30,"tourism":66,"coastal_re":47,"insurance":49,"shipping":41,"finance":47},"indian":{"aquaculture":54,"tourism":86,"coastal_re":81,"insurance":64,"shipping":43,"finance":66},"west_africa":{"aquaculture":48,"tourism":49,"coastal_re":60,"insurance":49,"shipping":34,"finance":48},"north_atlantic":{"aquaculture":67,"tourism":28,"coastal_re":39,"insurance":62,"shipping":83,"finance":56}},"members":{"sea":["IDN","PHL","VNM","THA","MYS","MMR","KHM","SGP","BRN","TLS"],"pacific":["FJI","PNG","SLB","VUT","WSM","TON","KIR","FSM","MHL","PLW","NRU","TUV"],"caribbean":["JAM","HTI","DOM","BHS","BRB","TTO","BLZ","ATG","DMA","GRD","KNA","LCA","VCT","PRI"],"indian":["IND","BGD","LKA","MDV","PAK","MDG","MUS","SYC","COM","MOZ","TZA","KEN","SOM"],"west_africa":["SEN","GMB","GNB","GIN","SLE","LBR","CIV","GHA","TGO","BEN","NGA","CMR","MRT","CPV"],"north_atlantic":["CAN","USA","GBR","IRL","ISL","NOR","FRA","ESP","PRT","NLD","BEL","DEU","DNK"]}};
Object.entries(NATURE.regions).forEach(([reg,secs])=>Object.entries(secs).forEach(([sec,v])=>{
  if(RISK_DATA[sec]&&RISK_DATA[sec][reg]) RISK_DATA[sec][reg].bio=v;
}));

const NR_TO = {stake:["What's at stake","Area of key habitats and number of threatened iconic species"],
  cond:["Condition","How healthy marine biodiversity is now, and whether habitats are declining"],
  press:["Pressure","Fishing, habitat destruction, pollution, climate change and invasive species"],
  gap:["Protection gap","How little of the coast and sea is formally protected"]};
const NR_FR = {dep:["Dependence","How much people and the economy rely on fish, tourism and natural coastal protection"],
  deg:["Degradation","Whether the fish stocks and habitats behind those services are already slipping"],
  cap:["Low capacity","Lower income and weaker government effectiveness"]};
const NR_SECT = [
  {k:"aquaculture",l:"Aquaculture & fisheries",why:"relies on fish catch and small-scale fishing; degraded by overfishing and habitat loss; adds fishing pressure"},
  {k:"tourism",l:"Coastal tourism",why:"relies on tourism jobs and coral reefs; degraded by reef decline; adds litter, sewage and shoreline damage"},
  {k:"coastal_re",l:"Coastal real estate",why:"relies on reefs, mangroves, seagrass and saltmarsh shielding the coast; adds shoreline damage and nutrient runoff"},
  {k:"insurance",l:"Insurance & reinsurance",why:"relies on the same natural coastal protection; exposed as climate pressure erodes it"},
  {k:"shipping",l:"Shipping & logistics",why:"impact side only: invasive species and chemical pollution"},
  {k:"finance",l:"Investment & finance",why:"average of the five sectors above, as a diversified portfolio view"},
];
const nrW0 = {stake:1,cond:1,press:1,gap:1,dep:1,deg:1,cap:1};
const nrFmt = (v,d=1)=> v==null?"no data":Number(v).toLocaleString(undefined,{maximumFractionDigits:d});
const nrSigned = v => v==null?"no data":(v>0?"+":"")+(v*100).toFixed(1)+"%";

function nrScores(keys,w){
  const ws=keys.reduce((a,k)=>a+w[k],0)||1;
  const raw=NATURE.c.map(c=>Math.exp(keys.reduce((a,k)=>a+w[k]*Math.log(c.p[k]),0)/ws));
  const order=raw.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]);
  const score=new Array(raw.length), rank=new Array(raw.length);
  order.forEach(([,i],r)=>{score[i]=100*(r+1)/(raw.length+1); rank[i]=raw.length-r;});
  return {score,rank};
}

function NrScoreBlock({label,sub,sc,rank}){
  const {l,c}=risk(sc);
  return (
    <div style={{flex:"1 1 240px",padding:"18px 20px",borderRadius:16,background:C.surfHi,border:`1px solid ${C.b}`}}>
      <div style={{fontFamily:F.display,fontSize:17,fontWeight:600,color:C.ink}}>{label}</div>
      <div style={{fontSize:12.5,color:C.mut,marginTop:2,lineHeight:1.45}}>{sub}</div>
      <div style={{display:"flex",alignItems:"baseline",gap:10,marginTop:12}}>
        <span style={{fontFamily:F.display,fontSize:46,fontWeight:700,color:c,lineHeight:1,letterSpacing:"-0.03em"}}>{Math.round(sc)}</span>
        <span style={{fontSize:13,color:C.mut}}>/100</span>
        <span style={{marginLeft:"auto",textAlign:"right",fontSize:12.5,color:c,fontWeight:700}}>{l}<br/><span style={{color:C.mut,fontWeight:500}}>ranked {rank} of {NATURE.c.length}</span></span>
      </div>
    </div>
  );
}

function NatureRisk({onAdd}){
  const [iso,setIso]=useState("IDN");
  const [w,setW]=useState(nrW0);
  const [rankBy,setRankBy]=useState("to");
  const [showMethod,setShowMethod]=useState(false);
  const TO=useMemo(()=>nrScores(["stake","cond","press","gap"],w),[w]);
  const FR=useMemo(()=>nrScores(["dep","deg","cap"],w),[w]);
  const idx=Math.max(0,NATURE.c.findIndex(x=>x.i===iso));
  const c=NATURE.c[idx];
  const fl=COASTAL.find(x=>x.i===iso);
  const byName=useMemo(()=>[...NATURE.c].sort((a,b)=>a.n.localeCompare(b.n)),[]);
  const R=rankBy==="to"?TO:FR;
  const ranked=useMemo(()=>NATURE.c.map((x,i)=>({x,sc:R.score[i],r:R.rank[i]})).sort((a,b)=>a.r-b.r),[R]);
  const isDefault=Object.keys(nrW0).every(k=>w[k]===nrW0[k]);
  const habTotal=Object.values(c.hab).reduce((a,b)=>a+(b||0),0);
  const habList=[["coral","coral reef"],["mangrove","mangrove"],["seagrass","seagrass"],["saltmarsh","saltmarsh"],["kelp","kelp"],["tidal_flat","tidal flat"]]
    .filter(([k])=>c.hab[k]>0).map(([k,l])=>`${l} ${cfNum(c.hab[k])} km²`).join(", ");
  const prList=[["fishing","Fishing"],["habitat_destruction","Habitat destruction"],["pollution","Pollution"],["climate","Climate change"],["invasives","Invasive species"]];
  const slider=(k,lab,desc)=>(
    <div key={k}>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:C.sand}}><span>{lab}</span><span style={{fontFamily:F.mono,color:C.teal}}>{w[k].toFixed(2)}</span></div>
      <input type="range" min="0" max="2" step="0.05" value={w[k]} onChange={e=>setW(p=>({...p,[k]:parseFloat(e.target.value)}))} style={{width:"100%"}} aria-label={`Weight for ${lab}`}/>
      <div style={{fontSize:11.5,color:C.mutD,lineHeight:1.45}}>{desc}</div>
    </div>
  );

  return (
    <div>
      <PageHero img={IMG.reef} title="Nature risk">
        Two scores for {NATURE.c.length} coastal countries, built from Ocean Health Index data. One shows how much pressure falls on valuable marine and coastal nature. The other shows how exposed people and the economy are if that nature degrades.
        <div style={{fontSize:13.5,marginTop:10,color:"rgba(247,241,230,.7)"}}>Present-day data (to 2022). Scores are relative: 100 is the highest in this set.</div>
      </PageHero>

      <div style={{...S.card,marginBottom:16}}>
        <div style={{fontSize:13,color:C.mut,marginBottom:6}}>Country</div>
        <select value={iso} onChange={e=>setIso(e.target.value)} aria-label="Country"
          style={{width:"100%",maxWidth:420,padding:"11px 13px",borderRadius:10,background:C.surfHi,color:C.ink,border:`1px solid ${C.b}`,fontSize:14,fontFamily:F.sans}}>
          {byName.map(x=><option key={x.i} value={x.i}>{x.n}</option>)}
        </select>
      </div>

      <div style={{...S.card,marginBottom:16}}>
        <h3 style={{fontFamily:F.display,fontSize:28,fontWeight:600,letterSpacing:"-0.02em",color:C.ink,margin:"0 0 14px"}}>{c.n}</h3>
        <div style={{display:"flex",flexWrap:"wrap",gap:12,marginBottom:20}}>
          <NrScoreBlock label="Risk to nature" sub="Pressure on valuable habitats and species, and how little is protected" sc={TO.score[idx]} rank={TO.rank[idx]}/>
          <NrScoreBlock label="Risk from nature loss" sub="How exposed people and the economy are if marine nature degrades" sc={FR.score[idx]} rank={FR.rank[idx]}/>
        </div>
        <div style={{fontSize:12.5,color:C.mut,marginBottom:10}}>Each bar shows where {c.n} sits among the {NATURE.c.length} countries. A higher percentile means more risk from that layer.</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(320px,100%),1fr))",gap:10}}>
          <CfLayer title="What's at stake" tag="Risk to nature" p={c.p.stake} color={C.teal}>
            <strong style={{color:C.ink}}>{cfNum(habTotal)} km²</strong> of key habitat{habList?`: ${habList}`:""}. <strong style={{color:C.ink}}>{c.spp}</strong> iconic species found here are listed as threatened.
          </CfLayer>
          <CfLayer title="Condition" tag="Risk to nature" p={c.p.cond} color={C.teal}>
            Biodiversity condition <strong style={{color:C.ink}}>{nrFmt(c.bd)}/100</strong> on the Ocean Health Index. Recent habitat trend <strong style={{color:C.ink}}>{nrSigned(c.ht)}</strong> (below zero means decline).
          </CfLayer>
          <CfLayer title="Pressure" tag="Risk to nature" p={c.p.press} color={C.teal}>
            {prList.map(([k,l])=>(
              <div key={k} style={{display:"grid",gridTemplateColumns:"132px 1fr 34px",gap:8,alignItems:"center",marginTop:4}}>
                <span>{l}</span>
                <span style={{height:5,borderRadius:3,background:"rgba(6,42,58,0.08)",overflow:"hidden"}}><span style={{display:"block",height:"100%",width:`${Math.round((c.pr[k]||0)*100)}%`,background:C.teal}}/></span>
                <span style={{textAlign:"right",fontVariantNumeric:"tabular-nums"}}>{c.pr[k]==null?"–":Math.round(c.pr[k]*100)}</span>
              </div>
            ))}
          </CfLayer>
          <CfLayer title="Protection gap" tag="Risk to nature" p={c.p.gap} color={C.teal}>
            <strong style={{color:C.ink}}>{nrFmt(c.cw)}%</strong> of coastal waters (within 3 nautical miles) are protected. Offshore protection scores <strong style={{color:C.ink}}>{nrFmt(c.mpa*100,0)}/100</strong> against the index's target.
          </CfLayer>
          <CfLayer title="Dependence" tag="Risk from nature loss" p={c.p.dep} color={C.coral}>
            Fish caught in its waters: <strong style={{color:C.ink}}>{nrFmt(c.catch,0)} kg</strong> per person a year. Tourism provides <strong style={{color:C.ink}}>{nrFmt(c.tj)}%</strong> of jobs. <strong style={{color:C.ink}}>{nrFmt(c.pk,2)} km²</strong> of reef, mangrove, seagrass and saltmarsh shield each km of coast. Need for small-scale fishing <strong style={{color:C.ink}}>{nrFmt(c.ao*100,0)}/100</strong>.
          </CfLayer>
          <CfLayer title="Degradation" tag="Risk from nature loss" p={c.p.deg} color={C.coral}>
            <strong style={{color:C.ink}}>{nrFmt(c.of*100,0)}%</strong> of assessed fish stocks are below healthy levels. Protective habitats trend <strong style={{color:C.ink}}>{nrSigned(c.pt)}</strong>. Nature's services (fisheries, coastal protection, tourism) score <strong style={{color:C.ink}}>{nrFmt(c.ss,0)}/100</strong>.
          </CfLayer>
          <CfLayer title="Low capacity" tag="Risk from nature loss" p={c.p.cap} color={C.coral}>
            {fl?<>GDP per person <strong style={{color:C.ink}}>${fl.g.toLocaleString()}</strong> (PPP), government effectiveness <strong style={{color:C.ink}}>{fl.ge.toFixed(2)}</strong> (−2.5 weak to +2.5 strong).</>:"Income and governance data as in the Coastal flood tab."}
          </CfLayer>
        </div>
        <div style={{display:"flex",gap:9,flexWrap:"wrap",marginTop:16}}>
          <Btn variant="outline" onClick={()=>onAdd({type:"risk",id:Date.now(),sector:"Nature risk (data-based)",region:c.n,score:Math.round(TO.score[idx]),rating:risk(TO.score[idx]).l})}>Save to pipeline</Btn>
        </div>
      </div>

      <div style={{...S.card,marginBottom:16}}>
        <h3 style={{fontFamily:F.display,fontSize:20,fontWeight:600,color:C.ink,margin:"0 0 4px"}}>By sector in {c.n}</h3>
        <div style={{fontSize:13,color:C.mut,marginBottom:14,lineHeight:1.55}}>Each sector combines the services it relies on and the pressures it adds. 100 means the highest among all countries for that sector.</div>
        {NR_SECT.map(s=>{
          const v=c.sec[s.k]; const col=risk(v).c;
          return (
            <div key={s.k} style={{display:"grid",gridTemplateColumns:"minmax(150px,210px) 1fr 40px",gap:14,alignItems:"center",padding:"10px 0",borderTop:`1px solid ${C.b}`}}>
              <div><div style={{fontWeight:700,fontSize:14,color:C.ink}}>{s.l}</div><div style={{fontSize:12,color:C.mut,lineHeight:1.45}}>{s.why}</div></div>
              <div style={{height:8,borderRadius:5,background:"rgba(6,42,58,0.07)",overflow:"hidden"}}><div style={{height:"100%",width:`${v}%`,background:col,borderRadius:5}}/></div>
              <div style={{textAlign:"right",fontFamily:F.mono,fontWeight:700,color:col}}>{Math.round(v)}</div>
            </div>
          );
        })}
        <div style={{fontSize:12,color:C.mutD,marginTop:10,lineHeight:1.55}}>These sector links are Tidemark's own mapping from ecosystem services to sectors, shown in full above. They are not ENCORE ratings.</div>
      </div>

      <div style={{...S.card,marginBottom:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap",marginBottom:6}}>
          <h3 style={{fontFamily:F.display,fontSize:20,fontWeight:600,color:C.ink,margin:0}}>How much each layer counts</h3>
          <Btn variant="ghost" small disabled={isDefault} onClick={()=>setW(nrW0)}>Reset to default</Btn>
        </div>
        <div style={{fontSize:13,color:C.mut,marginBottom:14,lineHeight:1.55}}>By default every layer counts equally. In the risk-from-nature-loss score, capacity does most of the ranking; set it lower to see dependence and degradation more clearly.</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(260px,100%),1fr))",gap:"14px 24px"}}>
          {Object.entries(NR_TO).map(([k,[l,d]])=>slider(k,`${l} (to nature)`,d))}
          {Object.entries(NR_FR).map(([k,[l,d]])=>slider(k,`${l} (from loss)`,d))}
        </div>
      </div>

      <div style={{...S.card,marginBottom:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10,marginBottom:12}}>
          <h3 style={{fontFamily:F.display,fontSize:20,fontWeight:600,color:C.ink,margin:0}}>Highest-scoring countries</h3>
          <div style={{display:"flex",gap:6}}>
            {[["to","Risk to nature"],["from","Risk from nature loss"]].map(([k,l])=>(
              <button key={k} onClick={()=>setRankBy(k)} style={{padding:"8px 14px",borderRadius:999,border:`1.5px solid ${rankBy===k?C.ink:C.b}`,background:rankBy===k?C.ink:"#fff",color:rankBy===k?"#F7F1E6":C.sand,fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:F.sans}}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(260px,100%),1fr))",gap:"2px 24px"}}>
          {ranked.slice(0,20).map(({x,sc,r})=>(
            <button key={x.i} onClick={()=>setIso(x.i)} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 8px",borderRadius:8,cursor:"pointer",textAlign:"left",border:"none",background:x.i===iso?C.tealD:"transparent",color:C.sand,fontFamily:F.sans,fontSize:13.5}}>
              <span style={{fontFamily:F.mono,fontSize:12,color:C.mut,width:22}}>{r}</span>
              <span style={{flex:1}}>{x.n}</span>
              <span style={{fontFamily:F.mono,fontWeight:700,color:risk(sc).c}}>{Math.round(sc)}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={S.card}>
        <button onClick={()=>setShowMethod(v=>!v)} aria-expanded={showMethod}
          style={{background:"none",border:"none",cursor:"pointer",width:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",padding:0,color:C.ink,fontFamily:F.display,fontSize:18,fontWeight:600}}>
          <span>Method, sources and limits</span><span style={{color:C.teal}}>{showMethod?"Hide":"Show"}</span>
        </button>
        {showMethod&&(
          <div style={{fontSize:14,color:C.sandD,lineHeight:1.75,marginTop:12}}>
            <p style={{margin:"0 0 10px"}}><strong style={{color:C.ink}}>Method.</strong> Each indicator is ranked across the {NATURE.c.length} countries. Layers average their indicators' ranks; scores combine layers with a weighted geometric mean, the same approach as the Coastal flood tab. Risk to nature uses four layers, risk from nature loss three.</p>
            <p style={{margin:"0 0 10px"}}><strong style={{color:C.ink}}>Sources.</strong> Ocean Health Index global assessment (OHI-Science/ohi-global, published data to 2022, cited per OHI's request; repository licensed GPL-2): habitat extent, condition and trend; iconic species status (IUCN); pressure layers; protected areas; fish catch and stock status; tourism jobs; goal scores. Income and governance: World Bank. Countries: the {NATURE.c.length} that appear in both OHI and the Coastal flood tab.</p>
            <strong style={{color:C.ink}}>Limits to know about</strong>
            <ul style={{margin:"4px 0 0",paddingLeft:18}}>
              <li>Present-day only. No 2050 or 2100 scenarios for biodiversity yet.</li>
              <li>Threatened species counts cover OHI's list of iconic species (whales, sharks, turtles and similar), not every marine species.</li>
              <li>Risk from nature loss is driven mostly by capacity to adapt: across countries, dependence and degradation partly cancel out. Lower the capacity weight to see them more clearly.</li>
              <li>Fish catch counts all fishing in a country's waters, including foreign fleets, so it overstates domestic dependence in some places.</li>
              <li>Sector links are Tidemark's own mapping, not ENCORE ratings.</li>
              <li>Country level only, and not validated against recorded losses. Checked for sensible direction and for sensitivity to weights.</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function Screener({onAdd, persona}){
  const [sector,setSector]=useState("");
  const [region,setRegion]=useState("");
  const [results,setResults]=useState(null);
  const [tab,setTab]=useState("overview");
  const p=PERSONAS.find(x=>x.id===persona);

  const run=()=>{
    if(sector&&region){ setResults(RISK_DATA[sector][region]); setTab("overview"); }
  };
  const reset=()=>{ setSector(""); setRegion(""); setResults(null); };
  const total=results?avg(results):0;
  const {l:rl,c:rc}=risk(total);

  return (
    <div>
      <PageHero img={IMG.deep} title="Ocean risk screener">
        A five-dimension view of marine risk by sector and region. Biodiversity loss is now computed from data; the other four dimensions are still illustrative placeholders.
      </PageHero>
      {p&&<div style={{marginBottom:16}}><Pill color={p.color}>Viewing as {p.label}: {p.kpis[0]}</Pill></div>}

      {/* Methodology transparency card */}
      <div style={{...S.card,marginBottom:20,borderColor:"rgba(169,130,28,0.28)",background:"#FFFBF2"}}>
        <div style={{display:"flex",gap:14,alignItems:"flex-start"}}>
          <div style={{fontSize:18,flexShrink:0,marginTop:1}}>🔬</div>
          <div>
            <div style={{fontSize:11,color:C.gold,fontWeight:600,marginBottom:7}}>How these scores work — read before relying on them</div>
            <div style={{fontSize:12.5,color:C.sandD,lineHeight:1.75,fontWeight:400}}>
              Apart from biodiversity loss, the scores on this page are <strong style={{color:C.sand}}>illustrative placeholders</strong>. They were set by hand to show the pattern a real assessment would produce (for example, low-lying Pacific islands scoring high on flood and climate risk). They are <strong style={{color:C.sand}}>not calculated from data</strong> and should not be used for investment, underwriting or grant decisions.
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginTop:12}}>
              <div style={{padding:"9px 12px",background:"rgba(6,42,58,0.03)",borderRadius:7,border:`1px solid ${C.b}`}}>
                <div style={{fontSize:12,fontWeight:700,color:C.amber,marginBottom:3}}>Placeholder today (hand-set)</div>
                <div style={{fontSize:12,color:C.mut,lineHeight:1.55}}>This page: coastal flood, regulatory, supply-chain and physical-climate dimensions by sector and region. No indicator behind them yet.</div>
              </div>
              <div style={{padding:"9px 12px",background:"rgba(6,42,58,0.03)",borderRadius:7,border:`1px solid ${C.b}`}}>
                <div style={{fontSize:12,fontWeight:700,color:C.green,marginBottom:3}}>Live and computed from data</div>
                <div style={{fontSize:12,color:C.mut,lineHeight:1.55}}>Biodiversity loss on this page, plus the Coastal flood tab (151 countries) and the Nature risk tab (147 countries), built from open data with every score traceable to its source.</div>
              </div>
            </div>
            <div style={{fontSize:11,color:C.mutD,marginTop:10,lineHeight:1.6}}>
              The frameworks named in each Deep Intelligence card (IPCC AR6, TNFD, ENCORE, WorldRiskIndex and others) are the reference material for the descriptions and risk drivers. They are not the source of the numeric scores. The Project Scorer is AI-generated (Claude) and is a first-pass assessment, not a verified rating.
            </div>
          </div>
        </div>
      </div>

      {!results ? (
        <div style={{display:"flex",flexDirection:"column",gap:13}}>
          <div style={S.card}>
            <div style={{fontSize:11,color:C.mut,marginBottom:14,display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontFamily:F.mono,color:C.teal}}>01</span> Select Sector
              <div style={{flex:1,height:1,background:C.b}}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:9}}>
              {SECTORS.map(s=>(
                <button key={s.id} onClick={()=>setSector(s.id)}
                  style={{padding:"13px 10px",borderRadius:9,cursor:"pointer",textAlign:"center",
                    border:`1px solid ${sector===s.id?C.bHi:C.b}`,
                    background:sector===s.id?C.tealD:"rgba(6,42,58,0.02)",
                    color:sector===s.id?C.teal:C.sandD,fontSize:12,fontWeight:sector===s.id?700:400}}>
                  <div style={{fontSize:22,marginBottom:5}}>{s.icon}</div>{s.label}
                </button>
              ))}
            </div>
          </div>
          <div style={S.card}>
            <div style={{fontSize:11,color:C.mut,marginBottom:14,display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontFamily:F.mono,color:C.teal}}>02</span> Select Region
              <div style={{flex:1,height:1,background:C.b}}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
              {REGIONS.map(r=>(
                <button key={r.id} onClick={()=>setRegion(r.id)}
                  style={{padding:"11px 8px",borderRadius:8,cursor:"pointer",textAlign:"center",
                    border:`1px solid ${region===r.id?C.bHi:C.b}`,
                    background:region===r.id?C.tealD:"rgba(6,42,58,0.02)",
                    color:region===r.id?C.teal:C.sandD,fontSize:12,fontWeight:region===r.id?700:400}}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <Btn onClick={run} disabled={!sector||!region}>
            {sector&&region?`${p?.cta||"Generate Risk Profile"} →`:"Select sector & region to continue"}
          </Btn>
        </div>
      ) : (
        <div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18}}>
            <div>
              <div style={{fontSize:11,color:C.mut,marginBottom:3}}>
                {SECTORS.find(s=>s.id===sector)?.label} · {REGIONS.find(r=>r.id===region)?.label}
              </div>
              <h3 style={{fontFamily:F.display,fontSize:22,color:C.white,margin:0}}>Risk Assessment</h3>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:38,fontWeight:900,fontFamily:F.mono,color:rc,}}>
                <AnimNum to={total}/><span style={{fontSize:13}}>/100</span>
              </div>
              <div style={{fontSize:11,color:rc,fontWeight:700}}>{rl} Exposure</div>
            </div>
          </div>

          <div style={{display:"flex",gap:0,marginBottom:16,borderBottom:`1px solid ${C.b}`}}>
            {["overview","intelligence"].map(t=>(
              <button key={t} onClick={()=>setTab(t)}
                style={{padding:"9px 16px",fontSize:11,fontWeight:tab===t?700:400,
                  color:tab===t?C.teal:C.mut,background:"none",border:"none",
                  borderBottom:tab===t?`2px solid ${C.teal}`:"2px solid transparent",
                  cursor:"pointer"}}>
                {t==="overview"?"Overview":"Deep Intelligence"}
              </button>
            ))}
          </div>

          {tab==="overview"&&(
            <div style={S.card}>
              <div style={{display:"flex",justifyContent:"space-around",flexWrap:"wrap",gap:18,paddingTop:4,marginBottom:22}}>
                {Object.entries(results).map(([k,v])=><Gauge key={k} score={v} label={k==="bio"?`${DIMS[k]?.name} (from data)`:(DIMS[k]?.name||k)}/>)}
              </div>
              {p&&(
                <div style={{padding:"13px 15px",background:C.surfHi,borderRadius:9,border:`1px solid ${C.b}`,marginBottom:14}}>
                  <div style={{fontSize:11.5,color:p.color,marginBottom:7,fontWeight:700}}>Key Metrics for {p.label}</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
                    {p.kpis.map((k,i)=><Pill key={i} color={p.color}>{k}</Pill>)}
                  </div>
                </div>
              )}
              <div style={{padding:"13px 15px",background:C.tealD,borderRadius:9,border:`1px solid ${C.bHi}`,marginBottom:14}}>
                <div style={{fontSize:11.5,color:C.teal,marginBottom:5}}>Key Finding</div>
                <div style={{fontSize:13,color:C.sand,lineHeight:1.7}}>
                  {(()=>{
                    const top=Object.entries(results).sort((a,b)=>b[1]-a[1])[0];
                    const dim=DIMS[top[0]];
                    return `Highest exposure: ${dim?.name} (${top[1]}/100 — ${risk(top[1]).l}). ${dim?.persona[persona]?.split(".")[0]}.`;
                  })()}
                </div>
              </div>
              <div style={{display:"flex",gap:9,flexWrap:"wrap"}}>
                <Btn onClick={()=>setTab("intelligence")} variant="outline">View Deep Intelligence →</Btn>
                <Btn onClick={()=>onAdd({type:"risk",id:Date.now(),sector:SECTORS.find(s=>s.id===sector)?.label,region:REGIONS.find(r=>r.id===region)?.label,score:total,rating:rl})} variant="ghost">+ Add to Pipeline</Btn>
                <Btn onClick={reset} variant="ghost">← New</Btn>
              </div>
            </div>
          )}

          {tab==="intelligence"&&(
            <div style={{display:"flex",flexDirection:"column",gap:9}}>
              <div style={{padding:"11px 15px",background:C.tealD,borderRadius:9,border:`1px solid ${C.bHi}`,marginBottom:4}}>
                <div style={{fontSize:12,color:C.sand,lineHeight:1.6}}>
                  <span style={{color:C.teal,fontWeight:700}}>Expand each dimension</span> to see risk drivers, scientific & regulatory frameworks, data sources, and what this means for <strong style={{color:C.white}}>{p?.label}</strong>.
                </div>
              </div>
              {Object.entries(results).map(([k,v])=><DimCard key={k} dimKey={k} score={v} personaId={persona}/>)}
              <div style={{display:"flex",gap:9,flexWrap:"wrap",marginTop:4}}>
                <Btn onClick={()=>onAdd({type:"risk",id:Date.now(),sector:SECTORS.find(s=>s.id===sector)?.label,region:REGIONS.find(r=>r.id===region)?.label,score:total,rating:rl})} variant="outline">+ Add to Pipeline</Btn>
                <Btn onClick={reset} variant="ghost">← New Screening</Btn>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── PROJECT SCORER ────────────────────────────────────────────────────────────
function Scorer({onAdd, persona}){
  const init={name:"",location:"",ecosystem:"",intervention:"",budget:"",duration:"",org:"",partners:"",notes:""};
  const [form,setForm]=useState(init);
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState(null);
  const [err,setErr]=useState(null);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const ready=form.name&&form.location&&form.ecosystem&&form.intervention&&form.budget;
  const p=PERSONAS.find(x=>x.id===persona);

  const generate=async()=>{
    setBusy(true); setErr(null); setResult(null);
    const prompt=`You are a senior marine finance expert. Evaluate this project from the perspective of a ${p?.label} professional.

Project details:
- Name: ${form.name}
- Location: ${form.location}
- Ecosystem: ${form.ecosystem}
- Intervention type: ${form.intervention}
- Budget: ${form.budget}
- Duration: ${form.duration||"Not specified"}
- Organisation: ${form.org||"Not specified"}
- Partners: ${form.partners||"Not specified"}
- Additional context: ${form.notes||"None"}

Evaluator perspective: ${p?.label} — focused on ${p?.kpis?.join(", ")}
Language register: ${p?.lang}

Respond ONLY with valid JSON — no markdown fences, no preamble:
{"score":<integer 0-100>,"rating":"Strong|Promising|Conditional|Weak","headline":"<one sentence recommendation in ${p?.lang} language, under 20 words>","gbf_targets":["Target 2","Target 3"],"sdg_indicators":["SDG 14.2","SDG 14.4"],"tnfd_alignment":"High|Medium|Low","blended_finance_readiness":<integer 0-100>,"recommended_mechanisms":["mechanism 1","mechanism 2","mechanism 3"],"strengths":["strength 1","strength 2","strength 3"],"risk_flags":["flag 1","flag 2","flag 3"],"memo":"<Two paragraphs, ~130 words total. Written for a ${p?.label} decision-maker using ${p?.lang} terminology. Paragraph 1: assess the project. Paragraph 2: recommendation and next steps. Separate paragraphs with a blank line.>"}`;

    try{
      const r=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]})
      });
      const d=await r.json();
      const raw=(d.content||[]).map(b=>b.text||"").join("").trim().replace(/^```json\s*/,"").replace(/```\s*$/,"").trim();
      setResult(JSON.parse(raw));
    }catch(e){
      setErr("Scoring failed. Please try again.");
      console.error(e);
    }
    setBusy(false);
  };

  const reset=()=>{ setForm(init); setResult(null); setErr(null); };

  if(result){
    const sc=result.score>=75?C.green:result.score>=55?C.teal:result.score>=40?C.amber:C.red;
    return (
      <div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
          <div>
            <div style={{fontSize:11,color:C.mut,marginBottom:3}}>Due Diligence · {p?.label}</div>
            <h3 style={{fontFamily:F.display,fontSize:22,color:C.white,margin:"0 0 4px"}}>{form.name}</h3>
            <div style={{fontSize:12,color:C.mut}}>{form.ecosystem} · {form.location}</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:38,fontWeight:900,fontFamily:F.mono,color:sc,}}><AnimNum to={result.score}/><span style={{fontSize:13}}>/100</span></div>
            <div style={{fontSize:12,color:sc,fontWeight:700}}>{result.rating}</div>
          </div>
        </div>

        <div style={{...S.card,background:C.tealD,borderColor:C.bHi,marginBottom:11}}>
          <div style={{fontSize:11.5,color:C.teal,marginBottom:5}}>Recommendation · {p?.label}</div>
          <div style={{fontSize:15,color:C.white,fontFamily:F.serif,lineHeight:1.5,fontStyle:"italic"}}>"{result.headline}"</div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11,marginBottom:11}}>
          <div style={S.card}>
            <div style={{fontSize:11.5,color:C.mut,marginBottom:11}}>Framework Alignment · GBF · SDG 14 · TNFD</div>
            <div style={{marginBottom:10}}>
              <div style={{fontSize:11,color:C.mut,marginBottom:5}}>Kunming-Montreal GBF (2022)</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
                {result.gbf_targets?.map(t=><Pill key={t} color={C.teal}>{t}</Pill>)}
              </div>
            </div>
            <div style={{marginBottom:10}}>
              <div style={{fontSize:11,color:C.mut,marginBottom:5}}>SDG 14 — Life Below Water</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
                {result.sdg_indicators?.map(t=><Pill key={t} color={C.green}>{t}</Pill>)}
              </div>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:8,borderTop:`1px solid ${C.b}`}}>
              <span style={{fontSize:11,color:C.mut}}>TNFD LEAP Alignment</span>
              <span style={{fontSize:11,fontWeight:700,color:result.tnfd_alignment==="High"?C.green:result.tnfd_alignment==="Medium"?C.amber:C.mut}}>{result.tnfd_alignment}</span>
            </div>
          </div>
          <div style={S.card}>
            <div style={{fontSize:11.5,color:C.mut,marginBottom:11}}>Blended Finance Pathway</div>
            <div style={{marginBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                <span style={{fontSize:11,color:C.mut}}>Readiness Score</span>
                <span style={{fontSize:13,fontWeight:800,fontFamily:F.mono,color:C.teal}}>{result.blended_finance_readiness}/100</span>
              </div>
              <div style={{height:5,background:"rgba(6,42,58,0.06)",borderRadius:3,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${result.blended_finance_readiness}%`,background:`linear-gradient(90deg,${C.teal},#267a68)`,borderRadius:3}}/>
              </div>
            </div>
            {result.recommended_mechanisms?.map((m,i)=>(
              <div key={i} style={{fontSize:11,color:C.sandD,padding:"5px 0",borderBottom:`1px solid ${C.b}`,display:"flex",gap:7,alignItems:"center"}}>
                <div style={{width:4,height:4,borderRadius:"50%",background:C.teal,flexShrink:0}}/>{m}
              </div>
            ))}
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11,marginBottom:11}}>
          <div style={S.card}>
            <div style={{fontSize:11.5,color:C.green,marginBottom:9}}>Strengths</div>
            {result.strengths?.map((s,i)=>(
              <div key={i} style={{fontSize:12,color:C.sandD,padding:"5px 0",borderBottom:`1px solid ${C.b}`,display:"flex",gap:8}}>
                <span style={{color:C.green,flexShrink:0}}>✓</span>{s}
              </div>
            ))}
          </div>
          <div style={S.card}>
            <div style={{fontSize:11.5,color:C.amber,marginBottom:9}}>Risk Flags</div>
            {result.risk_flags?.map((r,i)=>(
              <div key={i} style={{fontSize:12,color:C.sandD,padding:"5px 0",borderBottom:`1px solid ${C.b}`,display:"flex",gap:8}}>
                <span style={{color:C.amber,flexShrink:0}}>⚠</span>{r}
              </div>
            ))}
          </div>
        </div>

        <div style={{...S.card,marginBottom:11}}>
          <div style={{fontSize:11.5,color:C.mut,marginBottom:11}}>Assessment Memo · {p?.label} · AI-Assisted</div>
          {result.memo?.split(/\n\n+/).filter(Boolean).map((para,i)=>(
            <p key={i} style={{fontSize:13,color:C.sandD,lineHeight:1.8,margin:"0 0 12px"}}>{para}</p>
          ))}
        </div>
        <div style={{display:"flex",gap:9,flexWrap:"wrap"}}>
          <Btn onClick={()=>onAdd({type:"project",id:Date.now(),name:form.name,location:form.location,ecosystem:form.ecosystem,score:result.score,rating:result.rating,tnfd:result.tnfd_alignment,bf:result.blended_finance_readiness})} variant="outline">+ Add to Pipeline</Btn>
          <Btn onClick={reset} variant="ghost">← Score Another</Btn>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHero img={IMG.defence} title="Project due diligence">
        Describe a project and get a first-pass assessment: biodiversity-framework alignment, TNFD LEAP scoring, blended-finance readiness and a decision memo in your role's language. Generated by AI, so treat it as a starting point.
      </PageHero>
      {p&&<div style={{marginBottom:16}}><Pill color={p.color}>Memo written for {p.label}</Pill></div>}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
        <div style={S.card}>
          <div style={{fontSize:11,color:C.mut,marginBottom:16,display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontFamily:F.mono,color:C.teal}}>01</span> Project Identity
            <div style={{flex:1,height:1,background:C.b}}/>
          </div>
          <Inp label="Project Name" value={form.name} onChange={v=>set("name",v)} placeholder="e.g. Coral Reef Restoration — Bali"/>
          <Inp label="Location / Geography" value={form.location} onChange={v=>set("location",v)} placeholder="Country, region, or specific site"/>
          <Inp label="Implementing Organisation" value={form.org} onChange={v=>set("org",v)} placeholder="Lead NGO, enterprise, or institution"/>
          <Inp label="Key Partners" value={form.partners} onChange={v=>set("partners",v)} placeholder="Co-funders, scientific partners, government"/>
        </div>
        <div style={S.card}>
          <div style={{fontSize:11,color:C.mut,marginBottom:16,display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontFamily:F.mono,color:C.teal}}>02</span> Project Design
            <div style={{flex:1,height:1,background:C.b}}/>
          </div>
          <Sel label="Ecosystem Type" value={form.ecosystem} onChange={v=>set("ecosystem",v)} options={ECOSYSTEMS}/>
          <Sel label="Intervention Type" value={form.intervention} onChange={v=>set("intervention",v)} options={INTERVENTIONS}/>
          <Sel label="Total Budget" value={form.budget} onChange={v=>set("budget",v)} options={BUDGETS}/>
          <Sel label="Project Duration" value={form.duration} onChange={v=>set("duration",v)} options={DURATIONS}/>
          <Inp label="Additional Context" value={form.notes} onChange={v=>set("notes",v)} placeholder="Theory of change, monitoring approach, co-benefits…" multiline/>
        </div>
      </div>
      {err&&<div style={{padding:"12px 16px",background:"rgba(223,92,92,.08)",border:"1px solid rgba(223,92,92,.3)",borderRadius:8,color:C.red,fontSize:13,marginBottom:12}}>{err}</div>}
      <Btn onClick={generate} disabled={!ready||busy}>
        {busy?"Generating Assessment…":ready?"Generate Due Diligence Report →":"Complete required fields to continue"}
      </Btn>
    </div>
  );
}

// ── PIPELINE ──────────────────────────────────────────────────────────────────
function Pipeline({items, onClear}){
  if(!items.length) return (
    <div>
      <PageHero img={IMG.capacity} title="Your pipeline">Countries, screenings and projects you've saved, ranked side by side.</PageHero>
      <div style={{...S.card,textAlign:"center",padding:56}}>
        <div style={{fontSize:36,marginBottom:12}}>🌊</div>
        <div style={{fontSize:15,color:C.mut}}>Nothing saved yet. Add a country from Coastal flood, or score a project, and it will appear here.</div>
      </div>
    </div>
  );
  const sorted=[...items].sort((a,b)=>b.score-a.score);
  const avgScore=Math.round(items.reduce((a,b)=>a+b.score,0)/items.length);
  return (
    <div>
      <PageHero img={IMG.capacity} title="Your pipeline">Countries, screenings and projects you've saved, ranked side by side.</PageHero>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22}}>
        <div>
          <p style={{color:C.mut,fontSize:14,margin:0}}>{items.length} item{items.length!==1?"s":""} tracked</p>
        </div>
        <Btn onClick={onClear} variant="ghost" small>Clear pipeline</Btn>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:9,marginBottom:16}}>
        {[{l:"Avg Score",v:`${avgScore}/100`},{l:"Projects",v:items.filter(i=>i.type==="project").length},{l:"Screenings",v:items.filter(i=>i.type==="risk").length}].map(s=>(
          <div key={s.l} style={{...S.card,textAlign:"center",padding:"13px 10px"}}>
            <div style={{fontSize:22,fontWeight:800,fontFamily:F.mono,color:C.teal,marginBottom:3}}>{s.v}</div>
            <div style={{fontSize:11.5,color:C.mut}}>{s.l}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {sorted.map((item,idx)=>{
          const {c}=risk(item.score);
          return (
            <div key={item.id} style={{...S.card,display:"flex",alignItems:"center",gap:13,padding:"13px 18px"}}>
              <div style={{fontSize:11,fontFamily:F.mono,color:C.mutD,width:18,textAlign:"center"}}>{idx+1}</div>
              <div style={{width:44,height:44,borderRadius:"50%",background:`${c}15`,display:"flex",
                alignItems:"center",justifyContent:"center",flexShrink:0,border:`2px solid ${c}35`}}>
                <span style={{fontSize:13,fontWeight:800,fontFamily:F.mono,color:c}}>{item.score}</span>
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13,color:C.white,fontWeight:600,marginBottom:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                  {item.type==="project"?item.name:`${item.sector} — ${item.region}`}
                </div>
                <div style={{fontSize:11,color:C.mut}}>
                  {item.type==="project"?`${item.ecosystem}, ${item.location}`:(String(item.sector).startsWith("Coastal flood")?"Country flood score, high-emissions 2100 view":String(item.sector).startsWith("Nature risk")?"Country risk-to-nature score":"Sector risk screening (illustrative)")}
                </div>
              </div>
              <div style={{display:"flex",gap:6,flexShrink:0}}>
                <Pill color={c}>{item.rating}</Pill>
                <Pill color={C.mut}>{item.type==="project"?"Project":"Screening"}</Pill>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── APP ROOT ──────────────────────────────────────────────────────────────────
export default function App(){
  const [persona,setPersona]=useState(null);
  const [page,setPage]=useState("flood");
  const [pipe,setPipe]=useState([]);
  const addToPipe=useCallback(item=>setPipe(p=>[...p,item]),[]);

  if(!persona) return <PersonaSelect onSelect={id=>{setPersona(id);window.scrollTo(0,0);}}/>;

  return (
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:F.sans,color:C.white}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..800&family=Manrope:wght@300..800&family=JetBrains+Mono:wght@400;500&display=swap');
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.2}}
        @keyframes ripple{0%{transform:scale(1);opacity:.6}100%{transform:scale(3.5);opacity:0}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        *{box-sizing:border-box}
        body{background:#F7F1E6}
        input,textarea,select{font-family:'Manrope',system-ui,sans-serif}
        input::placeholder,textarea::placeholder{color:rgba(6,42,58,.35)}
        select option{background:#fff;color:#062A3A}
        input[type=range]{accent-color:#0E8A7E}
        .tm-apptabs::-webkit-scrollbar{display:none}
        @media(max-width:760px){
          .tm-appnav{flex-wrap:wrap;height:auto!important;padding:10px 16px 10px!important;row-gap:8px}
          .tm-apptabs{order:3;flex:1 1 100%!important}
          .tm-rolebtn{margin-left:auto;padding:5px!important}
          .tm-rolelabel{display:none}
          main{padding:16px 16px 80px!important}
        }
        button:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #7FE0D6;outline-offset:2px}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(6,42,58,.18);border-radius:2px}
      `}</style>
      <Nav page={page} setPage={id=>{setPage(id);window.scrollTo(0,0);}} pipeCount={pipe.length} persona={persona} resetPersona={()=>setPersona(null)}/>
      <main style={{position:"relative",zIndex:1,maxWidth:1180,margin:"0 auto",padding:"28px 28px 100px"}}>
        {page==="flood" && <CoastalFlood onAdd={addToPipe}/>}
        {page==="nature"&& <NatureRisk onAdd={addToPipe}/>}
        {page==="screen"&& <Screener onAdd={addToPipe} persona={persona}/>}
        {page==="score" && <Scorer   onAdd={addToPipe} persona={persona}/>}
        {page==="pipe"  && <Pipeline items={pipe} onClear={()=>setPipe([])}/>}
      </main>
      <footer style={{background:C.ink,color:"rgba(247,241,230,.7)",fontSize:13.5,lineHeight:1.7}}>
        <div style={{maxWidth:1180,margin:"0 auto",padding:"36px 28px",display:"flex",flexWrap:"wrap",gap:20,justifyContent:"space-between"}}>
          <span style={{fontFamily:F.display,fontSize:18,fontWeight:700,color:"#F7F1E6",letterSpacing:"-0.02em"}}>Tidemark</span>
          <span style={{maxWidth:620}}>Data from IPCC AR6 sea-level projections, COAST-RP storm tides, FLOPROS flood protection, the Ocean Health Index, World Bank and CIESIN elevation data, and Natural Earth boundaries.</span>
        </div>
      </footer>
    </div>
  );
}
