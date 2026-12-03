import { useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Bell, Check,
  ChevronDown, CircleHelp, Clock3, Code2, ExternalLink, Globe2,
  LayoutDashboard, MoreHorizontal, Pause, Plus, Radio, RefreshCw, Search,
  Settings2, ShieldCheck, Signal, Trash2, Zap, X
} from 'lucide-react';

type Monitor = {
  id: number; name: string; url: string; method: string; status: 'Operational' | 'Degraded' | 'Paused';
  uptime: string; latency: number; region: string; code: number; history: number[];
};

const initialMonitors: Monitor[] = [
  { id: 1, name: 'Core API', url: 'api.acme.dev/v1/health', method: 'GET', status: 'Operational', uptime: '99.99%', latency: 128, region: 'US East', code: 200, history: [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1] },
  { id: 2, name: 'Authentication', url: 'auth.acme.dev/health', method: 'GET', status: 'Operational', uptime: '99.96%', latency: 86, region: 'EU West', code: 200, history: [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1] },
  { id: 3, name: 'Payments Service', url: 'pay.acme.dev/status', method: 'GET', status: 'Degraded', uptime: '98.72%', latency: 842, region: 'US East', code: 200, history: [1,1,1,1,1,1,1,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1] },
  { id: 4, name: 'Public GraphQL', url: 'api.acme.dev/graphql', method: 'POST', status: 'Operational', uptime: '99.91%', latency: 214, region: 'AP South', code: 200, history: [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1] },
];

const incidents = [
  { title: 'Elevated response time on Payments Service', time: 'Today, 09:42 UTC', state: 'Investigating', tone: 'amber' },
  { title: 'Authentication latency returned to normal', time: 'Yesterday, 18:16 UTC', state: 'Resolved', tone: 'green' },
  { title: 'Core API brief connection timeout', time: 'Nov 28, 14:03 UTC', state: 'Resolved', tone: 'green' },
];

