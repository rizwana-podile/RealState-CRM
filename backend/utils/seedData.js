const User = require('../models/User');
const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Property = require('../models/Property');
const Deal = require('../models/Deal');
const SiteVisit = require('../models/SiteVisit');
const FollowUp = require('../models/FollowUp');
const Task = require('../models/Task');
const Communication = require('../models/Communication');
const Document = require('../models/Document');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const Campaign = require('../models/Campaign');

const { getUsersData } = require('./sampleUsers');
const { getPropertiesList } = require('./sampleProperties');
const { getLeadsAndCustomers } = require('./sampleLeads');

const seedData = async () => {
  try {
    console.log('Seeding EstateFlow CRM Database...');

    // Clear all existing collections
    await Promise.all([
      User.deleteMany(),
      Lead.deleteMany(),
      Customer.deleteMany(),
      Property.deleteMany(),
      Deal.deleteMany(),
      SiteVisit.deleteMany(),
      FollowUp.deleteMany(),
      Task.deleteMany(),
      Communication.deleteMany(),
      Document.deleteMany(),
      Payment.deleteMany(),
      Notification.deleteMany(),
      Campaign.deleteMany(),
    ]);

    // 1. Users
    const usersData = await getUsersData();
    const createdUsers = await User.insertMany(usersData);
    const agents = createdUsers.filter(u => u.role === 'AGENT');
    const adminUser = createdUsers.find(u => u.role === 'ADMIN');
    console.log(`Created ${createdUsers.length} users.`);

    // 2. Properties (30 properties)
    const propertiesData = getPropertiesList(agents);
    const createdProperties = await Property.insertMany(propertiesData);
    console.log(`Created ${createdProperties.length} properties.`);

    // 3. Leads (30) and Customers (20)
    const { leads: rawLeads, customers: rawCustomers } = getLeadsAndCustomers(agents, createdProperties);
    const createdCustomers = await Customer.insertMany(rawCustomers);
    console.log(`Created ${createdCustomers.length} customers.`);

    // Link converted leads
    for (let i = 0; i < 8; i++) {
      rawLeads[i].status = 'Converted';
      rawLeads[i].convertedCustomer = createdCustomers[i]._id;
    }
    const createdLeads = await Lead.insertMany(rawLeads);
    console.log(`Created ${createdLeads.length} leads.`);

    // 4. Deals (15 across 9 stages)
    const dealStages = [
      'New Opportunity', 'Qualified', 'Property Shortlisted', 'Site Visit',
      'Negotiation', 'Agreement', 'Payment', 'Closed Won', 'Closed Lost'
    ];

    const dealTitles = [
      'Aparna CyberLife 3BHK Sale - Dr. Kulkarni',
      'Prestige Lakeside Villa Acquisition - Padma Priya',
      'Worli Sea Face Penthouse - Anil Singhania',
      'My Home Bhooja Premium Unit - Dr. Mohan Reddy',
      'Eon IT Park Kharadi Commercial Lease - Shweta Tiwari',
      'Jubilee Hills Royal Estate Sale - Sunita Gavaskar',
      'Kalyani Nagar Penthouse Deal - Amitabh Sen',
      'Sobha Dream Acres 2BHK Sale - Ravi Teja',
      'Banjara Hills Corporate Floor Lease - Meenakshi Retail',
      'Anna Nagar West Villa Deal - Sowmya Subramaniam',
      'Phoenix One West Flat Purchase - Deepa Narayan',
      'Amaravati Villa Plot Booking - Chaitanya Krishna',
      'Total Environment Duplex Sale - Sunil Gavaskar',
      'Adarsh Palm Retreat Luxury Deal - Lakshmi Narayanan',
      'Guntur Amaravati Heights Apartment - Ramesh Chowdary',
    ];

    const dealsData = dealTitles.map((title, i) => {
      const cust = createdCustomers[i % createdCustomers.length];
      const prop = createdProperties[i % createdProperties.length];
      const agent = agents[i % agents.length];
      const stage = dealStages[i % dealStages.length];
      const value = prop.price || 15000000;
      const isWon = stage === 'Closed Won';
      const isPayment = stage === 'Payment';
      const paidAmount = isWon ? value : (isPayment ? Math.round(value * 0.4) : (stage === 'Agreement' ? Math.round(value * 0.1) : 0));

      return {
        title,
        customer: cust._id,
        property: prop._id,
        agent: agent._id,
        value,
        paidAmount,
        stage,
        priority: i % 3 === 0 ? 'High' : 'Medium',
        probability: isWon ? 100 : (stage === 'Closed Lost' ? 0 : 20 + (dealStages.indexOf(stage) * 10)),
        expectedCloseDate: new Date(Date.now() + (i * 3 + 5) * 24 * 60 * 60 * 1000),
        closingDate: isWon ? new Date() : null,
        timeline: [
          { stage: 'New Opportunity', notes: 'Deal created in pipeline', by: agent.name, date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
          { stage, notes: `Advanced to ${stage}`, by: agent.name, date: new Date() },
        ],
        notes: [
          { content: `Client agreed on terms. Inspection report shared and approved.`, authorName: agent.name, createdAt: new Date() },
        ],
      };
    });

    const createdDeals = await Deal.insertMany(dealsData);
    console.log(`Created ${createdDeals.length} deals.`);

    // 5. Site Visits (20)
    const visitStatuses = ['Scheduled', 'Confirmed', 'Completed', 'Cancelled', 'Rescheduled'];
    const visitsData = Array.from({ length: 20 }, (_, i) => {
      const cust = createdCustomers[i % createdCustomers.length];
      const prop = createdProperties[i % createdProperties.length];
      const agent = agents[i % agents.length];
      const status = visitStatuses[i % visitStatuses.length];

      return {
        customer: cust._id,
        property: prop._id,
        agent: agent._id,
        date: new Date(Date.now() + (i - 10) * 24 * 60 * 60 * 1000),
        time: `${10 + (i % 6)}:00 AM`,
        location: prop.location,
        status,
        notes: `Property tour for ${prop.propertyName} with ${cust.name}.`,
        feedback: status === 'Completed' ? 'Client loved the natural lighting and clubhouse.' : '',
        rating: status === 'Completed' ? 5 : undefined,
      };
    });
    await SiteVisit.insertMany(visitsData);
    console.log('Created 20 site visits.');

    // 6. Follow-ups (30)
    const followUpTypes = ['Call', 'Email', 'WhatsApp', 'Meeting', 'Site Visit'];
    const priorities = ['Low', 'Medium', 'High', 'Urgent'];
    const followUpsData = Array.from({ length: 30 }, (_, i) => {
      const cust = createdCustomers[i % createdCustomers.length];
      const lead = createdLeads[i % createdLeads.length];
      const agent = agents[i % agents.length];
      const status = i < 15 ? 'Completed' : 'Pending';

      return {
        lead: lead._id,
        customer: cust._id,
        agent: agent._id,
        date: new Date(Date.now() + (i - 15) * 24 * 60 * 60 * 1000),
        time: `${11 + (i % 5)}:30 AM`,
        type: followUpTypes[i % followUpTypes.length],
        priority: priorities[i % priorities.length],
        status,
        notes: `Follow up regarding loan pre-approval and legal title verification.`,
        outcome: status === 'Completed' ? 'Customer confirmed readiness for next negotiation round.' : '',
      };
    });
    await FollowUp.insertMany(followUpsData);
    console.log('Created 30 follow-ups.');

    // 7. Tasks (20)
    const tasksData = [
      'Prepare sale agreement draft for CyberLife Apartment',
      'Collect PAN & Aadhaar KYC documents from Dr. Kulkarni',
      'Arrange site visit transport for Worli Sea Face Penthouse',
      'Verify RERA compliance certificate for Guntur project',
      'Send revised floor plan brochure via WhatsApp to Padma Priya',
      'Coordinate with ICICI Bank for home loan sanction letter',
      'Update property listing price index for Whitefield Villa',
      'Follow up on token advance payment receipt',
      'Inspect handover readiness of Kalyani Nagar penthouse',
      'Schedule deed registration slot at Madhapur Sub-Registrar Office',
      'Prepare quarterly sales review presentation for Sunita Reddy',
      'Upload audited title search report to document manager',
      'Send reminder for upcoming site visit tomorrow at 11 AM',
      'Collect final NOC certificate from municipal corporation',
      'Conduct video walk-through tour for NRI client in USA',
      'Verify parking bay allotment letter for Bhooja sky residence',
      'Review Google Search campaign lead acquisition cost',
      'Update CRM deal stage for Jubilee Hills estate',
      'Draft tenant agreement for Kharadi commercial workspace',
      'Generate monthly GST invoice receipt for token advance',
    ].map((title, i) => {
      const isDone = i % 3 === 0;
      return {
        title,
        description: 'Ensure complete verification and adherence to EstateFlow standards.',
        assignedUser: agents[i % agents.length]._id,
        priority: priorities[i % priorities.length],
        dueDate: new Date(Date.now() + (i - 5) * 24 * 60 * 60 * 1000),
        relatedCustomer: createdCustomers[i % createdCustomers.length]._id,
        relatedProperty: createdProperties[i % createdProperties.length]._id,
        status: isDone ? 'Completed' : (i % 2 === 0 ? 'In Progress' : 'Pending'),
        completedAt: isDone ? new Date() : null,
      };
    });
    await Task.insertMany(tasksData);
    console.log('Created 20 tasks.');

    // 8. Payments (20)
    const paymentMethods = ['Bank Transfer', 'UPI', 'Cheque', 'Card', 'Cash'];
    const paymentsData = Array.from({ length: 20 }, (_, i) => {
      const deal = createdDeals[i % createdDeals.length];
      const isPaid = i < 16;
      const amount = Math.floor((Math.random() * 20 + 5)) * 100000;

      return {
        customer: deal.customer,
        property: deal.property,
        deal: deal._id,
        amount,
        paymentMethod: paymentMethods[i % paymentMethods.length],
        status: isPaid ? 'Paid' : 'Pending',
        transactionId: `TXN-2026-${100000 + i * 137}`,
        receiptNumber: `RCP-EF-${5000 + i}`,
        date: new Date(Date.now() - (30 - i) * 24 * 60 * 60 * 1000),
        notes: `Milestone booking installment towards ${deal.title}`,
        recordedBy: adminUser._id,
      };
    });
    await Payment.insertMany(paymentsData);
    console.log('Created 20 payments.');

    // 9. Communications, Documents, Notifications, Campaigns
    const commsData = Array.from({ length: 15 }, (_, i) => ({
      customer: createdCustomers[i % createdCustomers.length]._id,
      agent: agents[i % agents.length]._id,
      type: ['Call', 'WhatsApp', 'Email', 'Meeting'][i % 4],
      date: new Date(Date.now() - (15 - i) * 24 * 60 * 60 * 1000),
      subject: `Discussion regarding pricing & payment schedule`,
      notes: `Walkthrough of payment terms and milestone schedule.`,
      outcome: 'Customer agreed to review agreement draft.',
    }));
    await Communication.insertMany(commsData);

    const docTypes = ['ID Proof', 'Agreement', 'Contract', 'Property Documents', 'Payment Receipt'];
    const docsData = Array.from({ length: 15 }, (_, i) => ({
      name: `${docTypes[i % docTypes.length]} - ${createdCustomers[i % createdCustomers.length].name}`,
      type: docTypes[i % docTypes.length],
      customer: createdCustomers[i % createdCustomers.length]._id,
      property: createdProperties[i % createdProperties.length]._id,
      deal: createdDeals[i % createdDeals.length]._id,
      status: i % 4 === 0 ? 'Pending' : 'Verified',
      fileSize: `${(Math.random() * 3 + 1).toFixed(1)} MB`,
      fileUrl: `https://storage.estateflow.com/docs/doc_${1000 + i}.pdf`,
      uploadedBy: adminUser._id,
    }));
    await Document.insertMany(docsData);

    const notificationsData = [
      { user: adminUser._id, title: 'Token Advance Received', message: 'Payment of ₹25,00,000 received for Aparna CyberLife 3BHK', type: 'payment', link: '/finance/payments' },
      { user: adminUser._id, title: 'High-Value Deal Closed', message: 'Worli Sea Face Penthouse deal closed won at ₹4.80 Cr', type: 'deal', link: '/deals' },
      { user: agents[0]._id, title: 'New Lead Assigned', message: 'Dr. Raghavendra Kulkarni has been assigned to you', type: 'lead', link: '/leads' },
      { user: agents[0]._id, title: 'Site Visit Confirmed', message: 'Site visit confirmed for Prestige Lakeside Villa tomorrow at 10:00 AM', type: 'siteVisit', link: '/activities/site-visits' },
      { user: agents[1]._id, title: 'Follow-up Due Today', message: 'Scheduled call with Anil Kumar Singhania regarding loan sanction', type: 'followUp', link: '/activities/follow-ups' },
    ];
    await Notification.insertMany(notificationsData);

    const campaignsData = [
      { name: 'Hyderabad Q3 Luxury Living Drive', platform: 'Meta Ads', budget: 500000, spent: 420000, leadsGenerated: 142, conversions: 18, status: 'Active' },
      { name: 'Bengaluru Tech Corridor Search Ads', platform: 'Google Search', budget: 450000, spent: 390000, leadsGenerated: 110, conversions: 14, status: 'Active' },
      { name: 'Mumbai Sea-Facing Properties Exclusive', platform: '99acres Banner', budget: 350000, spent: 350000, leadsGenerated: 85, conversions: 9, status: 'Completed' },
      { name: 'Vijayawada Capital City Villa Plots Promo', platform: 'MagicBricks Promoted', budget: 200000, spent: 180000, leadsGenerated: 64, conversions: 11, status: 'Active' },
      { name: 'Pune High-Rise Investor Conclave', platform: 'Email Blast', budget: 150000, spent: 150000, leadsGenerated: 52, conversions: 6, status: 'Completed' },
    ];
    await Campaign.insertMany(campaignsData);

    console.log('EstateFlow CRM Database successfully populated!');
    return true;
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};

module.exports = seedData;