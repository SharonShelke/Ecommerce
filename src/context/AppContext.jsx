import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

// Seed Categories Taxonomy
const CATEGORIES_TAXONOMY = {
  'Electronics': ['Audio', 'Wearables', 'Gadgets'],
  'Fashion': ['Apparel', 'Luggage', 'Shoes'],
  'Smart Home': ['Lighting', 'Speakers', 'Security'],
  'Accessories': ['Office', 'Coffee Gear', 'Bags']
};

const INITIAL_PRODUCTS = [
  {
    id: '1',
    title: 'AeroSound Pro Wireless',
    description: 'High-fidelity audio with active noise cancellation, responsive touch controls, and an ultra-premium velvet head band.',
    price: 299,
    category: 'Electronics',
    subcategory: 'Audio',
    image: '/images/smart_headset.png',
    sellerName: 'AeroSound Labs',
    sellerEmail: 'labs@aerosound.com',
    likes: 42,
    sales: 12,
    isApproved: true,
    isFeatured: true,
    isDigital: false,
    variants: [
      { id: '1a', color: 'Midnight Black', size: 'Standard', stock: 15 },
      { id: '1b', color: 'Platinum Silver', size: 'Standard', stock: 3 } // low stock alert
    ]
  },
  {
    id: '2',
    title: 'Aura Watch Series X',
    description: 'Stunning OLED glassmorphic dial with comprehensive health tracking, blood oxygen monitors, and up to 7-day battery life.',
    price: 349,
    category: 'Electronics',
    subcategory: 'Wearables',
    image: '/images/smart_watch.png',
    sellerName: 'Aura Inc.',
    sellerEmail: 'contact@aura.io',
    likes: 89,
    sales: 24,
    isApproved: true,
    isFeatured: true,
    isDigital: false,
    variants: [
      { id: '2a', color: 'Space Grey', size: '40mm', stock: 8 },
      { id: '2b', color: 'Rose Gold', size: '44mm', stock: 12 }
    ]
  },
  {
    id: '3',
    title: 'Nomad Leather Duffle',
    description: 'Handcrafted full-grain Italian leather duffle bag with heavy-duty brass zippers. The perfect companion for weekend getaways.',
    price: 189,
    category: 'Fashion',
    subcategory: 'Luggage',
    image: '/images/leather_duffle.png',
    sellerName: 'Nomad Goods',
    sellerEmail: 'support@nomadgoods.com',
    likes: 120,
    sales: 5,
    isApproved: true,
    isFeatured: false,
    isDigital: false,
    variants: [
      { id: '3a', color: 'Chestnut Brown', size: '45L', stock: 4 } // low stock alert
    ]
  },
  {
    id: '4',
    title: 'GlowSphere Smart Speaker',
    description: '360-degree immersive surround sound coupled with an intelligent ambient lighting dome that syncs directly with your music.',
    price: 159,
    category: 'Smart Home',
    subcategory: 'Speakers',
    image: '/images/smart_speaker.png',
    sellerName: 'GlowSphere Tech',
    sellerEmail: 'glow@sphere.net',
    likes: 56,
    sales: 19,
    isApproved: true,
    isFeatured: false,
    isDigital: false,
    variants: [
      { id: '4a', color: 'Charcoal Grey', size: 'Standard', stock: 20 }
    ]
  },
  {
    id: '5',
    title: 'Architect Mechanical Keyboard',
    description: 'Hot-swappable mechanical keyboard featuring tactile brown switches, solid walnut housing, and custom pastel keycaps.',
    price: 220,
    category: 'Electronics',
    subcategory: 'Gadgets',
    image: '/images/mechanical_keyboard.png',
    sellerName: 'Architect Keebs',
    sellerEmail: 'hello@keebs.com',
    likes: 104,
    sales: 8,
    isApproved: true,
    isFeatured: false,
    isDigital: false,
    variants: [
      { id: '5a', color: 'Walnut / White', size: 'Tenkeyless', stock: 6 },
      { id: '5b', color: 'Walnut / Pastel', size: 'Full Size', stock: 2 } // low stock alert
    ]
  },
  {
    id: '6',
    title: 'Veloce Drip Guidebook',
    description: 'Digital blueprint and step-by-step masterclass audio guide to extracting maximum flavor from single-origin beans.',
    price: 25,
    category: 'Accessories',
    subcategory: 'Coffee Gear',
    image: '/images/veloce_guidebook.png',
    sellerName: 'Veloce Coffee',
    sellerEmail: 'brew@veloce.com',
    likes: 72,
    sales: 45,
    isApproved: true,
    isFeatured: false,
    isDigital: true,
    downloadLink: 'https://kingscart.online/files/veloce_brew_guide.pdf',
    variants: [
      { id: '6a', color: 'Digital Download', size: 'PDF + MP3', stock: 9999 }
    ]
  }
];

