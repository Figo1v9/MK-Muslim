
import { Book, BookOpen, Heart, Grid3X3, BookMarked } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const BottomNav = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-primary/80 backdrop-blur-lg border-t border-white/10">
      <div className="flex justify-around items-center p-2">
        <Link to="/" className={`nav-item ${isActive("/") ? "active" : ""}`}>
          <BookOpen className="w-6 h-6" />
          <span className="text-xs mt-1">القرآن الكريم</span>
        </Link>
        <Link to="/hadith" className={`nav-item ${isActive("/hadith") ? "active" : ""}`}>
          <Book className="w-6 h-6" />
          <span className="text-xs mt-1">الأحاديث</span>
        </Link>
        <Link to="/dua" className={`nav-item ${isActive("/dua") ? "active" : ""}`}>
          <Heart className="w-6 h-6" />
          <span className="text-xs mt-1">الأدعية</span>
        </Link>
        <Link to="/dhikr" className={`nav-item ${isActive("/dhikr") ? "active" : ""}`}>
          <Grid3X3 className="w-6 h-6" />
          <span className="text-xs mt-1">المسبحة</span>
        </Link>
        <Link to="/tasks" className={`nav-item ${isActive("/tasks") ? "active" : ""}`}>
          <BookMarked className="w-6 h-6" />
          <span className="text-xs mt-1">المهام</span>
        </Link>
      </div>
    </nav>
  );
};

export default BottomNav;
