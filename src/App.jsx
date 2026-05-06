import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { createContext, useContext, useEffect, useState } from "react";
import "./App.css"; // Ensure your CSS file is named exactly this

const SubscriptionContext = createContext();

function SubscriptionProvider({ children }) {
  const [subscriptions, setSubscriptions] = useState(() => {
    const saved = localStorage.getItem("subscriptions");
    return saved ? JSON.parse(saved) : [];
  });

  const [quote, setQuote] = useState("");

  useEffect(() => {
    localStorage.setItem("subscriptions", JSON.stringify(subscriptions));
  }, [subscriptions]);

  useEffect(() => {
    fetch("https://api.quotable.io/random")
      .then((res) => res.json())
      .then((data) => setQuote(data.content))
      .catch(() => setQuote("Track your money smartly."));
  }, []);

  const addSubscription = (subscription) => {
    setSubscriptions([...subscriptions, subscription]);
  };

  const deleteSubscription = (id) => {
    setSubscriptions(subscriptions.filter((sub) => sub.id !== id));
  };

  return (
    <SubscriptionContext.Provider
      value={{ subscriptions, addSubscription, deleteSubscription, quote }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

function useSubscriptions() {
  return useContext(SubscriptionContext);
}

function Navbar() {
  return (
    <nav className="navbar">
      <h1 className="logo">SubTrack Pro</h1>
      <div className="nav-menu">
        <NavLink 
          to="/" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          Dashboard
        </NavLink>
        <NavLink 
          to="/analytics" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          Analytics
        </NavLink>
      </div>
    </nav>
  );
}

function Dashboard() {
  const { subscriptions, addSubscription, deleteSubscription, quote } = useSubscriptions();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [renewal, setRenewal] = useState("");

  const colors = ["#f472b6", "#22d3ee", "#a855f7", "#10b981", "#f59e0b"];

  const totalMonthly = subscriptions.reduce((acc, sub) => acc + sub.price, 0);

  // Logic to find the earliest upcoming renewal date
  const getNextRenewal = () => {
    if (subscriptions.length === 0) return "--";
    const sorted = [...subscriptions].sort((a, b) => new Date(a.renewal) - new Date(b.renewal));
    return sorted[0].renewal.slice(5); // Returns MM-DD
  };

  const handleAdd = () => {
    if (!name || !price || !renewal) return;
    addSubscription({
      id: Date.now(),
      name,
      price: Number(price),
      renewal,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
    setName(""); setPrice(""); setRenewal("");
  };

  return (
    <div className="main-container">
      <div className="hero-section">
        <h1 className="title-main">Dashboard</h1>
        <p className="text-dim">Manage your digital life and spending in one place.</p>
      </div>

      <div className="glass-card quote-box">
        <p className="text-dim">“{quote}”</p>
      </div>

      <div className="glass-card">
        <h2 className="card-title">Add New Subscription</h2>
        <div className="subscription-form">
          <input type="text" placeholder="Service Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="number" placeholder="Price (₹)" value={price} onChange={(e) => setPrice(e.target.value)} />
          <input type="date" value={renewal} onChange={(e) => setRenewal(e.target.value)} />
          <button onClick={handleAdd} className="btn-primary">+ Add Plan</button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="glass-card stat-card">
          <div><p className="text-dim">Monthly Spend</p><span className="stat-value">₹{totalMonthly}</span></div>
          <div className="stat-icon pink-glow">💸</div>
        </div>
        <div className="glass-card stat-card">
          <div><p className="text-dim">Active Plans</p><span className="stat-value">{subscriptions.length}</span></div>
          <div className="stat-icon cyan-glow">📦</div>
        </div>
        <div className="glass-card stat-card">
          <div><p className="text-dim">Next Renewal</p><span className="stat-value">{getNextRenewal()}</span></div>
          <div className="stat-icon purple-glow">🔔</div>
        </div>
      </div>

      <div className="subscription-list">
        {subscriptions.length === 0 ? (
          <div className="empty-card glass-card">
            <h2>No Subscriptions Found</h2>
            <p className="text-dim">Your tracked services will appear here.</p>
          </div>
        ) : (
          [...subscriptions]
            .sort((a, b) => new Date(a.renewal) - new Date(b.renewal))
            .map((sub) => (
              <div key={sub.id} className="sub-card" style={{ '--accent-color': sub.color }}>
                <div className="card-accent"></div>
                <div className="sub-header">
                  <div className="sub-icon" style={{ backgroundColor: sub.color }}>✨</div>
                  <div className="sub-title-group">
                    <p className="sub-category">Premium</p>
                    <h3>{sub.name}</h3>
                  </div>
                </div>
                <div className="sub-details">
                  <div className="detail-item"><p>COST</p><span>₹{sub.price}</span></div>
                  <div className="detail-item"><p>RENEWAL</p><span>{sub.renewal}</span></div>
                </div>
                <button className="btn-delete" onClick={() => deleteSubscription(sub.id)}>Remove</button>
              </div>
            ))
        )}
      </div>
    </div>
  );
}

function Analytics() {
  const { subscriptions } = useSubscriptions();
  const total = subscriptions.reduce((acc, sub) => acc + sub.price, 0);

  return (
    <div className="main-container">
      <h1 className="title-main">Analytics</h1>
      <div className="analytics-grid">
        <div className="analytics-card">
          <h2>Summary</h2>
          <div className="summary-row"><span className="label-text">Total Monthly Spend</span><span className="value-text">₹{total}</span></div>
          <div className="summary-row"><span className="label-text">Total Subscriptions</span><span className="value-text">{subscriptions.length}</span></div>
        </div>

        <div className="analytics-card">
          <h2>Expense Breakdown</h2>
          <div className="breakdown-list">
            {subscriptions.map((sub) => (
              <div key={sub.id} className="breakdown-item">
                <div className="breakdown-info"><span>{sub.name}</span><span>₹{sub.price}</span></div>
                <div className="progress-container">
                  <div 
                    className="progress-bar" 
                    style={{ width: `${total > 0 ? (sub.price / total) * 100 : 0}%`, background: sub.color }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SubscriptionProvider>
        <div className="app-wrapper">
          <div className="glow-1"></div>
          <div className="glow-2"></div>
          <Navbar />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </div>
      </SubscriptionProvider>
    </BrowserRouter>
  );
}