// Role options
export const roleOptions = [
  { value: "246", label: "Super Admin" },
  { value: "247", label: "Manager" },
  { value: "248", label: "Agent" }
];

export const userTypes = [
  { value: "superAdmin", label: "Super Admin" },
  { value: "manager", label: "Manager" },
  { value: "agent", label: "Agent" }
];


export const OffersStatus = [
  { value: "active", label: "Active" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "canceled", label: "Canceled" }
];

export const ClosingStatus = [
  { value: "open", label: "Open" },
  { value: "close", label: "Close" },
  { value: "canceled", label: "Canceled" }
];
export const PERMISSIONS = [
  "Manage Admin Users",
  "Manage Agents",
  "Real Estate",
  "Manage Enquiries",
  "Manage Contacts",
  "Tasks",
  "Notifications",
  "Marketing Assets",
  "Reports",
  "Settings"
];

// Nationality options
export const nationalityOptions = [
  { value: "UAE", label: "United Arab Emirates" },
  { value: "IN", label: "India" },
  { value: "PK", label: "Pakistan" },
  { value: "BD", label: "Bangladesh" },
  { value: "PH", label: "Philippines" },
  { value: "EG", label: "Egypt" },
  { value: "US", label: "United States" },
  { value: "GB", label: "United Kingdom" },
  { value: "CA", label: "Canada" },
  { value: "AU", label: "Australia" },
  { value: "SA", label: "Saudi Arabia" },
  { value: "KW", label: "Kuwait" },
  { value: "QA", label: "Qatar" },
  { value: "OM", label: "Oman" },
  { value: "BH", label: "Bahrain" },
  { value: "JO", label: "Jordan" },
  { value: "LB", label: "Lebanon" },
  { value: "SY", label: "Syria" },
  { value: "IR", label: "Iran" },
  { value: "TR", label: "Turkey" },
  { value: "FR", label: "France" },
  { value: "DE", label: "Germany" },
  { value: "IT", label: "Italy" },
  { value: "ES", label: "Spain" },
  { value: "CN", label: "China" },
  { value: "JP", label: "Japan" },
  { value: "KR", label: "South Korea" },
  { value: "SG", label: "Singapore" },
  { value: "MY", label: "Malaysia" },
  { value: "TH", label: "Thailand" },
  { value: "ID", label: "Indonesia" },
  { value: "VN", label: "Vietnam" },
  { value: "ZA", label: "South Africa" },
  { value: "NG", label: "Nigeria" },
  { value: "KE", label: "Kenya" },
  { value: "Other", label: "Other" }
];

// Country options
export const countryOptions = [
  { value: "UAE", label: "United Arab Emirates" },
  { value: "IN", label: "India" },
  { value: "PK", label: "Pakistan" },
  { value: "BD", label: "Bangladesh" },
  { value: "PH", label: "Philippines" },
  { value: "EG", label: "Egypt" },
  { value: "US", label: "United States" },
  { value: "GB", label: "United Kingdom" },
  { value: "CA", label: "Canada" },
  { value: "AU", label: "Australia" },
  { value: "SA", label: "Saudi Arabia" },
  { value: "KW", label: "Kuwait" },
  { value: "QA", label: "Qatar" },
  { value: "OM", label: "Oman" },
  { value: "BH", label: "Bahrain" },
  { value: "JO", label: "Jordan" },
  { value: "LB", label: "Lebanon" },
  { value: "SY", label: "Syria" },
  { value: "IR", label: "Iran" },
  { value: "TR", label: "Turkey" },
  { value: "FR", label: "France" },
  { value: "DE", label: "Germany" },
  { value: "IT", label: "Italy" },
  { value: "ES", label: "Spain" },
  { value: "CN", label: "China" },
  { value: "JP", label: "Japan" },
  { value: "KR", label: "South Korea" },
  { value: "SG", label: "Singapore" },
  { value: "MY", label: "Malaysia" },
  { value: "TH", label: "Thailand" },
  { value: "ID", label: "Indonesia" },
  { value: "VN", label: "Vietnam" },
  { value: "ZA", label: "South Africa" },
  { value: "NG", label: "Nigeria" },
  { value: "KE", label: "Kenya" },
  { value: "Other", label: "Other" }
];

