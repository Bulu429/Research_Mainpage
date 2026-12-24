'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = (value, digits=2) => value == null ? '—' : Number(value).toLocaleString('zh-CN',{minimumFractionDigits:digits,maximumFractionDigits:digits});
const signed = value => value == null ? '未披露' : `${value>0?'+':''}${fmt(value,1)}%`;
const pct = value => value == null ? '—' : fmt(value,1)+'%';
const aCompanies = DATA.companies.filter(c=>c.market==='A股');
let opened = null;
const focus = {
 '天孚通信':['CPO 配套 FAU / ELS 已稳定量产交付','官方IR · 2026-10-09；精确份额未披露。ELS包含有源业务。'],
 '太辰光':['插芯自制、MPO / MMC 与 Shuffle','按原研究跟踪客户、产能与交付；单机价值量尚待核。'],
 '仕佳光子':['CPO 高通道 FAU 已小批量出货','官方IR · 2026-08-19；不外推所有FAU形态和良率。'],
 '蘅东光':['高密度布线与设备内互连','按原研究跟踪MPO/MMC与客户集中；收入纯度口径待核。'],
 '致尚科技':['5亿美元为需求预测备忘录','公告 · 2026-09-30；无强制约束力，以正式订单为准。'],
 '杰普特':['连接器、FAU 与设备分开估计','原研究线索：认证不等于确定份额，设备与器件不混算。'],
 '长芯博创':['光连接与子公司利润归属','原研究线索：核少数股东、并表比例和客户实际采购。'],
 '腾景科技':['光学元件、OCS 与 DFAU','原研究线索：核产品阶段及OCS收入，避免按客户总投入推收入。'],
 '炬光科技':['微透镜与晶圆级光学','原研究线索：非全部收入来自光通信，盈利预测基数较低。'],
 '光库科技':['FAU、光纤器件与并购边界','半年度公告摘录覆盖产品清单；份额及并表贡献需另核。'],
 '东田微':['薄膜、滤光片与隔离器','原研究线索：光通信分部不等于所有产品均为AI无源。'],
 '中瓷电子':['光通信陶瓷外壳 / 基板','原研究线索：电子陶瓷分部还含其他应用，不等于光通信纯度。']
};
const ratioDefinitions = {
 '天孚通信':'原资料：无源光器件收入 / 总营收；需核分部与封装服务分类。',
 '太辰光':'原表无源相关收入近似95.8%；产品边界及原始分项待逐值核对。',
 '仕佳光子':'原资料以连接器 + AWG收入近似；不含有源CW/EML，需核FAU分项。',
 '蘅东光':'原资料称无源收入占比91.1%；仍需与正式分产品表核对。',
 '致尚科技':'原表以光通信收入占比近似，不能当作全部为无源产品的精确占比。',
 '杰普特':'原资料估算18%；公司还有激光及设备业务，不是独立披露的无源分部。',
 '长芯博创':'原表88%为近似定位；需核长芯盛并表与AOC/模块等有源收入。',
 '腾景科技':'原表以光通信收入占比近似；不等于CPO或FAU独立收入。',
 '炬光科技':'原资料估算25%；跨应用光学产品不等于光通信独立收入。',
 '光库科技':'原表58.3%为相关业务近似；调制器、激光器件和并购口径需拆分。',
 '东田微':'原资料估算55%；本次半年报摘录通信类收入2.36亿元、占46.99%，两种口径不一致，不能混用。',
 '中瓷电子':'原表以电子陶瓷分部近似74.7%；该分部包含非光通信应用。'
};
const officialSelected = c => c.evidence.filter(i=>/官方IR|公司公告/.test(DATA.evidence[i].kind));

