import { Link } from 'react-router-dom';
import { Building2, Bot } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2 text-emerald-600">
              <Building2 className="h-8 w-8" />
              <span className="font-bold text-xl tracking-tight">PuneBuilderHomes</span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-slate-600 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-medium">
              Properties
            </Link>
            <Link to="/agent" className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              <Bot className="h-4 w-4" />
              AI Agent Dashboard
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
