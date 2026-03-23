import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Phone, User, IndianRupee, Clock, ArrowLeft, CheckCircle2, Building2, Hash, Globe } from 'lucide-react';

export default function PropertyDetails() {
  const { id } = useParams();
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await fetch(`/api/properties/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProperty(data);
        }
      } catch (error) {
        console.error('Failed to fetch property:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  useEffect(() => {
    if (property) {
      document.title = property.seo_title || property.name;
      
      // Update meta keywords
      let metaKeywords = document.querySelector('meta[name="keywords"]');
      if (!metaKeywords) {
        metaKeywords = document.createElement('meta');
        metaKeywords.setAttribute('name', 'keywords');
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.setAttribute('content', property.seo_keywords || '');

      // Update meta description
      let metaDescription = document.querySelector('meta[name="description"]');
      if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.setAttribute('name', 'description');
        document.head.appendChild(metaDescription);
      }
      metaDescription.setAttribute('content', property.description || '');
    }

    return () => {
      document.title = 'AI Property Agent';
    };
  }, [property]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="h-12 bg-slate-200 rounded w-1/4"></div>
        <div className="h-96 bg-slate-200 rounded-3xl"></div>
        <div className="h-40 bg-slate-200 rounded-2xl"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Property Not Found</h2>
        <Link to="/" className="text-emerald-600 hover:underline flex items-center justify-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Properties
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <Link to="/" className="inline-flex items-center text-slate-500 hover:text-slate-900 mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Search
      </Link>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="relative h-[400px] md:h-[500px]">
          <img 
            src={property.image_url} 
            alt={property.name} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
            <div className="flex items-center gap-3 mb-3">
              <span className="bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                {property.status}
              </span>
              <span className="bg-indigo-600/90 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-indigo-500">
                By {property.listing_by || 'Owner'}
              </span>
              {property.property_type && (
                <span className="bg-slate-900/80 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-slate-700">
                  {property.property_type}
                </span>
              )}
              <span className="bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-medium flex items-center">
                <MapPin className="h-3 w-3 mr-1" /> 
                {[property.sub_locality, property.locality, property.area, property.city].filter(Boolean).join(', ')}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-2">{property.name}</h1>
            <p className="text-xl md:text-2xl font-medium text-emerald-300">{property.price}</p>
          </div>
        </div>

        <div className="p-8 md:p-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">About this Property</h2>
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-600 leading-relaxed text-lg whitespace-pre-line">
                  {property.description}
                </p>
              </div>
            </section>

            <section className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 mr-2" />
                SEO Details (Agent Generated)
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="font-medium text-slate-700 block mb-1">Title Tag:</span>
                  <code className="bg-white px-3 py-2 rounded border border-slate-200 block text-slate-600">
                    {property.seo_title}
                  </code>
                </div>
                <div>
                  <span className="font-medium text-slate-700 block mb-1">Keywords:</span>
                  <div className="flex flex-wrap gap-2">
                    {property.seo_keywords?.split(',').map((kw: string, i: number) => (
                      <span key={i} className="bg-white px-2 py-1 rounded border border-slate-200 text-slate-600 text-xs">
                        {kw.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 sticky top-24">
              <h3 className="text-xl font-bold text-slate-900 mb-6">
                {property.listing_by === 'Builder' ? 'Contact Builder' : 'Contact Owner'}
              </h3>
              
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100 mr-4">
                    {property.listing_by === 'Builder' ? (
                      <Building2 className="h-6 w-6 text-emerald-600" />
                    ) : (
                      <User className="h-6 w-6 text-emerald-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium mb-1">
                      {property.listing_by === 'Builder' ? 'Developer / Project' : 'Owner'}
                    </p>
                    <p className="text-slate-900 font-bold">{property.builder}</p>
                  </div>
                </div>

                {property.units_available && property.listing_by === 'Builder' && (
                  <div className="flex items-start">
                    <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100 mr-4">
                      <Hash className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 font-medium mb-1">Units Available</p>
                      <p className="text-slate-900 font-bold">{property.units_available}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start">
                  <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100 mr-4">
                    <User className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium mb-1">Contact Person</p>
                    <p className="text-slate-900 font-bold">{property.contact_name}</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100 mr-4">
                    <Phone className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium mb-1">Phone Number</p>
                    <p className="text-slate-900 font-bold text-lg">{property.contact_phone}</p>
                  </div>
                </div>

                {property.website && (
                  <div className="flex items-start">
                    <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100 mr-4">
                      <Globe className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 font-medium mb-1">Project Website</p>
                      <a href={property.website} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline font-bold break-all">
                        {property.website}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <button className="w-full mt-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2">
                <Phone className="h-5 w-5" />
                Call Now
              </button>
              
              <p className="text-xs text-center text-slate-500 mt-4">
                {property.listing_by === 'Builder' 
                  ? 'Direct builder listing. No brokerage applicable.' 
                  : 'Direct owner resale listing. No brokerage applicable.'}
              </p>
            </div>
          </div>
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
