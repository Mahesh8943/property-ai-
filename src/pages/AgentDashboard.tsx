import { useState, useEffect } from 'react';
import { Bot, Search, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';

const AREAS = [
  // PCMC Areas
  'Pimpri', 'Chinchwad', 'Nigdi', 'Pradhikaran', 'Akurdi', 'Ravet', 'Kiwale', 'Punawale', 'Tathawade', 'Thergaon', 'Wakad', 'Hinjewadi', 'Rahatani', 'Pimple Saudagar', 'Pimple Nilakh', 'Pimple Gurav', 'Kalewadi', 'Sangvi', 'Old Sangvi', 'New Sangvi', 'Dapodi', 'Kasarwadi', 'Bhosari', 'Moshi', 'Chikhali', 'Talawade', 'Charholi', 'Dudulgaon', 'Spine Road', 'Gahunje', 'Dehu Road', 'Talegaon Dabhade',
  // West Pune
  'Baner', 'Balewadi', 'Aundh', 'Pashan', 'Sus', 'Mahalunge', 'Bavdhan', 'Kothrud', 'Warje', 'Warje Malwadi', 'Karve Nagar', 'Erandwane', 'Shivajinagar', 'Model Colony', 'Deccan', 'JM Road', 'FC Road', 'Chandani Chowk', 'Bhugaon', 'Bhukum', 'Pirangut', 'Paud Road',
  // East Pune
  'Kharadi', 'Viman Nagar', 'Wagholi', 'Hadapsar', 'Magarpatta', 'Keshav Nagar', 'Mundhwa', 'Wadgaon Sheri', 'Yerawada', 'Dhanori', 'Lohegaon', 'Vishrantwadi', 'Tingre Nagar', 'Kalyani Nagar', 'Koregaon Park', 'Ramwadi', 'Phursungi', 'Manjri', 'Manjri Budruk', 'Manjri Khurd', 'Shewalewadi', 'Fursungi',
  // South Pune
  'Kondhwa', 'Kondhwa Budruk', 'Kondhwa Khurd', 'Undri', 'Pisoli', 'Katraj', 'Ambegaon Budruk', 'Ambegaon Pathar', 'Dhankawadi', 'Bibwewadi', 'Sahakar Nagar', 'Padmavati', 'Parvati', 'Market Yard', 'Gultekdi', 'Balaji Nagar',
  // Central Pune / Old City
  'Camp', 'Swargate', 'Sadashiv Peth', 'Narayan Peth', 'Rasta Peth', 'Kasba Peth', 'Nana Peth', 'Somwar Peth', 'Mangalwar Peth', 'Shaniwar Peth', 'Budhwar Peth', 'Ganesh Peth', 'Ghorpade Peth',
  // Developing Investment Areas
  'Mahalunge Hinjewadi', 'Lavale', 'Nande', 'Urawade', 'Somatane', 'Shirgaon', 'Kanhe', 'Chakan', 'Alndi', 'Markal'
].sort();

const BHK_OPTIONS = ['Any', '1 BHK', '2 BHK', '2.5 BHK', '3 BHK', '3.5 BHK', '4 BHK', '5 BHK', 'Plots', 'Commercial Shops', 'Offices', 'Villas', 'Row House', 'Bungalow', 'N.A Plot', 'Farmhouses'];

export default function AgentDashboard() {
  const [selectedArea, setSelectedArea] = useState(AREAS[0]);
  const [selectedBhk, setSelectedBhk] = useState(BHK_OPTIONS[0]);
  const [selectedBudget, setSelectedBudget] = useState('');
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, areas: {} as Record<string, number> });
  const [pendingListings, setPendingListings] = useState<any[]>([]);
  const [selectedListings, setSelectedListings] = useState<number[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/properties?area=All&status=All&property_type=All');
      const data = await res.json();
      
      const areaCounts: Record<string, number> = {};
      data.forEach((p: any) => {
        areaCounts[p.area] = (areaCounts[p.area] || 0) + 1;
      });

      setStats({
        total: data.length,
        areas: areaCounts
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const triggerAgent = async () => {
    setLoading(true);
    const newLog = {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      area: selectedArea,
      status: 'running',
      message: `Agent started deep searching for new builder projects in ${selectedArea}...`
    };
    setLogs(prev => [newLog, ...prev]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const bhkInstruction = selectedBhk !== 'Any' ? `CRITICAL: All properties MUST be exactly ${selectedBhk}.` : '';
      const budgetInstruction = selectedBudget.trim() !== '' ? `CRITICAL: The pricing MUST be strictly around ${selectedBudget}.` : 'Provide realistic pricing in INR (e.g., "₹85 Lakhs", "₹1.2 Crores").';

      const prompt = `You are an AI Real Estate Agent. Perform deep web research to find 4 REAL, CURRENT New Builder Projects in the exact "${selectedArea}" area of Pune/PCMC, India. 
      CRITICAL: You MUST ONLY find New projects listed by builders. Do NOT include any Resale Flats or properties listed by owners.
      You MUST use Google Search to find actual properties currently on the market. Do NOT make up fake properties.
      ${bhkInstruction}
      ${budgetInstruction}
      Find all details of every project available in the exact locality.
      CRITICAL: You MUST find their real sales team contact number and sourcing manager contact number. Provide original contact details only. Deep search everything.
      Write highly detailed, engaging, and persuasive property descriptions based on the real data you found. Highlight actual Unique Selling Points (USPs) of the real project. Mention real local amenities nearby.
      Provide the real pricing in INR (e.g., "₹85 Lakhs", "₹1.2 Crores").
      Generate an SEO title for each property. The seo_title MUST include the project name, the area, and key features like the property type (e.g., "1 BHK", "Villa"). For example: "Luxury 3 BHK at Kohinoor Sapphire, Tathawade".
      Generate a comma-separated list of SEO keywords for each property.
      For the image_url, generate a descriptive keyword that can be used with Unsplash (e.g., "modern apartment building", "luxury condo interior").
      Include the real city (Pune or PCMC), locality, sub-locality, pincode, and property type (e.g., 1 BHK, 2 BHK, 2.5 BHK, 3 BHK, 3.5 BHK, 4 BHK, 5 BHK, Plots, Commercial Shops, Offices, Villas, Row House, Bungalow, N.A Plot, Farmhouses).
      
      CRITICAL: You MUST return the response ONLY as a valid JSON array of objects. Do not include any markdown formatting, explanations, or other text.
      Each object MUST have these exact keys:
      - name (string)
      - description (string)
      - city (string)
      - locality (string)
      - sub_locality (string)
      - pincode (string)
      - property_type (string)
      - price (string)
      - contact_name (string) (This should be the Sales Team or Sourcing Manager name/title)
      - contact_phone (string) (This should be the Sales Team or Sourcing Manager contact number)
      - status (string) (e.g., Under Construction, Ready to Move, New Launch)
      - builder (string) (Name of the builder)
      - seo_title (string)
      - seo_keywords (string)
      - image_keyword (string)
      - listing_by (string) (MUST be exactly "Builder")
      - units_available (string)
      - website (string) (The original project website URL, if available, otherwise empty string)`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      let text = response.text || '[]';
      const match = text.match(/\[[\s\S]*\]/);
      if (match) {
        text = match[0];
      } else {
        text = '[]';
      }
      const listings = JSON.parse(text);

      setPendingListings(listings);
      setSelectedListings(listings.map((_: any, i: number) => i));

      setLogs(prev => prev.map(log => 
        log.id === newLog.id 
          ? { ...log, status: 'success', message: `Found ${listings.length} properties. Please review and select which ones to publish.` }
          : log
      ));
    } catch (error: any) {
      setLogs(prev => prev.map(log => 
        log.id === newLog.id 
          ? { ...log, status: 'error', message: `Error: ${error.message}` }
          : log
      ));
    } finally {
      setLoading(false);
    }
  };

  const handlePublishListings = async () => {
    if (selectedListings.length === 0) return;
    setLoading(true);
    
    const newLog = {
      id: Date.now(),
      area: selectedArea,
      time: new Date().toLocaleTimeString(),
      status: 'running',
      message: `Publishing ${selectedListings.length} selected properties to website...`
    };
    setLogs(prev => [newLog, ...prev]);

    try {
      const listingsToSave = pendingListings.filter((_, i) => selectedListings.includes(i));
      const res = await fetch('/api/agent/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ area: selectedArea, listings: listingsToSave })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setLogs(prev => prev.map(log => 
          log.id === newLog.id 
            ? { ...log, status: 'success', message: `Success: ${data.message}`, properties: data.properties }
            : log
        ));
        fetchStats();
        setPendingListings([]);
        setSelectedListings([]);
      } else {
        throw new Error(data.error || 'Failed to save properties');
      }
    } catch (error: any) {
      setLogs(prev => prev.map(log => 
        log.id === newLog.id 
          ? { ...log, status: 'error', message: `Error: ${error.message}` }
          : log
      ));
    } finally {
      setLoading(false);
    }
  };

  const handleClearProperties = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/properties', { method: 'DELETE' });
      if (res.ok) {
        fetchStats();
        setLogs(prev => [{
          id: Date.now(),
          area: 'System',
          time: new Date().toLocaleTimeString(),
          status: 'success',
          message: 'All properties cleared successfully.'
        }, ...prev]);
      } else {
        throw new Error('Failed to clear properties');
      }
    } catch (error: any) {
      console.error('Failed to clear properties:', error);
      setLogs(prev => [{
        id: Date.now(),
        area: 'System',
        time: new Date().toLocaleTimeString(),
        status: 'error',
        message: `Error: ${error.message}`
      }, ...prev]);
    } finally {
      setLoading(false);
      setShowClearConfirm(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="bg-slate-900 rounded-3xl p-8 md:p-12 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 text-slate-800 opacity-20">
          <Bot className="w-64 h-64" />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-emerald-500/20 p-3 rounded-2xl border border-emerald-500/30">
              <Bot className="h-8 w-8 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">AI Property Agent</h1>
              <p className="text-slate-400 font-medium mt-1">Automated New Builder Project Discovery & SEO Optimization</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <p className="text-slate-400 text-sm font-medium mb-1">Total Properties Listed</p>
              <div className="flex items-center justify-between">
                <p className="text-4xl font-bold text-white">{stats.total}</p>
                {stats.total > 0 && (
                  !showClearConfirm ? (
                    <button 
                      onClick={() => setShowClearConfirm(true)} 
                      disabled={loading}
                      className="text-xs bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      Clear All
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-red-400">Sure?</span>
                      <button 
                        onClick={handleClearProperties} 
                        disabled={loading}
                        className="text-xs bg-red-600 text-white hover:bg-red-700 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                      >
                        Yes
                      </button>
                      <button 
                        onClick={() => setShowClearConfirm(false)} 
                        disabled={loading}
                        className="text-xs bg-slate-700 text-slate-300 hover:bg-slate-600 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                      >
                        No
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <p className="text-slate-400 text-sm font-medium mb-1">Active Areas</p>
              <p className="text-4xl font-bold text-white">{Object.keys(stats.areas).length}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <p className="text-slate-400 text-sm font-medium mb-1">Agent Status</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="relative flex h-3 w-3">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${loading ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
                  <span className={`relative inline-flex rounded-full h-3 w-3 ${loading ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                </span>
                <span className={`font-bold ${loading ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {loading ? 'Working...' : 'Idle'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {pendingListings.length > 0 && (
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-900">Review Found Properties</h2>
            <button
              onClick={handlePublishListings}
              disabled={loading || selectedListings.length === 0}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50"
            >
              {loading ? 'Publishing...' : `Publish ${selectedListings.length} Properties`}
            </button>
          </div>
          <div className="space-y-4">
            {pendingListings.map((listing, index) => (
              <div key={index} className={`border rounded-xl p-4 flex gap-4 transition-colors ${selectedListings.includes(index) ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200 bg-white'}`}>
                <div className="pt-1">
                  <input 
                    type="checkbox" 
                    checked={selectedListings.includes(index)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedListings(prev => [...prev, index]);
                      } else {
                        setSelectedListings(prev => prev.filter(i => i !== index));
                      }
                    }}
                    className="w-5 h-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-slate-900 text-lg">{listing.name}</h3>
                      <p className="text-slate-500 text-sm">{listing.locality}, {listing.city}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-600">{listing.price}</div>
                      <div className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full inline-block mt-1">{listing.property_type}</div>
                    </div>
                  </div>
                  <p className="text-slate-600 text-sm mt-3 line-clamp-2">{listing.description}</p>
                  <div className="mt-3 flex gap-4 text-sm text-slate-500 bg-slate-50 p-3 rounded-lg flex-wrap">
                    <div><span className="font-medium text-slate-700">Contact:</span> {listing.contact_name}</div>
                    <div><span className="font-medium text-slate-700">Phone:</span> {listing.contact_phone}</div>
                    <div><span className="font-medium text-slate-700">By:</span> {listing.listing_by}</div>
                    {listing.website && (
                      <div className="w-full mt-1">
                        <span className="font-medium text-slate-700">Website:</span>{' '}
                        <a href={listing.website} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline break-all">
                          {listing.website}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Trigger Agent</h2>
            <p className="text-sm text-slate-500 mb-6">
              Select an area in Pune to command the AI agent to deep search for new builder projects, find sales team contacts, generate SEO descriptions, and list them automatically.
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Target Area</label>
                <select 
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  disabled={loading}
                >
                  {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Property Type</label>
                <select 
                  value={selectedBhk}
                  onChange={(e) => setSelectedBhk(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  disabled={loading}
                >
                  {BHK_OPTIONS.map(bhk => <option key={bhk} value={bhk}>{bhk}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Budget (Optional)</label>
                <input 
                  type="text"
                  value={selectedBudget}
                  onChange={(e) => setSelectedBudget(e.target.value)}
                  placeholder="e.g., 60-80 Lakhs, Under 1.5 Cr"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  disabled={loading}
                />
              </div>
              
              <button
                onClick={triggerAgent}
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Agent is Searching...
                  </>
                ) : (
                  <>
                    <Search className="h-5 w-5" />
                    Find Properties
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Area Coverage</h2>
            <div className="space-y-3">
              {AREAS.map(area => (
                <div key={area} className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{area}</span>
                  <span className="font-medium bg-slate-100 px-2 py-1 rounded-md text-slate-700">
                    {stats.areas[area] || 0} listings
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 h-full flex flex-col">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Agent Activity Log</h2>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto max-h-[600px] space-y-4 bg-slate-50/50">
              {logs.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <Bot className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>No activity yet. Trigger the agent to start searching.</p>
                </div>
              ) : (
                logs.map(log => (
                  <div key={log.id} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {log.status === 'running' && <Loader2 className="h-5 w-5 text-amber-500 animate-spin" />}
                        {log.status === 'success' && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                        {log.status === 'error' && <AlertCircle className="h-5 w-5 text-red-500" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-bold text-slate-900">{log.area} Search</span>
                          <span className="text-xs text-slate-400 font-mono">{log.time}</span>
                        </div>
                        <p className={`text-sm ${log.status === 'error' ? 'text-red-600' : 'text-slate-600'}`}>
                          {log.message}
                        </p>
                        
                        {log.properties && (
                          <div className="mt-3 space-y-2">
                            {log.properties.map((p: any, i: number) => (
                              <div key={i} className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-sm">
                                <p className="font-bold text-slate-800">{p.name}</p>
                                <p className="text-slate-500 text-xs mt-1 line-clamp-1">{p.seo_title}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