function selectedCompanies(){
 const term=$('companySearch').value.trim().toLowerCase();
 let list=aCompanies.filter(c=>(!$('groupFilter').value||c.group===$('groupFilter').value)&&(!term||[c.name,c.code,c.products,c.customers,c.position].join(' ').toLowerCase().includes(term)));
 const sort=$('sortSelect').value;
 if(sort!=='default')list.sort((a,b)=>a[sort]==null?1:b[sort]==null?-1:sort==='pe27'?a[sort]-b[sort]:b[sort]-a[sort]);
 return list;
}

function excerptHtml(index){
 const e=DATA.evidence[index];
 return `<details><summary>${esc(e.kind)} · ${esc(e.date.slice(0,10))}<br>${esc(e.title)}</summary><p class="footnote">本次Alpha派返回原文片段，未替代完整文件审阅。</p><div class="excerpt">${esc(e.text)}</div><a href="来源核验/来源核验摘录.md">完整摘录目录 ↗</a></details>`;
}

function detailHtml(c){
 const facts=c.detail.facts;
 const columns=[['产品与卡位','定位'],['客户与份额','产能与业绩'],['价值量','预期差']];
 const sourceIndices=officialSelected(c);
 return `<tr class="detail-row"><td colspan="9"><div class="company-detail"><div class="detail-top"><h3>${esc(c.name)} <small>${esc(c.code)}</small></h3><button type="button" data-close="${esc(c.code)}">收起 ×</button></div>
 <div class="detail-grid"><div><h4>本次核验 / 后续焦点</h4><p><b>${esc(focus[c.name][0])}</b><br>${esc(focus[c.name][1])}</p><h4>财务核对状态</h4><p>${esc(c.financial_note)}</p></div><div><h4>业务占比定义</h4><p>${esc(ratioDefinitions[c.name])}</p></div><div><h4>估值可复算</h4><p>26E：${fmt(c.cap)} ÷ ${fmt(c.profit26)} = ${fmt(c.pe26)} 倍<br>27E：${fmt(c.cap)} ÷ ${fmt(c.profit27)} = ${fmt(c.pe27)} 倍<br>原表：26E ${fmt(c.pe26_original)} / 27E ${fmt(c.pe27_original)} 倍</p></div></div>
 <div class="detail-evidence">${sourceIndices.length?sourceIndices.slice(0,6).map(excerptHtml).join(''):'<p class="footnote">本次尚未命中可供展示的公司官方摘录；不表示公司未披露。原资料线索见下方。</p>'}${c.name==='致尚科技'?'<div><a href="来源核验/致尚科技_合作备忘录公告.md">已读完整公告：需求预测备忘录 ↗</a></div>':''}</div>
 <details class="original-details"><summary>查看原研究六段详情与出处（未完成逐项核验）</summary><div class="detail-note">以下保留用户原研究，包含卖方观点、产业调研及管理层预期。与本次核验冲突时，以本次核验为准。精确份额、量产与客户身份不可从这些叙述直接确认为事实。</div><div class="detail-grid">${columns.map(keys=>`<div>${keys.map(k=>`<h4>${esc(k)} · 原资料</h4><p>${esc(facts[k]||'原资料未列')}</p>`).join('')}</div>`).join('')}</div><p class="footnote">${esc(c.detail.source)}</p><p class="footnote">用户Excel：总览对照第 ${c.excel_row} 行。财务、现金流及原始预测样本待完整复核。</p></details></div></td></tr>`;
}