// State options with country reference
export const stateOptions = [
  // UAE States
  { value: "DXB", label: "Dubai", country: "UAE" },
  { value: "AUH", label: "Abu Dhabi", country: "UAE" },
  { value: "SHJ", label: "Sharjah", country: "UAE" },
  { value: "AJM", label: "Ajman", country: "UAE" },
  { value: "RAK", label: "Ras Al Khaimah", country: "UAE" },
  { value: "FJH", label: "Fujairah", country: "UAE" },
  { value: "UQ", label: "Umm Al Quwain", country: "UAE" },
  
  // India States
  { value: "MH", label: "Maharashtra", country: "IN" },
  { value: "DL", label: "Delhi", country: "IN" },
  { value: "KA", label: "Karnataka", country: "IN" },
  { value: "TN", label: "Tamil Nadu", country: "IN" },
  { value: "GJ", label: "Gujarat", country: "IN" },
  { value: "RJ", label: "Rajasthan", country: "IN" },
  { value: "UP", label: "Uttar Pradesh", country: "IN" },
  { value: "WB", label: "West Bengal", country: "IN" },
  { value: "AP", label: "Andhra Pradesh", country: "IN" },
  { value: "PB", label: "Punjab", country: "IN" },
  
  // US States
  { value: "CA", label: "California", country: "US" },
  { value: "NY", label: "New York", country: "US" },
  { value: "TX", label: "Texas", country: "US" },
  { value: "FL", label: "Florida", country: "US" },
  { value: "IL", label: "Illinois", country: "US" },
  { value: "PA", label: "Pennsylvania", country: "US" },
  { value: "OH", label: "Ohio", country: "US" },
  { value: "GA", label: "Georgia", country: "US" },
  { value: "NC", label: "North Carolina", country: "US" },
  { value: "MI", label: "Michigan", country: "US" },
  
  // UK Regions
  { value: "ENG", label: "England", country: "GB" },
  { value: "SCT", label: "Scotland", country: "GB" },
  { value: "WLS", label: "Wales", country: "GB" },
  { value: "NIR", label: "Northern Ireland", country: "GB" },
  
  // Saudi Arabia Regions
  { value: "RIY", label: "Riyadh", country: "SA" },
  { value: "MAK", label: "Makkah", country: "SA" },
  { value: "MED", label: "Madinah", country: "SA" },
  { value: "QAS", label: "Qassim", country: "SA" },
  { value: "EAS", label: "Eastern Province", country: "SA" },
  { value: "ASH", label: "Asir", country: "SA" },
  { value: "TAB", label: "Tabuk", country: "SA" },
  
  // Other countries - generic states
  { value: "Other", label: "Other", country: "Other" }
];

