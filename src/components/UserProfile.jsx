import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, MapPin, ShoppingBag, Award, Plus, Trash2, Mail, ExternalLink, Calendar, Truck, ArrowRight, Download, Receipt } from 'lucide-react';

export default function UserProfile() {
  const { user, setUser, orders, formatPrice, submitTicket } = useApp();
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'address' | 'support'
  
  // Address form fields
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrZip, setAddrZip] = useState('');
  const [addrCountry, setAddrCountry] = useState('Nigeria');

  // Support ticket fields
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');

  // 3PL Tracking Details simulation
  const [trackingOrder, setTrackingOrder] = useState(null);

  if (!user) {
    return (
      <div className="profile-error-container">
        <h2>Please Log In</h2>
        <p>You need to sign in to access your profile and order history.</p>
      </div>
    );
  }

  // Filter orders for this customer
  const myOrders = orders.filter((o) => o.customerEmail === user.email);

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!addrStreet || !addrCity || !addrZip) {
      alert('Please fill out all address fields.');
      return;
    }

    const newAddr = {
      id: 'addr_' + Date.now(),
      label: addrLabel,
      street: addrStreet,
      city: addrCity,
      zip: addrZip,
      country: addrCountry
    };

    setUser((prev) => ({
      ...prev,
      addressBook: [...(prev.addressBook || []), newAddr]
    }));

    // Reset fields
    setAddrStreet('');
    setAddrCity('');
    setAddrZip('');
  };

  const handleDeleteAddress = (id) => {
    setUser((prev) => ({
      ...prev,
      addressBook: prev.addressBook.filter((a) => a.id !== id)
    }));
  };

  const handleTicketSubmit = (e) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMessage) return;
    submitTicket(ticketSubject, ticketMessage);
    setTicketSubject('');
    setTicketMessage('');
  };

  // Generate and open printable mock PDF invoice window
  const printInvoice = (order) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>KingsCart - Invoice ${order.orderId}</title>
          <style>
            body { font-family: 'Segoe UI', system-ui, sans-serif; padding: 40px; color: #1e293b; background: #fff; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #5f33e1; padding-bottom: 20px; }
            .logo { font-size: 24px; font-weight: 800; color: #5f33e1; }
            .details { margin: 30px 0; display: flex; justify-content: space-between; }
            .section-title { font-weight: 700; text-transform: uppercase; font-size: 12px; color: #64748b; margin-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin: 30px 0; }
            th { text-align: left; padding: 12px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
            td { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
            .totals { width: 300px; margin-left: auto; text-align: right; }
            .total-row { display: flex; justify-content: space-between; padding: 6px 0; }
            .grand-total { font-weight: 800; font-size: 18px; color: #5f33e1; border-top: 1px solid #e2e8f0; padding-top: 10px; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">KingsCart</div>
              <div>Connected Social Commerce</div>
            </div>
            <div style="text-align: right;">
              <h2>INVOICE</h2>
              <div>Invoice No: <strong>${order.orderId}</strong></div>
              <div>Date: ${order.date}</div>
            </div>
          </div>
          
          <div class="details">
            <div>
              <div class="section-title">Billed To</div>
              <strong>${order.customerName}</strong><br/>
              ${order.shippingAddress.street}<br/>
              ${order.shippingAddress.city}, ${order.shippingAddress.zip}<br/>
              ${order.shippingAddress.country}<br/>
              Email: ${order.customerEmail}
            </div>
            <div style="text-align: right;">
              <div class="section-title">Vendor Account</div>
              <strong>${order.vendorName}</strong><br/>
              Email: ${order.vendorEmail}
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Product Description</th>
                <th>Variant Info</th>
                <th>Price</th>
                <th>Quantity</th>
                <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.title}</td>
                  <td>${item.variantName}</td>
                  <td>$${item.price}</td>
                  <td>${item.quantity}</td>
                  <td style="text-align: right;">$${item.price * item.quantity}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals">
            <div class="total-row"><span>Subtotal:</span> <span>$${order.subtotal}</span></div>
            <div class="total-row"><span>Estimated Tax:</span> <span>$${order.tax}</span></div>
            <div class="total-row"><span>Shipping Fee:</span> <span>$${order.shipping}</span></div>
            <div class="total-row grand-total"><span>Total Payment:</span> <span>$${order.total}</span></div>
          </div>

          <div class="footer">
            <p>Thank you for buying from KingsCart. Payment completed via SSL encrypted gateway (${order.paymentMethod}).</p>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="user-profile-container">
      {/* ── PROFILE PROFILE BANNER ── */}
      <div className="profile-banner glass-panel">
        <div className="profile-hero-row">
          <div className="profile-avatar-xl">
            {user.avatar}
          </div>
          <div className="profile-hero-details">
            <div className="header-badge-row">
              <h2>{user.name}</h2>
              <span className="role-pill">{user.role}</span>
              {user.isAcademyVerified && (
                <span className="verified-pill">Healing School Alumnus</span>
              )}
            </div>
            <p className="profile-email">
              <Mail size={14} /> {user.email}
            </p>
            
            {/* Loyalty points card */}
            <div className="loyalty-badge-card">
              <Award size={18} className="loyalty-icon" />
              <div>
                <p className="loyalty-title">Loyalty Points Balance</p>
                <span className="loyalty-points">{user.loyaltyPoints} points</span>
                <span className="loyalty-val"> (Value: ${Math.round(user.loyaltyPoints / 10)})</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="profile-tabs glass-panel">
        <button
          onClick={() => setActiveTab('orders')}
          className={`profile-tab ${activeTab === 'orders' ? 'active' : ''}`}
        >
          <ShoppingBag size={16} /> My Orders ({myOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('address')}
          className={`profile-tab ${activeTab === 'address' ? 'active' : ''}`}
        >
          <MapPin size={16} /> Address Book
        </button>
        <button
          onClick={() => setActiveTab('support')}
          className={`profile-tab ${activeTab === 'support' ? 'active' : ''}`}
        >
          <Receipt size={16} /> File Support Ticket
        </button>
      </div>

      {/* Tab Panels */}
      <div className="tab-panels-wrapper">
        
        {/* ── ORDER HISTORY TAB ── */}
        {activeTab === 'orders' && (
          <div className="orders-panel">
            {myOrders.length === 0 ? (
              <div className="empty-orders glass-panel">
                <ShoppingBag size={48} className="empty-icon" />
                <h3>No orders placed yet</h3>
                <p>Browse the catalog and add products to checkout.</p>
              </div>
            ) : (
              <div className="orders-list">
                {myOrders.map((order) => (
                  <div key={order.orderId} className="order-card glass-panel">
                    {/* Header bar */}
                    <div className="order-card-header">
                      <div>
                        <span className="order-label">Order Ref</span>
                        <h4 className="order-id">{order.orderId}</h4>
                      </div>
                      <div>
                        <span className="order-label">Order Date</span>
                        <p className="order-meta">{order.date}</p>
                      </div>
                      <div>
                        <span className="order-label">Merchant</span>
                        <p className="order-meta font-semibold">{order.vendorName}</p>
                      </div>
                      <div>
                        <span className="order-label">Total Amount</span>
                        <p className="order-total-price">{formatPrice(order.total)}</p>
                      </div>
                      
                      <div className="header-actions">
                        <button 
                          className="btn btn-secondary btn-icon-only" 
                          onClick={() => printInvoice(order)}
                          title="Print / PDF Invoice"
                        >
                          <Download size={14} /> Invoice
                        </button>
                      </div>
                    </div>

                    {/* Order items lists */}
                    <div className="order-card-body">
                      <div className="order-items-grid">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="order-item-row">
                            <div>
                              <h5>{item.title}</h5>
                              <span>Variant: {item.variantName} &bull; Qty: {item.quantity}</span>
                            </div>
                            
                            {/* Digital download indicator */}
                            {item.isDigital ? (
                              <a 
                                href={item.downloadLink} 
                                className="btn btn-accent btn-digital-download"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Download size={14} /> Download Digital File
                              </a>
                            ) : (
                              <span className="physical-badge">Physical Item</span>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Shipping progress tracker */}
                      <div className="order-tracking-section">
                        <h5>Order Lifecycle Track</h5>
                        <div className="tracking-timeline-bar">
                          {['Placed', 'Payment Confirmed', 'Vendor Acknowledged', 'Dispatched', 'Delivered'].map((step, sIdx, stepsArr) => {
                            const activeIdx = stepsArr.indexOf(order.status);
                            const isDone = sIdx <= activeIdx;
                            const isCurrent = step === order.status;
                            return (
                              <div key={step} className={`timeline-node ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}>
                                <div className="timeline-circle">
                                  {isDone && '✓'}
                                </div>
                                <span className="timeline-label">{step}</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Interactive 3PL Simulator trigger */}
                        <div className="logistics-3pl-row">
                          <Truck size={16} className="truck-icon" />
                          <div>
                            <p className="logistics-provider">3PL Shipping Partner: <strong>WorldWide Express</strong></p>
                            <span className="logistics-status">Status: {order.status === 'Delivered' ? 'Delivery Confirmed (Sign-off verification complete)' : 'In Transit'}</span>
                          </div>
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => setTrackingOrder(order.orderId === trackingOrder ? null : order.orderId)}
                          >
                            {trackingOrder === order.orderId ? 'Hide Live Map Status' : 'Show 3PL Status'}
                          </button>
                        </div>

                        {/* Tracking Logs Dropdown */}
                        {trackingOrder === order.orderId && (
                          <div className="tracking-logs-dropdown glass-panel">
                            <h5>Live Shipment Track Logs</h5>
                            <div className="tracking-log-row">
                              <span className="log-time">14:02 (Today)</span>
                              <p className="log-text">{order.status === 'Delivered' ? 'Driver arrived at location. Package delivered successfully and photo proof saved.' : 'Out for delivery in destination zone.'}</p>
                            </div>
                            <div className="tracking-log-row">
                              <span className="log-time">09:30 (Today)</span>
                              <p className="log-text">Shipment processed at city logistics hub.</p>
                            </div>
                            <div className="tracking-log-row">
                              <span className="log-time">Yesterday</span>
                              <p className="log-text">Vendor completed packing and handed package to WorldWide Express courier service.</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── ADDRESS BOOK TAB ── */}
        {activeTab === 'address' && (
          <div className="address-panel grid-two-col">
            {/* List saved addresses */}
            <div className="addresses-list glass-panel">
              <h3>Addresses Book</h3>
              {(!user.addressBook || user.addressBook.length === 0) ? (
                <p className="empty-text">No addresses saved. Add one using the form.</p>
              ) : (
                <div className="addresses-grid">
                  {user.addressBook.map((addr) => (
                    <div key={addr.id} className="address-item glass-panel">
                      <div className="addr-header">
                        <h4>{addr.label}</h4>
                        <button 
                          className="btn-delete-addr" 
                          onClick={() => handleDeleteAddress(addr.id)}
                          title="Delete address"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <p className="addr-text">{addr.street}</p>
                      <p className="addr-text">{addr.city}, {addr.zip}</p>
                      <p className="addr-text">{addr.country}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Address Form */}
            <form onSubmit={handleAddAddress} className="address-form-card glass-panel">
              <h3>Add Delivery Location</h3>
              <div className="form-group">
                <label className="input-label" htmlFor="addrLabel">Location Label</label>
                <input
                  id="addrLabel"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Home, Office"
                  required
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="input-label" htmlFor="addrStreet">Street Address</label>
                <input
                  id="addrStreet"
                  type="text"
                  className="input-field"
                  placeholder="102 Crystal Towers"
                  required
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label className="input-label" htmlFor="addrCity">City</label>
                  <input
                    id="addrCity"
                    type="text"
                    className="input-field"
                    placeholder="Lagos"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                  />
                </div>
                <div className="form-group flex-1">
                  <label className="input-label" htmlFor="addrZip">ZIP Code</label>
                  <input
                    id="addrZip"
                    type="text"
                    className="input-field"
                    placeholder="100001"
                    required
                    value={addrZip}
                    onChange={(e) => setAddrZip(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="input-label" htmlFor="addrCountry">Country</label>
                <input
                  id="addrCountry"
                  type="text"
                  className="input-field"
                  required
                  value={addrCountry}
                  onChange={(e) => setAddrCountry(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary w-full mt-2">
                <Plus size={16} /> Save Address
              </button>
            </form>
          </div>
        )}

        {/* ── SUPPORT TICKETS TAB ── */}
        {activeTab === 'support' && (
          <div className="support-tickets-panel">
            <form onSubmit={handleTicketSubmit} className="ticket-form-card glass-panel max-w-600">
              <h3>File Customer Support Ticket</h3>
              <p className="form-subtitle">Encountered an issue with payments or variant deliveries? Log a ticket below.</p>
              
              <div className="form-group">
                <label className="input-label" htmlFor="ticketSub">Subject / Ticket Title</label>
                <input
                  id="ticketSub"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Payment failed but amount deducted"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="input-label" htmlFor="ticketMsg">Detailed Description</label>
                <textarea
                  id="ticketMsg"
                  className="input-field"
                  rows="4"
                  placeholder="Detail the issue including order ID and variant specifications."
                  required
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary">
                File Dispute / Support Request
              </button>
            </form>
          </div>
        )}

      </div>

      <style>{`
        .user-profile-container {
          padding-bottom: 80px;
        }

        .profile-banner {
          padding: 40px;
          margin-top: 24px;
          margin-bottom: 30px;
          background-image: 
            radial-gradient(ellipse at 80% 20%, rgba(95, 51, 225, 0.15) 0%, transparent 50%),
            linear-gradient(135deg, rgba(22, 28, 45, 0.4) 0%, rgba(30, 41, 69, 0.2) 100%);
        }

        .profile-hero-row {
          display: flex;
          align-items: center;
          gap: 28px;
        }

        .profile-avatar-xl {
          width: 80px;
          height: 80px;
          border-radius: 24px;
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
          color: #fff;
          font-weight: 800;
          font-size: 2.2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-glow);
        }

        .profile-hero-details {
          flex: 1;
        }

        .header-badge-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .role-pill {
          font-size: 0.75rem;
          background: rgba(95, 51, 225, 0.2);
          border: 1px solid rgba(95, 51, 225, 0.3);
          color: var(--primary-light);
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 4px;
          text-transform: uppercase;
        }

        .verified-pill {
          font-size: 0.75rem;
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #34d399;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 4px;
        }

        .profile-email {
          display: flex;
          align-items: center;
          gap: 6px;
          color: var(--text-secondary);
          margin-top: 6px;
          font-size: 0.9rem;
        }

        .loyalty-badge-card {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 10px 16px;
          background: rgba(245, 158, 11, 0.1);
          border: 1px solid rgba(245, 158, 11, 0.25);
          border-radius: var(--radius-sm);
          margin-top: 16px;
        }

        .loyalty-icon {
          color: var(--accent);
        }

        .loyalty-title {
          font-size: 0.72rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 700;
          letter-spacing: 0.05em;
          margin-bottom: 2px;
        }

        .loyalty-points {
          font-weight: 700;
          color: var(--text-white);
          font-size: 0.95rem;
        }

        .loyalty-val {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        /* Tabs Switcher */
        .profile-tabs {
          display: flex;
          padding: 6px;
          gap: 10px;
          margin-bottom: 30px;
        }

        .profile-tab {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          border-radius: var(--radius-sm);
          transition: all var(--transition-fast);
        }

        .profile-tab:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.03);
        }

        .profile-tab.active {
          background: rgba(255, 255, 255, 0.06);
          color: var(--text-white);
          box-shadow: var(--shadow-sm);
        }

        /* Order Lists layout */
        .order-card {
          margin-bottom: 24px;
        }

        .order-card:hover {
          border-color: rgba(255, 255, 255, 0.12);
        }

        .order-card-header {
          display: grid;
          grid-template-columns: repeat(4, 1fr) 120px;
          padding: 20px 24px;
          background: rgba(255, 255, 255, 0.02);
          border-bottom: 1px solid var(--border-glass);
          gap: 16px;
          align-items: center;
        }

        @media (max-width: 768px) {
          .order-card-header {
            grid-template-columns: 1fr 1fr;
          }
        }

        .order-label {
          display: block;
          font-size: 0.72rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 600;
        }

        .order-id {
          font-size: 1rem;
          color: var(--text-white);
        }

        .order-meta {
          font-size: 0.88rem;
          color: var(--text-secondary);
        }

        .order-total-price {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--secondary);
        }

        .header-actions {
          text-align: right;
        }

        .btn-icon-only {
          padding: 8px 12px;
          font-size: 0.8rem;
          border-radius: 6px;
        }

        .order-card-body {
          padding: 24px;
        }

        .order-items-grid {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 24px;
        }

        .order-item-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid var(--border-glass);
          border-radius: var(--radius-sm);
        }

        .order-item-row h5 {
          font-size: 0.95rem;
          color: var(--text-white);
        }

        .order-item-row span {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .btn-digital-download {
          padding: 8px 12px;
          font-size: 0.8rem;
          border-radius: 6px;
        }

        .physical-badge {
          font-size: 0.72rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 600;
        }

        /* Order tracking bar */
        .order-tracking-section {
          border-top: 1px solid var(--border-glass);
          padding-top: 20px;
        }

        .order-tracking-section h5 {
          font-size: 0.88rem;
          color: var(--text-muted);
          text-transform: uppercase;
          margin-bottom: 16px;
        }

        .tracking-timeline-bar {
          display: flex;
          justify-content: space-between;
          position: relative;
          margin-bottom: 24px;
        }

        .tracking-timeline-bar::before {
          content: '';
          position: absolute;
          top: 14px;
          left: 20px;
          right: 20px;
          height: 3px;
          background: rgba(255, 255, 255, 0.05);
          z-index: 1;
        }

        .timeline-node {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 2;
          width: 80px;
        }

        .timeline-circle {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: #1e293b;
          border: 2px solid var(--border-glass);
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 0.85rem;
          transition: all var(--transition-fast);
        }

        .timeline-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 8px;
          text-align: center;
          white-space: nowrap;
        }

        .timeline-node.done .timeline-circle {
          background: var(--primary);
          border-color: var(--primary-light);
          color: #fff;
        }

        .timeline-node.done .timeline-label {
          color: var(--text-primary);
        }

        .timeline-node.current .timeline-circle {
          background: var(--secondary);
          border-color: var(--secondary);
          color: #fff;
          box-shadow: 0 0 10px rgba(217, 70, 239, 0.5);
        }

        .timeline-node.current .timeline-label {
          color: var(--secondary);
          font-weight: 700;
        }

        .logistics-3pl-row {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px dashed var(--border-glass);
          padding: 12px 20px;
          border-radius: var(--radius-sm);
        }

        .truck-icon {
          color: var(--primary-light);
        }

        .logistics-provider {
          font-size: 0.85rem;
          color: var(--text-white);
        }

        .logistics-status {
          font-size: 0.78rem;
          color: var(--text-secondary);
        }

        .tracking-logs-dropdown {
          margin-top: 12px;
          padding: 16px;
          animation: slideDown var(--transition-fast) forwards;
        }

        .tracking-log-row {
          border-left: 2px solid var(--primary-light);
          padding-left: 12px;
          margin-bottom: 12px;
          position: relative;
        }

        .tracking-log-row::before {
          content: '';
          position: absolute;
          left: -5px;
          top: 4px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--primary-light);
        }

        .log-time {
          font-size: 0.72rem;
          color: var(--text-muted);
          font-weight: 700;
          display: block;
        }

        .log-text {
          font-size: 0.82rem;
          color: var(--text-secondary);
        }

        /* Address Panel */
        .grid-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          align-items: start;
        }

        @media (max-width: 768px) {
          .grid-two-col {
            grid-template-columns: 1fr;
          }
        }

        .addresses-list, .address-form-card, .ticket-form-card {
          padding: 30px;
        }

        .addresses-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-top: 16px;
        }

        .address-item {
          padding: 16px;
        }

        .addr-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
          border-bottom: 1px solid var(--border-glass);
          padding-bottom: 4px;
        }

        .addr-header h4 {
          font-size: 0.95rem;
          color: var(--text-white);
        }

        .btn-delete-addr {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
        }

        .btn-delete-addr:hover {
          color: #ef4444;
        }

        .addr-text {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .max-w-600 {
          max-width: 600px;
          margin: 0 auto;
        }

        .empty-text {
          color: var(--text-muted);
          font-size: 0.9rem;
        }
      `}</style>
    </div>
  );
}
