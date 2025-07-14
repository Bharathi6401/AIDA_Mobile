import { ClipboardList, Cog, TriangleAlert as AlertTriangle, Package, Wrench, Ticket } from 'lucide-react-native';

export const modules = [
  {
    id: 1,
    title: 'Production Planning',
    subtitle: 'Schedule & Monitor',
    icon: ClipboardList,
    image: require('../assets/img/task.png'),
    iconColor: '#4F46E5',
    bgColor: '#EEF2FF'
  },
  {
    id: 2,
    title: 'Machine Control',
    subtitle: 'Operations & Settings',
    icon: Cog,
    image: require('../assets/img/robotic-arm.png'),
    iconColor: '#DC2626',
    bgColor: '#FEF2F2'
  },
  {
    id: 3,
    title: 'Quality Control',
    subtitle: 'Inspection & Testing',
    icon: AlertTriangle,
    image: require('../assets/img/repair.png'),
    iconColor: '#EA580C',
    bgColor: '#FFF7ED'
  },
  {
    id: 4,
    title: 'Inventory',
    subtitle: 'Stock Management',
    icon: Package,
    image: require('../assets/img/supplier.png'),
    iconColor: '#059669',
    bgColor: '#F0FDF4'
  },
  {
    id: 5,
    title: 'Maintenance',
    subtitle: 'Service & Repair',
    icon: Wrench,
    image: require('../assets/img/mechanic.png'),
    iconColor: '#7C3AED',
    bgColor: '#FAF5FF'
  },
  {
    id: 6,
    title: 'Work Orders',
    subtitle: 'Task Management',
    icon: Ticket,
    image: require('../assets/img/tablet.jpg'),
    iconColor: '#0891B2',
    bgColor: '#F0F9FF'
  }
];

export const stats = [
  { label: 'Active Orders', value: '24', color: '#4F46E5' },
  { label: 'Machines Running', value: '18', color: '#059669' },
  { label: 'Pending QC', value: '7', color: '#EA580C' },
];