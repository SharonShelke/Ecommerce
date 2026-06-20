import React from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Minus, Trash2, ShoppingCart, ArrowRight, Package } from 'lucide-react';

export default function CartPage() {
  const { cart, updateCartQty, removeFromCart, setView, formatPrice } = useApp();

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shipping = subtotal > 150 ? 0 : 15;
  const tax = Math.round(subtotal * 0.08);
  const total = subtotal + shipping + tax;

  if (cart.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty-state glass-panel">
          <div className="empty-icon-wrap">
            <ShoppingCart size={48} />
          </div>
          <h2>Your cart is empty</h2>
          <p>Browse the marketplace and add some products to get started.</p>
          <button className="btn btn-primary" onClick={() => setView('marketplace')}>
            <Package size={16} /> Browse Products
          </button>
        </div>

        <style>{`
          .cart-page {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px 0;
          }

          .cart-empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            padding: 60px 32px;
            border-radius: var(--radius-lg);
          }

          .empty-icon-wrap {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            background: rgba(95, 51, 225, 0.08);
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 20px;
            color: var(--text-muted);
          }

          .cart-empty-state h2 {
            font-size: 1.4rem;
            margin-bottom: 8px;
          }

          .cart-empty-state p {
            color: var(--text-secondary);
            font-size: 0.92rem;
            margin-bottom: 24px;
            max-width: 320px;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header-row">
        <h2><ShoppingCart size={22} /> Shopping Cart</h2>
        <span className="cart-count-label">{cart.length} item{cart.length > 1 ? 's' : ''}</span>
      </div>

      <div className="cart-layout">
        {/* Items list */}
        <div className="cart-items-list">
          {cart.map((item) => (
            <div key={`${item.product.id}-${item.variant.id}`} className="cart-item-card glass-panel">
              <img src={item.product.image} alt={item.product.title} className="cart-item-img" />
              
              <div className="cart-item-info">
                <h4>{item.product.title}</h4>
                <p className="cart-seller">Sold by <strong>{item.product.sellerName}</strong></p>
                <p className="cart-variant">
                  {item.variant.color} / {item.variant.size}
                  {item.product.isDigital && <span className="digital-tag">Digital</span>}
                </p>

                <div className="cart-item-bottom">
                  <div className="qty-controls">
                    <button 
                      className="qty-btn" 
                      onClick={() => updateCartQty(item.product.id, item.variant.id, -1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button 
                      className="qty-btn" 
                      onClick={() => updateCartQty(item.product.id, item.variant.id, 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <span className="cart-item-price">{formatPrice(item.product.price * item.quantity)}</span>
                </div>
              </div>

              <button
                className="remove-btn"
                onClick={() => removeFromCart(item.product.id, item.variant.id)}
                title="Remove item"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="cart-summary glass-panel">
          <h3>Order Summary</h3>
          <div className="summary-line">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="summary-line">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
          </div>
          <div className="summary-line">
            <span>Tax (8%)</span>
            <span>{formatPrice(tax)}</span>
          </div>
          <div className="summary-divider"></div>
          <div className="summary-line total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          {shipping === 0 && (
            <p className="free-ship-note">🎉 You qualify for free shipping!</p>
          )}
          <button 
            className="btn btn-primary checkout-action-btn"
            onClick={() => setView('checkout')}
          >
            Proceed to Checkout <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <style>{`
        .cart-page {
          max-width: 960px;
          margin: 0 auto;
          padding: 20px 0;
        }

        .cart-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }

        .cart-header-row h2 {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 1.4rem;
        }

        .cart-count-label {
          font-size: 0.88rem;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .cart-layout {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 24px;
          align-items: start;
        }

        @media (max-width: 768px) {
          .cart-layout {
            grid-template-columns: 1fr;
          }
        }

        .cart-items-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .cart-item-card {
          display: flex;
          gap: 16px;
          padding: 16px;
          border-radius: var(--radius-md);
          position: relative;
        }

        .cart-item-img {
          width: 90px;
          height: 90px;
          object-fit: cover;
          border-radius: var(--radius-sm);
          background: #0f172a;
          flex-shrink: 0;
        }

        .cart-item-info {
          flex: 1;
          min-width: 0;
        }

        .cart-item-info h4 {
          font-size: 0.95rem;
          color: var(--text-white);
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .cart-seller {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-bottom: 2px;
        }

        .cart-variant {
          font-size: 0.78rem;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .digital-tag {
          font-size: 0.65rem;
          background: rgba(217, 70, 239, 0.12);
          color: var(--secondary);
          padding: 1px 6px;
          border-radius: 4px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .cart-item-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .qty-controls {
          display: flex;
          align-items: center;
          gap: 0;
          border: 1px solid var(--border-glass);
          border-radius: 6px;
          overflow: hidden;
        }

        .qty-btn {
          background: rgba(255, 255, 255, 0.03);
          border: none;
          color: var(--text-secondary);
          padding: 6px 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          transition: all var(--transition-fast);
        }

        .qty-btn:hover {
          background: rgba(255, 255, 255, 0.08);
          color: var(--text-white);
        }

        .qty-value {
          padding: 4px 14px;
          font-weight: 700;
          font-size: 0.88rem;
          color: var(--text-white);
          min-width: 32px;
          text-align: center;
        }

        .cart-item-price {
          font-size: 1.05rem;
          font-weight: 800;
          color: var(--text-white);
        }

        .remove-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 6px;
          border-radius: 6px;
          transition: all var(--transition-fast);
        }

        .remove-btn:hover {
          background: rgba(239, 68, 68, 0.1);
          color: #f87171;
        }

        /* Order Summary */
        .cart-summary {
          padding: 24px;
          border-radius: var(--radius-md);
          position: sticky;
          top: 100px;
        }

        .cart-summary h3 {
          font-size: 1.1rem;
          margin-bottom: 20px;
        }

        .summary-line {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .summary-line.total {
          color: var(--text-white);
          font-weight: 800;
          font-size: 1.15rem;
          margin-bottom: 0;
        }

        .summary-divider {
          height: 1px;
          background: var(--border-glass);
          margin: 16px 0;
        }

        .free-ship-note {
          font-size: 0.78rem;
          color: #34d399;
          text-align: center;
          margin-top: 12px;
        }

        .checkout-action-btn {
          width: 100%;
          margin-top: 20px;
          padding: 14px;
          font-size: 0.95rem;
        }
      `}</style>
    </div>
  );
}
