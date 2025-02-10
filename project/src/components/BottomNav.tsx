import { Book, BookOpen, Heart, Grid3X3, BookMarked, Clock } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const BottomNav = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  // تعريف اللون المميز هنا (يمكنك تغييره)
  const activeColor = "text-teal-500"; // لون أزرق فاتح مميز

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-primary/90 backdrop-blur-md border-t border-white/20 z-50">
      <div className="flex justify-around items-center p-3 h-16">
        <Link to="/" className={`nav-item ${isActive("/") ? "active" : ""} flex flex-col items-center justify-center`}>
          <BookOpen className={`w-6 h-6 ${isActive("/") ? activeColor : "text-gray-300"}`} /> {/* استخدام اللون المميز */}
          <span className={`text-xs mt-1 ${isActive("/") ? activeColor : "text-gray-300"} font-medium`}>القرآن</span> {/* استخدام اللون المميز */}
        </Link>
        <Link to="/hadith" className={`nav-item ${isActive("/hadith") ? "active" : ""} flex flex-col items-center justify-center`}>
          <Book className={`w-6 h-6 ${isActive("/hadith") ? activeColor : "text-gray-300"}`} /> {/* استخدام اللون المميز */}
          <span className={`text-xs mt-1 ${isActive("/hadith") ? activeColor : "text-gray-300"} font-medium`}>الأحاديث</span> {/* استخدام اللون المميز */}
        </Link>
        <Link to="/prayer" className={`nav-item ${isActive("/prayer") ? "active" : ""} flex flex-col items-center justify-center`}>
          <Clock className={`w-6 h-6 ${isActive("/prayer") ? activeColor : "text-gray-300"}`} /> {/* استخدام اللون المميز */}
          <span className={`text-xs mt-1 ${isActive("/prayer") ? activeColor : "text-gray-300"} font-medium`}>الصلاة</span> {/* استخدام اللون المميز */}
        </Link>
        <Link to="/dua" className={`nav-item ${isActive("/dua") ? "active" : ""} flex flex-col items-center justify-center`}>
          <Heart className={`w-6 h-6 ${isActive("/dua") ? activeColor : "text-gray-300"}`} /> {/* استخدام اللون المميز */}
          <span className={`text-xs mt-1 ${isActive("/dua") ? activeColor : "text-gray-300"} font-medium`}>الأدعية</span> {/* استخدام اللون المميز */}
        </Link>
        <Link to="/dhikr" className={`nav-item ${isActive("/dhikr") ? "active" : ""} flex flex-col items-center justify-center`}>
          <Grid3X3 className={`w-6 h-6 ${isActive("/dhikr") ? activeColor : "text-gray-300"}`} /> {/* استخدام اللون المميز */}
          <span className={`text-xs mt-1 ${isActive("/dhikr") ? activeColor : "text-gray-300"} font-medium`}>المسبحة</span> {/* استخدام اللون المميز */}
        </Link>
        <Link to="/tasks" className={`nav-item ${isActive("/tasks") ? "active" : ""} flex flex-col items-center justify-center`}>
          <BookMarked className={`w-6 h-6 ${isActive("/tasks") ? activeColor : "text-gray-300"}`} /> {/* استخدام اللون المميز */}
          <span className={`text-xs mt-1 ${isActive("/tasks") ? activeColor : "text-gray-300"} font-medium`}>المهام</span> {/* استخدام اللون المميز */}
        </Link>
      </div>
    </nav>
  );
};

export default BottomNav;
