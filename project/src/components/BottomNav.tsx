import { Book, BookOpen, Heart, Grid3X3, BookMarked, Clock } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { memo } from "react";

const navItems = [
  { path: "/", icon: BookOpen, label: "القرآن" },
  { path: "/hadith", icon: Book, label: "الأحاديث" },
  { path: "/prayer", icon: Clock, label: "الصلاة" },
  { path: "/dua", icon: Heart, label: "الأدعية" },
  { path: "/dhikr", icon: Grid3X3, label: "المسبحة" },
  { path: "/tasks", icon: BookMarked, label: "المهام" },
];

const styles = {
  nav: {
    position: 'fixed' as const,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    background: 'linear-gradient(180deg, rgba(5, 27, 17, 0.95) 0%, rgba(3, 15, 10, 0.98) 100%)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderTop: '1px solid rgba(16, 185, 129, 0.15)',
    paddingBottom: 'env(safe-area-inset-bottom)',
    paddingLeft: 'env(safe-area-inset-left)',
    paddingRight: 'env(safe-area-inset-right)',
  },
  container: {
    width: '100%',
    maxWidth: '600px',
    margin: '0 auto',
    padding: '8px 12px 6px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: `repeat(${navItems.length}, 1fr)`,
    gap: '4px',
  },
  navItem: (active: boolean) => ({
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px 4px 6px',
    borderRadius: '14px',
    background: active
      ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(6, 95, 70, 0.2) 100%)'
      : 'transparent',
    border: active
      ? '1px solid rgba(16, 185, 129, 0.3)'
      : '1px solid transparent',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    textDecoration: 'none',
    position: 'relative' as const,
    overflow: 'hidden',
  }),
  iconWrapper: (active: boolean) => ({
    width: '36px',
    height: '36px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: active
      ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
      : 'rgba(255, 255, 255, 0.05)',
    boxShadow: active
      ? '0 4px 15px rgba(16, 185, 129, 0.4), 0 0 20px rgba(16, 185, 129, 0.2)'
      : 'none',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    transform: active ? 'scale(1.05)' : 'scale(1)',
  }),
  icon: (active: boolean) => ({
    width: '18px',
    height: '18px',
    color: active ? 'white' : 'rgba(255, 255, 255, 0.5)',
    transition: 'all 0.3s ease',
  }),
  label: (active: boolean) => ({
    fontSize: '10px',
    fontWeight: active ? '600' : '500',
    color: active ? '#10b981' : 'rgba(255, 255, 255, 0.5)',
    marginTop: '4px',
    textAlign: 'center' as const,
    transition: 'all 0.3s ease',
    whiteSpace: 'nowrap' as const,
  }),
  activeIndicator: {
    position: 'absolute' as const,
    bottom: '2px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '20px',
    height: '3px',
    borderRadius: '2px',
    background: 'linear-gradient(90deg, #10b981, #34d399)',
    boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)',
  },
  ripple: {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '100%',
    height: '100%',
    borderRadius: '14px',
    background: 'radial-gradient(circle, rgba(16, 185, 129, 0.3) 0%, transparent 70%)',
    opacity: 0,
    animation: 'ripple 0.6s ease-out',
  },
};

const BottomNav = memo(() => {
  const location = useLocation();
  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/" || location.pathname === "/quran";
    }
    return location.pathname === path;
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <div style={styles.grid}>
          {navItems.map(({ path, icon: Icon, label }) => {
            const active = isActive(path);
            return (
              <Link
                key={path}
                to={path}
                style={styles.navItem(active)}
              >
                <div style={styles.iconWrapper(active)}>
                  <Icon style={styles.icon(active)} />
                </div>
                <span style={styles.label(active)}>{label}</span>
                {active && <div style={styles.activeIndicator} />}
              </Link>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes ripple {
          0% { transform: translate(-50%, -50%) scale(0.8); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
        }
        
        nav a:active {
          transform: scale(0.95);
        }
        
        nav a:hover .icon-wrapper {
          transform: translateY(-2px);
        }
      `}</style>
    </nav>
  );
});

BottomNav.displayName = 'BottomNav';

export default BottomNav;
