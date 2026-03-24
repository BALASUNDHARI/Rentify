export interface Item {
  id: string;
  name: string;
  description: string;
  category: string;
  pricePerDay: number;
  image: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar: string;
  available: boolean;
}

export interface RentalRequest {
  id: string;
  itemId: string;
  itemName: string;
  renterName: string;
  renterAvatar: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: 'pending' | 'approved' | 'rejected';
}

export interface Transaction {
  id: string;
  itemName: string;
  itemImage: string;
  ownerName: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  duration: number;
  rated: boolean;
  rating?: number;
}

export const mockItems: Item[] = [
  {
    id: '1',
    name: 'Canon EOS 90D Camera',
    description: 'Professional DSLR camera perfect for photography projects, events, and content creation. Includes 18-135mm lens and camera bag. Well maintained and regularly serviced.',
    category: 'Electronics',
    pricePerDay: 2000,
    image: 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=800',
    ownerId: '1',
    ownerName: 'Sarah Johnson',
    ownerAvatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200',
    available: true,
  },
  {
    id: '2',
    name: 'Mountain Bike',
    description: 'Trek mountain bike in excellent condition. 21-speed gear system, front suspension, perfect for weekend trails and city commutes. Helmet included.',
    category: 'Sports',
    pricePerDay: 1200,
    image: 'https://images.pexels.com/photos/276517/pexels-photo-276517.jpeg?auto=compress&cs=tinysrgb&w=800',
    ownerId: '2',
    ownerName: 'Mike Chen',
    ownerAvatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=200',
    available: true,
  },
  {
    id: '3',
    name: 'JBL Bluetooth Speaker',
    description: 'Portable wireless speaker with amazing sound quality. Perfect for parties, outdoor events, or study sessions. Battery lasts 12 hours. Waterproof design.',
    category: 'Electronics',
    pricePerDay: 640,
    image: 'https://images.pexels.com/photos/2099068/pexels-photo-2099068.jpeg?auto=compress&cs=tinysrgb&w=800',
    ownerId: '3',
    ownerName: 'Emma Davis',
    ownerAvatar: 'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=200',
    available: true,
  },
  {
    id: '4',
    name: 'Programming Books Collection',
    description: 'Set of 5 popular programming books: Clean Code, Design Patterns, Python Crash Course, JavaScript: The Good Parts, and Algorithms Unlocked. Great for CS students.',
    category: 'Books',
    pricePerDay: 400,
    image: 'https://images.pexels.com/photos/1906437/pexels-photo-1906437.jpeg?auto=compress&cs=tinysrgb&w=800',
    ownerId: '1',
    ownerName: 'Sarah Johnson',
    ownerAvatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200',
    available: true,
  },
  {
    id: '5',
    name: 'Power Drill Set',
    description: 'Cordless power drill with complete accessories kit. Includes various drill bits, screwdriver attachments, and carrying case. Perfect for DIY projects.',
    category: 'Tools',
    pricePerDay: 960,
    image: 'https://images.pexels.com/photos/5691586/pexels-photo-5691586.jpeg?auto=compress&cs=tinysrgb&w=800',
    ownerId: '2',
    ownerName: 'Mike Chen',
    ownerAvatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=200',
    available: true,
  },
  {
    id: '6',
    name: 'Camping Tent (4-Person)',
    description: 'Spacious 4-person camping tent with rain fly. Easy setup, great ventilation, and waterproof. Ideal for weekend camping trips with friends.',
    category: 'Outdoor',
    pricePerDay: 1600,
    image: 'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=800',
    ownerId: '3',
    ownerName: 'Emma Davis',
    ownerAvatar: 'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=200',
    available: true,
  },
  {
    id: '7',
    name: 'Gaming Console (PS5)',
    description: 'PlayStation 5 with 2 controllers and 5 popular games included. Perfect for gaming nights with friends. All equipment in mint condition.',
    category: 'Electronics',
    pricePerDay: 2400,
    image: 'https://images.pexels.com/photos/3945683/pexels-photo-3945683.jpeg?auto=compress&cs=tinysrgb&w=800',
    ownerId: '1',
    ownerName: 'Sarah Johnson',
    ownerAvatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200',
    available: true,
  },
  {
    id: '8',
    name: 'Electric Guitar',
    description: 'Fender Stratocaster electric guitar with amplifier and cable. Great for practice or small gigs. Well maintained and recently restrung.',
    category: 'Music',
    pricePerDay: 1440,
    image: 'https://images.pexels.com/photos/1407322/pexels-photo-1407322.jpeg?auto=compress&cs=tinysrgb&w=800',
    ownerId: '2',
    ownerName: 'Mike Chen',
    ownerAvatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=200',
    available: true,
  },
];

export const mockRentalRequests: RentalRequest[] = [
  {
    id: 'r1',
    itemId: '1',
    itemName: 'Canon EOS 90D Camera',
    renterName: 'Alex Kumar',
    renterAvatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=200',
    startDate: '2025-10-16',
    endDate: '2025-10-19',
    totalPrice: 6000,
    status: 'pending',
  },
  {
    id: 'r2',
    itemId: '4',
    itemName: 'Programming Books Collection',
    renterName: 'Jessica Brown',
    renterAvatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
    startDate: '2025-10-20',
    endDate: '2025-10-27',
    totalPrice: 2800,
    status: 'pending',
  },
];

export const mockTransactions: Transaction[] = [
  {
    id: 't1',
    itemName: 'Mountain Bike',
    itemImage: 'https://images.pexels.com/photos/276517/pexels-photo-276517.jpeg?auto=compress&cs=tinysrgb&w=200',
    ownerName: 'Mike Chen',
    startDate: '2025-10-01',
    endDate: '2025-10-03',
    totalPrice: 2400,
    duration: 2,
    rated: true,
    rating: 5,
  },
  {
    id: 't2',
    itemName: 'JBL Bluetooth Speaker',
    itemImage: 'https://images.pexels.com/photos/2099068/pexels-photo-2099068.jpeg?auto=compress&cs=tinysrgb&w=200',
    ownerName: 'Emma Davis',
    startDate: '2025-09-25',
    endDate: '2025-09-26',
    totalPrice: 640,
    duration: 1,
    rated: false,
  },
  {
    id: 't3',
    itemName: 'Power Drill Set',
    itemImage: 'https://images.pexels.com/photos/5691586/pexels-photo-5691586.jpeg?auto=compress&cs=tinysrgb&w=200',
    ownerName: 'Mike Chen',
    startDate: '2025-09-15',
    endDate: '2025-09-17',
    totalPrice: 1920,
    duration: 2,
    rated: true,
    rating: 4,
  },
];

export const currentUser = {
  id: '1',
  name: 'Sarah Johnson',
  email: 'sarah@example.com',
  avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200',
};
