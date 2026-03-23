import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, User, IndianRupee, Clock, Building2, Hash } from 'lucide-react';

export interface Property {
  id: number;
  name: string;
  description: string;
  city: string;
  area: string;
  locality: string;
  sub_locality: string;
  pincode: string;
  property_type: string;
  price: string;
  contact_name: string;
  contact_phone: string;
  status: string;
  builder: string;
  image_url: string;
  listing_by?: string;
  units_available?: string;
  website?: string;
}

export default function PropertyCard({ property }: { property: Property; key?: React.Key }) {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'ready to move': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'under construction': return 'bg-amber-100 text-amber-800 border-amber-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-300 group flex flex-col">
      <div className="relative h-56 overflow-hidden">
        <img 
          src={property.image_url} 
          alt={property.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(property.status)}`}>
            {property.status}
          </span>
          {property.property_type && (
            <span className="px-3 py-1 rounded-full text-xs font-medium border bg-slate-900/80 text-white border-slate-700 backdrop-blur-sm">
              {property.property_type}
            </span>
          )}
          <span className="px-3 py-1 rounded-full text-xs font-bold border bg-indigo-600/90 text-white border-indigo-500 backdrop-blur-sm shadow-sm">
            By {property.listing_by || 'Owner'}
          </span>
        </div>
      </div>
      
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-slate-900 line-clamp-1">{property.name}</h3>
          <p className="text-lg font-bold text-emerald-600 flex items-center whitespace-nowrap ml-4">
            {property.price}
          </p>
        </div>
        
        <div className="flex items-center text-slate-500 text-sm mb-4">
          <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
          <span className="line-clamp-1">
            {[property.sub_locality, property.locality, property.area, property.city].filter(Boolean).join(', ')}
          </span>
        </div>
        
        <p className="text-slate-600 text-sm line-clamp-2 mb-6 flex-1">
          {property.description}
        </p>
        
        <div className="pt-4 border-t border-slate-100 mt-auto space-y-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-slate-600">
              {property.listing_by === 'Builder' ? (
                <Building2 className="h-4 w-4 mr-2 text-emerald-500" />
              ) : (
                <User className="h-4 w-4 mr-2 text-indigo-500" />
              )}
              <span className="font-medium line-clamp-1">
                <span className="text-slate-400 mr-1">{property.listing_by === 'Builder' ? 'Builder:' : 'Owner:'}</span>
                <span className="text-slate-700">{property.builder}</span>
              </span>
            </div>
          </div>
          
          {property.units_available && property.listing_by === 'Builder' && (
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center text-slate-600">
                <Hash className="h-4 w-4 mr-2 text-slate-400" />
                <span className="font-medium">Units: {property.units_available}</span>
              </div>
            </div>
          )}
          
          <Link 
            to={`/property/${property.id}`}
            className="mt-4 w-full block text-center bg-slate-900 text-white py-2.5 rounded-xl font-medium hover:bg-slate-800 transition-colors"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

function BuildingIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
      <path d="M9 22v-4h6v4" />
      <path d="M8 6h.01" />
      <path d="M16 6h.01" />
      <path d="M12 6h.01" />
      <path d="M12 10h.01" />
      <path d="M12 14h.01" />
      <path d="M16 10h.01" />
      <path d="M16 14h.01" />
      <path d="M8 10h.01" />
      <path d="M8 14h.01" />
    </svg>
  )
}
