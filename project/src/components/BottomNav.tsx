import { Book, BookOpen, Heart, Grid3X3, BookMarked, Clock } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const BottomNav = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;
  const activeColor = "text-teal-500";

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-primary/90 backdrop-blur-md border-t border-white/20 z-50">
      <div className="max-w-screen-xl mx-auto">
        <div className="grid grid-cols-6 gap-1 px-2 py-2">
          <Link 
            to="/" 
            className={`nav-item ${isActive("/") ? "active" : ""} flex flex-col items-center justify-center`}
          >
            <BookOpen className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive("/") ? activeColor : "text-gray-300"}`} />
            <span className={`text-[10px] sm:text-xs mt-1 ${isActive("/") ? activeColor : "text-gray-300"} font-medium truncate`}>القرآن</span>
          </Link>
          
          <Link 
            to="/hadith" 
            className={`nav-item ${isActive("/hadith") ? "active" : ""} flex flex-col items-center justify-center`}
          >
            <Book className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive("/hadith") ? activeColor : "text-gray-300"}`} />
            <span className={`text-[10px] sm:text-xs mt-1 ${isActive("/hadith") ? activeColor : "text-gray-300"} font-medium truncate`}>الأحاديث</span>
          </Link>
          
          <Link 
            to="/prayer" 
            className={`nav-item ${isActive("/prayer") ? "active" : ""} flex flex-col items-center justify-center`}
          >
            <Clock className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive("/prayer") ? activeColor : "text-gray-300"}`} />
            <span className={`text-[10px] sm:text-xs mt-1 ${isActive("/prayer") ? activeColor : "text-gray-300"} font-medium truncate`}>الصلاة</span>
          </Link>
          
          <Link 
            to="/dua" 
            className={`nav-item ${isActive("/dua") ? "active" : ""} flex flex-col items-center justify-center`}
          >
            <Heart className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive("/dua") ? activeColor : "text-gray-300"}`} />
            <span className={`text-[10px] sm:text-xs mt-1 ${isActive("/dua") ? activeColor : "text-gray-300"} font-medium truncate`}>الأدعية</span>
          </Link>
          
          <Link 
            to="/dhikr" 
            className={`nav-item ${isActive("/dhikr") ? "active" : ""} flex flex-col items-center justify-center`}
          >
            <Grid3X3 className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive("/dhikr") ? activeColor : "text-gray-300"}`} />
            <span className={`text-[10px] sm:text-xs mt-1 ${isActive("/dhikr") ? activeColor : "text-gray-300"} font-medium truncate`}>المسبحة</span>
          </Link>
          
          <Link 
            to="/tasks" 
            className={`nav-item ${isActive("/tasks") ? "active" : ""} flex flex-col items-center justify-center`}
          >
            <BookMarked className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive("/tasks") ? activeColor : "text-gray-300"}`} />
            <span className={`text-[10px] sm:text-xs mt-1 ${isActive("/tasks") ? activeColor : "text-gray-300"} font-medium truncate`}>المهام</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
