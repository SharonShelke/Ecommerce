import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreditCard, ShieldCheck, MapPin, Smartphone, ArrowLeft, Calendar, Ticket, Gift } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Checkout() {
  const { cart, checkoutCart, setView, user, formatPrice, addToast } = useApp();

  const [paymentMethod, setPaymentMethod] = useState('kingspay'); // 'kingspay' | 'card' | 'paypal' | 'netbanking'
  
  // Shipping details state (select from book or custom)
  const [selectedAddrId, setSelectedAddrId] = useState(user?.addressBook?.[0]?.id || 'custom');
  const [customStreet, setCustomStreet] = useState('');
  const [customCity, setCustomCity] = useState('');
  const [customZip, setCustomZip] = useState('');
  const [customCountry, setCustomCountry] = useState('Nigeria');

  // Scheduled Delivery Slot (Strictly no same-day - tomorrow or later)
  const getTomorrowDateString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const [deliveryDate, setDeliveryDate] = useState(getTomorrowDateString());
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState('09:00 - 12:00');

  // Coupon & Loyalty
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0); // percentage
  const [redeemPoints, setRedeemPoints] = useState(0);

  // Payment portal inputs
  const [kcPhone, setKcPhone] = useState(user?.kingschatId || '');
  const [cardNum, setCardNum] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [espeesWallet, setEspeesWallet] = useState('');
  const [espeesPin, setEspeesPin] = useState('');
  const [netBankOption, setNetBankOption] = useState('Standard Chartered');

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pricing calculation
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const taxRate = 0.08;
  const taxTotal = Math.round(subtotal * taxRate);
  const shippingTotal = subtotal > 150 ? 0 : 15;
  const discountVal = Math.round((subtotal * appliedDiscount) / 100) + Math.round(redeemPoints / 10);
  const grandTotal = Math.max(subtotal + taxTotal + shippingTotal - discountVal, 0);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponCode.toUpperCase() === 'KINGS20') {
      setAppliedDiscount(20);
      addToast('Promo code "KINGS20" applied! 20% discount applied.', 'success');
    } else {
      addToast('Invalid promo code. Try "KINGS20" for 20% off.', 'error');
    }
  };

  const handlePay = (e) => {
    e.preventDefault();

    // 1. Get shipping address
    let shippingAddress = {};
    if (selectedAddrId === 'custom') {
      if (!customStreet || !customCity || !customZip) {
        alert('Please fill out custom shipping details.');
        return;
      }
      shippingAddress = {
        street: customStreet,
        city: customCity,
        zip: customZip,
        country: customCountry
      };
    } else {
      const savedAddr = user.addressBook.find((a) => a.id === selectedAddrId);
      shippingAddress = {
        street: savedAddr.street,
        city: savedAddr.city,
        zip: savedAddr.zip,
        country: savedAddr.country
      };
    }

    // 2. Validate Delivery Slot
    if (!deliveryDate) {
      alert('Please choose a delivery date.');
      return;
    }
    const todayStr = new Date().toISOString().split('T')[0];
    if (deliveryDate <= todayStr) {
      alert('Strictly no same-day delivery. Please select tomorrow or a later date.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);

      // Trigger Confetti!
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });

      checkoutCart(
        shippingAddress,
        { date: deliveryDate, slot: deliveryTimeSlot },
        { method: paymentMethod },
        redeemPoints,
        appliedDiscount
      );
    }, 1500);
  };

  return (
    <div className="checkout-container">
      <button className="btn-back" onClick={() => setView('marketplace')}>
        <ArrowLeft size={16} /> Back to Marketplace
      </button>

      <div className="checkout-grid">
        {/* Left Form */}
        <form onSubmit={handlePay} className="checkout-form glass-panel">
          <h2>Order Settlement Checkout</h2>
          <p className="subtitle">Configure address, slot schedules, and multiple currencies payment gateways.</p>

          <div className="divider"></div>

          {/* Section 1: Shipping Addresses */}
          <div className="checkout-section">
            <h3 className="section-title"><MapPin size={16} /> Select Delivery Address</h3>
            
            <div className="form-group">
              <label className="input-label" htmlFor="chkAddressSelect">Delivery Address Book</label>
              <select
                id="chkAddressSelect"
                className="input-field"
                value={selectedAddrId}
                onChange={(e) => setSelectedAddrId(e.target.value)}
              >
                {user.addressBook?.map((addr) => (
                  <option key={addr.id} value={addr.id}>
                    {addr.label}: {addr.street}, {addr.city}
                  </option>
                ))}
                <option value="custom">-- Deliver to a New Location --</option>
              </select>
            </div>

            {selectedAddrId === 'custom' && (
              <div className="custom-address-inputs card-fields">
                <div className="form-group">
                  <label className="input-label" htmlFor="customStreetField">Street Address</label>
                  <input
                    id="customStreetField"
                    type="text"
                    className="input-field"
                    required
                    value={customStreet}
                    onChange={(e) => setCustomStreet(e.target.value)}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group flex-1">
                    <label className="input-label" htmlFor="customCityField">City</label>
                    <input
                      id="customCityField"
                      type="text"
                      className="input-field"
                      required
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                    />
                  </div>
                  <div className="form-group flex-1">
                    <label className="input-label" htmlFor="customZipField">ZIP Code</label>
                    <input
                      id="customZipField"
                      type="text"
                      className="input-field"
                      required
                      value={customZip}
                      onChange={(e) => setCustomZip(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="input-label" htmlFor="customCountryField">Country</label>
                  <input
                    id="customCountryField"
                    type="text"
                    className="input-field"
                    required
                    value={customCountry}
                    onChange={(e) => setCustomCountry(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="divider"></div>

          {/* Section 2: Delivery Date & Slot (strictly no same-day) */}
          <div className="checkout-section">
            <h3 className="section-title"><Calendar size={16} /> Schedule Delivery Date</h3>
            <p className="pay-note">Same-day delivery is not supported. Please book a slot for tomorrow or later.</p>
            
            <div className="form-row">
              <div className="form-group flex-1">
                <label className="input-label" htmlFor="deliveryDateVal">Delivery Date</label>
                <input
                  id="deliveryDateVal"
                  type="date"
                  className="input-field"
                  min={getTomorrowDateString()}
                  required
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
              </div>

              <div className="form-group flex-1">
                <label className="input-label" htmlFor="deliverySlotVal">Hour Window Slot</label>
                <select
                  id="deliverySlotVal"
                  className="input-field"
                  value={deliveryTimeSlot}
                  onChange={(e) => setDeliveryTimeSlot(e.target.value)}
                >
                  <option value="09:00 - 12:00">Morning (09:00 AM - 12:00 PM)</option>
                  <option value="12:00 - 15:00">Mid-day (12:00 PM - 03:00 PM)</option>
                  <option value="15:00 - 18:00">Evening (03:00 PM - 06:00 PM)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="divider"></div>

          {/* Section 3: Coupon & Loyalty points */}
          <div className="checkout-section grid-two-col-chk">
            {/* Coupons */}
            <div className="coupon-box glass-panel">
              <span className="box-title"><Ticket size={16} /> Promo Coupon</span>
              <div className="input-row mt-2">
                <input
                  type="text"
                  placeholder="e.g. KINGS20"
                  className="input-field uppercase"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <button type="button" className="btn btn-primary" onClick={handleApplyCoupon}>
                  Apply
                </button>
              </div>
            </div>

            {/* Loyalty points */}
            <div className="loyalty-box glass-panel">
              <span className="box-title"><Gift size={16} /> Redeem Loyalty Points</span>
              <p className="pts-lbl">Your balance: <strong>{user.loyaltyPoints} points</strong></p>
              
              <div className="input-row mt-2 align-center">
                <input
                  type="range"
                  min="0"
                  max={Math.min(user.loyaltyPoints, Math.floor(subtotal * 10))}
                  step="10"
                  className="points-slider"
                  value={redeemPoints}
                  onChange={(e) => setRedeemPoints(parseInt(e.target.value))}
                />
                <span className="pts-redeem-count">-{redeemPoints} pts (-${Math.round(redeemPoints / 10)})</span>
              </div>
            </div>
          </div>

          <div className="divider"></div>

          {/* Section 4: Multi-Currency Payment methods */}
          <div className="checkout-section">
            <h3 className="section-title"><ShieldCheck size={16} /> Payment Gateway Provider</h3>

            <div className="payment-tabs-multi">
              <button
                type="button"
                className={`pay-tab-btn ${paymentMethod === 'kingspay' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('kingspay')}
              >
                Espees Mobile API
              </button>
              <button
                type="button"
                className={`pay-tab-btn ${paymentMethod === 'card' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('card')}
              >
                Debit/Credit Card
              </button>
              <button
                type="button"
                className={`pay-tab-btn ${paymentMethod === 'paypal' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('paypal')}
              >
                PayPal
              </button>
              <button
                type="button"
                className={`pay-tab-btn ${paymentMethod === 'netbanking' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('netbanking')}
              >
                Net Banking
              </button>
            </div>

            {/* Gateway form templates */}
            {paymentMethod === 'kingspay' && (
              <div className="pay-content card-fields">
                <p className="pay-note">
                  Settle payments via the Espees Blockchain API. Authorizing will deduct from your Espees wallet directly.
                </p>
                <div className="form-row">
                  <div className="form-group flex-1">
                    <label className="input-label" htmlFor="espeesWalletUser">Espees Wallet User Address</label>
                    <input
                      id="espeesWalletUser"
                      type="text"
                      className="input-field"
                      placeholder="e.g. ESP-10928-PUNE"
                      required={paymentMethod === 'kingspay'}
                      value={espeesWallet}
                      onChange={(e) => setEspeesWallet(e.target.value)}
                    />
                  </div>
                  <div className="form-group flex-1">
                    <label className="input-label" htmlFor="espeesPinVal">Wallet Secure PIN</label>
                    <input
                      id="espeesPinVal"
                      type="password"
                      className="input-field"
                      placeholder="••••"
                      maxLength="4"
                      required={paymentMethod === 'kingspay'}
                      value={espeesPin}
                      onChange={(e) => setEspeesPin(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="pay-content card-fields">
                <p className="pay-note">Multi-currency settlement via Stripe. Raw card data tokenized securely under PCI-DSS.</p>
                <div className="form-group">
                  <label className="input-label" htmlFor="stripeCardNum">Card Number</label>
                  <input
                    id="stripeCardNum"
                    type="text"
                    className="input-field"
                    placeholder="4000 1234 5678 9010"
                    required={paymentMethod === 'card'}
                    value={cardNum}
                    onChange={(e) => setCardNum(e.target.value)}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group flex-1">
                    <label className="input-label" htmlFor="stripeCardExp">Expiry Date</label>
                    <input
                      id="stripeCardExp"
                      type="text"
                      className="input-field"
                      placeholder="MM/YY"
                      maxLength="5"
                      required={paymentMethod === 'card'}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                    />
                  </div>
                  <div className="form-group flex-1">
                    <label className="input-label" htmlFor="stripeCardCvv">CVV Code</label>
                    <input
                      id="stripeCardCvv"
                      type="password"
                      className="input-field"
                      placeholder="•••"
                      maxLength="3"
                      required={paymentMethod === 'card'}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'paypal' && (
              <div className="pay-content">
                <p className="pay-note">Settling internationally. You will be redirected to PayPal sandbox pages.</p>
                <div className="form-group">
                  <label className="input-label" htmlFor="paypalEmailVal">PayPal Address</label>
                  <input
                    id="paypalEmailVal"
                    type="email"
                    className="input-field"
                    placeholder="name@paypal.com"
                    required={paymentMethod === 'paypal'}
                    value={kcPhone}
                    onChange={(e) => setKcPhone(e.target.value)}
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className="pay-content">
                <p className="pay-note">Select your supported regional bank. Redirecting to external validation gates.</p>
                <div className="form-group">
                  <label className="input-label" htmlFor="netBankingSelect">Choose Bank Account</label>
                  <select
                    id="netBankingSelect"
                    className="input-field"
                    value={netBankOption}
                    onChange={(e) => setNetBankOption(e.target.value)}
                  >
                    <option value="Standard Chartered">Standard Chartered Bank</option>
                    <option value="Access Bank">Access Bank Nigeria</option>
                    <option value="GTBank">Guaranty Trust Bank</option>
                    <option value="HSBC Premier">HSBC Premier Global</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-accent btn-pay" disabled={isSubmitting}>
            {isSubmitting ? <span className="spinner"></span> : `Authorize Payment of ${formatPrice(grandTotal)}`}
          </button>
        </form>

        {/* Right Sidebar: Item summary details */}
        <div className="order-summary-card glass-panel">
          <h2>Checkout Review</h2>
          <div className="summary-items-list">
            {cart.map((item) => (
              <div key={`${item.product.id}-${item.variant.id}`} className="summary-item">
                <img src={item.product.image} alt={item.product.title} />
                <div className="summary-item-details">
                  <h4>{item.product.title}</h4>
                  <p>Variant: {item.variant.color} &bull; Qty: {item.quantity}</p>
                  <span className="item-tax-tag">Includes 8% VAT: {formatPrice(Math.round(item.product.price * item.quantity * 0.08))}</span>
                </div>
                <span className="summary-item-price">{formatPrice(item.product.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="divider"></div>

          {/* Price details */}
          <div className="pricing-rows">
            <div className="price-row">
              <span>Items Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discountVal > 0 && (
              <div className="price-row text-success">
                <span>Deductions / Discount</span>
                <span>-{formatPrice(discountVal)}</span>
              </div>
            )}
            <div className="price-row">
              <span>VAT / GST Taxes</span>
              <span>{formatPrice(taxTotal)}</span>
            </div>
            <div className="price-row">
              <span>Logistics Shipping Fee</span>
              <span>{shippingTotal === 0 ? 'Free Shipping' : formatPrice(shippingTotal)}</span>
            </div>
            <div className="divider"></div>
            <div className="price-row grand-total-row">
              <span>Grand Total</span>
              <span className="total-value">{formatPrice(grandTotal)}</span>
            </div>
          </div>

          <div className="security-guarantee">
            <ShieldCheck size={16} className="shield-icon" />
            <span>Encrypted SSL payment pipeline. Orders are split by merchant and acknowledged instantly.</span>
          </div>
        </div>
      </div>

      <style>{`
        .uppercase { text-transform: uppercase; }
        .text-success { color: #34d399 !important; }

        .payment-tabs-multi {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-glass);
          border-radius: var(--radius-sm);
          padding: 4px;
          gap: 4px;
        }

        @media (max-width: 600px) {
          .payment-tabs-multi {
            grid-template-columns: 1fr 1fr;
          }
        }

        .grid-two-col-chk {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        @media (max-width: 768px) {
          .grid-two-col-chk {
            grid-template-columns: 1fr;
          }
        }

        .coupon-box, .loyalty-box {
          padding: 20px;
        }

        .box-title {
          font-size: 0.8rem;
          color: var(--text-white);
          font-weight: 700;
          text-transform: uppercase;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .input-row {
          display: flex;
          gap: 10px;
        }

        .pts-lbl {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 4px;
        }

        .points-slider {
          flex: 1;
          accent-color: var(--secondary);
          cursor: pointer;
        }

        .pts-redeem-count {
          font-size: 0.8rem;
          color: var(--secondary);
          font-weight: 700;
          white-space: nowrap;
        }

        .item-tax-tag {
          display: block;
          font-size: 0.72rem;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
}
