import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PlusCircle, Trash2, DollarSign, Package, ShoppingBag, LogIn, Upload, Check, ChevronRight, AlertTriangle } from 'lucide-react';

const PRESET_IMAGES = [
  { label: 'Smart Tech / Headset', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80' },
  { label: 'Wearables / Smartwatch', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80' },
  { label: 'Leather Bags / Accessories', url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80' },
  { label: 'Audio / Smart Speaker', url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&auto=format&fit=crop&q=80' },
  { label: 'Desk Setup / Keyboard', url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80' }
];

export default function SellerDashboard() {
  const { user, products, listProduct, removeProduct, setView, orders, updateOrderStatus, formatPrice, addToast } = useApp();

  // Active sub-tab: 'dashboard' | 'orders' | 'csv'
  const [merchantSubTab, setMerchantSubTab] = useState('dashboard');

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [subcategory, setSubcategory] = useState('Audio');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState(PRESET_IMAGES[0].url);
  const [customImage, setCustomImage] = useState('');
  const [description, setDescription] = useState('');
  const [useCustomImg, setUseCustomImg] = useState(false);
  const [isDigital, setIsDigital] = useState(false);

  // Dynamic variants builder state
  const [variantsList, setVariantsList] = useState([
    { id: 'v_1', color: 'Midnight Black', size: 'Standard', stock: 10 }
  ]);
  const [vColor, setVColor] = useState('');
  const [vSize, setVSize] = useState('');
  const [vStock, setVStock] = useState('10');

  // CSV Drag and drop file mock state
  const [csvFile, setCsvFile] = useState(null);
  const [isCsvSuccess, setIsCsvSuccess] = useState(false);

  if (!user) {
    return (
      <div className="seller-auth-prompt">
        <div className="prompt-card glass-panel text-center">
          <ShoppingBag size={48} className="prompt-icon" />
          <h2>Merchant Center Log In</h2>
          <p>Please log in with a Vendor profile to manage inventory and acknowledge orders.</p>
          <button className="btn btn-primary" onClick={() => setView('login')}>
            <LogIn size={16} /> Sign In
          </button>
        </div>
      </div>
    );
  }

  // Filter vendor specific listings and orders
  const myProducts = products.filter(
    (p) => p.sellerEmail === user.email || p.sellerName === user.name
  );

  const myOrders = orders.filter(
    (o) => o.vendorEmail === user.email
  );

  // Stats
  const totalListings = myProducts.length;
  const totalSales = myProducts.reduce((acc, p) => acc + p.sales, 0);
  const totalEarnings = myOrders
    .filter((o) => o.status === 'Delivered' || o.status === 'Dispatched')
    .reduce((acc, o) => acc + o.total, 0);

  // Find variants with low stock alerts (below 5 items)
  const lowStockAlerts = [];
  myProducts.forEach((p) => {
    p.variants?.forEach((v) => {
      if (v.stock <= 5) {
        lowStockAlerts.push({ prodTitle: p.title, color: v.color, size: v.size, stock: v.stock });
      }
    });
  });

  const handleAddVariant = () => {
    if (!vColor || !vSize || !vStock) return;
    const newV = {
      id: 'v_' + Date.now() + Math.random().toString(36).substr(2, 4),
      color: vColor,
      size: vSize,
      stock: parseInt(vStock)
    };
    setVariantsList([...variantsList, newV]);
    setVColor('');
    setVSize('');
    setVStock('10');
  };

  const handleRemoveVariant = (id) => {
    setVariantsList(variantsList.filter((v) => v.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !price || !description) return;
    if (variantsList.length === 0) {
      alert('Please add at least one product variant configuration.');
      return;
    }

    const finalImage = useCustomImg ? customImage || PRESET_IMAGES[0].url : image;

    listProduct({
      title,
      category,
      subcategory,
      price: parseFloat(price),
      image: finalImage,
      description,
      isDigital,
      downloadLink: isDigital ? 'https://kingscart.online/files/merchant_download.pdf' : '',
      variants: variantsList
    });

    // Reset
    setTitle('');
    setPrice('');
    setDescription('');
    setCustomImage('');
    setIsDigital(false);
    setVariantsList([{ id: 'v_1', color: 'Midnight Black', size: 'Standard', stock: 10 }]);
  };

  // CSV Drag and drop mock handler
  const handleCsvDrop = (e) => {
    e.preventDefault();
    setIsCsvSuccess(false);
    const file = e.dataTransfer ? e.dataTransfer.files[0] : e.target.files[0];
    if (file && file.name.endsWith('.csv')) {
      setCsvFile(file);
      setIsCsvSuccess(true);
      addToast('CSV spreadsheet uploaded! Simulating bulk ingestion...', 'info');

      // Inject mock CSV products into merchant catalog
      setTimeout(() => {
        const mockCsvProducts = [
          {
            title: 'Mechanical Wristwatch C2',
            category: 'Electronics',
            subcategory: 'Wearables',
            price: 180,
            image: PRESET_IMAGES[1].url,
            description: 'Seeded via CSV bulk importer. Waterproof smart strap.',
            variants: [{ id: 'csv1', color: 'Sleek Obsidian', size: 'One Size', stock: 14 }]
          },
          {
            title: 'Fibre Office Table Mat',
            category: 'Accessories',
            subcategory: 'Office',
            price: 45,
            image: PRESET_IMAGES[4].url,
            description: 'CSV Ingestion. Spill-resistant desk mat.',
            variants: [{ id: 'csv2', color: 'Wool Grey', size: 'XL Desk', stock: 25 }]
          }
        ];
        mockCsvProducts.forEach((p) => listProduct(p));
        addToast('Successfully imported 2 products in bulk!', 'success');
        setCsvFile(null);
        setIsCsvSuccess(false);
      }, 1500);
    } else {
      addToast('Please upload a valid .csv file.', 'error');
    }
  };

  return (
    <div className="seller-dashboard-container">
      {/* Profile Header */}
      <div className="seller-profile-card glass-panel">
        <div className="profile-details-row">
          <div className="seller-avatar-large">{user.avatar}</div>
          <div>
            <span className="hub-tag">Merchant Hub</span>
            <h2>{user.name}'s Shop Hub</h2>
            <p className="merchant-meta">
              Merchant Email: <strong>{user.email}</strong> &bull; Currency Settlement: <strong>USD / NGN / GBP</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="seller-nav-tabs glass-panel">
        <button 
          className={`seller-nav-tab ${merchantSubTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setMerchantSubTab('dashboard')}
        >
          Manage Listings
        </button>
        <button 
          className={`seller-nav-tab ${merchantSubTab === 'orders' ? 'active' : ''}`}
          onClick={() => setMerchantSubTab('orders')}
        >
          Fulfill Split Orders ({myOrders.length})
        </button>
        <button 
          className={`seller-nav-tab ${merchantSubTab === 'csv' ? 'active' : ''}`}
          onClick={() => setMerchantSubTab('csv')}
        >
          Bulk CSV Import
        </button>
      </div>

      {/* ── DASHBOARD SUB TAB ── */}
      {merchantSubTab === 'dashboard' && (
        <>
          {/* Low stock indicators */}
          {lowStockAlerts.length > 0 && (
            <div className="low-stock-banner-alert glass-panel">
              <AlertTriangle size={20} className="alert-warn-icon" />
              <div>
                <h4>Low Inventory Alert Thresholds</h4>
                <p>The following product variants are falling below the safety stock threshold of 5 units:</p>
                <div className="alerts-pill-row">
                  {lowStockAlerts.map((al, idx) => (
                    <span key={idx} className="alert-pill-item">
                      {al.prodTitle} ({al.color} / {al.size}) &bull; Stock: <strong>{al.stock}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Metrics row */}
          <div className="metrics-row">
            <div className="metric-card glass-panel">
              <div className="metric-icon earnings"><DollarSign size={24} /></div>
              <div className="metric-info">
                <span className="metric-label">Settled Earnings</span>
                <span className="metric-value">{formatPrice(totalEarnings)}</span>
              </div>
            </div>
            <div className="metric-card glass-panel">
              <div className="metric-icon orders"><ShoppingBag size={24} /></div>
              <div className="metric-info">
                <span className="metric-label">Sub-Orders Fulfilling</span>
                <span className="metric-value">{myOrders.length}</span>
              </div>
            </div>
            <div className="metric-card glass-panel">
              <div className="metric-icon listings"><Package size={24} /></div>
              <div className="metric-info">
                <span className="metric-label">Active Listings</span>
                <span className="metric-value">{totalListings}</span>
              </div>
            </div>
          </div>

          <div className="dashboard-grid">
            {/* Form Column */}
            <form onSubmit={handleSubmit} className="product-form-card glass-panel">
              <h3>List a New Variant Product</h3>
              
              <div className="form-group">
                <label className="input-label" htmlFor="inpTitle">Product Name</label>
                <input
                  id="inpTitle"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Aura Pro Audiobuds"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label className="input-label" htmlFor="inpPrice">Base Price ($)</label>
                  <input
                    id="inpPrice"
                    type="number"
                    min="1"
                    className="input-field"
                    placeholder="99"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
                <div className="form-group flex-1">
                  <label className="input-label" htmlFor="inpCategory">Category</label>
                  <select
                    id="inpCategory"
                    className="input-field"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Smart Home">Smart Home</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
              </div>

              {/* Digital Checkbox */}
              <div className="form-group check-row">
                <input
                  type="checkbox"
                  id="chkDigital"
                  checked={isDigital}
                  onChange={(e) => setIsDigital(e.target.checked)}
                />
                <label htmlFor="chkDigital">This is a Digital Product (PDF/Audio download link)</label>
              </div>

              {/* ── VARIANTS SUB FORM ── */}
              <div className="variants-editor-box glass-panel">
                <h4>Configure Inventory Variants</h4>
                
                <div className="variants-grid-inputs">
                  <div className="form-group">
                    <label className="input-label">Color / Format</label>
                    <input
                      type="text"
                      placeholder="e.g. Platinum Silver"
                      className="input-field"
                      value={vColor}
                      onChange={(e) => setVColor(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="input-label">Size / Capacity</label>
                    <input
                      type="text"
                      placeholder="e.g. 45L or XL"
                      className="input-field"
                      value={vSize}
                      onChange={(e) => setVSize(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="input-label">Initial Stock</label>
                    <input
                      type="number"
                      className="input-field"
                      value={vStock}
                      onChange={(e) => setVStock(e.target.value)}
                    />
                  </div>
                </div>

                <button type="button" className="btn btn-secondary w-full" onClick={handleAddVariant}>
                  Add Variant Option
                </button>

                {/* List variants added */}
                <div className="added-variants-table">
                  {variantsList.map((v) => (
                    <div key={v.id} className="variant-row-item">
                      <span>{v.color} &bull; {v.size} &bull; Stock: <strong>{v.stock}</strong></span>
                      <button type="button" className="btn-del-v" onClick={() => handleRemoveVariant(v.id)}>
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Product Image Selection */}
              <div className="form-group mt-3">
                <div className="img-toggle-header">
                  <label className="input-label">Product Image</label>
                  <button 
                    type="button" 
                    className="btn-text-toggle"
                    onClick={() => setUseCustomImg(!useCustomImg)}
                  >
                    {useCustomImg ? 'Choose Stock Photo' : 'Enter Custom Image URL'}
                  </button>
                </div>

                {useCustomImg ? (
                  <input
                    type="url"
                    className="input-field"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={customImage}
                    onChange={(e) => setCustomImage(e.target.value)}
                  />
                ) : (
                  <div className="preset-images-grid">
                    {PRESET_IMAGES.map((img) => (
                      <button
                        key={img.url}
                        type="button"
                        className={`preset-img-btn ${image === img.url ? 'active' : ''}`}
                        onClick={() => setImage(img.url)}
                        style={{ backgroundImage: `url(${img.url})` }}
                        title={img.label}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="form-group mt-3">
                <label className="input-label" htmlFor="inpDesc">Product Description</label>
                <textarea
                  id="inpDesc"
                  className="input-field textarea-field"
                  rows="3"
                  placeholder="Detail specifications..."
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary list-submit-btn">
                Publish Product (Moderation Pending)
              </button>
            </form>

            {/* Product manager column */}
            <div className="listings-manager-card glass-panel">
              <h3>Active Listings</h3>
              {myProducts.length === 0 ? (
                <div className="no-listings-state">
                  <Package size={36} className="no-listings-icon" />
                  <h4>No listings yet</h4>
                </div>
              ) : (
                <div className="seller-listings-list">
                  {myProducts.map((p) => (
                    <div key={p.id} className="seller-listing-item glass-panel">
                      <img src={p.image} alt={p.title} className="seller-listing-img" />
                      <div className="seller-listing-details">
                        <h4>{p.title}</h4>
                        <p className="seller-listing-price">${p.price}</p>
                        <div className="seller-listing-stats">
                          <span>{p.sales} Sales</span>
                          <span>{!p.isApproved ? 'Awaiting Admin Approval' : 'Live'}</span>
                        </div>
                      </div>
                      <button
                        className="btn-delete-listing"
                        onClick={() => removeProduct(p.id)}
                        title="Remove listing"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ── ORDERS FULFILLMENT SUB TAB ── */}
      {merchantSubTab === 'orders' && (
        <div className="seller-orders-panel">
          <h3> Fulfill Vendor Split Sub-Orders</h3>
          <p className="form-subtitle">Mark off status lifecycles for your multi-vendor sub-orders.</p>

          {myOrders.length === 0 ? (
            <div className="no-orders-state glass-panel text-center">
              <ShoppingBag size={48} className="empty-icon" />
              <h3>No merchant orders placed yet</h3>
            </div>
          ) : (
            <div className="seller-orders-list">
              {myOrders.map((o) => (
                <div key={o.orderId} className="seller-order-item glass-panel">
                  <div className="order-item-header">
                    <div>
                      <span>Sub-Order Ref</span>
                      <h4>{o.orderId}</h4>
                    </div>
                    <div>
                      <span>Customer</span>
                      <p>{o.customerName} ({o.customerEmail})</p>
                    </div>
                    <div>
                      <span>Amount Split</span>
                      <p className="order-total-price">{formatPrice(o.total)}</p>
                    </div>
                    <div>
                      <span>Delivery Date Booking</span>
                      <p>{o.deliverySlot.date} ({o.deliverySlot.slot})</p>
                    </div>
                  </div>

                  <div className="order-item-details">
                    <h5>Items Ordered</h5>
                    <div className="items-list">
                      {o.items.map((item, idx) => (
                        <div key={idx} className="item-row">
                          <span>{item.title} ({item.variantName})</span>
                          <span>Qty: {item.quantity}</span>
                        </div>
                      ))}
                    </div>

                    <div className="divider"></div>

                    {/* Status updater lifecycle */}
                    <div className="status-flow-controls">
                      <p>Current Lifecycle Phase: <strong className="primary-color">{o.status}</strong></p>
                      
                      <div className="status-btn-row">
                        {o.status === 'Payment Confirmed' && (
                          <button 
                            type="button" 
                            className="btn btn-primary"
                            onClick={() => updateOrderStatus(o.orderId, 'Vendor Acknowledged')}
                          >
                            Acknowledge Receipt
                          </button>
                        )}
                        {o.status === 'Vendor Acknowledged' && (
                          <button 
                            type="button" 
                            className="btn btn-accent"
                            onClick={() => updateOrderStatus(o.orderId, 'Dispatched')}
                          >
                            Mark as Dispatched (Hand over to Courier)
                          </button>
                        )}
                        {o.status === 'Dispatched' && (
                          <button 
                            type="button" 
                            className="btn btn-secondary"
                            onClick={() => updateOrderStatus(o.orderId, 'Delivered')}
                          >
                            Confirm Delivery Completion
                          </button>
                        )}
                        {o.status === 'Delivered' && (
                          <span className="success-delivery-tag">✓ Fulfill Process Completed</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── CSV BULK IMPORT SUB TAB ── */}
      {merchantSubTab === 'csv' && (
        <div className="seller-csv-panel">
          <h3>Bulk Product CSV Importer</h3>
          <p className="form-subtitle">Drag and drop your product spreadsheet to instantly import hundreds of variant listings in bulk.</p>
          
          <div className="csv-drop-zone glass-panel" onDragOver={(e) => e.preventDefault()} onDrop={handleCsvDrop}>
            <Upload size={48} className="upload-icon" />
            {isCsvSuccess ? (
              <p className="success-txt">Processing CSV and bulk seeding catalog...</p>
            ) : (
              <p>Drag & Drop your <strong>.csv</strong> file here, or click to upload</p>
            )}
            <input 
              type="file" 
              id="csvFileInput" 
              accept=".csv" 
              style={{ display: 'none' }} 
              onChange={handleCsvDrop}
            />
            <button type="button" className="btn btn-secondary mt-2" onClick={() => document.getElementById('csvFileInput').click()}>
              Choose CSV File
            </button>
          </div>

          <div className="csv-template-box glass-panel">
            <h5>Expected CSV Template Format</h5>
            <pre className="template-code">
{`Title,Category,Subcategory,Price,Description,Stock
"Mechanical Wristwatch C2","Electronics","Wearables",180,"Seeded wristwatch",14
"Fibre Office Table Mat","Accessories","Office",45,"Spill-resistant desk mat",25`}
            </pre>
          </div>
        </div>
      )}

      <style>{`
        .seller-nav-tabs {
          display: flex;
          padding: 6px;
          gap: 10px;
          margin-bottom: 24px;
        }

        .seller-nav-tab {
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

        .seller-nav-tab:hover {
          color: var(--text-white);
          background: rgba(255, 255, 255, 0.03);
        }

        .seller-nav-tab.active {
          background: rgba(255, 255, 255, 0.06);
          color: var(--text-white);
        }

        .low-stock-banner-alert {
          padding: 16px 20px;
          background: rgba(245, 158, 11, 0.05);
          border: 1px solid rgba(245, 158, 11, 0.2);
          display: flex;
          gap: 16px;
          margin-bottom: 30px;
        }

        .alert-warn-icon {
          color: var(--accent);
          flex-shrink: 0;
          margin-top: 4px;
        }

        .alerts-pill-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 10px;
        }

        .alert-pill-item {
          font-size: 0.72rem;
          background: rgba(245, 158, 11, 0.15);
          border: 1px solid rgba(245, 158, 11, 0.25);
          color: #fcd34d;
          padding: 2px 8px;
          border-radius: 4px;
        }

        /* Variants editor */
        .variants-editor-box {
          padding: 20px;
          margin-bottom: 20px;
        }

        .variants-editor-box h4 {
          font-size: 0.95rem;
          margin-bottom: 12px;
        }

        .variants-grid-inputs {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 12px;
        }

        .added-variants-table {
          margin-top: 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .variant-row-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-glass);
          border-radius: 4px;
          font-size: 0.8rem;
        }

        .btn-del-v {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          font-size: 0.75rem;
        }

        .btn-del-v:hover { color: #ef4444; }

        /* Order fulfillment item */
        .seller-order-item {
          margin-bottom: 20px;
          overflow: hidden;
        }

        .order-item-header {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          padding: 16px 24px;
          background: rgba(255, 255, 255, 0.02);
          border-bottom: 1px solid var(--border-glass);
          gap: 16px;
        }

        .order-item-details {
          padding: 20px 24px;
        }

        .items-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin: 10px 0;
        }

        .item-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.88rem;
          color: var(--text-secondary);
        }

        .status-flow-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 16px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .success-delivery-tag {
          font-size: 0.85rem;
          color: #34d399;
          font-weight: 700;
        }

        /* CSV Import Tab */
        .csv-drop-zone {
          padding: 60px 40px;
          text-align: center;
          border: 2px dashed var(--border-glass);
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          margin-bottom: 30px;
        }

        .csv-drop-zone:hover {
          border-color: var(--primary-light);
        }

        .upload-icon {
          color: var(--text-muted);
        }

        .success-txt { color: #34d399; font-weight: 700; }

        .csv-template-box {
          padding: 20px;
        }

        .template-code {
          background: #0b0f19;
          padding: 16px;
          border-radius: 6px;
          color: var(--text-secondary);
          font-size: 0.8rem;
          overflow-x: auto;
          margin-top: 10px;
          line-height: 1.4;
        }
      `}</style>
    </div>
  );
}
