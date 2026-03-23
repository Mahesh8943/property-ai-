import { useState, useEffect } from 'react';
import PropertyCard, { Property } from '../components/PropertyCard';
import { Search, MapPin, Building, Filter } from 'lucide-react';

const AREAS = [
  'All',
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
].sort((a, b) => a === 'All' ? -1 : b === 'All' ? 1 : a.localeCompare(b));

const STATUSES = ['All', 'Ready to Move', 'Under Construction', 'Available Soon'];
const PROPERTY_TYPES = ['All', '1 BHK', '2 BHK', '3 BHK', '4 BHK', '5 BHK', 'Row House', 'Villa', 'Plots', 'NA Plots', 'Farmhouse Plots'];

export default function Home() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [area, setArea] = useState('All');
  const [status, setStatus] = useState('All');
  const [propertyType, setPropertyType] = useState('All');

  useEffect(() => {
    fetchProperties();
  }, [area, status, propertyType]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/properties?area=${area}&status=${status}&property_type=${propertyType}`);
      const data = await res.json();
      setProperties(data);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-8 tracking-tight">
          Find Your Dream Home in Pune
        </h1>
        
        <div className="flex flex-col md:flex-row gap-4 max-w-5xl mx-auto bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div className="flex-1 flex items-center bg-white rounded-xl px-4 py-3 border border-slate-200 focus-within:ring-2 focus-within:ring-emerald-500 transition-all">
            <MapPin className="h-5 w-5 text-slate-400 mr-3" />
            <select 
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-slate-700 font-medium appearance-none cursor-pointer"
            >
              {AREAS.map(a => <option key={a} value={a}>{a === 'All' ? 'All Areas' : a}</option>)}
            </select>
          </div>
          
          <div className="flex-1 flex items-center bg-white rounded-xl px-4 py-3 border border-slate-200 focus-within:ring-2 focus-within:ring-emerald-500 transition-all">
            <Building className="h-5 w-5 text-slate-400 mr-3" />
            <select 
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-slate-700 font-medium appearance-none cursor-pointer"
            >
              {PROPERTY_TYPES.map(pt => <option key={pt} value={pt}>{pt === 'All' ? 'All Types' : pt}</option>)}
            </select>
          </div>

          <div className="flex-1 flex items-center bg-white rounded-xl px-4 py-3 border border-slate-200 focus-within:ring-2 focus-within:ring-emerald-500 transition-all">
            <Filter className="h-5 w-5 text-slate-400 mr-3" />
            <select 
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-slate-700 font-medium appearance-none cursor-pointer"
            >
              {STATUSES.map(s => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
            </select>
          </div>
          
          <button 
            onClick={fetchProperties}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <Search className="h-5 w-5" />
            Search
          </button>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-2xl font-bold text-slate-900">
            {properties.length} {properties.length === 1 ? 'Property' : 'Properties'} Found
          </h2>
          <div className="flex items-center text-sm text-slate-500">
            <Filter className="h-4 w-4 mr-2" />
            Showing results for {area === 'All' ? 'all areas' : area}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-2xl h-96 animate-pulse border border-slate-100"></div>
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((property: Property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 border-dashed">
            <Building className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">No properties found</h3>
            <p className="text-slate-500 max-w-md mx-auto">
              We couldn't find any properties matching your criteria. Try adjusting your filters or check back later as our AI agent continues to find new listings.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
