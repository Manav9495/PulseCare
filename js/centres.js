/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* Demo centre catalogue for the booking flow. Centres, distances, ratings
   and price factors are placeholders — replace with verified partner data
   before production. `families` lists the test-family ids (from data.js)
   each centre offers; 'packages' means health packages are accepted. */
window.PULSECARE_CENTRES = [
  {
    id: 'pulsecare-indiranagar', name: 'PulseCare Collection Centre, Indiranagar',
    city: 'Bengaluru', area: 'Indiranagar', distanceKm: 1.8, rating: 4.8, reviews: 2314,
    address: '204, 100 Feet Road, Indiranagar, Bengaluru 560038',
    hours: '8:00 AM – 10:00 PM', phoneDisplay: '+91 7303157792', priceFactor: 1.0,
    families: ['blood-counts', 'diabetes', 'lipid-profile', 'thyroid', 'vitamins', 'urine-analysis', 'packages'],
    facilities: ['Home collection', 'Same-day reports', 'Parking'],
    img: 'https://images.unsplash.com/photo-1666214280557-f1b5022eb634?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'pulsecare-koramangala', name: 'PulseCare Collection Centre, Koramangala',
    city: 'Bengaluru', area: 'Koramangala', distanceKm: 3.2, rating: 4.7, reviews: 1987,
    address: '47, 80 Feet Road, 4th Block, Koramangala, Bengaluru 560034',
    hours: '8:00 AM – 10:00 PM', phoneDisplay: '+91 7303157792', priceFactor: 1.0,
    families: ['blood-counts', 'diabetes', 'lipid-profile', 'thyroid', 'liver-function', 'kidney-function', 'vitamins', 'urine-analysis', 'packages'],
    facilities: ['Home collection', 'Fasting assistance', 'Parking'],
    img: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'pulsecare-whitefield', name: 'PulseCare Collection Centre, Whitefield',
    city: 'Bengaluru', area: 'Whitefield', distanceKm: 6.4, rating: 4.6, reviews: 1204,
    address: '12, ITPL Main Road, Whitefield, Bengaluru 560066',
    hours: '8:00 AM – 8:30 PM', phoneDisplay: '+91 7303157792', priceFactor: 0.95,
    families: ['blood-counts', 'diabetes', 'thyroid', 'vitamins', 'infection', 'hormones', 'urine-analysis', 'packages'],
    facilities: ['Home collection', 'Early slots from 6 AM'],
    img: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'citylab-andheri', name: 'CityLab Diagnostics, Andheri West',
    city: 'Mumbai', area: 'Andheri West', distanceKm: 2.6, rating: 4.7, reviews: 3102,
    address: '3rd Floor, Pearl Plaza, Veera Desai Road, Andheri West, Mumbai 400053',
    hours: '7:00 AM – 10:00 PM', phoneDisplay: '+91 7303157792', priceFactor: 1.05,
    families: ['blood-counts', 'diabetes', 'lipid-profile', 'thyroid', 'liver-function', 'kidney-function', 'vitamins', 'urine-analysis', 'infection', 'hormones', 'packages'],
    facilities: ['Home collection', 'Doctor summary call', 'Wheelchair access'],
    img: 'https://images.unsplash.com/photo-1615461066159-fea0960485d5?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'delhilab-cp', name: 'DelhiLab Diagnostics, Connaught Place',
    city: 'Delhi NCR', area: 'Connaught Place', distanceKm: 1.2, rating: 4.6, reviews: 2750,
    address: 'F-Block, Inner Circle, Connaught Place, New Delhi 110001',
    hours: '8:00 AM – 9:00 PM', phoneDisplay: '+91 7303157792', priceFactor: 1.0,
    families: ['blood-counts', 'diabetes', 'lipid-profile', 'thyroid', 'liver-function', 'kidney-function', 'vitamins', 'urine-analysis', 'infection', 'hormones', 'packages'],
    facilities: ['Home collection', 'Express reporting'],
    img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'scanpeak-bandra', name: 'ScanPeak Imaging, Bandra West',
    city: 'Mumbai', area: 'Bandra West', distanceKm: 4.1, rating: 4.8, reviews: 1544,
    address: '9, Linking Road, Bandra West, Mumbai 400050',
    hours: '8:00 AM – 10:00 PM', phoneDisplay: '+91 7303157792', priceFactor: 1.1,
    families: ['mri', 'ct-scan', 'ultrasound'],
    facilities: ['3T MRI', 'Low-dose CT', 'Reports in 24 hrs'],
    img: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'pulsecare-imaging-whitefield', name: 'PulseCare Imaging, Whitefield',
    city: 'Bengaluru', area: 'Whitefield', distanceKm: 5.9, rating: 4.7, reviews: 986,
    address: '88, Whitefield Main Road, Bengaluru 560066',
    hours: '8:00 AM – 9:30 PM', phoneDisplay: '+91 7303157792', priceFactor: 1.0,
    families: ['xray', 'ultrasound', 'dexa'],
    facilities: ['Digital X-ray', '4D ultrasound', 'Same-day films'],
    img: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'cityscan-cp', name: 'CityScan Centre, Connaught Place',
    city: 'Delhi NCR', area: 'Connaught Place', distanceKm: 0.9, rating: 4.5, reviews: 1319,
    address: 'G-7, Inner Circle, Connaught Place, New Delhi 110001',
    hours: '8:00 AM – 9:00 PM', phoneDisplay: '+91 7303157792', priceFactor: 1.05,
    families: ['mri', 'ct-scan', 'mammography', 'xray'],
    facilities: ['1.5T MRI', 'Women\'s imaging suite', 'Reports in 24 hrs'],
    img: 'https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'mediserve-pune', name: 'MediServe Diagnostics, Koregaon Park',
    city: 'Pune', area: 'Koregaon Park', distanceKm: 2.2, rating: 4.8, reviews: 2041,
    address: 'Lane 7, Koregaon Park, Pune 411001',
    hours: '7:30 AM – 10:00 PM', phoneDisplay: '+91 7303157792', priceFactor: 0.95,
    families: ['blood-counts', 'diabetes', 'lipid-profile', 'thyroid', 'liver-function', 'kidney-function', 'vitamins', 'urine-analysis', 'infection', 'hormones', 'xray', 'ultrasound', 'dexa', 'packages'],
    facilities: ['Labs + imaging under one roof', 'Home collection', 'Doctor summary call'],
    img: 'https://images.unsplash.com/photo-1550831107-1553da8c8464?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'lifeline-hyderabad', name: 'LifeLine Diagnostics, Banjara Hills',
    city: 'Hyderabad', area: 'Banjara Hills', distanceKm: 3.8, rating: 4.7, reviews: 1876,
    address: 'Road Number 12, Banjara Hills, Hyderabad 500034',
    hours: '8:00 AM – 10:00 PM', phoneDisplay: '+91 7303157792', priceFactor: 1.0,
    families: ['blood-counts', 'diabetes', 'lipid-profile', 'thyroid', 'liver-function', 'kidney-function', 'vitamins', 'urine-analysis', 'infection', 'hormones', 'mri', 'ct-scan', 'ultrasound', 'mammography', 'packages'],
    facilities: ['Labs + imaging under one roof', 'Home collection', 'Parking'],
    img: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'carepoint-chennai', name: 'CarePoint Labs & Imaging, Anna Nagar',
    city: 'Chennai', area: 'Anna Nagar', distanceKm: 2.9, rating: 4.6, reviews: 1430,
    address: '2nd Avenue, Anna Nagar, Chennai 600040',
    hours: '8:00 AM – 9:30 PM', phoneDisplay: '+91 7303157792', priceFactor: 0.95,
    families: ['blood-counts', 'diabetes', 'thyroid', 'kidney-function', 'vitamins', 'urine-analysis', 'infection', 'xray', 'ultrasound', 'mammography', 'dexa', 'packages'],
    facilities: ['Labs + imaging under one roof', 'Home collection'],
    img: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'nova-kolkata', name: 'Nova Diagnostics, Salt Lake',
    city: 'Kolkata', area: 'Salt Lake', distanceKm: 4.6, rating: 4.5, reviews: 1108,
    address: 'Sector V, Salt Lake, Kolkata 700091',
    hours: '8:00 AM – 9:00 PM', phoneDisplay: '+91 7303157792', priceFactor: 0.9,
    families: ['blood-counts', 'diabetes', 'lipid-profile', 'thyroid', 'liver-function', 'vitamins', 'urine-analysis', 'xray', 'ultrasound', 'packages'],
    facilities: ['Home collection', 'Lower-price partner'],
    img: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?q=80&w=1000&auto=format&fit=crop'
  }
];