export const AppProvider = ({ children }) => {
  // ── AUTHENTICATION & RBAC STATE ──
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('kingscart_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [simulatedRole, setSimulatedRole] = useState(() => {
    const saved = localStorage.getItem('kingscart_sim_role');
    return saved || 'Customer';
  });

  // ── MULTI-CURRENCY STATE ──
  const [currency, setCurrency] = useState('USD'); // 'USD' | 'NGN' | 'GBP'
  const exchangeRates = {
    USD: 1,
    NGN: 1500,
    GBP: 0.8
  };

  // ── PRODUCTS CATALOG ──
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('kingscart_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  // ── CART & PERSISTENCE ──
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('kingscart_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // ── VIEW SWITCHER ──
  const [view, setView] = useState('marketplace'); // 'marketplace' | 'seller-dashboard' | 'checkout' | 'login' | 'profile' | 'admin-dashboard'

  // ── SEARCH & FILTERS ──
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filterPrice, setFilterPrice] = useState(500);
  const [filterRating, setFilterRating] = useState(0);
  const [filterVendor, setFilterVendor] = useState('All');

  // ── SYSTEM STATE LOGS ──
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('kingscart_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [vendorApplications, setVendorApplications] = useState(() => {
    const saved = localStorage.getItem('kingscart_vendor_apps');
    return saved ? JSON.parse(saved) : [
      { id: 'v1', name: 'Elite Gadgetry', email: 'merchant@elite.com', description: 'Retailer of custom smartwatch straps and chargers.', status: 'Pending' }
    ];
  });

  const [supportTickets, setSupportTickets] = useState(() => {
    const saved = localStorage.getItem('kingscart_tickets');
    return saved ? JSON.parse(saved) : [
      { id: 't1', customerName: 'Kingsley', email: 'kingsley@example.com', subject: 'Variant Exchange Request', message: 'I purchased the charcoal smart watch but need the space grey instead.', status: 'Open', date: '2026-06-17' }
    ];
  });

  const [toasts, setToasts] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  // ── SYNC LOGS ──
  useEffect(() => {
    if (user) {
      localStorage.setItem('kingscart_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('kingscart_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('kingscart_sim_role', simulatedRole);
  }, [simulatedRole]);

  useEffect(() => {
    localStorage.setItem('kingscart_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('kingscart_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('kingscart_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('kingscart_vendor_apps', JSON.stringify(vendorApplications));
  }, [vendorApplications]);

  useEffect(() => {
    localStorage.setItem('kingscart_tickets', JSON.stringify(supportTickets));
  }, [supportTickets]);

  // ── PRICE FORMATTING HELPER ──
  const formatPrice = (priceUSD) => {
    const converted = Math.round(priceUSD * exchangeRates[currency]);
    switch (currency) {
      case 'NGN':
        return `₦${converted.toLocaleString()}`;
      case 'GBP':
        return `£${converted.toLocaleString()}`;
      default:
        return `$${converted.toLocaleString()}`;
    }
  };

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  // ── AUTH & REGISTRATION ──
  const registerUser = (email, name, role = 'Customer', extra = {}) => {
    const newUser = {
      email,
      name,
      role,
      kingschatId: extra.kingschatId || `@${email.split('@')[0]}`,
      avatar: name[0].toUpperCase(),
      joinedDate: new Date().toLocaleDateString(),
      addressBook: [
        { id: 'addr_1', label: 'Home Address', street: '102 Crystal Towers, Sector 4', city: 'Lagos', zip: '100001', country: 'Nigeria' }
      ],
      loyaltyPoints: 120, // Preseed loyalty points
      isAcademyVerified: extra.isAcademyVerified || false
    };

    if (role === 'Vendor') {
      // Create a pending vendor application instead of direct registration
      const newApp = {
        id: Date.now().toString(),
        name,
        email,
        description: extra.description || 'Vendor of premium quality goods.',
        status: 'Pending'
      };
      setVendorApplications((prev) => [...prev, newApp]);
      addToast('Vendor registration submitted! Super Admin review pending.', 'info');
      setView('marketplace');
      return;
    }

    setUser(newUser);
    setSimulatedRole(role);
    addToast(`Account created! Welcoming ${name} as ${role}.`, 'success');
    setView('marketplace');
  };

  const loginUser = (email, name, role = 'Customer') => {
    const savedUser = {
      email,
      name: name || email.split('@')[0],
      role: role,
      kingschatId: `@${email.split('@')[0]}`,
      avatar: (name || email)[0].toUpperCase(),
      joinedDate: new Date().toLocaleDateString(),
      addressBook: [
        { id: 'addr_1', label: 'Default Delivery', street: '102 Crystal Towers, Sector 4', city: 'Lagos', zip: '100001', country: 'Nigeria' }
      ],
      loyaltyPoints: 340,
      isAcademyVerified: role === 'Academy Applicant'
    };
    setUser(savedUser);
    setSimulatedRole(role);
    addToast(`Welcome back, ${savedUser.name}! Active role: ${role}`, 'success');
    setView('marketplace');
  };

  const logoutUser = () => {
    setUser(null);
    setSimulatedRole('Customer');
    setCart([]);
    addToast('Successfully signed out.', 'info');
    setView('marketplace');
  };

  // ── CART & MERGE ON LOGIN ──
  const addToCart = (product, selectedVariant) => {
    if (!user) {
      addToast('Please login first to purchase.', 'error');
      setView('login');
      return;
    }

    if (!selectedVariant) {
      addToast('Please select a size/color variant first.', 'error');
      return;
    }

    // Check stock level limit
    if (selectedVariant.stock <= 0) {
      addToast('Sorry, this variant is out of stock.', 'error');
      return;
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.product.id === product.id && item.variant.id === selectedVariant.id
      );

      if (existingIndex > -1) {
        const currentQty = prevCart[existingIndex].quantity;
        if (currentQty >= selectedVariant.stock) {
          addToast(`Cannot add more. Only ${selectedVariant.stock} items left in stock.`, 'error');
          return prevCart;
        }
        addToast(`Increased quantity of ${product.title} in cart.`, 'success');
        return prevCart.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      addToast(`${product.title} (${selectedVariant.color} / ${selectedVariant.size}) added.`, 'success');
      return [...prevCart, { product, variant: selectedVariant, quantity: 1 }];
    });
  };

  const updateCartQty = (productId, variantId, amount) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.product.id === productId && item.variant.id === variantId) {
            const newQty = item.quantity + amount;
            if (newQty > item.variant.stock) {
              addToast(`Only ${item.variant.stock} items available in stock.`, 'error');
              return item;
            }
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId, variantId) => {
    setCart((prevCart) =>
      prevCart.filter((item) => !(item.product.id === productId && item.variant.id === variantId))
    );
    addToast('Item removed from cart.', 'info');
  };

  // ── ORDER SPLITTING & CHECKOUT ──
  const checkoutCart = (shippingAddress, deliverySlot, paymentDetails, loyaltyPointsUsed = 0, discountPercentage = 0) => {
    // 1. Calculate prices
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const taxRate = 0.08;
    const taxTotal = Math.round(subtotal * taxRate);
    const shippingTotal = subtotal > 150 ? 0 : 15;
    const discountVal = Math.round((subtotal * discountPercentage) / 100) + Math.round(loyaltyPointsUsed / 10);
    const finalTotal = Math.max(subtotal + taxTotal + shippingTotal - discountVal, 0);

    const baseOrder = {
      orderId: 'KC-' + Math.floor(100000 + Math.random() * 900000),
      customerEmail: user.email,
      customerName: user.name,
      date: new Date().toLocaleDateString(),
      subtotal,
      tax: taxTotal,
      shipping: shippingTotal,
      discount: discountVal,
      total: finalTotal,
      currency,
      shippingAddress,
      deliverySlot,
      paymentMethod: paymentDetails.method,
      status: 'Payment Confirmed'
    };

    // 2. Multi-vendor order splitting logic
    // Group cart items by vendor name/email
    const itemsByVendor = {};
    cart.forEach((item) => {
      const vendorKey = item.product.sellerEmail || 'admin@kingscart.com';
      if (!itemsByVendor[vendorKey]) {
        itemsByVendor[vendorKey] = [];
      }
      itemsByVendor[vendorKey].push(item);
    });

    const splitOrdersList = [];
    Object.keys(itemsByVendor).forEach((vendorEmail, idx) => {
      const vendorItems = itemsByVendor[vendorEmail];
      const vendorName = vendorItems[0].product.sellerName;
      
      const subtotalVendor = vendorItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
      const taxVendor = Math.round(subtotalVendor * taxRate);
      
      const subOrder = {
        ...baseOrder,
        orderId: `${baseOrder.orderId}-S${idx + 1}`,
        parentOrderId: baseOrder.orderId,
        vendorEmail,
        vendorName,
        items: vendorItems.map((item) => ({
          productId: item.product.id,
          title: item.product.title,
          price: item.product.price,
          quantity: item.quantity,
          variantName: `${item.variant.color} / ${item.variant.size}`,
          variantId: item.variant.id,
          isDigital: item.product.isDigital,
          downloadLink: item.product.downloadLink || ''
        })),
        subtotal: subtotalVendor,
        tax: taxVendor,
        shipping: idx === 0 ? shippingTotal : 0, // apply shipping only once
        total: subtotalVendor + taxVendor + (idx === 0 ? shippingTotal : 0),
        status: 'Payment Confirmed' // Lifecycle: Placed -> Payment Confirmed -> Vendor Acknowledged -> Dispatched -> Delivered
      };

      splitOrdersList.push(subOrder);
    });

    // 3. Deduct product stocks
    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        const orderItemsForProduct = cart.filter((item) => item.product.id === p.id);
        if (orderItemsForProduct.length === 0) return p;

        const updatedVariants = p.variants.map((v) => {
          const matchedItem = orderItemsForProduct.find((item) => item.variant.id === v.id);
          if (matchedItem) {
            const nextStock = Math.max(v.stock - matchedItem.quantity, 0);
            if (nextStock <= 5 && nextStock > 0) {
              addToast(`Alert: Low inventory for ${p.title} (${v.color})! Only ${nextStock} left.`, 'error');
            }
            return { ...v, stock: nextStock };
          }
          return v;
        });

        return { ...p, variants: updatedVariants };
      })
    );

    // 4. Update order logs
    setOrders((prev) => [...splitOrdersList, ...prev]);

    // 5. Update user loyalty points
    setUser((prevUser) => ({
      ...prevUser,
      loyaltyPoints: Math.max(prevUser.loyaltyPoints - loyaltyPointsUsed, 0) + Math.round(finalTotal * 0.05)
    }));

    setCart([]);
    addToast('Payment Authorised & Orders Created Successfully!', 'success');
    setView('profile');
  };

  // ── UPDATE SPLIT ORDER LIFECYCLE ──
  const updateOrderStatus = (subOrderId, nextStatus) => {
    setOrders((prevOrders) =>
      prevOrders.map((o) => (o.orderId === subOrderId ? { ...o, status: nextStatus } : o))
    );
    addToast(`Order ${subOrderId} updated to: ${nextStatus}`, 'success');
  };

  // ── SELLER OPERATIONS ──
  const listProduct = (newProduct) => {
    const product = {
      ...newProduct,
      id: Date.now().toString(),
      likes: 0,
      sales: 0,
      sellerName: user?.name || 'Anonymous Vendor',
      sellerEmail: user?.email || 'vendor@example.com',
      isApproved: simulatedRole === 'Super Admin' // auto-approve if admin uploads
    };
    setProducts((prev) => [product, ...prev]);
    
    if (product.isApproved) {
      addToast(`Product ${product.title} listed successfully!`, 'success');
    } else {
      addToast(`Product ${product.title} submitted. Super Admin approval required.`, 'info');
    }
  };

  const approveProduct = (productId) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, isApproved: true } : p))
    );
    addToast('Product successfully moderated and approved live!', 'success');
  };

  const rejectProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    addToast('Product listing rejected and deleted.', 'error');
  };

  // ── VENDOR APPLICATIONS ──
  const approveVendor = (appId, name, email) => {
    setVendorApplications((prev) =>
      prev.map((app) => (app.id === appId ? { ...app, status: 'Approved' } : app))
    );
    addToast(`Approved vendor application for ${name}!`, 'success');
  };

  const rejectVendor = (appId) => {
    setVendorApplications((prev) =>
      prev.map((app) => (app.id === appId ? { ...app, status: 'Rejected' } : app))
    );
    addToast('Vendor application rejected.', 'error');
  };

  // ── TICKET SYSTEM OPERATIONS ──
  const submitTicket = (subject, message) => {
    const newTicket = {
      id: 'TC-' + Math.floor(1000 + Math.random() * 9000),
      customerName: user?.name || 'Anonymous User',
      email: user?.email || 'anon@example.com',
      subject,
      message,
      status: 'Open',
      date: new Date().toISOString().split('T')[0]
    };
    setSupportTickets((prev) => [newTicket, ...prev]);
    addToast('Support ticket logged. Agents will review shortly.', 'success');
  };

  const resolveTicket = (ticketId) => {
    setSupportTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'Resolved' } : t))
    );
    addToast(`Ticket ${ticketId} resolved.`, 'success');
  };

  // Recently Viewed & Recommendation logs
  const visitProduct = (product) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      return [product, ...filtered].slice(0, 5); // Store last 5 items
    });
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        simulatedRole,
        setSimulatedRole,
        currency,
        setCurrency,
        formatPrice,
        products,
        setProducts,
        cart,
        view,
        setView,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        filterPrice,
        setFilterPrice,
        filterRating,
        setFilterRating,
        filterVendor,
        setFilterVendor,
        orders,
        vendorApplications,
        supportTickets,
        toasts,
        recentlyViewed,
        CATEGORIES_TAXONOMY,
        registerUser,
        loginUser,
        logoutUser,
        addToCart,
        updateCartQty,
        removeFromCart,
        checkoutCart,
        updateOrderStatus,
        listProduct,
        approveProduct,
        rejectProduct,
        approveVendor,
        rejectVendor,
        submitTicket,
        resolveTicket,
        visitProduct,
        addToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