// City options with state reference and zip codes
export const cityOptions = [
  // Dubai Cities
  { value: "DXB-CBD", label: "Dubai Marina", state: "DXB", zipCode: "00000" },
  { value: "DXB-DTB", label: "Downtown Dubai", state: "DXB", zipCode: "00000" },
  { value: "DXB-PJM", label: "Palm Jumeirah", state: "DXB", zipCode: "00000" },
  { value: "DXB-JBR", label: "Jumeirah Beach Residence", state: "DXB", zipCode: "00000" },
  { value: "DXB-BB", label: "Business Bay", state: "DXB", zipCode: "00000" },
  { value: "DXB-DIFC", label: "DIFC", state: "DXB", zipCode: "00000" },
  { value: "DXB-JLT", label: "Jumeirah Lakes Towers", state: "DXB", zipCode: "00000" },
  { value: "DXB-DSO", label: "Dubai Silicon Oasis", state: "DXB", zipCode: "00000" },
  { value: "DXB-MBR", label: "Mohammed Bin Rashid City", state: "DXB", zipCode: "00000" },
  { value: "DXB-DLC", label: "Dubai Land", state: "DXB", zipCode: "00000" },
  
  // Abu Dhabi Cities
  { value: "AUH-CBD", label: "Abu Dhabi City", state: "AUH", zipCode: "00000" },
  { value: "AUH-YAS", label: "Yas Island", state: "AUH", zipCode: "00000" },
  { value: "AUH-SAD", label: "Saadiyat Island", state: "AUH", zipCode: "00000" },
  { value: "AUH-ALR", label: "Al Raha", state: "AUH", zipCode: "00000" },
  { value: "AUH-ALM", label: "Al Maryah Island", state: "AUH", zipCode: "00000" },
  
  // Sharjah Cities
  { value: "SHJ-CBD", label: "Sharjah City", state: "SHJ", zipCode: "00000" },
  { value: "SHJ-ALQ", label: "Al Qasimia", state: "SHJ", zipCode: "00000" },
  { value: "SHJ-ALN", label: "Al Nahda", state: "SHJ", zipCode: "00000" },
  
  // Mumbai Cities (Maharashtra, India)
  { value: "MH-MUM", label: "Mumbai", state: "MH", zipCode: "400001" },
  { value: "MH-PUN", label: "Pune", state: "MH", zipCode: "411001" },
  { value: "MH-NAG", label: "Nagpur", state: "MH", zipCode: "440001" },
  { value: "MH-NAS", label: "Nashik", state: "MH", zipCode: "422001" },
  
  // Delhi Cities
  { value: "DL-ND", label: "New Delhi", state: "DL", zipCode: "110001" },
  { value: "DL-DW", label: "Dwarka", state: "DL", zipCode: "110075" },
  { value: "DL-GN", label: "Gurgaon", state: "DL", zipCode: "122001" },
  { value: "DL-NOI", label: "Noida", state: "DL", zipCode: "201301" },
  
  // Bangalore Cities (Karnataka, India)
  { value: "KA-BLR", label: "Bangalore", state: "KA", zipCode: "560001" },
  { value: "KA-MYS", label: "Mysore", state: "KA", zipCode: "570001" },
  { value: "KA-MAN", label: "Mangalore", state: "KA", zipCode: "575001" },
  
  // Chennai Cities (Tamil Nadu, India)
  { value: "TN-CHE", label: "Chennai", state: "TN", zipCode: "600001" },
  { value: "TN-COI", label: "Coimbatore", state: "TN", zipCode: "641001" },
  { value: "TN-MAD", label: "Madurai", state: "TN", zipCode: "625001" },
  
  // California Cities (US)
  { value: "CA-LA", label: "Los Angeles", state: "CA", zipCode: "90001" },
  { value: "CA-SF", label: "San Francisco", state: "CA", zipCode: "94102" },
  { value: "CA-SD", label: "San Diego", state: "CA", zipCode: "92101" },
  { value: "CA-SJ", label: "San Jose", state: "CA", zipCode: "95110" },
  
  // New York Cities (US)
  { value: "NY-NYC", label: "New York City", state: "NY", zipCode: "10001" },
  { value: "NY-BUF", label: "Buffalo", state: "NY", zipCode: "14201" },
  { value: "NY-ALB", label: "Albany", state: "NY", zipCode: "12201" },
  
  // London Cities (England, UK)
  { value: "ENG-LON", label: "London", state: "ENG", zipCode: "SW1A 1AA" },
  { value: "ENG-MAN", label: "Manchester", state: "ENG", zipCode: "M1 1AA" },
  { value: "ENG-BIR", label: "Birmingham", state: "ENG", zipCode: "B1 1AA" },
  { value: "ENG-LIV", label: "Liverpool", state: "ENG", zipCode: "L1 1AA" },
  
  // Riyadh Cities (Saudi Arabia)
  { value: "RIY-CBD", label: "Riyadh City", state: "RIY", zipCode: "11564" },
  { value: "RIY-KF", label: "King Fahd District", state: "RIY", zipCode: "11564" },
  { value: "RIY-OL", label: "Olaya", state: "RIY", zipCode: "11564" },
  
  // Other
  { value: "Other", label: "Other", state: "Other", zipCode: "" }
];