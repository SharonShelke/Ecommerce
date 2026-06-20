import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Check, X, ShieldAlert, Award, Star, Settings, FileText, ChevronRight, MessageSquare, AlertTriangle, Plus } from 'lucide-react';

export default function AdminDashboard() {
  const {
    user,
    simulatedRole,
    setSimulatedRole,
    products,
    setProducts,
    vendorApplications,
    approveVendor,
    rejectVendor,
    approveProduct,
    rejectProduct,
    supportTickets,
    resolveTicket,
    CATEGORIES_TAXONOMY
  } = useApp();

  const [activeAdminSubTab, setActiveAdminSubTab] = useState('moderation');
  
  // Category Admin fields
  const [newSubcatName, setNewSubcatName] = useState('');
  const [targetCat, setTargetCat] = useState('Electronics');

  if (simulatedRole !== 'Super Admin' && simulatedRole !== 'Category Admin' && simulatedRole !== 'Support Agent') {
    return (
      <div className="admin-auth-prompt">
        <div className="prompt-card glass-panel text-center">
          <ShieldAlert size={48} className="prompt-icon" />
          <h2>Admin Access</h2>
          <p>Select a role to explore the admin dashboard:</p>
          <div className="admin-role-picker">
            {['Super Admin', 'Category Admin', 'Support Agent'].map((r) => (
              <button
                key={r}
                className="btn btn-primary"
                style={{ fontSize: '0.85rem', padding: '10px 20px' }}
                onClick={() => setSimulatedRole(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── SUPER ADMIN DASHBOARD ──
  const renderSuperAdmin = () => {
    // Filter pending listings
    const pendingProducts = products.filter((p) => !p.isApproved);
    const approvedProducts = products.filter((p) => p.isApproved);

    // Track low inventory variants globally
    const globalLowStock = [];
    products.forEach((p) => {
      p.variants?.forEach((v) => {
        if (v.stock <= 5) {
          globalLowStock.push({ id: p.id, title: p.title, color: v.color, size: v.size, stock: v.stock, vendor: p.sellerName });
        }
      });
    });

    const toggleFeatured = (productId) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, isFeatured: !p.isFeatured } : p))
      );
    };

    return (
      <div className="super-admin-view">
        {/* Sub Navigation Bar */}
        <div className="admin-sub-tabs glass-panel">
          <button 
            className={`admin-sub-tab ${activeAdminSubTab === 'moderation' ? 'active' : ''}`}
            onClick={() => setActiveAdminSubTab('moderation')}
          >
            Product Moderation ({pendingProducts.length})
          </button>
          <button 
            className={`admin-sub-tab ${activeAdminSubTab === 'vendors' ? 'active' : ''}`}
            onClick={() => setActiveAdminSubTab('vendors')}
          >
            Vendor Approvals ({vendorApplications.filter((a) => a.status === 'Pending').length})
          </button>
          <button 
            className={`admin-sub-tab ${activeAdminSubTab === 'featured' ? 'active' : ''}`}
            onClick={() => setActiveAdminSubTab('featured')}
          >
            Configure Promoted Slots
          </button>
          <button 
            className={`admin-sub-tab ${activeAdminSubTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveAdminSubTab('inventory')}
          >
            Global Stock alerts ({globalLowStock.length})
          </button>
        </div>

        {/* Tab 1: Product Moderation */}
        {activeAdminSubTab === 'moderation' && (
          <div className="admin-panel-content">
            <h3>Product Moderation Queue</h3>
            <p className="subtitle">All items published by vendors must be approved before going live.</p>

            {pendingProducts.length === 0 ? (
              <p className="empty-text">No products currently pending moderation.</p>
            ) : (
              <div className="admin-mod-list">
                {pendingProducts.map((p) => (
                  <div key={p.id} className="admin-mod-card glass-panel">
                    <img src={p.image} alt={p.title} className="mod-img" />
                    <div className="mod-info">
                      <h4>{p.title}</h4>
                      <p className="mod-meta">Category: {p.category} &bull; Price: ${p.price} &bull; Seller: {p.sellerName}</p>
                      <p className="mod-desc">{p.description}</p>
                    </div>
                    <div className="mod-actions">
                      <button className="btn btn-primary" onClick={() => approveProduct(p.id)}>
                        <Check size={16} /> Approve
                      </button>
                      <button className="btn btn-secondary text-danger" onClick={() => rejectProduct(p.id)}>
                        <X size={16} /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Vendor Approvals */}
        {activeAdminSubTab === 'vendors' && (
          <div className="admin-panel-content">
            <h3>Vendor Registrations Requests</h3>
            <p className="subtitle">Verify descriptions and email addresses before approving merchant privileges.</p>

            {vendorApplications.filter((a) => a.status === 'Pending').length === 0 ? (
              <p className="empty-text">No pending vendor applications found.</p>
            ) : (
              <div className="admin-mod-list">
                {vendorApplications.filter((a) => a.status === 'Pending').map((app) => (
                  <div key={app.id} className="admin-mod-card glass-panel">
                    <div className="mod-info flex-1">
                      <h4>{app.name}</h4>
                      <p className="mod-meta">Email: {app.email}</p>
                      <p className="mod-desc">Shop focus: {app.description}</p>
                    </div>
                    <div className="mod-actions">
                      <button className="btn btn-primary" onClick={() => approveVendor(app.id, app.name, app.email)}>
                        <Check size={16} /> Approve Merchant
                      </button>
                      <button className="btn btn-secondary text-danger" onClick={() => rejectVendor(app.id)}>
                        <X size={16} /> Reject Request
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Promoted Slots */}
        {activeAdminSubTab === 'featured' && (
          <div className="admin-panel-content">
            <h3>Promoted and Featured Product Slots</h3>
            <p className="subtitle">Manage slots showing in the main slide banner header of the marketplace.</p>

            <div className="featured-toggle-list">
              {approvedProducts.map((p) => (
                <div key={p.id} className="featured-toggle-item glass-panel">
                  <div className="info-row">
                    <Star size={16} fill={p.isFeatured ? '#f59e0b' : 'transparent'} color={p.isFeatured ? '#f59e0b' : '#64748b'} />
                    <span>{p.title} (${p.price}) &bull; Category: {p.category} &bull; Vendor: {p.sellerName}</span>
                  </div>
                  
                  <div className="switch-wrapper">
                    <input
                      type="checkbox"
                      id={`chkFeat-${p.id}`}
                      checked={p.isFeatured}
                      onChange={() => toggleFeatured(p.id)}
                    />
                    <label htmlFor={`chkFeat-${p.id}`}>{p.isFeatured ? 'Promoted Featured' : 'Standard listing'}</label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Global stock alerts */}
        {activeAdminSubTab === 'inventory' && (
          <div className="admin-panel-content">
            <h3>Global Inventory Threshold Overviews</h3>
            <p className="subtitle">Safety stock margins (Alerts triggered when variants stock &le; 5 units).</p>

            {globalLowStock.length === 0 ? (
              <p className="empty-text text-success">✓ All variants stock levels above safety parameters.</p>
            ) : (
              <div className="global-alerts-list">
                {globalLowStock.map((al, idx) => (
                  <div key={idx} className="inventory-alert-item glass-panel">
                    <div className="alert-meta-left">
                      <AlertTriangle size={16} className="warn-icon" />
                      <span>{al.title} ({al.color} / {al.size}) &bull; Vendor: <strong>{al.vendor}</strong></span>
                    </div>
                    <span className="alert-stock-count text-danger">Stock: {al.stock} left</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // ── CATEGORY ADMIN DASHBOARD ──
  const renderCategoryAdmin = () => {
    const handleAddSubcat = (e) => {
      e.preventDefault();
      if (!newSubcatName) return;

      if (CATEGORIES_TAXONOMY[targetCat]) {
        CATEGORIES_TAXONOMY[targetCat].push(newSubcatName);
        alert(`Successfully added subcategory "${newSubcatName}" to ${targetCat}.`);
        setNewSubcatName('');
      }
    };

    return (
      <div className="category-admin-view grid-two-col">
        {/* Taxonomy Explorer */}
        <div className="taxonomy-explorer glass-panel">
          <h3>Taxonomy Taxonomy Explorer</h3>
          <p className="subtitle">Active categories and subcategories mapping.</p>
          
          <div className="taxonomy-list">
            {Object.keys(CATEGORIES_TAXONOMY).map((cat) => (
              <div key={cat} className="taxonomy-category-box glass-panel">
                <h4>{cat} Category</h4>
                <div className="subcat-pills-row">
                  {CATEGORIES_TAXONOMY[cat].map((sub) => (
                    <span key={sub} className="subcat-pill-item">{sub}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add subcategory */}
        <form onSubmit={handleAddSubcat} className="taxonomy-form-card glass-panel">
          <h3>Add Subcategory Node</h3>
          <div className="form-group">
            <label className="input-label" htmlFor="parentCatSelect">Select Parent Category</label>
            <select
              id="parentCatSelect"
              className="input-field"
              value={targetCat}
              onChange={(e) => setTargetCat(e.target.value)}
            >
              {Object.keys(CATEGORIES_TAXONOMY).map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="input-label" htmlFor="subcatNameInp">New Subcategory Name</label>
            <input
              id="subcatNameInp"
              type="text"
              className="input-field"
              placeholder="e.g. Bluetooth Adapters"
              required
              value={newSubcatName}
              onChange={(e) => setNewSubcatName(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary w-full mt-2">
            <Plus size={16} /> Append Taxonomy Node
          </button>
        </form>
      </div>
    );
  };

  // ── SUPPORT AGENT DASHBOARD ──
  const renderSupportAgent = () => {
    return (
      <div className="support-agent-view">
        <h3>Customer Dispute and Resolution Logs</h3>
        <p className="subtitle">Acknowledge payments complaints, refund claims, and order logistics overrides.</p>

        {supportTickets.length === 0 ? (
          <p className="empty-text">No customer tickets logged.</p>
        ) : (
          <div className="tickets-list">
            {supportTickets.map((t) => (
              <div key={t.id} className="ticket-item glass-panel">
                <div className="ticket-header">
                  <div className="title-row-ticket">
                    <MessageSquare size={16} className="msg-icon" />
                    <h4>{t.subject} (Ref: {t.id})</h4>
                  </div>
                  <span className={`ticket-status-tag ${t.status.toLowerCase()}`}>{t.status}</span>
                </div>

                <div className="ticket-body">
                  <p className="ticket-desc">{t.message}</p>
                  <p className="ticket-meta">Logged by: {t.customerName} ({t.email}) &bull; Date: {t.date}</p>
                  
                  {t.status === 'Open' && (
                    <button 
                      type="button" 
                      className="btn btn-primary btn-sm mt-3"
                      onClick={() => resolveTicket(t.id)}
                    >
                      Mark as Resolved
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="admin-dashboard-container">
      {/* Title */}
      <div className="admin-header-main glass-panel">
        <h2>{simulatedRole} Dashboard Workspace</h2>
        <p>Connected administrative nodes for KingsCart. Active: <strong>{user?.name || 'Admin'}</strong></p>
      </div>

      <div className="admin-views-root">
        {simulatedRole === 'Super Admin' && renderSuperAdmin()}
        {simulatedRole === 'Category Admin' && renderCategoryAdmin()}
        {simulatedRole === 'Support Agent' && renderSupportAgent()}
      </div>

      <style>{`
        .admin-dashboard-container {
          padding-bottom: 80px;
        }

        .admin-header-main {
          padding: 24px 30px;
          margin-top: 24px;
          margin-bottom: 30px;
          background-image: 
            radial-gradient(ellipse at 80% 20%, rgba(95, 51, 225, 0.1) 0%, transparent 50%),
            linear-gradient(135deg, rgba(22, 28, 45, 0.4) 0%, rgba(30, 41, 69, 0.2) 100%);
        }

        .admin-auth-prompt {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 80px 24px;
        }

        .admin-role-picker {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: center;
          margin-top: 16px;
        }

        .prompt-icon {
          color: var(--primary-light);
          margin-bottom: 16px;
        }

        .prompt-card p {
          color: var(--text-secondary);
          margin-bottom: 8px;
        }

        .admin-sub-tabs {
          display: flex;
          padding: 6px;
          gap: 10px;
          margin-bottom: 24px;
        }

        .admin-sub-tab {
          flex: 1;
          padding: 12px;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-family: inherit;
          font-weight: 600;
          cursor: pointer;
          border-radius: var(--radius-sm);
          transition: all var(--transition-fast);
        }

        .admin-sub-tab:hover {
          color: var(--text-white);
          background: rgba(255, 255, 255, 0.03);
        }

        .admin-sub-tab.active {
          background: rgba(255, 255, 255, 0.06);
          color: var(--text-white);
        }

        .admin-panel-content {
          padding: 24px 0;
        }

        .admin-mod-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .admin-mod-card {
          display: flex;
          gap: 20px;
          padding: 20px;
          align-items: center;
        }

        .mod-img {
          width: 80px;
          height: 80px;
          object-fit: cover;
          border-radius: 8px;
          background: #0f172a;
        }

        .mod-info {
          flex: 1;
        }

        .mod-meta {
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .mod-desc {
          font-size: 0.88rem;
          color: var(--text-secondary);
          margin-top: 6px;
        }

        .mod-actions {
          display: flex;
          gap: 8px;
        }

        .text-danger { color: #f87171 !important; }

        /* Featured toggle */
        .featured-toggle-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .featured-toggle-item {
          display: flex;
          justify-content: space-between;
          padding: 16px 20px;
          align-items: center;
        }

        .info-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .switch-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .switch-wrapper input {
          cursor: pointer;
        }

        /* Inventory alerts */
        .global-alerts-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .inventory-alert-item {
          display: flex;
          justify-content: space-between;
          padding: 16px 20px;
          align-items: center;
        }

        .alert-meta-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .warn-icon { color: var(--accent); }

        .alert-stock-count {
          font-size: 0.9rem;
          font-weight: 700;
        }

        /* Taxonomy category */
        .taxonomy-explorer {
          padding: 30px;
        }

        .taxonomy-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-top: 16px;
        }

        .taxonomy-category-box {
          padding: 16px;
        }

        .subcat-pills-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 10px;
        }

        .subcat-pill-item {
          font-size: 0.75rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-glass);
          color: var(--text-secondary);
          padding: 4px 10px;
          border-radius: 20px;
        }

        .taxonomy-form-card {
          padding: 30px;
        }

        /* Tickets list */
        .tickets-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-top: 16px;
        }

        .ticket-item {
          padding: 20px;
        }

        .ticket-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-glass);
          padding-bottom: 10px;
          margin-bottom: 12px;
        }

        .title-row-ticket {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .msg-icon { color: var(--primary-light); }

        .ticket-status-tag {
          font-size: 0.72rem;
          font-weight: 800;
          padding: 2px 8px;
          border-radius: 4px;
          text-transform: uppercase;
        }

        .ticket-status-tag.open { background: rgba(245, 158, 11, 0.15); color: var(--accent); }
        .ticket-status-tag.resolved { background: rgba(16, 185, 129, 0.15); color: #34d399; }

        .ticket-desc {
          font-size: 0.9rem;
          color: var(--text-primary);
          line-height: 1.5;
        }

        .ticket-meta {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 8px;
        }
      `}</style>
    </div>
  );
}
