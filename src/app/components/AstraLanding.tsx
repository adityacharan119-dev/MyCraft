import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Trash2, Plus, Minus, X, Play, ShoppingCart, Menu } from 'lucide-react';

interface Product {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  compareAt: number;
  rating: number;
  tag: 'new' | 'bundle' | 'gift';
  badge: string;
  image: string;
  description: string;
}

interface Testimonial {
  quote: string;
  name: string;
  meta: string;
  initial: string;
  points: string[];
}

interface CartItem {
  [key: string]: number;
}

const AstraLanding: React.FC = () => {
  const [scrollY, setScrollY] = useState(0);
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [qvQty, setQvQty] = useState(1);
  const [filter, setFilter] = useState('all');
  const [currentReview, setCurrentReview] = useState(0);
  const [revealElements, setRevealElements] = useState<Set<string>>(new Set());
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const reviewAutoplayRef = useRef<NodeJS.Timeout | null>(null);
  const revealObserverRef = useRef<IntersectionObserver | null>(null);

  // Product data
  const products: Product[] = [
    {
      id: 'p1',
      title: 'CloudSoft Hoodie',
      subtitle: 'Heavyweight comfort • Unisex fit',
      price: 68,
      compareAt: 84,
      rating: 4.9,
      tag: 'new',
      badge: 'New drop',
      image: 'https://images.unsplash.com/photo-1520975958221-0e9c5f8c1d93?auto=format&fit=crop&w=1400&q=80',
      description: 'A premium, structured hoodie with a soft brushed interior. Built for everyday wear and repeat washes.',
    },
    {
      id: 'p2',
      title: 'Everyday Tote',
      subtitle: 'Durable canvas • Internal pocket',
      price: 38,
      compareAt: 49,
      rating: 4.8,
      tag: 'gift',
      badge: 'Giftable',
      image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1400&q=80',
      description: 'A minimalist tote that holds it all. Structured base, comfy straps, and an easy-to-clean finish.',
    },
    {
      id: 'p3',
      title: 'Luxe Candle Set',
      subtitle: '3 scents • Clean burn wax',
      price: 44,
      compareAt: 55,
      rating: 4.7,
      tag: 'bundle',
      badge: 'Bundle',
      image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1400&q=80',
      description: 'A curated trio of modern scents for your space. Designed to layer well and burn evenly.',
    },
    {
      id: 'p4',
      title: 'Travel Organizer',
      subtitle: 'Cord & tech • Water-resistant',
      price: 29,
      compareAt: 36,
      rating: 4.8,
      tag: 'bundle',
      badge: 'Bundle',
      image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1400&q=80',
      description: 'Keep chargers, cables, and small essentials tidy. Perfect for carry-on, desk, and daily commutes.',
    },
    {
      id: 'p5',
      title: 'Minimal Water Bottle',
      subtitle: 'Stainless steel • 24h cold',
      price: 24,
      compareAt: 30,
      rating: 4.6,
      tag: 'new',
      badge: 'New',
      image: 'https://images.unsplash.com/photo-1526401485004-2aa7c5d7b7d1?auto=format&fit=crop&w=1400&q=80',
      description: 'A sleek bottle with a leakproof lid and a premium feel. Designed for life on the move.',
    },
    {
      id: 'p6',
      title: 'Satin Sleep Mask',
      subtitle: 'Adjustable • Light blocking',
      price: 18,
      compareAt: 24,
      rating: 4.8,
      tag: 'gift',
      badge: 'Gift',
      image: 'https://images.unsplash.com/photo-1613068899717-0782b856b504?auto=format&fit=crop&w=1400&q=80',
      description: 'A comfortable, gentle mask for better rest. Soft satin touch with an adjustable strap.',
    },
  ];

  const testimonials: Testimonial[] = [
    {
      quote:
        'This page layout is clean, fast, and made my store look instantly <strong>more premium</strong>.',
      name: 'Jordan K.',
      meta: 'Verified buyer • 2 days ago',
      initial: 'J',
      points: [
        'Quick view + cart drawer is perfect for landing ads.',
        'Mobile experience is smooth and polished.',
        'Easy to customize typography and colors.',
      ],
    },
    {
      quote:
        'The product cards and trust section helped boost my add-to-cart rate. It feels <strong>modern</strong> without being flashy.',
      name: 'Sam R.',
      meta: 'Verified buyer • 1 week ago',
      initial: 'S',
      points: [
        'Great hierarchy for scanning.',
        'FAQ answers objections right away.',
        'Newsletter discount works nicely.',
      ],
    },
    {
      quote:
        'A beautiful foundation for a Shopify hero page. I swapped in my products and launched in <strong>under an hour</strong>.',
      name: 'Alex P.',
      meta: 'Verified buyer • 3 weeks ago',
      initial: 'A',
      points: [
        'Professional look and feel.',
        'Animations are subtle (not distracting).',
        'Cart interactions feel native.',
      ],
    },
  ];

  // Format currency
  const money = (n: number) =>
    new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n);

  // Scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      setIsHeaderScrolled(window.scrollY > 8);

      // Progress bar
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight || 1;
      const p = Math.max(0, Math.min(1, window.scrollY / max));
      const progressEl = document.getElementById('progressInner');
      if (progressEl) progressEl.style.width = (p * 100).toFixed(2) + '%';
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Reveal animation observer
  useEffect(() => {
    revealObserverRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setRevealElements((prev) => new Set([...prev, (entry.target as HTMLElement).id]));
          }
        });
      },
      { threshold: 0.12 }
    );

    return () => revealObserverRef.current?.disconnect();
  }, []);

  // Testimonial autoplay
  useEffect(() => {
    const startAutoplay = () => {
      reviewAutoplayRef.current = setInterval(() => {
        setCurrentReview((prev) => (prev + 1) % testimonials.length);
      }, 7000);
    };

    startAutoplay();

    return () => {
      if (reviewAutoplayRef.current) clearInterval(reviewAutoplayRef.current);
    };
  }, [testimonials.length]);

  const stopAutoplay = useCallback(() => {
    if (reviewAutoplayRef.current) clearInterval(reviewAutoplayRef.current);
  }, []);

  const startAutoplay = useCallback(() => {
    reviewAutoplayRef.current = setInterval(() => {
      setCurrentReview((prev) => (prev + 1) % testimonials.length);
    }, 7000);
  }, [testimonials.length]);

  // Cart management
  const cartQty = Object.values(cartItems).reduce((a, v) => a + (Number(v) || 0), 0);
  const cartSubtotal = Object.entries(cartItems).reduce((total, [id, qty]) => {
    const product = products.find((p) => p.id === id);
    return total + (product ? product.price * qty : 0);
  }, 0);

  const addToCart = (id: string, qty: number = 1) => {
    setCartItems((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + Math.max(1, qty),
    }));
  };

  const setCartQty = (id: string, qty: number) => {
    const v = Math.max(1, Number(qty) || 1);
    setCartItems((prev) => ({ ...prev, [id]: v }));
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => {
      const { [id]: _, ...rest } = prev;
      return rest;
    });
  };

  // Filter products
  const filteredProducts = products.filter((p) =>
    filter === 'all' ? true : p.tag === filter
  );

  // Scroll to section
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setIsMobileMenuOpen(false);
    }
  };

  // Reveal element wrapper
  const RevealElement: React.FC<{ children: React.ReactNode; className?: string; id: string; style?: React.CSSProperties }> = ({
    children,
    className = '',
    id,
    style = {},
  }) => {
    const isVisible = revealElements.has(id);
    return (
      <div
        id={id}
        ref={(el) => {
          if (el && revealObserverRef.current) {
            revealObserverRef.current.observe(el);
          }
        }}
        className={`reveal ${isVisible ? 'is-visible' : ''} ${className}`}
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(14px)',
          transition: 'opacity 0.6s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)',
          ...style,
        }}
      >
        {children}
      </div>
    );
  };

  return (
    <div className="astra-landing">
      <style>{`
        :root {
          --bg: #070A12;
          --bg2: #0B1020;
          --surface: rgba(255,255,255,.06);
          --surface2: rgba(255,255,255,.10);
          --border: rgba(255,255,255,.14);
          --text: rgba(255,255,255,.92);
          --muted: rgba(255,255,255,.70);
          --muted2: rgba(255,255,255,.55);
          --brand1: #7c3aed;
          --brand2: #06b6d4;
          --brand3: #f97316;
          --shadow: 0 22px 70px rgba(0,0,0,.55);
          --radius-xl: 26px;
          --radius-lg: 18px;
          --radius-md: 14px;
          --container: 1120px;
          --ring: 0 0 0 4px rgba(124,58,237,.32);
          --ease: cubic-bezier(.2,.8,.2,1);
        }

        .astra-landing * {
          box-sizing: border-box;
        }

        .astra-landing {
          color: var(--text);
          background:
            radial-gradient(1200px 700px at 10% 0%, rgba(124,58,237,.28), transparent 55%),
            radial-gradient(1000px 650px at 95% 10%, rgba(6,182,212,.22), transparent 55%),
            radial-gradient(800px 600px at 30% 100%, rgba(249,115,22,.16), transparent 55%),
            linear-gradient(180deg, var(--bg), var(--bg2));
          font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
          line-height: 1.5;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          overflow-x: hidden;
          min-height: 100vh;
        }

        .astra-landing a { color: inherit; text-decoration: none; }
        .astra-landing img { max-width: 100%; display: block; }
        .astra-landing button, .astra-landing input { font: inherit; }
        .astra-landing ::selection { background: rgba(124,58,237,.35); }

        .astra-noise {
          position: fixed;
          inset: 0;
          pointer-events: none;
          opacity: .08;
          mix-blend-mode: overlay;
          background-image:
            repeating-linear-gradient(0deg, rgba(255,255,255,.08), rgba(255,255,255,.08) 1px, transparent 1px, transparent 3px),
            repeating-linear-gradient(90deg, rgba(255,255,255,.06), rgba(255,255,255,.06) 1px, transparent 1px, transparent 4px);
          filter: blur(.3px);
          z-index: 0;
        }

        .astra-progress {
          position: fixed;
          top: 0; left: 0; right: 0;
          height: 2px;
          z-index: 1000;
          background: rgba(255,255,255,.06);
        }

        #progressInner {
          height: 100%;
          width: 0%;
          background: linear-gradient(90deg, var(--brand1), var(--brand2), var(--brand3));
          box-shadow: 0 0 18px rgba(124,58,237,.35);
        }

        .astra-container {
          width: min(var(--container), calc(100% - 44px));
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        .astra-header {
          position: sticky;
          top: 0;
          z-index: 900;
          border-bottom: 1px solid transparent;
          transition: background .25s var(--ease), border-color .25s var(--ease), box-shadow .25s var(--ease);
        }

        .astra-header.is-scrolled {
          background: rgba(7,10,18,.68);
          backdrop-filter: blur(14px);
          border-bottom-color: rgba(255,255,255,.10);
          box-shadow: 0 10px 40px rgba(0,0,0,.35);
        }

        .astra-header__inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 14px 0;
        }

        .astra-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-weight: 780;
          letter-spacing: .2px;
        }

        .astra-brand__mark {
          width: 34px;
          height: 34px;
          border-radius: 12px;
          background:
            radial-gradient(14px 14px at 25% 25%, rgba(255,255,255,.45), transparent 55%),
            linear-gradient(135deg, rgba(124,58,237,.95), rgba(6,182,212,.85));
          box-shadow: 0 18px 50px rgba(124,58,237,.22);
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.18);
        }

        .astra-brand__mark svg { width: 18px; height: 18px; opacity: .95; }

        .astra-brand__name {
          display: flex;
          flex-direction: column;
          line-height: 1.05;
        }

        .astra-brand__name small {
          color: var(--muted2);
          font-weight: 600;
          font-size: 12px;
          letter-spacing: .2px;
        }

        .astra-nav {
          display: flex;
          align-items: center;
          gap: 18px;
          color: var(--muted);
          font-weight: 620;
          font-size: 14px;
        }

        .astra-nav a {
          padding: 8px 10px;
          border-radius: 12px;
          transition: background .2s var(--ease), color .2s var(--ease);
          cursor: pointer;
        }

        .astra-nav a:hover {
          background: rgba(255,255,255,.06);
          color: var(--text);
        }

        .astra-header__actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .astra-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          border-radius: 14px;
          padding: 12px 14px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.06);
          color: var(--text);
          font-weight: 700;
          letter-spacing: .1px;
          cursor: pointer;
          transition: transform .18s var(--ease), background .18s var(--ease), border-color .18s var(--ease), box-shadow .18s var(--ease);
          user-select: none;
        }

        .astra-btn:hover {
          transform: translateY(-1px);
          border-color: rgba(255,255,255,.20);
          background: rgba(255,255,255,.08);
        }

        .astra-btn:active { transform: translateY(0); }
        .astra-btn:focus-visible { outline: none; box-shadow: var(--ring); }

        .astra-btn-primary {
          border-color: rgba(124,58,237,.50);
          background: linear-gradient(135deg, rgba(124,58,237,.95), rgba(6,182,212,.85));
          box-shadow: 0 16px 44px rgba(124,58,237,.25);
        }

        .astra-btn-primary:hover {
          background: linear-gradient(135deg, rgba(124,58,237,1), rgba(6,182,212,.92));
          box-shadow: 0 18px 56px rgba(124,58,237,.30);
          border-color: rgba(255,255,255,.22);
        }

        .astra-btn-ghost {
          background: transparent;
          border-color: rgba(255,255,255,.16);
        }

        .astra-btn-ghost:hover { background: rgba(255,255,255,.06); }

        .astra-btn-sm { padding: 10px 12px; border-radius: 12px; font-size: 14px; }
        .astra-btn-lg { padding: 14px 16px; border-radius: 16px; font-size: 15px; }

        .astra-icon-btn {
          width: 44px;
          height: 44px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.06);
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: transform .18s var(--ease), background .18s var(--ease), border-color .18s var(--ease);
          position: relative;
        }

        .astra-icon-btn:hover {
          transform: translateY(-1px);
          background: rgba(255,255,255,.08);
          border-color: rgba(255,255,255,.20);
        }

        .astra-icon-btn:active { transform: translateY(0); }
        .astra-icon-btn:focus-visible { outline: none; box-shadow: var(--ring); }
        .astra-icon-btn svg { width: 18px; height: 18px; opacity: .92; }

        .astra-badge {
          position: absolute;
          top: 8px;
          right: 8px;
          min-width: 18px;
          height: 18px;
          padding: 0 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 800;
          background: linear-gradient(135deg, rgba(249,115,22,.95), rgba(124,58,237,.95));
          border: 1px solid rgba(255,255,255,.20);
          box-shadow: 0 10px 24px rgba(0,0,0,.35);
        }

        .astra-mobile-toggle { display: none; }
        .astra-mobile-menu { display: none; border-top: 1px solid rgba(255,255,255,.10); background: rgba(7,10,18,.78); backdrop-filter: blur(16px); }
        .astra-mobile-menu.is-open { display: block; }
        .astra-mobile-menu__inner { display: grid; gap: 10px; padding: 14px 0 16px; }
        .astra-mobile-menu a { padding: 12px 12px; border-radius: 14px; border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.05); color: var(--text); font-weight: 720; display: block; }
        .astra-mobile-menu a:hover { background: rgba(255,255,255,.08); }

        .astra-hero {
          padding: 46px 0 10px;
          position: relative;
        }

        .astra-hero::before {
          content: "";
          position: absolute;
          inset: -120px -60px auto -60px;
          height: 520px;
          background:
            radial-gradient(340px 220px at 20% 50%, rgba(124,58,237,.30), transparent 60%),
            radial-gradient(260px 240px at 70% 20%, rgba(6,182,212,.22), transparent 60%),
            radial-gradient(220px 220px at 80% 80%, rgba(249,115,22,.16), transparent 60%);
          filter: blur(10px);
          opacity: .95;
          pointer-events: none;
          z-index: 0;
        }

        .astra-hero__grid {
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          gap: 30px;
          align-items: center;
          padding: 26px 0 14px;
          position: relative;
          z-index: 1;
        }

        .astra-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: var(--muted);
          font-weight: 720;
          font-size: 13px;
          letter-spacing: .2px;
          margin: 0 0 12px;
        }

        .astra-spark {
          width: 22px;
          height: 22px;
          border-radius: 8px;
          background: rgba(255,255,255,.07);
          border: 1px solid rgba(255,255,255,.14);
          display: grid;
          place-items: center;
        }

        .astra-spark svg { width: 14px; height: 14px; opacity: .9; }

        .astra-hero h1 {
          font-size: clamp(34px, 4.2vw, 56px);
          line-height: 1.05;
          margin: 0 0 12px;
          letter-spacing: -0.8px;
        }

        .astra-gradient-text {
          background: linear-gradient(90deg, rgba(124,58,237,1), rgba(6,182,212,1), rgba(249,115,22,.95));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .astra-lead {
          color: var(--muted);
          font-size: 16.5px;
          margin: 0 0 18px;
          max-width: 58ch;
        }

        .astra-hero__ctas {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          align-items: center;
          margin: 18px 0 18px;
        }

        .astra-hero__media {
          position: relative;
        }

        .astra-hero-card {
          border-radius: var(--radius-xl);
          border: 1px solid rgba(255,255,255,.14);
          background:
            radial-gradient(120px 120px at 20% 20%, rgba(255,255,255,.10), transparent 60%),
            linear-gradient(180deg, rgba(255,255,255,.08), rgba(255,255,255,.03));
          box-shadow: var(--shadow);
          overflow: hidden;
          position: relative;
          isolation: isolate;
        }

        .astra-hero-card::after {
          content: "";
          position: absolute;
          inset: 0;
          background:
            radial-gradient(500px 280px at 20% 0%, rgba(124,58,237,.20), transparent 60%),
            radial-gradient(420px 260px at 90% 20%, rgba(6,182,212,.16), transparent 60%);
          pointer-events: none;
          z-index: 0;
        }

        .astra-hero-img {
          width: 100%;
          height: 440px;
          object-fit: cover;
          transform: scale(1.04);
          filter: saturate(1.05) contrast(1.02);
          animation: astra-floaty 6.5s var(--ease) infinite;
          position: relative;
          z-index: 1;
        }

        @keyframes astra-floaty {
          0%,100% { transform: translateY(0) scale(1.04); }
          50% { transform: translateY(-10px) scale(1.04); }
        }

        .astra-section {
          padding: 66px 0;
        }

        .astra-section.alt {
          background:
            radial-gradient(600px 360px at 10% 0%, rgba(124,58,237,.14), transparent 65%),
            radial-gradient(520px 320px at 90% 20%, rgba(6,182,212,.12), transparent 65%),
            linear-gradient(180deg, rgba(255,255,255,.03), rgba(255,255,255,.00));
          border-top: 1px solid rgba(255,255,255,.08);
          border-bottom: 1px solid rgba(255,255,255,.08);
        }

        .astra-section-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 18px;
        }

        .astra-section-head h2 {
          font-size: 28px;
          margin: 0;
          letter-spacing: -0.4px;
          line-height: 1.15;
        }

        .astra-section-head p {
          margin: 0;
          color: var(--muted);
          max-width: 58ch;
        }

        .astra-chips {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        .astra-chip-btn {
          padding: 10px 12px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.05);
          color: rgba(255,255,255,.82);
          font-weight: 760;
          font-size: 13px;
          cursor: pointer;
          transition: transform .18s var(--ease), background .18s var(--ease), border-color .18s var(--ease);
        }

        .astra-chip-btn:hover {
          transform: translateY(-1px);
          background: rgba(255,255,255,.08);
          border-color: rgba(255,255,255,.18);
        }

        .astra-chip-btn.active {
          background: linear-gradient(135deg, rgba(124,58,237,.40), rgba(6,182,212,.22));
          border-color: rgba(124,58,237,.55);
          box-shadow: 0 18px 46px rgba(124,58,237,.18);
        }

        .astra-grid {
          display: grid;
          gap: 14px;
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .astra-card {
          border-radius: var(--radius-lg);
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.05);
          box-shadow: 0 18px 60px rgba(0,0,0,.26);
        }

        .astra-product-card {
          overflow: hidden;
          display: flex;
          flex-direction: column;
          min-height: 100%;
          transition: transform .22s var(--ease), border-color .22s var(--ease), background .22s var(--ease);
          position: relative;
        }

        .astra-product-card:hover {
          transform: translateY(-4px);
          border-color: rgba(255,255,255,.20);
          background: rgba(255,255,255,.06);
        }

        .astra-product-media {
          border: 0;
          padding: 0;
          background: transparent;
          cursor: pointer;
          text-align: left;
          position: relative;
          display: block;
        }

        .astra-product-media img {
          width: 100%;
          height: 220px;
          object-fit: cover;
          background: rgba(255,255,255,.04);
        }

        .astra-pill {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 7px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 860;
          letter-spacing: .2px;
          border: 1px solid rgba(255,255,255,.18);
          background: rgba(7,10,18,.55);
          backdrop-filter: blur(10px);
        }

        .astra-pill.new { border-color: rgba(6,182,212,.35); box-shadow: 0 14px 30px rgba(6,182,212,.12); }
        .astra-pill.bundle { border-color: rgba(124,58,237,.38); box-shadow: 0 14px 30px rgba(124,58,237,.12); }
        .astra-pill.gift { border-color: rgba(249,115,22,.35); box-shadow: 0 14px 30px rgba(249,115,22,.12); }

        .astra-product-body {
          padding: 14px 14px 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
        }

        .astra-product-title {
          margin: 0;
          font-size: 16px;
          letter-spacing: -.2px;
          line-height: 1.25;
        }

        .astra-product-sub {
          margin: 0;
          color: var(--muted);
          font-size: 13px;
        }

        .astra-price-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: auto;
        }

        .astra-price {
          display: flex;
          align-items: baseline;
          gap: 10px;
          font-weight: 860;
          letter-spacing: -.2px;
        }

        .astra-price .now { font-size: 16px; }
        .astra-price .was {
          color: var(--muted2);
          font-weight: 720;
          font-size: 13px;
          text-decoration: line-through;
        }

        .astra-rating {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: rgba(255,255,255,.82);
          font-weight: 780;
          font-size: 13px;
          padding: 7px 10px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.04);
        }

        .astra-rating svg { width: 14px; height: 14px; fill: rgba(255,255,255,.88); }

        .astra-product-actions {
          display: flex;
          gap: 10px;
          margin-top: 10px;
        }

        .astra-product-actions .astra-btn { flex: 1; }

        .astra-slider {
          position: relative;
          border-radius: var(--radius-xl);
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.05);
          box-shadow: 0 22px 80px rgba(0,0,0,.28);
          overflow: hidden;
        }

        .astra-slides {
          display: flex;
          transition: transform .55s var(--ease);
          will-change: transform;
        }

        .astra-slide {
          min-width: 100%;
          padding: 22px;
          display: grid;
          grid-template-columns: 1.1fr .9fr;
          gap: 18px;
          align-items: center;
        }

        .astra-quote {
          font-size: 18px;
          line-height: 1.45;
          letter-spacing: -.2px;
          margin: 0 0 12px;
        }

        .astra-review-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--muted);
          font-weight: 650;
          font-size: 13px;
        }

        .astra-avatar {
          width: 42px;
          height: 42px;
          border-radius: 16px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.06);
          display: grid;
          place-items: center;
          font-weight: 900;
          color: rgba(255,255,255,.88);
        }

        .astra-review-card {
          border-radius: var(--radius-xl);
          border: 1px solid rgba(255,255,255,.14);
          background:
            radial-gradient(240px 180px at 20% 0%, rgba(124,58,237,.18), transparent 60%),
            radial-gradient(240px 180px at 100% 30%, rgba(6,182,212,.16), transparent 60%),
            rgba(7,10,18,.35);
          backdrop-filter: blur(10px);
          padding: 18px;
        }

        .astra-review-card h4 {
          margin: 0 0 8px;
          letter-spacing: -.2px;
        }

        .astra-review-points {
          margin: 0;
          padding: 0;
          list-style: none;
          display: grid;
          gap: 10px;
          color: var(--muted);
          font-size: 13.5px;
        }

        .astra-review-points li {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          padding: 10px 12px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.04);
        }

        .astra-review-points svg {
          width: 18px;
          height: 18px;
          margin-top: 2px;
          flex: 0 0 auto;
          fill: none;
          stroke: rgba(255,255,255,.92);
          stroke-width: 2.2;
          opacity: .9;
        }

        .astra-slider-controls {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          margin-top: 10px;
        }

        .astra-drawer-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.55);
          backdrop-filter: blur(8px);
          z-index: 1200;
          opacity: 0;
          transition: opacity .25s var(--ease);
          pointer-events: none;
        }

        .astra-drawer-overlay.is-open {
          opacity: 1;
          pointer-events: auto;
        }

        .astra-drawer {
          position: fixed;
          top: 0;
          right: 0;
          height: 100%;
          width: min(420px, calc(100% - 46px));
          background: rgba(7,10,18,.82);
          border-left: 1px solid rgba(255,255,255,.12);
          backdrop-filter: blur(14px);
          z-index: 1300;
          transform: translateX(105%);
          transition: transform .3s var(--ease);
          display: flex;
          flex-direction: column;
        }

        .astra-drawer.is-open { transform: translateX(0); }

        .astra-drawer-head {
          padding: 16px 16px 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          border-bottom: 1px solid rgba(255,255,255,.10);
        }

        .astra-drawer-head h3 {
          margin: 0;
          font-size: 16px;
          letter-spacing: -.2px;
        }

        .astra-drawer-body {
          padding: 12px 16px;
          overflow: auto;
          flex: 1;
        }

        .astra-drawer-footer {
          padding: 12px 16px 16px;
          border-top: 1px solid rgba(255,255,255,.10);
          display: grid;
          gap: 10px;
        }

        .astra-line {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid rgba(255,255,255,.08);
        }

        .astra-line:last-child { border-bottom: 0; }

        .astra-line .thumb {
          width: 64px;
          height: 64px;
          border-radius: 16px;
          border: 1px solid rgba(255,255,255,.12);
          overflow: hidden;
          background: rgba(255,255,255,.04);
          flex: 0 0 auto;
        }

        .astra-line .thumb img { width: 100%; height: 100%; object-fit: cover; }
        .astra-line .info { flex: 1; min-width: 0; }
        .astra-line .info b {
          display: block;
          font-size: 14px;
          letter-spacing: -.1px;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .astra-line .info small { color: var(--muted); display: block; font-weight: 650; }

        .astra-line .right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 10px;
        }

        .astra-qty {
          display: inline-flex;
          align-items: center;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.04);
          overflow: hidden;
        }

        .astra-qty button {
          width: 34px;
          height: 34px;
          background: transparent;
          border: 0;
          color: var(--text);
          cursor: pointer;
          font-weight: 900;
        }

        .astra-qty button:hover { background: rgba(255,255,255,.06); }

        .astra-qty input {
          width: 40px;
          height: 34px;
          border: 0;
          background: transparent;
          color: var(--text);
          text-align: center;
          outline: none;
          font-weight: 800;
          -moz-appearance: textfield;
        }

        .astra-qty input::-webkit-outer-spin-button,
        .astra-qty input::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }

        .astra-remove {
          border: 0;
          background: transparent;
          color: rgba(255,255,255,.78);
          font-weight: 760;
          cursor: pointer;
          padding: 6px 8px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,.10);
        }

        .astra-remove:hover {
          background: rgba(255,255,255,.06);
          color: var(--text);
        }

        .astra-totals {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 10px 0 6px;
          color: var(--muted);
          font-weight: 720;
        }

        .astra-totals strong {
          color: var(--text);
          font-size: 16px;
        }

        .astra-modal {
          position: fixed;
          inset: 0;
          z-index: 1400;
          display: none;
          place-items: center;
          padding: 18px;
        }

        .astra-modal.is-open { display: grid; }

        .astra-modal-backdrop {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,.62);
          backdrop-filter: blur(8px);
        }

        .astra-modal-panel {
          position: relative;
          width: min(920px, 100%);
          border-radius: var(--radius-xl);
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(7,10,18,.88);
          backdrop-filter: blur(14px);
          box-shadow: var(--shadow);
          overflow: hidden;
        }

        .astra-modal-close {
          position: absolute;
          top: 12px;
          right: 12px;
          z-index: 3;
        }

        .astra-qv {
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          gap: 0;
        }

        .astra-qv-media {
          border-right: 1px solid rgba(255,255,255,.10);
          background:
            radial-gradient(220px 180px at 20% 10%, rgba(255,255,255,.08), transparent 60%),
            rgba(255,255,255,.02);
          padding: 16px;
        }

        .astra-qv-media img {
          width: 100%;
          height: 420px;
          object-fit: cover;
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.04);
        }

        .astra-qv-content {
          padding: 18px 18px 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .astra-qv-content h3 {
          margin: 0;
          font-size: 20px;
          letter-spacing: -.3px;
          line-height: 1.2;
        }

        .astra-qv-desc { margin: 0; color: var(--muted); }

        .astra-qv-pricing {
          display: flex;
          align-items: baseline;
          gap: 10px;
          margin: 4px 0 0;
          font-weight: 900;
        }

        .astra-qv-pricing .now { font-size: 18px; }
        .astra-qv-pricing .was { font-weight: 720; color: var(--muted2); text-decoration: line-through; }

        .astra-qv-perks {
          display: grid;
          gap: 10px;
          margin-top: 6px;
        }

        .astra-perk {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          padding: 10px 12px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.04);
          color: var(--muted);
          font-size: 13.5px;
        }

        .astra-perk svg { width: 18px; height: 18px; flex: 0 0 auto; margin-top: 2px; opacity: .95; }

        .astra-w-full { width: 100%; }

        .astra-fineprint {
          margin: 10px 0 0;
          color: var(--muted2);
          font-size: 12.5px;
        }

        .reveal {
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 0.6s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .astra-to-top {
          position: fixed;
          right: 14px;
          bottom: 16px;
          z-index: 1600;
          display: none;
        }

        .astra-to-top.is-visible { display: inline-flex; }

        @media (max-width: 980px) {
          .astra-hero__grid { grid-template-columns: 1fr; gap: 18px; }
          .astra-hero-img { height: 360px; }
          .astra-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .astra-slide { grid-template-columns: 1fr; padding: 18px; }
        }

        @media (max-width: 720px) {
          .astra-nav { display: none; }
          .astra-mobile-toggle { display: inline-flex; }
          .astra-section { padding: 56px 0; }
          .astra-grid { grid-template-columns: 1fr; }
          .astra-qv { grid-template-columns: 1fr; }
          .astra-qv-media { border-right: 0; border-bottom: 1px solid rgba(255,255,255,.10); }
          .astra-qv-media img { height: 320px; }
          .astra-chips { flex-direction: column; align-items: flex-start; }
        }

        @media (prefers-reduced-motion: reduce) {
          * { scroll-behavior: auto !important; }
          .reveal { transition: none; }
          .astra-slides { transition: none; }
          .astra-hero-img { animation: none; }
        }
      `}</style>

      <div className="astra-progress" aria-hidden="true">
        <div id="progressInner"></div>
      </div>
      <div className="astra-noise" aria-hidden="true"></div>

      {/* Header */}
      <header className={`astra-header ${isHeaderScrolled ? 'is-scrolled' : ''}`} id="header">
        <div className="astra-container astra-header__inner">
          <a className="astra-brand" href="#top">
            <span className="astra-brand__mark">
              <svg viewBox="0 0 24 24">
                <path d="M7 18 12 4l5 14h-2l-1-3H10l-1 3z" fill="rgba(255,255,255,.92)"></path>
              </svg>
            </span>
            <span className="astra-brand__name">
              <span>Astra</span>
              <small>Premium essentials</small>
            </span>
          </a>

          <nav className="astra-nav">
            <a onClick={() => scrollToSection('bestsellers')}>Bestsellers</a>
            <a onClick={() => scrollToSection('why')}>Why Astra</a>
            <a onClick={() => scrollToSection('reviews')}>Reviews</a>
            <a onClick={() => scrollToSection('faq')}>FAQ</a>
            <a onClick={() => scrollToSection('newsletter')}>10% Off</a>
          </nav>

          <div className="astra-header__actions">
            <button
              className="astra-icon-btn"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open cart"
            >
              <ShoppingCart size={18} />
              {cartQty > 0 && <span className="astra-badge">{cartQty}</span>}
            </button>

            <button
              className={`astra-btn astra-btn-sm astra-btn-ghost astra-mobile-toggle`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-expanded={isMobileMenuOpen}
            >
              <Menu size={18} />
              Menu
            </button>

            <a className="astra-btn astra-btn-sm astra-btn-primary" onClick={() => scrollToSection('bestsellers')} style={{ cursor: 'pointer' }}>
              Shop now
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14"></path>
                <path d="M12 5l7 7-7 7"></path>
              </svg>
            </a>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="astra-mobile-menu is-open">
            <div className="astra-container astra-mobile-menu__inner">
              <a onClick={() => scrollToSection('bestsellers')}>Bestsellers</a>
              <a onClick={() => scrollToSection('why')}>Why Astra</a>
              <a onClick={() => scrollToSection('reviews')}>Reviews</a>
              <a onClick={() => scrollToSection('faq')}>FAQ</a>
              <a onClick={() => scrollToSection('newsletter')}>Get 10% off</a>
            </div>
          </div>
        )}
      </header>

      <main id="main">
        {/* Hero Section */}
        <section className="astra-hero" id="top">
          <div className="astra-container astra-hero__grid">
            <RevealElement id="hero-copy">
              <p className="astra-eyebrow">
                <span className="astra-spark">
                  <svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z"></path>
                  </svg>
                </span>
                New drops weekly • Ships in 24 hours
              </p>

              <h1>
                Make everyday feel <span className="astra-gradient-text">premium</span>.
              </h1>
              <p className="astra-lead">
                A clean, high-converting landing page for your Shopify store: bestsellers, social proof, FAQ, and a cart drawer—ready to customize for your brand.
              </p>

              <div className="astra-hero__ctas">
                <button
                  className="astra-btn astra-btn-lg astra-btn-primary"
                  onClick={() => scrollToSection('bestsellers')}
                >
                  Shop bestsellers
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h12"></path>
                    <path d="M13 6l6 6-6 6"></path>
                  </svg>
                </button>
                <button
                  className="astra-btn astra-btn-lg astra-btn-ghost"
                  onClick={() => setIsVideoOpen(true)}
                >
                  Watch 30s demo
                  <Play size={18} />
                </button>
              </div>
            </RevealElement>

            <RevealElement id="hero-media">
              <div className="astra-hero-card">
                <img
                  className="astra-hero-img"
                  loading="eager"
                  alt="Lifestyle product"
                  src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1600&q=80"
                />
              </div>
            </RevealElement>
          </div>
        </section>

        {/* Bestsellers */}
        <section className="astra-section" id="bestsellers">
          <div className="astra-container">
            <div className="astra-section-head">
              <RevealElement id="bestsellers-head">
                <h2>Bestsellers</h2>
                <p>Swap in your real Shopify products. The filter, quick view, and cart drawer work out of the box.</p>
              </RevealElement>

              <div className="astra-chips" role="group">
                {['all', 'new', 'bundle', 'gift'].map((f) => (
                  <button
                    key={f}
                    className={`astra-chip-btn reveal ${filter === f ? 'active' : ''}`}
                    onClick={() => setFilter(f)}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="astra-grid">
              {filteredProducts.map((product, idx) => {
                const pillClass = product.tag === 'new' ? 'new' : product.tag === 'bundle' ? 'bundle' : 'gift';
                return (
                  <RevealElement
                    key={product.id}
                    id={`product-${product.id}`}
                    className="astra-card astra-product-card"
                    style={{ transitionDelay: `${Math.min(idx, 8) * 45}ms` }}
                  >
                    <button
                      className="astra-product-media"
                      onClick={() => setQuickViewProduct(product)}
                      type="button"
                    >
                      <img loading="lazy" src={product.image} alt={product.title} />
                      <span className={`astra-pill ${pillClass}`}>{product.badge}</span>
                    </button>
                    <div className="astra-product-body">
                      <h3 className="astra-product-title">{product.title}</h3>
                      <p className="astra-product-sub">{product.subtitle}</p>

                      <div className="astra-price-row">
                        <div className="astra-price">
                          <span className="now">{money(product.price)}</span>
                          {product.compareAt > product.price && (
                            <span className="was">{money(product.compareAt)}</span>
                          )}
                        </div>
                        <span className="astra-rating">
                          <svg viewBox="0 0 24 24">
                            <path d="M12 2l2.7 6.2L21.5 9l-5 4.1 1.5 6.7L12 16.8 6 19.8l1.5-6.7-5-4.1 6.8-.8L12 2z" fill="rgba(255,255,255,.92)"></path>
                          </svg>
                          {product.rating.toFixed(1)}
                        </span>
                      </div>

                      <div className="astra-product-actions">
                        <button
                          className="astra-btn astra-btn-sm astra-btn-primary"
                          onClick={() => {
                            addToCart(product.id, 1);
                            setIsCartOpen(true);
                          }}
                        >
                          Add to cart
                        </button>
                        <button
                          className="astra-btn astra-btn-sm astra-btn-ghost"
                          onClick={() => setQuickViewProduct(product)}
                        >
                          Quick view
                        </button>
                      </div>
                    </div>
                  </RevealElement>
                );
              })}
            </div>
          </div>
        </section>

        {/* Reviews */}
        <section className="astra-section" id="reviews">
          <div className="astra-container">
            <div className="astra-section-head">
              <RevealElement id="reviews-head">
                <h2>Loved by customers</h2>
                <p>Use a handful of punchy testimonials. Keep them scannable and believable.</p>
              </RevealElement>

              <div className="astra-slider-controls">
                <button
                  className="astra-icon-btn"
                  onClick={() => {
                    stopAutoplay();
                    setCurrentReview((prev) => (prev - 1 + testimonials.length) % testimonials.length);
                    startAutoplay();
                  }}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  className="astra-icon-btn"
                  onClick={() => {
                    stopAutoplay();
                    setCurrentReview((prev) => (prev + 1) % testimonials.length);
                    startAutoplay();
                  }}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <RevealElement id="reviews-slider" className="astra-slider">
              <div
                className="astra-slides"
                style={{
                  transform: `translateX(${-currentReview * 100}%)`,
                }}
                onMouseEnter={stopAutoplay}
                onMouseLeave={startAutoplay}
              >
                {testimonials.map((t, idx) => (
                  <div key={idx} className="astra-slide">
                    <div>
                      <p className="astra-quote" dangerouslySetInnerHTML={{ __html: `"${t.quote}"` }} />
                      <div className="astra-review-meta">
                        <div className="astra-avatar">{t.initial}</div>
                        <div>
                          <div style={{ fontWeight: 850, color: 'rgba(255,255,255,.90)' }}>{t.name}</div>
                          <div>{t.meta}</div>
                        </div>
                      </div>
                    </div>
                    <div className="astra-review-card">
                      <h4>What stood out</h4>
                      <ul className="astra-review-points">
                        {t.points.map((p, i) => (
                          <li key={i}>
                            <svg viewBox="0 0 24 24">
                              <path d="M20 6 9 17l-5-5"></path>
                            </svg>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </RevealElement>
          </div>
        </section>
      </main>

      {/* Cart Drawer */}
      <div
        className={`astra-drawer-overlay ${isCartOpen ? 'is-open' : ''}`}
        onClick={() => setIsCartOpen(false)}
      />
      <aside className={`astra-drawer ${isCartOpen ? 'is-open' : ''}`}>
        <div className="astra-drawer-head">
          <h3>Your cart</h3>
          <button className="astra-icon-btn" onClick={() => setIsCartOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="astra-drawer-body">
          {Object.keys(cartItems).length === 0 ? (
            <div style={{ padding: '18px 0', color: 'var(--muted)' }}>
              Your cart is empty. Add a bestseller to get started.
            </div>
          ) : (
            Object.entries(cartItems).map(([id, qty]) => {
              const p = products.find((x) => x.id === id);
              if (!p || qty <= 0) return null;
              const lineTotal = p.price * qty;

              return (
                <div key={id} className="astra-line">
                  <div className="astra-line__thumb">
                    <div className="astra-line__thumb" style={{ width: 64, height: 64, borderRadius: 16 }}>
                      <img src={p.image} alt={p.title} />
                    </div>
                  </div>
                  <div className="astra-line__info">
                    <b>{p.title}</b>
                    <small>{money(p.price)} each</small>
                  </div>
                  <div className="astra-line__right">
                    <div className="astra-qty">
                      <button onClick={() => setCartQty(id, qty - 1)}>−</button>
                      <input type="number" min="1" value={qty} onChange={(e) => setCartQty(id, e.target.value)} />
                      <button onClick={() => setCartQty(id, qty + 1)}>+</button>
                    </div>
                    <button className="astra-remove" onClick={() => removeFromCart(id)}>
                      Remove
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="astra-drawer-footer">
          <div className="astra-totals">
            <span>Subtotal</span>
            <strong>{money(cartSubtotal)}</strong>
          </div>
          <button className="astra-btn astra-btn-primary astra-w-full">Checkout</button>
          <button
            className="astra-btn astra-btn-ghost astra-w-full"
            onClick={() => setIsCartOpen(false)}
          >
            Continue shopping
          </button>
          <p className="astra-fineprint">Taxes and shipping calculated at checkout.</p>
        </div>
      </aside>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="astra-modal is-open">
          <div className="astra-modal-backdrop" onClick={() => setQuickViewProduct(null)} />
          <div className="astra-modal-panel">
            <button
              className="astra-icon-btn astra-modal-close"
              onClick={() => setQuickViewProduct(null)}
            >
              <X size={18} />
            </button>

            <div className="astra-qv">
              <div className="astra-qv-media">
                <img src={quickViewProduct.image} alt={quickViewProduct.title} />
              </div>
              <div className="astra-qv-content">
                <h3>{quickViewProduct.title}</h3>
                <p className="astra-qv-desc">{quickViewProduct.description}</p>

                <div className="astra-qv-pricing">
                  <span className="now">{money(quickViewProduct.price)}</span>
                  {quickViewProduct.compareAt > quickViewProduct.price && (
                    <span className="was">{money(quickViewProduct.compareAt)}</span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <span style={{ color: 'var(--muted)', fontWeight: 720 }}>Quantity</span>
                  <div className="astra-qty">
                    <button onClick={() => setQvQty(Math.max(1, qvQty - 1))}>−</button>
                    <input
                      type="number"
                      min="1"
                      value={qvQty}
                      onChange={(e) => setQvQty(Math.max(1, parseInt(e.target.value) || 1))}
                    />
                    <button onClick={() => setQvQty(qvQty + 1)}>+</button>
                  </div>
                </div>

                <button
                  className="astra-btn astra-btn-primary astra-w-full"
                  onClick={() => {
                    addToCart(quickViewProduct.id, qvQty);
                    setQuickViewProduct(null);
                    setIsCartOpen(true);
                    setQvQty(1);
                  }}
                >
                  Add to cart
                </button>
                <button className="astra-btn astra-btn-ghost astra-w-full" onClick={() => setQuickViewProduct(null)}>
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {isVideoOpen && (
        <div className="astra-modal is-open">
          <div className="astra-modal-backdrop" onClick={() => setIsVideoOpen(false)} />
          <div className="astra-modal-panel">
            <button className="astra-icon-btn astra-modal-close" onClick={() => setIsVideoOpen(false)}>
              <X size={18} />
            </button>
            <div style={{ padding: 16, background: 'rgba(255,255,255,.02)' }}>
              <video
                style={{
                  width: '100%',
                  borderRadius: 20,
                  border: '1px solid rgba(255,255,255,.12)',
                  background: 'rgba(0,0,0,.4)',
                  aspectRatio: '16 / 9',
                }}
                controls
                autoPlay
              >
                <source src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </div>
      )}

      {/* Back to Top */}
      <button
        className={`astra-icon-btn astra-to-top ${scrollY > 700 ? 'is-visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5"></path>
          <path d="M5 12l7-7 7 7"></path>
        </svg>
      </button>
    </div>
  );
};

export default AstraLanding;