function renderCompanies(){
 const list=selectedCompanies();
 $('companyCount').textContent=`显示 ${list.length} / 12 家 A股`;
 $('companyRows').innerHTML=list.length?list.map(c=>`<tr><td><button class="company-name" type="button" data-company="${esc(c.code)}" aria-expanded="${opened===c.code}">${esc(c.name)} ${opened===c.code?'−':'＋'}</button><span class="sub">${esc(c.code)}<br>${esc(c.group)}${c.financial_pair_checked?'<br><span class="pill core">H1收入/归母摘录一致</span>':''}</span></td><td><b>${esc(c.products)}</b><span class="sub">${esc(focus[c.name][0])}</span></td><td><span class="num">${fmt(c.revenue)}</span><span class="growth">${signed(c.revenue_yoy)}</span></td><td><span class="num ${c.profit<0?'negative':''}">${fmt(c.profit)}</span><span class="growth ${c.profit_yoy<0?'negative':''}">${signed(c.profit_yoy)}</span></td><td class="num">${pct(c.margin)}</td><td class="num">${fmt(c.cap,0)}</td><td class="num">${fmt(c.profit26)}<br>${fmt(c.profit27)}</td><td><span class="num ${c.pe_difference?'pill caution':''}">${fmt(c.pe27,1)}x</span><span class="sub">原表 ${fmt(c.pe27_original,1)}x${c.pe_difference?' · 差异':''}</span></td><td><span class="num">${pct(c.passive_ratio)}</span><span class="sub">${c.name==='东田微'?'与通信分部46.99%不同':'原资料近似 / 估算'}</span></td></tr>${opened===c.code?detailHtml(c):''}`).join(''):'<tr><td class="empty" colspan="9">没有匹配公司。请更换关键词或重置筛选。</td></tr>';
}

