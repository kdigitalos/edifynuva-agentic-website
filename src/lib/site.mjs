// Site-wide facts. Every page reads contact details from here, never from copy.
export const SITE = {
  name: 'Edify Nuva',
  origin: 'https://www.edifynuva.com',
  phone: '+91 99635 71616',
  phoneHref: 'tel:+919963571616',
  whatsapp: 'https://wa.me/919515175554',
  whatsappLabel: '+91 95151 75554',
  usPhone: '+1 256 388 7766',
  usPhoneHref: 'tel:+12563887766',
  email: 'hello@edifynuva.com',
  gtm: 'GTM-PR68MSM3',
  social: [['linkedin', 'https://www.linkedin.com/company/edifyainuva'], ['instagram', 'https://www.instagram.com/edifynuva'], ['youtube', 'https://www.youtube.com/@edifynuva'], ['facebook', 'https://www.facebook.com/edifynuva']],
  hours: 'Mon to Sun, 7 AM to 9 PM IST',
  address: {
    line1: '11th Floor, Meenakshi Tech Park, B-Block',
    line2: 'Gachibowli, Hyderabad 500032',
    locality: 'Hyderabad',
    region: 'Telangana',
    postal: '500032',
    country: 'IN',
    maps: 'https://www.google.com/maps/search/?api=1&query=Meenakshi+Tech+Park+Gachibowli+Hyderabad'
  },
  founded: '2016',
  saturdayClass: {
    label: 'Free FDE class, every Saturday afternoon',
    page: '/free-fde-class-hyderabad'
  }
};

const P = '/programs/';
export const NAV = [
  {
    label: 'FDE programs', wide: true,
    href: '/forward-deployed-engineer-course',
    menu: [
      { label: 'Forward Deployed AI Engineer', logo: '/assets/images/brand/edify-nuva-logo.png', href: P + 'forward-deployed-ai-engineer-course', note: 'Cloud, DevOps and security engineers' },
      { label: 'Salesforce FDE', logo: '/assets/images/logos/salesforce.webp', href: P + 'salesforce-forward-deployed-ai-engineer-course', note: 'Admins, developers and consultants' },
      { label: 'ServiceNow FDE', logo: '/assets/images/logos/servicenow.webp', href: P + 'servicenow-forward-deployed-ai-engineer-course', note: 'Admins, developers and implementers' },
      { label: 'Workday FDE', logo: '/assets/images/logos/workday.svg', href: P + 'workday-forward-deployed-ai-engineer-course', note: 'HRIS admins and integrators' },
      { label: 'Snowflake FDE', logo: '/assets/images/logos/snowflake.svg', href: P + 'snowflake-forward-deployed-ai-engineer-course', note: 'Data engineers' },
      { label: 'Databricks FDE', logo: '/assets/images/logos/databricks.svg', href: P + 'databricks-forward-deployed-ai-engineer-course', note: 'Data engineers' },
      { label: 'Microsoft Fabric FDE', logo: '/assets/images/logos/fabric.svg', href: P + 'microsoft-fabric-forward-deployed-ai-engineer-course', note: 'Data and BI engineers' },
      { label: 'Compare all seven', icon: 'compare', href: '/forward-deployed-engineer-course', note: 'What is shared and what changes' }
    ]
  },
  {
    label: 'Ways to learn', href: '/online-fde-course',
    menu: [
      { label: 'In person in Hyderabad', icon: 'pin', href: '/fde-course-hyderabad', note: 'Meenakshi Tech Park, Gachibowli' },
      { label: 'Live online', icon: 'video', href: '/online-fde-course', note: 'India, USA, UK and the Gulf' },
      { label: 'Free Saturday class', icon: 'calendar', href: '/free-fde-class-hyderabad', note: 'On campus, every Saturday afternoon' },
      { label: 'For students', icon: 'graduate', href: '/fde-course-for-students', note: 'Final year and fresh graduates' },
      { label: 'For career switchers', icon: 'swap', href: '/fde-course-for-career-switchers', note: 'From support, testing or non-IT' },
      { label: 'For working professionals', icon: 'briefcase', href: '/fde-course-for-working-professionals', note: 'Evening and weekend batches' }
    ]
  },
  {
    label: 'All courses', href: '/programs',
    menu: [
      { label: 'Salesforce', logo: '/assets/images/logos/salesforce.webp', href: '/programs#salesforce', note: 'Admin, developer, Data 360, all clouds' },
      { label: 'ServiceNow', logo: '/assets/images/logos/servicenow.webp', href: '/programs#servicenow', note: 'Admin, developer, ITAM, ITOM' },
      { label: 'Workday', logo: '/assets/images/logos/workday.svg', href: '/programs#workday', note: 'HCM, finance, payroll, integrations' },
      { label: 'AI and data', icon: 'brain', href: '/programs#ai-and-data', note: 'AI engineer, data analyst, Power BI' },
      { label: 'Full stack and cloud', icon: 'code', href: '/programs#application-stack', note: 'Python, Java, DevOps' }
    ]
  },
  {
    label: 'Resources', href: '/knowledge-base',
    menu: [
      { label: 'Knowledge base', icon: 'layers', href: '/knowledge-base', note: 'AI and platform terms, explained' },
      { label: 'What is an FDE?', icon: 'question', href: '/what-is-a-forward-deployed-ai-engineer', note: 'The role explained' },
      { label: 'Career guidance', icon: 'compass', href: '/career-guidance', note: 'Roadmaps by background' },
      { label: 'Salary guide', icon: 'money', href: '/forward-deployed-engineer-salary', note: 'India and global ranges, sourced' },
      { label: 'Interview questions', icon: 'chat', href: '/fde-interview-questions', note: 'With model answers' },
      { label: 'Blog', icon: 'book', href: '/blog', note: 'Practice, platforms and careers' }
    ]
  },
  { label: 'Alumni', href: '/alumni' },
  { label: 'About', href: '/about' }
];
