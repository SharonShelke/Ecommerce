import React from 'react';
import { useApp } from './context/AppContext';
import Marketplace from './components/Marketplace';
import SellerDashboard from './components/SellerDashboard';
import Checkout from './components/Checkout';
import Login from './components/Login';
import UserProfile from './components/UserProfile';
import AdminDashboard from './components/AdminDashboard';
import KingsChatWidget from './components/KingsChatWidget';
import CartPage from './components/CartPage';
import { 
  Store, ShoppingCart, PlusCircle, User, Settings, 
  Landmark, Search, LogOut 
} from 'lucide-react';
import './App.css';

const TABS = [
  { id: 'marketplace', label: 'Shop', icon: Store },
  { id: 'cart', label: 'Cart', icon: ShoppingCart },
  { id: 'seller-dashboard', label: 'Sell', icon: PlusCircle },
  { id: 'account', label: 'Account', icon: User },
  { id: 'admin-dashboard', label: 'Admin', icon: Settings },
];

function App() {
  const { 
    view, 
    setView, 
    user, 
    logoutUser, 
    cart, 
    toasts, 
    searchQuery, 
    setSearchQuery
  } = useApp();

  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Map "account" to login or profile based on auth state
  const handleTabClick = (tabId) => {
    if (tabId === 'account') {
      setView(user ? 'profile' : 'login');
    } else {
      setView(tabId);
    }
  };

  // Check which tab is active
  const isTabActive = (tabId) => {
    if (tabId === 'account') {
      return view === 'profile' || view === 'login';
    }
    return view === tabId;
  };

  const renderView = () => {
    switch (view) {
      case 'marketplace':
        return <Marketplace />;
      case 'cart':
        return <CartPage />;
      case 'seller-dashboard':
        return <SellerDashboard />;
      case 'checkout':
        return <Checkout />;
      case 'login':
        return <Login />;
      case 'profile':
        return <UserProfile />;
      case 'admin-dashboard':
        return <AdminDashboard />;
      default:
        return <Marketplace />;
    }
  };

  return (
    <div className="app-container">

      {/* ── HEADER ── */}
      <header className="navbar glass-panel">
        <div className="nav-container">
          {/* Logo */}
          <div className="nav-logo" onClick={() => setView('marketplace')}>
            <div className="logo-icon">
              <Landmark size={20} color="#fff" />
            </div>
            <span>Kings<strong>Cart</strong></span>
          </div>

          {/* Desktop search */}
          <div className="nav-search-wrapper">
            <Search size={16} className="nav-search-icon" />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="nav-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => { if (view !== 'marketplace') setView('marketplace'); }}
            />
          </div>

          {/* Desktop Tab Bar */}
          <nav className="desktop-tabs">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = isTabActive(tab.id);
              return (
                <button
                  key={tab.id}
                  className={`tab-btn ${active ? 'active' : ''}`}
                  onClick={() => handleTabClick(tab.id)}
                >
                  <Icon size={17} />
                  <span className="tab-label">{tab.label}</span>
                  {tab.id === 'cart' && totalCartItems > 0 && (
                    <span className="tab-badge">{totalCartItems}</span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* User pill / sign in */}
          {user ? (
            <div className="user-nav-pill" onClick={() => setView('profile')}>
              <div className="user-avatar-sm">{user.avatar}</div>
              <span className="user-nav-name">{user.name}</span>
              <button 
                className="logout-icon-btn" 
                onClick={(e) => { e.stopPropagation(); logoutUser(); }}
                title="Sign Out"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button className="sign-in-btn" onClick={() => setView('login')}>
              <User size={14} /> Sign In
            </button>
          )}
        </div>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className="main-content container">
        {renderView()}
      </main>

      {/* ── FOOTER ── */}
      <footer className="app-footer">
        <div className="container footer-content">
          <p>&copy; 2026 KingsCart Multi-Vendor Marketplace. All rights reserved.</p>
          <div className="footer-links">
            <span className="footer-link">Terms</span>
            <span className="footer-link">Privacy</span>
            <span className="footer-link">Help</span>
          </div>
        </div>
      </footer>

      {/* ── MOBILE BOTTOM TAB BAR ── */}
      <div className="bottom-tab-bar">
        <div className="bottom-tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isTabActive(tab.id);
            return (
              <button
                key={tab.id}
                className={`bottom-tab ${active ? 'active' : ''}`}
                onClick={() => handleTabClick(tab.id)}
              >
                <span className="tab-icon-wrap">
                  <Icon size={22} />
                  {tab.id === 'cart' && totalCartItems > 0 && (
                    <span className="mobile-badge">{totalCartItems}</span>
                  )}
                </span>
                <span className="bottom-tab-label">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── FLOATING CHAT ── */}
      <KingsChatWidget />

      {/* ── TOAST NOTIFICATIONS ── */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