function renderMatrix(){
 const names=DATA.companies.map(c=>c.name);
 const rows=DATA.matrix.filter(r=>!$('matrixFilter').value||r.product===$('matrixFilter').value);
 const type={'核心':'core','相关':'related','布局':'layout'};
 $('matrixTable').innerHTML=`<thead><tr><th>产品 / 环节</th>${names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.product)}</td>${names.map(n=>`<td>${r.status[n]?`<span class="pill ${type[r.status[n]]||'related'}">${esc(r.status[n])}</span>`:'<span class="sub" aria-label="原资料未标注">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody>`;
}

function renderValue(){
 const rows=[
 ['FAU / DFAU','8/12通道 FAU：15–20美元/只','32/36通道 FAU：60–100美元/只；可拆卸等形态另行报价','通道增加 + 精度与可维护性升级，单只价值提升；同带宽比较需核用量。'],
 ['MPO / MT / MMC','16芯400+元/条；32芯1200+元/条（原调研报价）','高芯数连接、更紧凑MMC；原调研称MMC接头约为MPO的3倍','规格与密度升级，同时跟踪系统内连接数量；线缆、接头与插芯价格分别比较。'],
 ['Shuffle / 光背板','传统可插拔场景中配置较少，以布线整理为主','高密度预制布线组件；原CPO情景约2万元/套','从现场布线转向组件化制造，新增器件与装配价值。'],
 ['保偏光纤','普通光纤为主','外置光源相关保偏互连；原调研约80元/米','产品结构升级；价值量还取决于长度，不能按根数直接相乘。'],
 ['隔离器','原单颗报价约20元，按光通道配置','原单颗报价仍约20元，用量随光源与通道配置变化','主要看用量与配置；不把整机用量增加解释为单价上涨。'],
 ['微透镜 / 透镜阵列','原单颗报价约20元，用于准直与聚焦','向集成微透镜阵列发展；原资料称部分产品较模块透镜贵20%–30%','精度、阵列化与工艺升级；单颗和整套阵列不能直接比价。'],
 ['棱镜 / 准直器','原单颗棱镜约20元，按通道配置','尺寸、数量随具体光路变化，原单颗报价约20元','更多来自数量和规格变化，原资料未给出统一单价升幅。'],
 ['AWG','400G/800G批量、1.6T小批量为原资料产品阶段','原资料提及CPO用DWDM AWG样品；单价未披露','波长、通道及芯片/组件形态决定价值，现阶段不量化增幅。'],
 ['陶瓷外壳 / 基板','原资料：1.6T配套已批量；单价未披露','CPO配套基板仍按具体项目与验证阶段跟踪','封装位置与材料升级；尚不足以测算统一价值倍数。']
 ];
 $('valueRows').innerHTML=rows.map((r,i)=>`<tr class="${i<3?'value-priority':''}">${r.map((v,j)=>`<td>${j===0?'<b>'+esc(v)+'</b>':esc(v)}</td>`).join('')}</tr>`).join('');
}

function renderForecasts(){
 const q=$('forecastSearch').value.trim().toLowerCase();
 const list=DATA.forecasts.filter(f=>!q||[f.company,f.institution,f.view].join(' ').toLowerCase().includes(q));
 $('forecastCount').textContent=`${list.length} 条原资料观点`;
 $('forecastRows').innerHTML=list.length?list.map(f=>`<tr><td><b>${esc(f.company)}</b><span class="sub">${esc(f.institution)}</span></td><td>${esc(f.date)}<span class="sub">${esc(f.type)}</span></td><td class="num">${fmt(typeof f.profit26==='number'?f.profit26:null)} / ${fmt(typeof f.profit27==='number'?f.profit27:null)}</td><td>${esc(f.view)}<span class="sub">卖方观点 / 预测，非事实结论</span></td><td>${esc(f.risk)}</td></tr>`).join(''):'<tr><td colspan="5" class="empty">没有匹配的机构或公司。</td></tr>';
}

function renderBars(){
 const ranges=[];
 aCompanies.forEach(c=>{
  const list=DATA.forecasts.filter(f=>f.company===c.name&&typeof f.profit27==='number'&&f.profit27>0).map(f=>f.profit27);
  if(list.length)ranges.push({name:c.name,min:Math.min(...list),max:Math.max(...list),count:list.length});
 });
 const limit=Math.max(...ranges.map(r=>r.max));
 $('forecastBars').innerHTML=ranges.map(r=>`<div class="bar-row"><span>${esc(r.name)}</span><div class="bar-track" title="${r.count}家机构；27E ${fmt(r.min)}–${fmt(r.max)}亿元"><span class="bar-range" style="left:${r.min/limit*100}%;width:${Math.max((r.max-r.min)/limit*100,0.5)}%;max-width:${100-r.min/limit*100}%"></span></div><span class="bar-value">${r.min===r.max?fmt(r.min):fmt(r.min)+'–'+fmt(r.max)}</span></div>`).join('');
}

const supplierById = Object.fromEntries(DATA.overseas.suppliers.map(s=>[s.id,s]));
const overseasSources = Object.fromEntries(DATA.overseas.sources.map(s=>[s.id,s]));
const supplierGradeClass = {'项目关系':'project','平台点名':'platform','产品能力':'product','开发演示':'development','待核线索':'pending'};
function supplyRefs(ids){
 return ids.map(id=>{const s=overseasSources[id];return `<a href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(s.title+' · '+s.date)}">${esc(s.publisher.split('（')[0].replace(/发布.*/, '').replace('品牌官网',''))} ${esc(id)}</a>`;}).join(' · ');
}
function renderGlobal(){
 const q=$('supplierSearch').value.trim().toLowerCase();
 const layer=$('supplierLayer').value;
 const textOf=s=>[s.name,s.products,s.relationship,s.group,...s.roles].join(' ').toLowerCase();
 const products=DATA.overseas.products.filter(p=>(!layer||p.layer===layer)&&(!q||[p.name,p.answer,p.local,p.layer,...p.suppliers.map(id=>textOf(supplierById[id]))].join(' ').toLowerCase().includes(q)));
 const listedIds=new Set(products.flatMap(p=>p.suppliers));
 const suppliers=DATA.overseas.suppliers.filter(s=>listedIds.has(s.id)&&(!q||textOf(s).includes(q)||products.some(p=>p.suppliers.includes(s.id)&&[p.name,p.local,p.answer,p.layer].join(' ').toLowerCase().includes(q))));
 $('supplierCount').textContent=`显示 ${products.length} / ${DATA.overseas.products.length} 类器件；点击公司名查看供货证据`;
 $('globalRows').innerHTML=products.length?products.map(p=>`<tr><td><b>${esc(p.name)}</b><span class="sub">${esc(p.layer)}</span></td><td><div class="supplier-names">${p.suppliers.map(id=>{const s=supplierById[id];const grade=p.grades?.[id]||s.grade;return `<button type="button" class="supplier-chip" data-supplier="${esc(id)}">${esc(s.name)} <span class="supply-level ${supplierGradeClass[grade]}">${esc(grade)}</span></button>`;}).join('')}</div></td><td>${esc(p.answer)}<div class="supply-refs">${supplyRefs(p.sources)}</div></td><td>${esc(p.local)}<span class="sub">${esc(p.boundary)}</span></td></tr>`).join(''):'<tr><td colspan="4" class="empty">没有匹配的器件或供应商，请更换关键词或重置。</td></tr>';
 $('supplierDirectoryCount').textContent=`（当前 ${suppliers.length} 家）`;
 $('supplierDirectory').innerHTML=suppliers.map(s=>`<details class="supplier-profile" id="supplier-${esc(s.id)}"><summary><b>${esc(s.name)}</b><span class="supply-level ${supplierGradeClass[s.grade]}">${esc(s.grade)}</span><span class="sub">${esc(s.group)} · ${esc(s.stage)}</span></summary><div class="supplier-profile-body"><dl><dt>提供什么</dt><dd>${esc(s.products)}</dd><dt>供应给谁 / 证据</dt><dd>${esc(s.relationship)}</dd><dt>仍不能确认</dt><dd>${esc(s.boundary)}</dd></dl><div class="supply-refs">${supplyRefs(s.sources)}</div></div></details>`).join('')||'<p class="footnote">当前没有符合条件的档案。</p>';
}
function renderSupplierContext(){
 $('supplierRelations').innerHTML=DATA.overseas.relations.map(r=>`<article><div class="relation-edge"><b>${esc(r.from)}</b><span>→</span><b>${esc(r.to)}</b></div><p>${esc(r.what)}</p><span class="sub">${esc(r.nature)} · ${esc(r.boundary)}</span><div class="supply-refs">${supplyRefs(r.sources)}</div></article>`).join('');
 $('supplierMethod').innerHTML='<ul>'+DATA.overseas.ownership_notes.map(t=>`<li>${esc(t)}</li>`).join('')+'</ul><p>'+esc(DATA.overseas.research_log)+'</p><p>原台股观察池：光圣科技（6442）高密度线材、华星光（4979）光元件/硅光子，仍保留原资料定位；本次尚未取得足以确认逐件AI终端供应的完整一手材料，不提升为已核供应关系。上诠具体订单金额与终端客户仍待核。</p><p>精确份额和完整采购清单未公开。NVIDIA生态名单含晶圆、有源光源、整机和制造服务，不可全部当作无源器件供应商。A股映射只表示同类产品，不证明跨公司交易关系。</p>';
 $('supplierSources').innerHTML=DATA.overseas.sources.map(s=>`<article class="supplier-source"><b>${esc(s.id)} · ${esc(s.publisher)} · ${esc(s.date)}</b><p><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a></p><p>${esc(s.finding)}</p></article>`).join('')+'<p><a href="海外供应商地图.md">下载 / 查看完整研究底稿 ↗</a></p>';
}

function renderCalendar(){
 const items=[
 ['2026Q3 披露','12家公司三季报与预告核对','核收入、毛利率、存货、应收和现金流；同比、环比并看，预告与正式报告分列。','披露进度待逐公司更新'],
 ['2026Q4','需求预测 → 正式采购','致尚PH需求备忘录单列；核实际订单、交付与回款，不直接按5亿美元计收入。','以客户正式订单为准'],
 ['2026Q4–2027','FAU / DFAU 与连接器扩产','区分天孚稳定量产、仕佳高通道FAU小批量和其他产品认证；逐产品记录有效产能及良率。','不采用全行业统一良率'],
 ['2027 部署期','NPO / CPO 与替代耦合方案','核系统实际出货、架构、通道数及连接数量；原NPO千万只预测与CPO规模假设均待核。','原时间表为预测'],
 ['持续跟踪','政策、解禁与客户集中','原FCC议程、蘅东光解禁日期及台系扩产时间未在本版重新核准，不作为确定催化剂。','事件日期待官方核对']
 ];
 $('calendar').innerHTML=items.map(([t,e,m,s])=>`<article class="calendar-item"><time>${esc(t)}</time><div><b>${esc(e)}</b><p>${esc(m)}</p><span class="pill related">${esc(s)}</span></div></article>`).join('');
}

function renderSources(){
 $('evidenceCount').textContent=`（${DATA.evidence.length}条摘录）`;
 $('evidenceList').innerHTML=DATA.evidence.map((e,i)=>`<details class="evidence-item"><summary>E${String(i+1).padStart(2,'0')} · ${esc(e.kind)} · ${esc(e.date.slice(0,10))} · ${esc(e.title)}</summary><p class="footnote">${esc(e.institution)}｜Alpha派本次返回片段；尚未审阅该完整文件。</p><div class="excerpt">${esc(e.text)}</div></details>`).join('')+`<p><a href="https://www.senko.com/ja/surface-and-edge-coupling-versatility-of-the-mpc-connector/" target="_blank" rel="noopener">SENKO 官方MPC技术说明 ↗</a> · <a href="https://www.usconec.com/featured-products/mmc-connector-solutions/performance" target="_blank" rel="noopener">US Conec 官方MMC/TMT说明 ↗</a></p>`;
}

['companySearch','groupFilter','sortSelect'].forEach(id=>$(id).addEventListener(id==='companySearch'?'input':'change',()=>{opened=null;renderCompanies();}));
$('resetFilters').addEventListener('click',()=>{$('companySearch').value='';$('groupFilter').value='';$('sortSelect').value='default';opened=null;renderCompanies();});
$('companyRows').addEventListener('click',e=>{const b=e.target.closest('[data-company],[data-close]');if(!b)return;const code=b.dataset.company||b.dataset.close;opened=opened===code?null:code;renderCompanies();document.querySelector(`[data-company="${code}"]`)?.focus({preventScroll:true});});
$('matrixFilter').innerHTML+=DATA.matrix.map(r=>`<option>${esc(r.product)}</option>`).join('');
$('matrixFilter').addEventListener('change',renderMatrix);

$('forecastSearch').addEventListener('input',renderForecasts);
$('exportCsv').addEventListener('click',()=>{
 const headers=['公司','代码','环节','26H1营收(亿元)','26H1归母(亿元)','市值(亿元;2026-10-19快照)','26E净利(亿元;原预测)','27E净利(亿元;原预测)','27E重算PE','原表27E PE','无源相关占比(%;近似或估算)'];
 const keys=['name','code','group','revenue','profit','cap','profit26','profit27','pe27','pe27_original','passive_ratio'];
 const quote=v=>{let s=String(v??'');if(/^[=+@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 const csv=[headers,...selectedCompanies().map(c=>keys.map(k=>c[k]))].map(r=>r.map(quote).join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='无源器件_当前公司对照_20261020.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
['supplierSearch','supplierLayer'].forEach(id=>$(id).addEventListener(id==='supplierSearch'?'input':'change',renderGlobal));
$('supplierReset').addEventListener('click',()=>{$('supplierSearch').value='';$('supplierLayer').value='';renderGlobal();});
$('globalRows').addEventListener('click',e=>{const b=e.target.closest('[data-supplier]');if(!b)return;document.querySelector('.supplier-directory').open=true;const profile=$('supplier-'+b.dataset.supplier);if(profile){profile.open=true;profile.scrollIntoView({block:'start',behavior:'smooth'});}});
renderCompanies();renderMatrix();renderValue();renderForecasts();renderBars();renderGlobal();renderSupplierContext();renderCalendar();renderSources();
