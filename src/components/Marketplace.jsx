import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, ShoppingBag, Heart, ShoppingCart, X, ChevronRight } from 'lucide-react';

export default function Marketplace() {
  const {
    products,
    addToCart,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    currency,
    setCurrency,
    formatPrice,
    visitProduct,
    recentlyViewed,
    CATEGORIES_TAXONOMY,
    user
  } = useApp();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [likedProducts, setLikedProducts] = useState({});
  const [activeSubcategory, setActiveSubcategory] = useState('All');
  const [sortBy, setSortBy] = useState('relevance');

  // Variant picker state for modal
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');

  // Filter products
  const filteredProducts = products.filter((p) => {
    if (!p.isApproved) return false;
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSubcategory = activeSubcategory === 'All' || p.subcategory === activeSubcategory;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSubcategory && matchesSearch;
  });

  // Sort
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'popularity') return (b.sales + b.likes) - (a.sales + a.likes);
    return 0;
  });

  const featuredProducts = products.filter((p) => p.isApproved && p.isFeatured);

  const handleLike = (id, e) => {
    e.stopPropagation();
    setLikedProducts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    visitProduct(product);
    if (product.variants && product.variants.length > 0) {
      setSelectedColor(product.variants[0].color);
      setSelectedSize(product.variants[0].size);
    } else {
      setSelectedColor('');
      setSelectedSize('');
    }
  };

  const activeVariant = selectedProduct?.variants?.find(
    (v) => v.color === selectedColor && v.size === selectedSize
  );

  return (
    <div className="mp">

      {/* ── HERO ── */}
      <div className="mp-hero glass-panel">
        <span className="mp-hero-tag">KingsCart Marketplace</span>
        <h1>Discover Premium Products</h1>
        <p>Browse secure products from verified sellers worldwide.</p>
        <div className="mp-search-bar">
          <Search className="mp-search-icon" size={18} />
          <input
            type="text"
            placeholder="Search products, categories, or sellers..."
            className="input-field mp-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* ── FEATURED PRODUCTS ── */}
      {featuredProducts.length > 0 && selectedCategory === 'All' && (
        <div className="mp-featured">
          <h3 className="mp-section-title">🔥 Featured</h3>
          <div className="mp-featured-grid">
            {featuredProducts.map((p) => (
              <div 
                key={`feat-${p.id}`} 
                className="mp-feat-card glass-panel"
                onClick={() => handleProductClick(p)}
              >
                <img src={p.image} alt={p.title} />
                <div className="mp-feat-info">
                  <span className="mp-feat-badge">Featured</span>
                  <h4>{p.title}</h4>
                  <span className="mp-feat-price">{formatPrice(p.price)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CATEGORY TABS + SORT ── */}
      <div className="mp-toolbar">
        <div className="mp-categories">
          {['All', ...Object.keys(CATEGORIES_TAXONOMY)].map((cat) => (
            <button
              key={cat}
              onClick={() => { setSelectedCategory(cat); setActiveSubcategory('All'); }}
              className={`mp-cat-btn ${selectedCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mp-sort">
          <select
            className="mp-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="popularity">Most Popular</option>
          </select>
        </div>
      </div>

      {/* Subcategory row */}
      {selectedCategory !== 'All' && CATEGORIES_TAXONOMY[selectedCategory] && (
        <div className="mp-sub-row">
          <ChevronRight size={14} className="mp-sub-arrow" />
          <button
            className={`mp-sub-btn ${activeSubcategory === 'All' ? 'active' : ''}`}
            onClick={() => setActiveSubcategory('All')}
          >
            All {selectedCategory}
          </button>
          {CATEGORIES_TAXONOMY[selectedCategory].map((sub) => (
            <button
              key={sub}
              className={`mp-sub-btn ${activeSubcategory === sub ? 'active' : ''}`}
              onClick={() => setActiveSubcategory(sub)}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* ── Currency switcher (small) ── */}
      <div className="mp-currency-row">
        <span className="mp-results-count">{sortedProducts.length} product{sortedProducts.length !== 1 ? 's' : ''}</span>
        <div className="mp-currency-pills">
          {['USD', 'NGN', 'GBP'].map((cur) => (
            <button
              key={cur}
              className={`mp-cur-btn ${currency === cur ? 'active' : ''}`}
              onClick={() => setCurrency(cur)}
            >
              {cur}
            </button>
          ))}
        </div>
      </div>

      {/* ── PRODUCT GRID ── */}
      {sortedProducts.length === 0 ? (
        <div className="mp-empty glass-panel">
          <ShoppingBag size={44} className="mp-empty-icon" />
          <h3>No products found</h3>
          <p>Try a different search or category.</p>
        </div>
      ) : (
        <div className="mp-grid">
          {sortedProducts.map((p) => {
            const isLiked = !!likedProducts[p.id];
            return (
              <div 
                key={p.id} 
                className="mp-card glass-panel" 
                onClick={() => handleProductClick(p)}
              >
                <div className="mp-card-img-wrap">
                  <img src={p.image} alt={p.title} loading="lazy" />
                  <span className="mp-card-cat">{p.subcategory || p.category}</span>
                  {p.isDigital && <span className="mp-card-digital">Digital</span>}
                  <button
                    className={`mp-like-btn ${isLiked ? 'liked' : ''}`}
                    onClick={(e) => handleLike(p.id, e)}
                  >
                    <Heart size={16} fill={isLiked ? '#ef4444' : 'transparent'} />
                  </button>
                </div>

                <div className="mp-card-body">
                  <h3 className="mp-card-title">{p.title}</h3>
                  <p className="mp-card-seller">by {p.sellerName}</p>
                  <p className="mp-card-desc">
                    {p.description.length > 75 ? `${p.description.substring(0, 75)}...` : p.description}
                  </p>
                  <div className="mp-card-footer">
                    <span className="mp-card-price">{formatPrice(p.price)}</span>
                    <span className="btn btn-primary mp-card-btn">View</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── PRODUCT MODAL ── */}
      {selectedProduct && (
        <div className="mp-modal-bg" onClick={() => setSelectedProduct(null)}>
          <div className="mp-modal glass-panel" onClick={(e) => e.stopPropagation()}>
            <button className="mp-modal-close" onClick={() => setSelectedProduct(null)}>
              <X size={20} />
            </button>

            <div className="mp-modal-grid">
              <div className="mp-modal-media">
                <img src={selectedProduct.image} alt={selectedProduct.title} />
              </div>

              <div className="mp-modal-info">
                <h2>{selectedProduct.title}</h2>
                <p className="mp-modal-seller">
                  Sold by <strong>{selectedProduct.sellerName}</strong>
                </p>
                <p className="mp-modal-desc">{selectedProduct.description}</p>

                {/* Variants */}
                {selectedProduct.variants && selectedProduct.variants.length > 0 && (
                  <div className="mp-variants">
                    <div className="mp-var-group">
                      <label>Size / Format</label>
                      <div className="mp-var-options">
                        {[...new Set(selectedProduct.variants.map((v) => v.size))].map((size) => (
                          <button
                            key={size}
                            className={`mp-var-btn ${selectedSize === size ? 'active' : ''}`}
                            onClick={() => setSelectedSize(size)}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mp-var-group">
                      <label>Color / Model</label>
                      <div className="mp-var-options">
                        {[...new Set(selectedProduct.variants.map((v) => v.color))].map((color) => (
                          <button
                            key={color}
                            className={`mp-var-btn ${selectedColor === color ? 'active' : ''}`}
                            onClick={() => setSelectedColor(color)}
                          >
                            {color}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Stock */}
                    <div className="mp-stock">
                      {activeVariant ? (
                        activeVariant.stock <= 0 ? (
                          <span className="stock-out">Out of Stock</span>
                        ) : activeVariant.stock <= 5 ? (
                          <span className="stock-low">Only {activeVariant.stock} left!</span>
                        ) : (
                          <span className="stock-ok">In Stock ({activeVariant.stock})</span>
                        )
                      ) : (
                        <span className="stock-warn">Select a valid combination</span>
                      )}
                    </div>
                  </div>
                )}

                <div className="mp-modal-actions">
                  <span className="mp-modal-price">{formatPrice(selectedProduct.price)}</span>
                  <button
                    className="btn btn-primary mp-modal-add-btn"
                    disabled={!activeVariant || activeVariant.stock <= 0}
                    onClick={() => {
                      addToCart(selectedProduct, activeVariant);
                      setSelectedProduct(null);
                    }}
                  >
                    <ShoppingCart size={16} /> Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── RECENTLY VIEWED ── */}
      {selectedCategory === 'All' && recentlyViewed.length > 0 && (
        <div className="mp-recent">
          <h3 className="mp-section-title">Recently Viewed</h3>
          <div className="mp-recent-grid">
            {recentlyViewed.map((p) => (
              <div key={`rv-${p.id}`} className="mp-recent-card glass-panel" onClick={() => handleProductClick(p)}>
                <img src={p.image} alt={p.title} />
                <h5>{p.title}</h5>
                <span>{formatPrice(p.price)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        /* ── HERO ── */
        .mp-hero {
          padding: 48px 32px;
          text-align: center;
          border-radius: var(--radius-lg);
          margin-bottom: 28px;
          background: linear-gradient(135deg, rgba(22, 28, 45, 0.8) 0%, rgba(95, 51, 225, 0.08) 100%);
        }

        .mp-hero-tag {
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: var(--primary-light);
          margin-bottom: 12px;
          display: inline-block;
        }

        .mp-hero h1 {
          font-size: 2rem;
          margin-bottom: 8px;
        }

        .mp-hero p {
          color: var(--text-secondary);
          font-size: 0.95rem;
          margin-bottom: 24px;
        }

        .mp-search-bar {
          max-width: 500px;
          margin: 0 auto;
          position: relative;
        }

        .mp-search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }

        .mp-search-input {
          padding-left: 44px !important;
          border-radius: var(--radius-xl) !important;
        }

        /* ── FEATURED ── */
        .mp-featured {
          margin-bottom: 28px;
        }

        .mp-section-title {
          font-size: 1.15rem;
          margin-bottom: 14px;
        }

        .mp-featured-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }

        .mp-feat-card {
          display: flex;
          gap: 14px;
          padding: 14px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: transform var(--transition-fast);
        }

        .mp-feat-card:hover {
          transform: translateY(-3px);
        }

        .mp-feat-card img {
          width: 70px;
          height: 70px;
          object-fit: cover;
          border-radius: var(--radius-sm);
          background: #0f172a;
        }

        .mp-feat-info {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 3px;
        }

        .mp-feat-badge {
          font-size: 0.62rem;
          text-transform: uppercase;
          font-weight: 800;
          color: #000;
          background: var(--accent);
          padding: 1px 6px;
          border-radius: 3px;
          width: fit-content;
        }

        .mp-feat-info h4 {
          font-size: 0.95rem;
          color: var(--text-white);
        }

        .mp-feat-price {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--primary-light);
        }

        /* ── TOOLBAR ── */
        .mp-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 12px;
          flex-wrap: wrap;
        }

        .mp-categories {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }

        .mp-cat-btn {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-glass);
          color: var(--text-secondary);
          padding: 8px 16px;
          border-radius: var(--radius-sm);
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .mp-cat-btn:hover {
          color: var(--text-white);
          background: rgba(255, 255, 255, 0.06);
        }

        .mp-cat-btn.active {
          background: rgba(95, 51, 225, 0.12);
          border-color: rgba(95, 51, 225, 0.25);
          color: var(--primary-light);
        }

        .mp-sort-select {
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid var(--border-glass);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          padding: 8px 12px;
          font-family: inherit;
          font-size: 0.85rem;
          cursor: pointer;
        }

        .mp-sort-select:focus {
          outline: none;
          border-color: var(--primary-light);
        }

        /* ── SUB-CATEGORIES ── */
        .mp-sub-row {
          display: flex;
          gap: 8px;
          align-items: center;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .mp-sub-arrow {
          color: var(--text-muted);
        }

        .mp-sub-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-family: inherit;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          padding: 4px 12px;
          border-radius: 6px;
          transition: all var(--transition-fast);
        }

        .mp-sub-btn:hover {
          color: var(--text-primary);
        }

        .mp-sub-btn.active {
          color: var(--primary-light);
          background: rgba(95, 51, 225, 0.08);
        }

        /* ── CURRENCY + RESULTS ── */
        .mp-currency-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .mp-results-count {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .mp-currency-pills {
          display: flex;
          gap: 2px;
          border: 1px solid var(--border-glass);
          border-radius: 6px;
          overflow: hidden;
        }

        .mp-cur-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          padding: 5px 10px;
          font-family: 'Outfit', sans-serif;
          font-weight: 700;
          font-size: 0.72rem;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .mp-cur-btn.active {
          background: rgba(255, 255, 255, 0.08);
          color: var(--text-white);
        }

        /* ── EMPTY STATE ── */
        .mp-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 60px 24px;
          border-radius: var(--radius-lg);
        }

        .mp-empty-icon {
          color: var(--text-muted);
          margin-bottom: 16px;
        }

        .mp-empty h3 {
          margin-bottom: 6px;
        }

        .mp-empty p {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        /* ── PRODUCT GRID ── */
        .mp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 20px;
        }

        .mp-card {
          border-radius: var(--radius-md);
          overflow: hidden;
          cursor: pointer;
          transition: transform var(--transition-fast), box-shadow var(--transition-fast);
        }

        .mp-card:hover {
          transform: translateY(-6px);
          box-shadow: var(--shadow-lg);
        }

        .mp-card-img-wrap {
          position: relative;
          height: 180px;
          overflow: hidden;
          background: #0f172a;
        }

        .mp-card-img-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }

        .mp-card:hover .mp-card-img-wrap img {
          transform: scale(1.05);
        }

        .mp-card-cat {
          position: absolute;
          top: 10px;
          left: 10px;
          font-size: 0.65rem;
          font-weight: 700;
          text-transform: uppercase;
          background: rgba(11, 15, 25, 0.7);
          backdrop-filter: blur(4px);
          color: var(--text-primary);
          padding: 3px 8px;
          border-radius: 4px;
        }

        .mp-card-digital {
          position: absolute;
          top: 10px;
          right: 42px;
          font-size: 0.65rem;
          font-weight: 700;
          text-transform: uppercase;
          background: rgba(217, 70, 239, 0.8);
          color: #fff;
          padding: 3px 7px;
          border-radius: 4px;
        }

        .mp-like-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: rgba(11, 15, 25, 0.5);
          backdrop-filter: blur(4px);
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-fast);
        }

        .mp-like-btn:hover, .mp-like-btn.liked {
          background: rgba(239, 68, 68, 0.15);
          color: #ef4444;
        }

        .mp-card-body {
          padding: 16px;
        }

        .mp-card-title {
          font-size: 1rem;
          color: var(--text-white);
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mp-card-seller {
          font-size: 0.72rem;
          color: var(--text-muted);
          margin-bottom: 8px;
        }

        .mp-card-desc {
          font-size: 0.82rem;
          color: var(--text-secondary);
          line-height: 1.4;
          margin-bottom: 14px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .mp-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .mp-card-price {
          font-size: 1.2rem;
          font-weight: 800;
          color: var(--text-white);
        }

        .mp-card-btn {
          font-size: 0.78rem;
          padding: 7px 14px;
        }

        /* ── MODAL ── */
        .mp-modal-bg {
          position: fixed;
          inset: 0;
          z-index: 2000;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          animation: fadeIn 0.2s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .mp-modal {
          width: 100%;
          max-width: 700px;
          max-height: 90vh;
          overflow-y: auto;
          border-radius: var(--radius-lg);
          padding: 0;
          position: relative;
        }

        .mp-modal-close {
          position: absolute;
          top: 14px;
          right: 14px;
          z-index: 10;
          background: rgba(0, 0, 0, 0.4);
          border: none;
          color: #fff;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background var(--transition-fast);
        }

        .mp-modal-close:hover {
          background: rgba(239, 68, 68, 0.5);
        }

        .mp-modal-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
        }

        @media (max-width: 600px) {
          .mp-modal-grid {
            grid-template-columns: 1fr;
          }
        }

        .mp-modal-media {
          position: relative;
          background: #0f172a;
        }

        .mp-modal-media img {
          width: 100%;
          height: 100%;
          min-height: 280px;
          object-fit: cover;
        }

        .mp-modal-info {
          padding: 28px 24px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .mp-modal-info h2 {
          font-size: 1.3rem;
        }

        .mp-modal-seller {
          font-size: 0.82rem;
          color: var(--text-secondary);
        }

        .mp-modal-desc {
          font-size: 0.88rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        /* ── VARIANTS ── */
        .mp-variants {
          margin-top: 8px;
          padding: 14px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-glass);
          border-radius: var(--radius-sm);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .mp-var-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .mp-var-group label {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .mp-var-options {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }

        .mp-var-btn {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-glass);
          color: var(--text-secondary);
          font-family: inherit;
          font-weight: 600;
          font-size: 0.78rem;
          padding: 5px 12px;
          border-radius: 6px;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .mp-var-btn:hover {
          color: var(--text-white);
          border-color: rgba(255, 255, 255, 0.15);
        }

        .mp-var-btn.active {
          background: rgba(95, 51, 225, 0.1);
          border-color: var(--primary-light);
          color: var(--text-white);
        }

        .mp-stock {
          font-size: 0.82rem;
          font-weight: 600;
        }

        .stock-ok { color: #34d399; }
        .stock-low { color: var(--accent); }
        .stock-out { color: #f87171; }
        .stock-warn { color: var(--text-muted); }

        /* ── MODAL FOOTER ── */
        .mp-modal-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 12px;
          padding-top: 14px;
          border-top: 1px solid var(--border-glass);
        }

        .mp-modal-price {
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--text-white);
        }

        .mp-modal-add-btn {
          padding: 10px 20px;
          font-size: 0.88rem;
        }

        .mp-modal-add-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          transform: none !important;
        }

        /* ── RECENTLY VIEWED ── */
        .mp-recent {
          margin-top: 50px;
          padding-top: 32px;
          border-top: 1px solid var(--border-glass);
        }

        .mp-recent-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 14px;
        }

        .mp-recent-card {
          padding: 12px;
          border-radius: var(--radius-sm);
          cursor: pointer;
          text-align: center;
          transition: transform var(--transition-fast);
        }

        .mp-recent-card:hover {
          transform: translateY(-3px);
        }

        .mp-recent-card img {
          width: 100%;
          height: 90px;
          object-fit: cover;
          border-radius: 6px;
          margin-bottom: 6px;
          background: #0f172a;
        }

        .mp-recent-card h5 {
          font-size: 0.82rem;
          color: var(--text-white);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-bottom: 2px;
        }

        .mp-recent-card span {
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--primary-light);
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 600px) {
          .mp-hero {
            padding: 32px 20px;
          }

          .mp-hero h1 {
            font-size: 1.4rem;
          }

          .mp-grid {
            grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
            gap: 12px;
          }

          .mp-card-img-wrap {
            height: 140px;
          }

          .mp-card-body {
            padding: 12px;
          }

          .mp-card-desc {
            display: none;
          }

          .mp-toolbar {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}
