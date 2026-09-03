const bcrypt = require('bcryptjs');

const getUsersData = async () => {
  const salt = await bcrypt.genSalt(10);
  const adminPass = await bcrypt.hash('Admin@123', salt);
  const managerPass = await bcrypt.hash('Manager@123', salt);
  const agentPass = await bcrypt.hash('Agent@123', salt);
  const financePass = await bcrypt.hash('Finance@123', salt);
  const marketingPass = await bcrypt.hash('Marketing@123', salt);

  return [
    {
      name: 'Vikramaditya Rao',
      email: 'admin@estateflow.com',
      password: adminPass,
      role: 'ADMIN',
      phone: '+91 98490 12345',
      location: 'Hyderabad',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    },
    {
      name: 'Sunita Reddy',
      email: 'manager@estateflow.com',
      password: managerPass,
      role: 'MANAGER',
      phone: '+91 98480 23456',
      location: 'Hyderabad',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80',
    },
    {
      name: 'Rajesh Sharma',
      email: 'agent@estateflow.com',
      password: agentPass,
      role: 'AGENT',
      phone: '+91 98765 43210',
      location: 'Bengaluru',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
      metrics: { leadsAssigned: 12, dealsClosed: 4, revenueGenerated: 34500000, visitsConducted: 8, conversionRate: 33.3 },
    },
    {
      name: 'Arjun Nambiar',
      email: 'finance@estateflow.com',
      password: financePass,
      role: 'FINANCE',
      phone: '+91 98495 56789',
      location: 'Chennai',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80',
    },
    {
      name: 'Pooja Hegde',
      email: 'marketing@estateflow.com',
      password: marketingPass,
      role: 'MARKETING',
      phone: '+91 98491 87654',
      location: 'Mumbai',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80',
    },
    {
      name: 'Karthik Varma',
      email: 'property@estateflow.com',
      password: adminPass,
      role: 'PROPERTY_MANAGER',
      phone: '+91 98492 34567',
      location: 'Hyderabad',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=256&q=80',
    },
    {
      name: 'Ananya Deshmukh',
      email: 'ananya.agent@estateflow.com',
      password: agentPass,
      role: 'AGENT',
      phone: '+91 97654 32109',
      location: 'Pune',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&q=80',
      metrics: { leadsAssigned: 10, dealsClosed: 3, revenueGenerated: 28000000, visitsConducted: 7, conversionRate: 30.0 },
    },
    {
      name: 'Suresh Chowdary',
      email: 'suresh.agent@estateflow.com',
      password: agentPass,
      role: 'AGENT',
      phone: '+91 99887 76655',
      location: 'Vijayawada',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80',
      metrics: { leadsAssigned: 8, dealsClosed: 2, revenueGenerated: 19500000, visitsConducted: 6, conversionRate: 25.0 },
    },
    {
      name: 'Deepika Iyer',
      email: 'deepika.agent@estateflow.com',
      password: agentPass,
      role: 'AGENT',
      phone: '+91 98223 44556',
      location: 'Chennai',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
      metrics: { leadsAssigned: 9, dealsClosed: 3, revenueGenerated: 31000000, visitsConducted: 9, conversionRate: 33.3 },
    },
    {
      name: 'Manoj Krishna',
      email: 'manoj.agent@estateflow.com',
      password: agentPass,
      role: 'AGENT',
      phone: '+91 98334 55667',
      location: 'Guntur',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&q=80',
      metrics: { leadsAssigned: 7, dealsClosed: 2, revenueGenerated: 14000000, visitsConducted: 5, conversionRate: 28.5 },
    },
  ];
};

module.exports = { getUsersData };