import React, { useState, useEffect, useRef } from 'react';

export default function App() {
  // Detect version from build arg or fall back to v1
  const appVersion = import.meta.env.VITE_APP_VERSION || 'v1';
  const isCanary = appVersion.toLowerCase().includes('v2') || appVersion.toLowerCase().includes('canary');

  // React State for interactive dashboard components
  const [trafficCount, setTrafficCount] = useState(12840);
  const [healthScore, setHealthScore] = useState(isCanary ? 99.8 : 99.9);
  const [isErrorSpiked, setIsErrorSpiked] = useState(false);
  const [isRolledBack, setIsRolledBack] = useState(false);
  const [simulatedSplits, setSimulatedSplits] = useState(isCanary ? { stable: 90, canary: 10 } : { stable: 100, canary: 0 });
  
  // Real-time chart data (last 12 hours)
  const [chartData, setChartData] = useState([88, 92, 94, 91, 95, 96, 98, 97, 98, 99, 99, 99]);

  // Terminal log simulator state
  const [logs, setLogs] = useState([
    { time: '14:40:12', type: 'info', msg: 'System initialized. Mounting React application...' },
    { time: '14:40:13', type: 'info', msg: `Running compiled asset: ${isCanary ? 'Version 2.0.0 (Canary)' : 'Version 1.0.0 (Stable)'}` },
    { time: '14:40:15', type: 'success', msg: `Container ${isCanary ? 'react-canary' : 'react-stable'} listening successfully.` },
    { time: '14:40:18', type: 'info', msg: `Nginx router mapping established. Port: ${isCanary ? '3001' : '3000'}` },
  ]);

  const consoleEndRef = useRef(null);

  // Auto-scroll terminal simulator
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Periodic request simulator
  useEffect(() => {
    if (isRolledBack) return;
    
    const interval = setInterval(() => {
      // Simulate real-time request fluctuations
      setTrafficCount(prev => prev + Math.floor(Math.random() * 25) - 10);
      
      // Random system ping log
      if (Math.random() > 0.8) {
        const timestamp = new Date().toTimeString().split(' ')[0];
        addLog(timestamp, 'info', `Incoming request routed successfully. Latency: ${Math.floor(Math.random() * 40) + 10}ms`);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [isRolledBack]);

  const addLog = (time, type, msg) => {
    setLogs(prev => [...prev, { time, type, msg }]);
  };

  // User Actions
  const handleLoadSimulation = () => {
    const timestamp = new Date().toTimeString().split(' ')[0];
    setTrafficCount(prev => prev + 1200);
    setChartData(prev => [...prev.slice(1), Math.min(100, Math.floor(Math.random() * 5) + 95)]);
    addLog(timestamp, 'success', '⚡ Peak Load Simulated: Added 1,200 requests/sec. Core CPU scaling normal.');
  };

  const handleTriggerError = () => {
    if (!isCanary) return;
    const timestamp = new Date().toTimeString().split(' ')[0];
    setIsErrorSpiked(true);
    setHealthScore(68.4);
    // Draw drops in chart
    setChartData([98, 97, 98, 99, 99, 99, 94, 88, 79, 74, 71, 68]);
    
    addLog(timestamp, 'warn', '⚠️ Latency spike detected on Canary (port 3001). Average response time: 2450ms');
    setTimeout(() => {
      addLog(new Date().toTimeString().split(' ')[0], 'error', '❌ HTTP 500 Spike: 14.8% of user sessions in Canary route are failing!');
      addLog(new Date().toTimeString().split(' ')[0], 'error', '🚨 AUTOMATED ALERT: Canary health has dropped below the 80% safety threshold!');
    }, 800);
  };

  const handleRollback = () => {
    const timestamp = new Date().toTimeString().split(' ')[0];
    setIsRolledBack(true);
    setIsErrorSpiked(false);
    setHealthScore(100);
    setSimulatedSplits({ stable: 100, canary: 0 });
    
    addLog(timestamp, 'warn', '🛠️ INITIATING ROLLBACK: Halting docker container "react-canary" (port 3001)...');
    
    setTimeout(() => {
      const now = new Date().toTimeString().split(' ')[0];
      addLog(now, 'success', '🛑 Container "react-canary" stopped. Docker container state updated: [TERMINATED]');
      addLog(now, 'info', '🔄 Re-routing 100% of user traffic to Stable container (port 3000)...');
      addLog(now, 'success', '🛡️ ROLLBACK SUCCESSFUL. 100% traffic isolated on Stable V1. System error rate returned to 0%.');
    }, 1500);
  };

  const handleReset = () => {
    setIsErrorSpiked(false);
    setIsRolledBack(false);
    setHealthScore(isCanary ? 99.8 : 99.9);
    setSimulatedSplits(isCanary ? { stable: 90, canary: 10 } : { stable: 100, canary: 0 });
    setChartData([88, 92, 94, 91, 95, 96, 98, 97, 98, 99, 99, 99]);
    setLogs([
      { time: new Date().toTimeString().split(' ')[0], type: 'info', msg: 'System metrics and logs reset.' },
      { time: new Date().toTimeString().split(' ')[0], type: 'success', msg: `Container ${isCanary ? 'react-canary' : 'react-stable'} listening successfully.` }
    ]);
  };

  return (
    <div className={`dashboard-container ${isCanary ? 'canary' : 'stable'}`}>
      
      {/* Header Panel */}
      <header className="dashboard-header">
        <div className="brand-section">
          <span className="brand-logo">{isCanary ? '🚀' : '🛡️'}</span>
          <div className="brand-title">
            <h1>DevOps Canary Control Tower</h1>
            <p>React + Docker + Jenkins Canary Deployment Demonstration</p>
          </div>
        </div>
        
        <div className={`env-badge ${isCanary ? 'canary' : 'stable'}`}>
          <span className="badge-dot"></span>
          <span>{isCanary ? 'Version 2 (Canary Active)' : 'Version 1 (Stable Active)'}</span>
        </div>
      </header>

      {/* Simulated Live Alert Banner if Canary errors spiked */}
      {isErrorSpiked && (
        <div className="status-indicator-banner banner-error">
          <span>❌</span>
          <div>
            <strong>CRITICAL ERROR DETECTED ON PORT 3001:</strong> Canary health score dropped below acceptable bounds (68.4%). Action required! Execute rollback command immediately to preserve user experience.
          </div>
        </div>
      )}

      {isRolledBack && (
        <div className="status-indicator-banner banner-healthy">
          <span>🛡️</span>
          <div>
            <strong>CANARY SHIELD ACTIVATED:</strong> Rollback complete. Canary container on port 3001 has been stopped. 100% of user traffic successfully routed back to Stable UI on port 3000.
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <section className="metrics-grid">
        {/* Metric Card 1 */}
        <div className={`glass-card ${isCanary ? 'canary-accent' : 'stable-accent'}`}>
          <div className="card-header">
            <span className="card-title">
              <span className="card-icon">⚡</span> Current Load
            </span>
            <span className="metric-trend trend-up">↑ 4.2%</span>
          </div>
          <div className="metric-value-container">
            <span className="metric-value">{isRolledBack ? (trafficCount * 0.9).toFixed(0) : trafficCount}</span>
            <span className="metric-unit">req/sec</span>
          </div>
          <div className="progress-container">
            <div className="progress-track">
              <div className="progress-fill" style={{ width: '68%' }}></div>
            </div>
          </div>
        </div>

        {/* Metric Card 2 */}
        <div className={`glass-card ${isCanary ? 'canary-accent' : 'stable-accent'}`}>
          <div className="card-header">
            <span className="card-title">
              <span className="card-icon">❤️</span> Health & Stability
            </span>
            <span className={`metric-trend ${healthScore > 90 ? 'trend-up' : 'trend-down'}`}>
              {healthScore > 90 ? 'Healthy' : 'Degraded'}
            </span>
          </div>
          <div className="metric-value-container">
            <span className="metric-value" style={{ color: healthScore < 80 ? 'var(--color-danger)' : '' }}>
              {isRolledBack ? '100' : healthScore}%
            </span>
            <span className="metric-unit">score</span>
          </div>
          <div className="progress-container">
            <div className="progress-track">
              <div 
                className="progress-fill" 
                style={{ 
                  width: `${isRolledBack ? 100 : healthScore}%`,
                  backgroundColor: healthScore < 80 ? 'var(--color-danger)' : '' 
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Metric Card 3 */}
        <div className={`glass-card ${isCanary ? 'canary-accent' : 'stable-accent'}`}>
          <div className="card-header">
            <span className="card-title">
              <span className="card-icon">🔀</span> Traffic Distribution
            </span>
            <span className="metric-trend trend-up">Dynamic</span>
          </div>
          <div className="metric-value-container">
            <span className="metric-value">
              {simulatedSplits.stable}% / {simulatedSplits.canary}%
            </span>
          </div>
          <div style={{ display: 'flex', gap: '4px', marginTop: '1rem' }}>
            <div 
              style={{ 
                height: '6px', 
                backgroundColor: 'var(--stable-primary)', 
                width: `${simulatedSplits.stable}%`, 
                borderRadius: '99px 0 0 99px',
                transition: 'width 0.4s'
              }}
            ></div>
            {simulatedSplits.canary > 0 && (
              <div 
                style={{ 
                  height: '6px', 
                  backgroundColor: 'var(--canary-primary)', 
                  width: `${simulatedSplits.canary}%`, 
                  borderRadius: '0 99px 99px 0',
                  transition: 'width 0.4s'
                }}
              ></div>
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
            <span>Stable (Port 3000)</span>
            <span>Canary (Port 3001)</span>
          </div>
        </div>
      </section>

      {/* Main Grid Workspace */}
      <main className="main-content-layout">
        
        {/* Left Hand Column: Layout details */}
        <div style={{ display: 'flex', flexScale: 1, flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Active UI Showcase Block */}
          {isCanary ? (
            // Canary UI V2 Showcase Widget
            <div className="canary-feature-widget">
              <div className="canary-feature-title">✨ Canary Feature: AI Predictive Scaling Widget</div>
              <p className="canary-feature-desc">
                Welcome to the canary environment! This component represents the new code version (V2). In a production DevOps lifecycle, we expose this interface to only 10% of our real users (port 3001) while remaining 90% view the Stable V1 interface (port 3000).
              </p>
              
              {/* Premium UI mockup of new feature */}
              <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--canary-primary)' }}>🤖 AI Scaling Prediction</span>
                  <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>Status: Active</span>
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>
                  +45% CPU Allocation Forecasted
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Predicted peak load incoming at 18:00 hrs. Jenkins webhook stands ready to scale replicas horizontally.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="action-btn btn-secondary" onClick={handleLoadSimulation} style={{ flex: 1 }}>
                  📈 Simulate Load
                </button>
                {!isRolledBack && (
                  <button className="action-btn btn-danger" onClick={handleTriggerError} style={{ flex: 1 }}>
                    💥 Simulate Canary Error
                  </button>
                )}
              </div>
            </div>
          ) : (
            // Stable UI V1 Showcase Widget
            <div className="glass-card stable-accent" style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(22, 28, 41, 0.8) 100%)', borderColor: 'rgba(59,130,246,0.2)' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>
                🛡️ Core Stable Portal (Version 1.0.0)
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
                This is the hardened, stable production interface served on port 3000. It routes 100% of critical transactions. No new experimental features are active on this routing endpoint, providing bulletproof reliability.
              </p>
              
              <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--stable-primary)' }}>💾 Traditional Static Scaling</span>
                  <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>Status: Solid</span>
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>
                  Standard Replica Count
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Operating on 3 fixed Docker replicas. Standard scaling trigger at 80% CPU usage threshold.
                </p>
              </div>

              <button className="action-btn btn-primary" onClick={handleLoadSimulation} style={{ maxWidth: '200px' }}>
                📈 Simulate Load
              </button>
            </div>
          )}

          {/* Graphical Live Performance Metrics */}
          <div className="glass-card">
            <div className="card-header">
              <span className="card-title">📉 Health Metric Trend (12m interval)</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {isErrorSpiked ? 'Spike alert triggered' : 'Operating within safe parameters'}
              </span>
            </div>
            
            <div className="chart-container">
              {chartData.map((val, idx) => (
                <div 
                  key={idx} 
                  className={`chart-bar ${isErrorSpiked && idx >= 6 ? 'failed-bar' : ''}`}
                  style={{ height: `${val}%` }}
                  data-value={val}
                ></div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              <span>120m ago</span>
              <span>90m ago</span>
              <span>60m ago</span>
              <span>30m ago</span>
              <span>Live</span>
            </div>
          </div>

        </div>

        {/* Right Hand Column: Canary Controller / Architecture explanation */}
        <aside className="control-panel">
          
          {/* Interactive DevOps Control Panel */}
          <div className="glass-card">
            <h3 className="control-title">DevOps Control Deck</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <strong>Active Containers:</strong>
                <ul style={{ paddingLeft: '1.25rem', marginTop: '0.25rem' }}>
                  <li><code style={{ color: 'var(--stable-primary)' }}>react-stable</code> (Port 3000)</li>
                  {!isRolledBack && <li><code style={{ color: 'var(--canary-primary)' }}>react-canary</code> (Port 3001)</li>}
                </ul>
              </div>

              {isCanary ? (
                <>
                  {isErrorSpiked ? (
                    <button className="action-btn btn-danger" onClick={handleRollback}>
                      🛑 Trigger Rollback (Stop Port 3001)
                    </button>
                  ) : (
                    <button className="action-btn btn-secondary" disabled style={{ cursor: 'not-allowed', opacity: 0.5 }}>
                      🛡️ Rollback Armed (Triggers on Alert)
                    </button>
                  )}
                  {isRolledBack && (
                    <button className="action-btn btn-success" onClick={handleReset}>
                      🔄 Re-deploy Canary Container
                    </button>
                  )}
                </>
              ) : (
                <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  💡 This is the stable image dashboard. Deploy the canary branch (Port 3001) in Jenkins to activate live canary evaluations and test the rollback mechanisms.
                </div>
              )}

              {(isCanary && !isErrorSpiked && !isRolledBack) && (
                <button className="action-btn btn-secondary" onClick={handleReset}>
                  🔄 Reset Stats
                </button>
              )}
            </div>
          </div>

          {/* Simple DevOps Topology Flow */}
          <div className="glass-card">
            <h3 className="control-title">Canary Strategy</h3>
            
            <div className="flow-diagram-container">
              <div className="flow-node">🌐 Traffic Gateway (Nginx)</div>
              <div className="flow-arrow">↓</div>
              
              <div style={{ display: 'flex', gap: '0.5rem', width: '100%', justifyContent: 'center' }}>
                <div className="flow-node stable-node" style={{ fontSize: '0.75rem', padding: '0.5rem' }}>
                  90% Traffic<br/><strong>Port 3000 (V1)</strong>
                </div>
                {!isRolledBack ? (
                  <div className="flow-node canary-node" style={{ fontSize: '0.75rem', padding: '0.5rem' }}>
                    10% Traffic<br/><strong>Port 3001 (V2)</strong>
                  </div>
                ) : (
                  <div className="flow-node" style={{ fontSize: '0.75rem', padding: '0.5rem', borderColor: 'var(--color-danger)', color: 'var(--color-danger)', background: 'rgba(239,68,68,0.05)' }}>
                    [Rolled Back]<br/><strong>Port 3001 (Offline)</strong>
                  </div>
                )}
              </div>
            </div>
            
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
              In Canary deployments, a load balancer splits traffic. V1 runs isolated. V2 is tested with minimal user routing. If failures spike, V2 is killed immediately with zero impact on V1.
            </p>
          </div>

        </aside>
      </main>

      {/* Footer Console Logging Screen (Simulated Terminal) */}
      <footer style={{ marginTop: '2rem' }}>
        <div className="glass-card" style={{ padding: '1.25rem 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: 'var(--canary-primary)' }}>💻</span> Live Container Terminal Log Output
            </span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-dark)', fontFamily: 'var(--font-mono)' }}>
              bash -c "docker logs -f {isCanary ? 'react-canary' : 'react-stable'}"
            </span>
          </div>
          
          <div className="console-viewer">
            {logs.map((log, index) => (
              <div key={index} className="console-line">
                <span className="console-timestamp">[{log.time}]</span>
                <span className={`console-tag tag-${log.type}`}>
                  [{log.type.toUpperCase()}]
                </span>
                <span className="console-msg">{log.msg}</span>
              </div>
            ))}
            <div ref={consoleEndRef} />
          </div>
        </div>
      </footer>

    </div>
  );
}
