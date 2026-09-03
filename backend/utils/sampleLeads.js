const getLeadsAndCustomers = (agents, properties) => {
  const leadSources = ['Website', 'MagicBricks', '99acres', 'Social Media', 'Referral', 'Walk-in', 'Direct', 'Campaign'];
  const leadNames = [
    'Dr. Raghavendra Kulkarni', 'Padma Priya V', 'Chaitanya Krishna', 'Anil Kumar Singhania',
    'Shweta Tiwari', 'Gautam Namboodiri', 'Suresh Babu Naidu', 'Kavitha Ranganathan',
    'Vikram Sethi', 'Madhavi Latha', 'Prakash Chandra Das', 'Sneha Deshpande',
    'Harishchandran M', 'Divya Nair', 'Balaji Subramanian', 'Prathap Reddy',
    'Archana Joshi', 'Venkat Ramana Rao', 'Swathi Mukund', 'Ashwin Pillai',
    'Sangeetha Iyer', 'Naveen Jindal', 'Deepa Jayaraman', 'Rajendra Prasad Verma',
    'Pooja Bhatt', 'Girish Karnad', 'Bhavani Shankar', 'Tarun Vijay',
    'Anand Mahindra', 'Rekha Chandrasekhar'
  ];

  const leadStatuses = ['New', 'Contacted', 'Qualified', 'Site Visit', 'Negotiation', 'Converted', 'Lost'];
  const priorities = ['Low', 'Medium', 'High', 'Urgent'];

  const leads = leadNames.map((name, i) => {
    const prop = properties[i % properties.length];
    const budget = Math.floor((Math.random() * 250 + 60)) * 100000;
    const status = i < 8 ? 'Converted' : leadStatuses[i % leadStatuses.length];
    const agent = agents[i % agents.length];

    return {
      name,
      email: `${name.toLowerCase().replace(/[^a-z]/g, '.')}${i}@gmail.com`,
      phone: `+91 ${Math.floor(9000000000 + Math.random() * 999999999)}`,
      location: prop.city,
      preferredLocation: prop.location,
      budget,
      source: leadSources[i % leadSources.length],
      propertyType: prop.propertyType,
      requirement: `Looking for a spacious ${prop.bedrooms || 3} BHK in ${prop.city} near good connectivity.`,
      assignedAgent: agent._id,
      priority: priorities[i % priorities.length],
      status,
      interestedProperties: [prop._id],
      notes: [
        {
          content: `Inquired regarding ${prop.propertyName}. Expressed keen interest.`,
          author: agent._id,
          authorName: agent.name,
          createdAt: new Date(Date.now() - (30 - i) * 24 * 60 * 60 * 1000),
        },
      ],
      timeline: [
        { action: 'Lead Captured', description: `Inquiry received via ${leadSources[i % leadSources.length]}`, by: 'System', date: new Date(Date.now() - (30 - i) * 24 * 60 * 60 * 1000) },
        { action: 'Agent Assigned', description: `Assigned to ${agent.name}`, by: 'Sunita Reddy (Manager)', date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000) },
      ],
      nextFollowUp: new Date(Date.now() + (i % 7 + 1) * 24 * 60 * 60 * 1000),
    };
  });

  const customerProfiles = [
    { name: 'Dr. Raghavendra Kulkarni', occupation: 'Chief Cardiac Surgeon', address: 'Plot 42, Jubilee Hills, Hyderabad', budget: 28000000 },
    { name: 'Padma Priya V', occupation: 'VP Product Engineering', address: 'Flat 402, Indiranagar, Bengaluru', budget: 35000000 },
    { name: 'Chaitanya Krishna', occupation: 'Director, Krishna Logistics', address: 'MG Road, Benz Circle, Vijayawada', budget: 19000000 },
    { name: 'Anil Kumar Singhania', occupation: 'Managing Director, Textiles', address: 'Bandra West, Mumbai', budget: 52000000 },
    { name: 'Shweta Tiwari', occupation: 'Senior Architect', address: 'Boat Club Road, Pune', budget: 22000000 },
    { name: 'Gautam Namboodiri', occupation: 'Fintech Entrepreneur', address: 'OMR Road, Chennai', budget: 18000000 },
    { name: 'Suresh Babu Naidu', occupation: 'Agro Industrialist', address: 'Guntur Rural, Andhra Pradesh', budget: 14000000 },
    { name: 'Kavitha Ranganathan', occupation: 'Corporate Counsel', address: 'Koramangala 4th Block, Bengaluru', budget: 31000000 },
    { name: 'Harish Chandra Verma', occupation: 'Senior Consultant', address: 'Madhapur, Hyderabad', budget: 25000000 },
    { name: 'Sowmya Subramaniam', occupation: 'Investment Banker', address: 'Alwarpet, Chennai', budget: 39000000 },
    { name: 'Ravi Teja Jonnalagadda', occupation: 'Tech Lead, Microsoft', address: 'Kondapur, Hyderabad', budget: 16500000 },
    { name: 'Meenakshi Sundaram', occupation: 'Retail Chain Owner', address: 'T. Nagar, Chennai', budget: 45000000 },
    { name: 'Amitabh Sen', occupation: 'Management Consultant', address: 'Viman Nagar, Pune', budget: 24000000 },
    { name: 'Deepa Narayan', occupation: 'Professor, IIM-B', address: 'JP Nagar 7th Phase, Bengaluru', budget: 27000000 },
    { name: 'B. V. R. Mohan Reddy', occupation: 'Industrialist', address: 'Road 10, Banjara Hills, Hyderabad', budget: 85000000 },
    { name: 'Sunil Gavaskar K', occupation: 'Real Estate Investor', address: 'Prabhadevi, Mumbai', budget: 65000000 },
    { name: 'Lakshmi Narayanan', occupation: 'Chartered Accountant', address: 'Adyar, Chennai', budget: 21000000 },
    { name: 'V. Satish Kumar', occupation: 'Pharma Executive', address: 'Nallagandla, Hyderabad', budget: 15500000 },
    { name: 'Preeti Deshmukh', occupation: 'Software Architect', address: 'Hinjewadi Phase 2, Pune', budget: 17500000 },
    { name: 'Ramesh Chowdary', occupation: 'Civil Contractor', address: 'Vidhyadharapuram, Vijayawada', budget: 18500000 },
  ];

  const customers = customerProfiles.map((cp, idx) => {
    const agent = agents[idx % agents.length];
    return {
      name: cp.name,
      email: `${cp.name.toLowerCase().replace(/[^a-z]/g, '.')}${idx}@gmail.com`,
      phone: `+91 ${Math.floor(9100000000 + Math.random() * 899999999)}`,
      address: cp.address,
      occupation: cp.occupation,
      budget: cp.budget,
      propertyPreferences: ['Apartment', 'Villa'],
      preferredLocations: [properties[idx % properties.length].city],
      assignedAgent: agent._id,
      status: idx < 4 ? 'Purchased' : (idx < 12 ? 'Negotiating' : 'Active'),
      interestedProperties: [
        properties[idx % properties.length]._id,
        properties[(idx + 3) % properties.length]._id,
      ],
      notes: [
        {
          content: 'KYC documents and preliminary preference intake completed.',
          author: agent._id,
          authorName: agent.name,
          createdAt: new Date(Date.now() - (20 - idx) * 24 * 60 * 60 * 1000),
        },
      ],
      timeline: [
        { action: 'Customer Onboarded', description: 'Customer file opened in EstateFlow CRM', date: new Date(Date.now() - (20 - idx) * 24 * 60 * 60 * 1000), by: 'Vikramaditya Rao (Admin)' },
      ],
    };
  });

  return { leads, customers };
};

module.exports = { getLeadsAndCustomers };