export interface StateData {
  state: string;
  districts: string[];
  lat: number;
  lng: number;
}

export const INDIA_STATES_AND_DISTRICTS: StateData[] = [
  {
    state: "Andhra Pradesh",
    lat: 15.9129,
    lng: 79.7400,
    districts: [
      "Anantapur", "Chittoor", "East Godavari", "Guntur", "Krishna", 
      "Kurnool", "Prakasam", "Srikakulam", "Sri Potti Sriramulu Nellore", 
      "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa",
      "Anakapalli", "Alluri Sitharama Raju", "Bapatla", "Eluru",
      "Kakinada", "Konaseema", "Nandyal", "NTR", "Palnadu",
      "Parvathipuram Manyam", "Sri Sathya Sai", "Tirupati"
    ]
  },
  {
    state: "Arunachal Pradesh",
    lat: 28.2180,
    lng: 94.7278,
    districts: [
      "Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang",
      "Kamle", "Kra Daadi", "Kurung Kumey", "Lepa Rada", "Lohit",
      "Longding", "Lower Dibang Valley", "Lower Siang", "Lower Subansiri",
      "Namsai", "Pakke Kessang", "Papum Pare", "Shi Yomi", "Siang",
      "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng",
      "West Siang", "Itanagar"
    ]
  },
  {
    state: "Assam",
    lat: 26.2006,
    lng: 92.9376,
    districts: [
      "Bajali", "Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar",
      "Charaideo", "Chirang", "Darrang", "Dhemaji", "Dhubri", "Dibrugarh",
      "Dima Hasao", "Goalpara", "Golaghat", "Hailakandi", "Hojai",
      "Jorhat", "Kamrup", "Kamrup Metropolitan", "Karbi Anglong",
      "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon",
      "Nagaon", "Nalbari", "Sivasagar", "South Salmara-Mankachar",
      "Tinsukia", "Udalguri", "West Karbi Anglong"
    ]
  },
  {
    state: "Bihar",
    lat: 25.0961,
    lng: 85.3131,
    districts: [
      "Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur",
      "Bhojpur", "Buxar", "Darbhanga", "East Champaran", "Gaya", "Gopalganj",
      "Jamui", "Jehanabad", "Kaimur", "Katihar", "Khagaria", "Kishanganj",
      "Lakhisarai", "Madhepura", "Madhubani", "Munger", "Muzaffarpur",
      "Nalanda", "Nawada", "Patna", "Purnia", "Rohtas", "Saharsa",
      "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi",
      "Siwan", "Supaul", "Vaishali", "West Champaran"
    ]
  },
  {
    state: "Chhattisgarh",
    lat: 21.2787,
    lng: 81.8661,
    districts: [
      "Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur",
      "Bilaspur", "Dantewada", "Dhamtari", "Durg", "Gariaband", "Gaurela-Pendra-Marwahi",
      "Janjgir-Champa", "Jashpur", "Kabirdham", "Kanker", "Kondagaon", "Korba",
      "Koriya", "Mahasamund", "Manendragarh-Chirmiri-Bharatpur", "Mohla-Manpur-Ambagarh Chowki",
      "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sakti",
      "Sarangarh-Bilaigarh", "Sukma", "Surajpur", "Surguja"
    ]
  },
  {
    state: "Goa",
    lat: 15.2993,
    lng: 74.1240,
    districts: ["North Goa", "South Goa"]
  },
  {
    state: "Gujarat",
    lat: 22.2587,
    lng: 71.1924,
    districts: [
      "Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch",
      "Bhavnagar", "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhumi Dwarka",
      "Gandhinagar", "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch",
      "Mahisagar", "Mehsana", "Morbi", "Narmada", "Navsari", "Panchmahal",
      "Patan", "Porbandar", "Rajkot", "Sabarkantha", "Surat", "Surendranagar",
      "Tapi", "Vadodara", "Valsad"
    ]
  },
  {
    state: "Haryana",
    lat: 29.0588,
    lng: 76.0856,
    districts: [
      "Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram",
      "Hisar", "Jhajjar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh",
      "Nuh", "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtak",
      "Sirsa", "Sonipat", "Yamunanagar"
    ]
  },
  {
    state: "Himachal Pradesh",
    lat: 31.1048,
    lng: 77.1734,
    districts: [
      "Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu",
      "Lahaul and Spiti", "Mandi", "Shimla", "Sirmaur", "Solan", "Una"
    ]
  },
  {
    state: "Jharkhand",
    lat: 23.6102,
    lng: 85.2799,
    districts: [
      "Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum",
      "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara",
      "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu",
      "Ramgarh", "Ranchi", "Sahibganj", "Seraikela Kharsawan", "Simdega", "West Singhbhum"
    ]
  },
  {
    state: "Karnataka",
    lat: 15.3173,
    lng: 75.7139,
    districts: [
      "Bagalkot", "Bangalore Rural", "Bangalore Urban", "Belgaum", "Bellary",
      "Bidar", "Chamarajanagar", "Chikkaballapur", "Chikkamagaluru", "Chitradurga",
      "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Gulbarga", "Hassan",
      "Haveri", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysore", "Raichur",
      "Ramanagara", "Shimoga", "Tumkur", "Udupi", "Uttara Kannada", "Vijayapura",
      "Yadgir", "Vijayanagara"
    ]
  },
  {
    state: "Kerala",
    lat: 10.8505,
    lng: 76.2711,
    districts: [
      "Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam",
      "Kottayam", "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta",
      "Thiruvananthapuram", "Trissur", "Wayanad"
    ]
  },
  {
    state: "Madhya Pradesh",
    lat: 22.9734,
    lng: 78.6569,
    districts: [
      "Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani",
      "Betul", "Bhind", "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh",
      "Datia", "Dewas", "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Narmadapuram",
      "Indore", "Jabalpur", "Jhabua", "Katni", "Khandwa", "Khargone", "Mandla",
      "Mandsaur", "Morena", "Narsinghpur", "Neemuch", "Niwari", "Panna", "Raisen",
      "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Seoni", "Shahdol",
      "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain",
      "Umaria", "Vidisha", "Mauganj"
    ]
  },
  {
    state: "Maharashtra",
    lat: 19.7515,
    lng: 75.7139,
    districts: [
      "Ahmednagar", "Akola", "Amravati", "Aurangabad", "Beed", "Bhandara",
      "Buldhana", "Chandrapur", "Dhule", "Gadchiroli", "Gondia", "Hingoli",
      "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban",
      "Nagpur", "Nanded", "Nandurbar", "Nashik", "Osmanabad", "Palghar",
      "Parbhani", "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara", "Sindhudurg",
      "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"
    ]
  },
  {
    state: "Manipur",
    lat: 24.6637,
    lng: 93.9063,
    districts: [
      "Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West",
      "Jiribam", "Kakching", "Kamjong", "Kangpokpi", "Noney", "Pherzawl",
      "Senapati", "Tamenglong", "Tengnoupal", "Thoubal", "Ukhrul"
    ]
  },
  {
    state: "Meghalaya",
    lat: 25.4670,
    lng: 91.3662,
    districts: [
      "East Garo Hills", "East Jaintia Hills", "East Khasi Hills", "Eastern West Khasi Hills",
      "North Garo Hills", "Ri Bhoi", "South Garo Hills", "South West Garo Hills",
      "South West Khasi Hills", "West Garo Hills", "West Jaintia Hills", "West Khasi Hills"
    ]
  },
  {
    state: "Mizoram",
    lat: 23.1645,
    lng: 92.9376,
    districts: [
      "Aizawl", "Champhai", "Hnahthial", "Khawzawl", "Kolasib", "Lawngtlai",
      "Lunglei", "Mamit", "Saiha", "Saitual", "Serchhip"
    ]
  },
  {
    state: "Nagaland",
    lat: 26.1584,
    lng: 94.5624,
    districts: [
      "Chümoukedima", "Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung",
      "Mon", "Niuland", "Noklak", "Peren", "Phek", "Shamator", "Tseminyü",
      "Tuensang", "Wokha", "Zunheboto"
    ]
  },
  {
    state: "Odisha",
    lat: 20.9517,
    lng: 85.0985,
    districts: [
      "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh",
      "Cuttack", "Deogarh", "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur",
      "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Keonjhar",
      "Khordha", "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh",
      "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh"
    ]
  },
  {
    state: "Punjab",
    lat: 31.1471,
    lng: 75.3412,
    districts: [
      "Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka",
      "Ferozepur", "Gurdaspur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana",
      "Malerkotla", "Mansa", "Moga", "Muktsar", "Pathankot", "Patiala", "Rupnagar",
      "Sahibzada Ajit Singh Nagar", "Sangrur", "Tarn Taran", "Shahid Bhagat Singh Nagar"
    ]
  },
  {
    state: "Rajasthan",
    lat: 27.0238,
    lng: 74.2179,
    districts: [
      "Ajmer", "Alwar", "Banswara", "Baran", "Barmer", "Bharatpur", "Bhilwara",
      "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa", "Dholpur", "Dungarpur",
      "Hanumangarh", "Jaipur", "Jaisalmer", "Jalore", "Jhalawar", "Jhunjhunu",
      "Jodhpur", "Karauli", "Kota", "Nagaur", "Pali", "Pratapgarh", "Rajsamand",
      "Sawai Madhopur", "Sikar", "Sirohi", "Sri Ganganagar", "Tonk", "Udaipur",
      "Anupgarh", "Balotra", "Beawar", "Deeg", "Didwana-Kuchaman", "Dudu",
      "Gangapur City", "Kekri", "Kotputli-Behror", "Khairthal-Tijara", "Neem Ka Thana",
      "Phalodi", "Salumbar", "Sanchore", "Shahpura"
    ]
  },
  {
    state: "Sikkim",
    lat: 27.5330,
    lng: 88.5122,
    districts: [
      "Gangtok", "Gyalshing", "Pakyong", "Soreng", "Mangan", "Namchi"
    ]
  },
  {
    state: "Tamil Nadu",
    lat: 11.1271,
    lng: 78.6569,
    districts: [
      "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri",
      "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur",
      "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris",
      "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga",
      "Tenkasi", "Thanjavur", "Theni", "Thiruvallur", "Thiruvarur", "Thoothukudi",
      "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvannamalai",
      "Vellore", "Viluppuram", "Virudhunagar"
    ]
  },
  {
    state: "Telangana",
    lat: 18.1124,
    lng: 79.0193,
    districts: [
      "Adilabad", "Bhadradri Kothagudem", "Hanamkonda", "Hyderabad", "Jagtial", "Jangaon",
      "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar", "Khammam",
      "Kumuram Bheem", "Mahabubabad", "Mahabubnagar", "Mancherial", "Medak", "Medchal-Malkajgiri",
      "Mulugu", "Nagarkurnool", "Nalgonda", "Narayanpet", "Nirmal", "Nizamabad", "Peddapalli",
      "Rajanna Sircilla", "Rangareddy", "Sangareddy", "Siddipet", "Suryapet", "Vikarabad",
      "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri"
    ]
  },
  {
    state: "Tripura",
    lat: 23.9408,
    lng: 91.9882,
    districts: [
      "Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura",
      "Unakoti", "West Tripura"
    ]
  },
  {
    state: "Uttar Pradesh",
    lat: 26.8467,
    lng: 80.9462,
    districts: [
      "Agra", "Aligarh", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Ayodhya",
      "Azamgarh", "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki",
      "Bareilly", "Basti", "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli",
      "Chitrakoot", "Deoria", "Etah", "Etawah", "Farrukhabad", "Fatehpur", "Firozabad",
      "Gautam Buddha Nagar", "Ghaziabad", "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur",
      "Hapur", "Hardoi", "Hathras", "Jalaun", "Jaunpur", "Jhansi", "Kannauj", "Kanpur Dehat",
      "Kanpur Nagar", "Kasganj", "Kaushambi", "Kheri", "Kushinagar", "Lalitpur", "Lucknow",
      "Maharajganj", "Mahoba", "Mainpuri", "Mathura", "Mau", "Meerut", "Mirzapur",
      "Moradabad", "Muzaffarnagar", "Pilibhit", "Pratapgarh", "Prayagraj", "Raebareli",
      "Rampur", "Saharanpur", "Sambhal", "Sant Kabir Nagar", "Shahjahanpur", "Shamli",
      "Shravasti", "Siddharthnagar", "Sitapur", "Sonbhadra", "Sultanpur", "Unnao", "Varanasi"
    ]
  },
  {
    state: "Uttarakhand",
    lat: 30.0668,
    lng: 79.0193,
    districts: [
      "Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar",
      "Nainital", "Pauri Garhwal", "Pithoragarh", "Rudraprayag", "Tehri Garhwal",
      "Udham Singh Nagar", "Uttarkashi"
    ]
  },
  {
    state: "West Bengal",
    lat: 22.9868,
    lng: 87.8550,
    districts: [
      "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur",
      "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong",
      "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas",
      "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur",
      "Purulia", "South 24 Parganas", "Uttar Dinajpur"
    ]
  },
  {
    state: "Andaman and Nicobar Islands",
    lat: 11.7401,
    lng: 92.6586,
    districts: ["Nicobar", "North and Middle Andaman", "South Andaman"]
  },
  {
    state: "Chandigarh",
    lat: 30.7333,
    lng: 76.7794,
    districts: ["Chandigarh"]
  },
  {
    state: "Dadra and Nagar Haveli and Daman and Diu",
    lat: 20.3974,
    lng: 72.8328,
    districts: ["Dadra and Nagar Haveli", "Daman", "Diu"]
  },
  {
    state: "Delhi",
    lat: 28.7041,
    lng: 77.1025,
    districts: [
      "Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi",
      "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi",
      "West Delhi"
    ]
  },
  {
    state: "Jammu and Kashmir",
    lat: 33.7782,
    lng: 76.5762,
    districts: [
      "Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu",
      "Kathua", "Kishtwar", "Kulgam", "Kupwara", "Poonch", "Pulwama", "Rajouri",
      "Ramban", "Reasi", "Samba", "Shopian", "Srinagar", "Udhampur"
    ]
  },
  {
    state: "Ladakh",
    lat: 34.1526,
    lng: 77.5771,
    districts: ["Kargil", "Leh"]
  },
  {
    state: "Lakshadweep",
    lat: 10.5667,
    lng: 72.6417,
    districts: ["Lakshadweep"]
  },
  {
    state: "Puducherry",
    lat: 11.9416,
    lng: 79.8083,
    districts: ["Karaikal", "Mahe", "Puducherry", "Yanam"]
  }
];

export function getStateOfDistrict(districtName: string): string | null {
  const normalized = districtName.trim().toLowerCase();
  for (const item of INDIA_STATES_AND_DISTRICTS) {
    if (item.districts.some(d => d.toLowerCase() === normalized)) {
      return item.state;
    }
  }
  return null;
}

export function getCoordinatesForDistrict(district: string, stateName: string): { lat: number; lng: number } {
  const normalizedState = stateName.trim().toLowerCase();
  const stateObj = INDIA_STATES_AND_DISTRICTS.find(s => s.state.toLowerCase() === normalizedState);
  
  let baseLat = 20.5937;
  let baseLng = 78.9629;
  
  if (stateObj) {
    baseLat = stateObj.lat;
    baseLng = stateObj.lng;
  }
  
  // Create a simple deterministic hash of the district name
  let hash = 0;
  for (let i = 0; i < district.length; i++) {
    hash = district.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Offset by up to +/- 0.4 degrees (~40km) based on the hash
  const latOffset = ((hash % 100) / 250); // -0.4 to +0.4
  const lngOffset = (((hash >> 8) % 100) / 250); // -0.4 to +0.4
  
  return {
    lat: baseLat + latOffset,
    lng: baseLng + lngOffset
  };
}
