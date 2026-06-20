import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Plus, Minus, Trash2, ShoppingCart, ArrowRight } from 'lucide-react';

export default function CartDrawer({ isOpen, onClose }) {
  const { cart, updateCartQty, removeFromCart, setView, formatPrice } = useApp();

  if (!isOpen) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <div className="cart-backdrop" onClick={onClose}>
      <div className="cart-drawer glass-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="cart-drawer-header">
          <div className="title-row">
            <ShoppingCart size={20} className="primary-color" />
            <h2>Your Shopping Cart</h2>
          </div>
          <button className="close-btn" onClick={onClose} title="Close Cart">
            <X size={20} />
          </button>
        </div>

        {/* Cart items list */}
        <div className="cart-drawer-body">
          {cart.length === 0 ? (
            <div className="empty-cart-state">
              <ShoppingCart size={48} className="empty-icon" />
              <h3>Your cart is empty</h3>
              <p>Add some premium products and choose your variants to get started.</p>
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  setView('marketplace');
                  onClose();
                }}
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="cart-items-container">
              {cart.map((item) => (
                <div key={`${item.product.id}-${item.variant.id}`} className="cart-item glass-panel">
                  <img src={item.product.image} alt={item.product.title} className="cart-item-image" />
                  <div className="cart-item-details">
                    <h4>{item.product.title}</h4>
                    <div className="cart-item-vendor-row">
                      <span className="vendor-lbl">Seller: <strong>{item.product.sellerName}</strong></span>
                      {item.product.isDigital && <span className="digital-lbl">Digital</span>}
                    </div>
                    
                    {/* Variant tags */}
                    <div className="cart-item-variant">
                      <span>Variant: <strong>{item.variant.color} / {item.variant.size}</strong></span>
                    </div>
                    
                    <div className="cart-item-qty-price">
                      <div className="qty-picker">
                        <button 
                          className="qty-btn" 
                          onClick={() => updateCartQty(item.product.id, item.variant.id, -1)}
                          title="Decrease Quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="qty-number">{item.quantity}</span>
                        <button 
                          className="qty-btn" 
                          onClick={() => updateCartQty(item.product.id, item.variant.id, 1)}
                          title="Increase Quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <div className="item-price">
                        {formatPrice(item.product.price * item.quantity)}
                      </div>
                    </div>
                  </div>
                  <button 
                    className="delete-item-btn" 
                    onClick={() => removeFromCart(item.product.id, item.variant.id)}
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer actions */}
        {cart.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="summary-row">
              <span className="summary-label">Subtotal</span>
              <span className="summary-value">{formatPrice(subtotal)}</span>
            </div>
            <p className="footer-note">Shipping cost and local tax applied dynamically at checkout.</p>
            <button 
              className="btn btn-primary checkout-btn" 
              onClick={() => {
                setView('checkout');
                onClose();
              }}
            >
              Proceed to Checkout
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>

      <style>{`
        .cart-item-vendor-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .vendor-lbl {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .digital-lbl {
          font-size: 0.65rem;
          background: rgba(217, 70, 239, 0.15);
          color: var(--secondary);
          padding: 1px 6px;
          border-radius: 4px;
          font-weight: 700;
        }

        .cart-item-variant {
          margin-top: 2px;
          font-size: 0.78rem;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  );
}