function Sparkline({ values, color = '#67d6b2' }: { values: number[]; color?: string }) {
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${v ? 5 + (i % 4) * 2 : 30}`).join(' ');
  return <svg className="sparkline" viewBox="0 0 100 34" preserveAspectRatio="none"><polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function UptimeChart() {
  const bars = [99,100,100,100,99,100,100,100,100,100,100,99,100,100,100,100,100,100,100,100,99,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100];
  return <div className="uptime-chart">
    <div className="chart-y"><span>100%</span><span>99.5%</span><span>99%</span></div>
    <div className="chart-main">
      <div className="chart-grid"><i/><i/><i/></div>
      <div className="chart-bars">{bars.map((v,i)=><span key={i} style={{height:`${v - 94}%`}} />)}</div>
      <div className="chart-x"><span>Nov 04</span><span>Nov 11</span><span>Nov 18</span><span>Nov 25</span><span>Dec 02</span></div>
    </div>
  </div>;
}

function App() {
  const [monitors, setMonitors] = useState<Monitor[]>(() => {
    try {
      const saved = localStorage.getItem('api-sentinel-monitors');
      return saved ? JSON.parse(saved) as Monitor[] : initialMonitors;
    } catch {
      return initialMonitors;
    }
  });
  useEffect(() => {
    try { localStorage.setItem('api-sentinel-monitors', JSON.stringify(monitors)); } catch { /* storage may be unavailable */ }
  }, [monitors]);
  const [activeNav, setActiveNav] = useState('Overview');
  const [range, setRange] = useState('7 days');
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [lastChecked, setLastChecked] = useState('just now');

  const filtered = useMemo(() => monitors.filter(m => `${m.name} ${m.url}`.toLowerCase().includes(search.toLowerCase())), [monitors, search]);
  const online = monitors.filter(m => m.status === 'Operational').length;
  const degraded = monitors.filter(m => m.status === 'Degraded').length;
  const avgUptime = monitors.length ? (monitors.reduce((total, m) => total + Number.parseFloat(m.uptime), 0) / monitors.length).toFixed(2) : '0.00';
  const avgLatency = Math.round(monitors.filter(m => m.status !== 'Paused').reduce((a,m)=>a+m.latency,0) / Math.max(1,monitors.filter(m=>m.status !== 'Paused').length));

  function refresh() {
    const checkedAt = new Date();
    setLastChecked(checkedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setMonitors(old => old.map(m => {
      if (m.status === 'Paused') return m;
      const latency = Math.max(45, m.latency + Math.round((Math.random() - .5) * 110));
      const status = latency > 750 ? 'Degraded' : 'Operational';
      return { ...m, latency, status, history: [...m.history.slice(-23), status === 'Degraded' ? 0 : 1] };
    }));
    setNotice('Demo check completed — values are simulated');
    window.setTimeout(() => setNotice(''), 3000);
  }
  function addMonitor(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    setMonitors(old => [...old, { id: Date.now(), name: name.trim(), url: url.replace(/^https?:\/\//, ''), method: 'GET', status: 'Operational', uptime: '100.00%', latency: 110, region: 'US East', code: 200, history: Array(24).fill(1) }]);
    setName(''); setUrl(''); setShowModal(false);
    setNotice('Monitor added to your demo workspace');
    window.setTimeout(() => setNotice(''), 2400);
  }
  function toggleMonitor(id: number) {
    setMonitors(old => old.map(m => m.id === id ? { ...m, status: m.status === 'Paused' ? 'Operational' : 'Paused' } : m));
  }
  function deleteMonitor(id: number) {
    setMonitors(old => old.filter(m => m.id !== id));
    setNotice('Monitor removed from this browser');
    window.setTimeout(() => setNotice(''), 2400);
  }
  function resetDemo() {
    setMonitors(initialMonitors);
    setSearch('');
    setNotice('Demo workspace reset');
    window.setTimeout(() => setNotice(''), 2400);
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-mark"><Activity size={19}/></span><span>api<span className="brand-light">sentinel</span></span><span className="brand-dot">.</span></a>
      <div className="workspace"><div className="workspace-avatar">A</div><div><strong>Acme workspace</strong><small>Free plan</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        {[
          { label: 'Overview', icon: LayoutDashboard },
          { label: 'Monitors', icon: Radio, count: String(monitors.length) },
          { label: 'Incidents', icon: AlertTriangle, count: '1' },
          { label: 'Status pages', icon: Globe2 },
        ].map(item => <button key={item.label} className={activeNav === item.label ? 'nav-item active' : 'nav-item'} onClick={()=>setActiveNav(item.label)}><item.icon size={17}/><span>{item.label}</span>{item.count && <em>{item.count}</em>}</button>)}
      </nav>
      <div className="nav-label tools-label">PREFERENCES</div>
      <nav>
        <button className={activeNav === 'Notifications' ? 'nav-item active' : 'nav-item'} onClick={()=>setActiveNav('Notifications')}><Bell size={17}/><span>Notifications</span><span className="nav-unread"/></button>
        <button className={activeNav === 'Settings' ? 'nav-item active' : 'nav-item'} onClick={()=>setActiveNav('Settings')}><Settings2 size={17}/><span>Settings</span></button>
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><strong>Need a hand?</strong><p>Explore the docs and get your monitors running.</p><a href="https://github.com/asadmmn/API-Sentinel" target="_blank" rel="noreferrer">View documentation <ExternalLink size={12}/></a></div>
        <div className="user-profile"><div className="user-avatar">AQ</div><div><strong>Abdul Qavi</strong><small>Workspace admin</small></div><MoreHorizontal size={18}/></div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{activeNav}</strong></div>
        <div className="top-actions"><div className="system-status"><span style={{background: degraded ? "#e6ad62" : "#67d6b2"}}/> {degraded ? `${degraded} monitor${degraded === 1 ? "" : "s"} degraded` : "All monitored services operational"}</div><button className="icon-button" aria-label="Notifications"><Bell size={17}/><i/></button><div className="top-avatar">AQ</div></div>
      </header>
      <div className="page-content">
        <div className="page-heading">
          <div><div className="eyebrow"><span className="eyebrow-line"/> MONITORING CENTER</div><h1>{activeNav === 'Overview' ? 'Good morning, Abdul' : activeNav}</h1><p>Here’s what’s happening with your APIs today.</p></div>
          <div className="heading-actions"><button className="button button-quiet" onClick={resetDemo}><RefreshCw size={15}/> Reset demo</button><button className="button button-quiet" onClick={refresh}><Activity size={15}/> Run demo check</button><button className="button button-primary" onClick={()=>setShowModal(true)}><Plus size={16}/> Add monitor</button></div>
        </div>

        <div className="summary-strip"><div className="summary-left"><span className="pulse-dot"/> LIVE MONITORING <span className="summary-separator"/> Last checked {lastChecked}</div><div className="summary-right"><span><span className="legend-dot green"/> Operational</span><span><span className="legend-dot amber"/> Degraded</span><span><span className="legend-dot gray"/> Paused</span></div></div>

        <section className="metric-grid">
          <article className="metric-card"><div className="metric-top"><span>Monitors online</span><span className="metric-icon green-icon"><ShieldCheck size={17}/></span></div><div className="metric-value">{online}<small> / {monitors.length}</small></div><div className="metric-foot"><span className="positive"><ArrowUpRight size={13}/> 2.4%</span><span>vs. last week</span></div></article>
          <article className="metric-card"><div className="metric-top"><span>Average uptime</span><span className="metric-icon blue-icon"><Signal size={17}/></span></div><div className="metric-value">{avgUptime}<small>%</small></div><div className="metric-foot"><span className="positive"><ArrowUpRight size={13}/> 0.08%</span><span>vs. last week</span></div></article>
          <article className="metric-card"><div className="metric-top"><span>Avg. response time</span><span className="metric-icon purple-icon"><Zap size={17}/></span></div><div className="metric-value">{avgLatency}<small> ms</small></div><div className="metric-foot"><span className="negative"><ArrowDownRight size={13}/> 12 ms</span><span>vs. last week</span></div></article>
          <article className="metric-card"><div className="metric-top"><span>Active incidents</span><span className="metric-icon amber-icon"><AlertTriangle size={17}/></span></div><div className="metric-value">{degraded}</div><div className="metric-foot"><span className={degraded ? "neutral" : "positive"}>{degraded ? "Needs attention" : "No active issues"}</span><span>{degraded} degraded</span></div></article>
        </section>

        <section className="content-grid">
          <article className="panel uptime-panel">
            <div className="panel-heading"><div><h2>Uptime overview</h2><p>Service availability over time</p></div><div className="select-wrap"><select value={range} onChange={e=>setRange(e.target.value)} aria-label="Uptime date range"><option>24 hours</option><option>7 days</option><option>30 days</option></select><ChevronDown size={13}/></div></div>
            <div className="uptime-highlight"><div><strong>{avgUptime}%</strong><span>average configured uptime</span></div><div className="uptime-trend"><ArrowUpRight size={15}/> 0.08% <small>this week</small></div></div>
            <UptimeChart/>
            <div className="chart-foot"><span><i className="chart-key"/> Uptime</span><span>Target: 99.9%</span><span>Timezone: UTC</span></div>
          </article>
          <article className="panel incident-panel">
            <div className="panel-heading"><div><h2>Recent incidents</h2><p>Latest service disruptions</p></div><button className="text-link" onClick={()=>setActiveNav('Incidents')}>View all <ArrowUpRight size={13}/></button></div>
            <div className="incident-list">{incidents.map((item,i)=><div className="incident-item" key={item.title}><span className={`incident-icon ${item.tone}`}>{item.tone === 'amber' ? <AlertTriangle size={14}/> : <Check size={14}/>}</span><div className="incident-copy"><strong>{item.title}</strong><small>{item.time}</small></div><span className={`incident-state ${item.tone}`}>{item.state}</span></div>)}</div>
            <div className="incident-footer"><span className="incident-footer-icon"><Clock3 size={14}/></span><span>No other incidents in the selected period.</span></div>
          </article>
        </section>

        <section className="panel monitors-panel">
          <div className="panel-heading monitor-heading"><div><h2>Your monitors <span className="count-pill">{monitors.length}</span></h2><p>Keep an eye on every endpoint that matters.</p></div><div className="monitor-tools"><label className="search-box"><Search size={15}/><input placeholder="Search monitors..." value={search} onChange={e=>setSearch(e.target.value)}/><kbd>⌘ K</kbd></label><button className="button button-outline" onClick={()=>setShowModal(true)}><Plus size={14}/> New monitor</button></div></div>
          <div className="table-scroll"><table><thead><tr><th>MONITOR</th><th>STATUS</th><th>UPTIME (30D)</th><th>RESPONSE TIME</th><th>LAST 24 HOURS</th><th></th></tr></thead><tbody>{filtered.map(m=><tr key={m.id}><td><div className="monitor-name"><span className="method-badge">{m.method}</span><div><strong>{m.name}</strong><small>{m.url}</small></div></div></td><td><span className={`status-pill ${m.status.toLowerCase()}`}><i/>{m.status}</span></td><td><strong className="table-uptime">{m.uptime}</strong></td><td><strong className="latency">{m.latency} <small>ms</small></strong></td><td><Sparkline values={m.history} color={m.status === 'Degraded' ? '#e6ad62' : '#67d6b2'}/></td><td><div className="row-actions"><button className="row-menu" aria-label={m.status === 'Paused' ? 'Resume monitor' : 'Pause monitor'} title={m.status === 'Paused' ? 'Resume monitor' : 'Pause monitor'} onClick={()=>toggleMonitor(m.id)}>{m.status === 'Paused' ? <RefreshCw size={15}/> : <Pause size={15}/>}</button><button className="row-menu danger-action" aria-label={'Delete ' + m.name} title="Delete monitor" onClick={()=>deleteMonitor(m.id)}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state">No monitors match “{search}”.</div>}</div>
          <div className="table-footer"><span>Showing <strong>{filtered.length}</strong> of <strong>{monitors.length}</strong> monitors</span><span>Checks every 60 seconds <span className="footer-live-dot"/></span></div>
        </section>
        <footer className="page-footer"><span>API Sentinel <span>·</span> Monitoring that keeps you one step ahead.</span><span><a href="https://github.com/asadmmn/API-Sentinel" target="_blank" rel="noreferrer"><Code2 size={13}/> Open source project</a><span>·</span> Demo data</span></footer>
      </div>
    </main>

    {notice && <div className="toast"><Check size={15}/>{notice}</div>}
    {showModal && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowModal(false)}}><form className="modal" onSubmit={addMonitor}><div className="modal-head"><div><span className="modal-icon"><Plus size={17}/></span><h2>Add a monitor</h2><p>Start tracking a new API endpoint.</p></div><button type="button" className="icon-button" onClick={()=>setShowModal(false)} aria-label="Close"><X size={17}/></button></div><label>Monitor name<input autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Customer API" required/></label><label>Endpoint URL<input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://api.example.com/health" type="url" required/></label><div className="modal-note"><ShieldCheck size={15}/> Monitor settings are saved in this browser. Checks are simulated in the static demo.</div><div className="modal-actions"><button type="button" className="button button-quiet" onClick={()=>setShowModal(false)}>Cancel</button><button type="submit" className="button button-primary"><Plus size={15}/> Add monitor</button></div></form></div>}
  </div>;
}

export default App;
