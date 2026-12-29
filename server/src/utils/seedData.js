const PERMISSIONS = [
  { key: '*', name: 'Full System Access', module: 'system', description: 'Unrestricted access to all admin modules' },
  { key: 'dashboard.view', name: 'View Dashboard', module: 'dashboard' },
  { key: 'website.manage', name: 'Manage Website Content', module: 'website' },
  { key: 'navigation.manage', name: 'Manage Navigation', module: 'navigation' },
  { key: 'features.manage', name: 'Manage ERP Features', module: 'features' },
  { key: 'pricing.manage', name: 'Manage Pricing Plans', module: 'pricing' },
  { key: 'releases.manage', name: 'Manage Software Releases', module: 'releases' },
  { key: 'enquiries.manage', name: 'Manage Demo & Contact Enquiries', module: 'enquiries' },
  { key: 'blog.manage', name: 'Manage Blog & Categories', module: 'blog' },
  { key: 'resources.manage', name: 'Manage Resources', module: 'resources' },
  { key: 'faq.manage', name: 'Manage FAQs', module: 'faq' },
  { key: 'testimonials.manage', name: 'Manage Testimonials', module: 'testimonials' },
  { key: 'media.manage', name: 'Manage Media Library', module: 'media' },
  { key: 'seo.manage', name: 'Manage SEO Settings', module: 'seo' },
  { key: 'support.manage', name: 'Manage Support Tickets', module: 'support' },
  { key: 'users.manage', name: 'Manage Users & Roles', module: 'users' },
  { key: 'analytics.view', name: 'View Analytics & Audit Logs', module: 'analytics' },
];

const ROLES = [
  {
    name: 'Super Admin',
    slug: 'super-admin',
    description: 'Complete access across all website modules, releases, users, and settings.',
    permissions: ['*'],
    isSystem: true,
  },
  {
    name: 'Content Editor',
    slug: 'content-editor',
    description: 'Manages website copy, blogs, resources, FAQs, testimonials, and SEO metadata.',
    permissions: ['dashboard.view', 'website.manage', 'blog.manage', 'resources.manage', 'faq.manage', 'testimonials.manage', 'media.manage', 'seo.manage'],
    isSystem: true,
  },
  {
    name: 'Release Manager',
    slug: 'release-manager',
    description: 'Manages software builds, checksums, release notes, and download center publishing.',
    permissions: ['dashboard.view', 'releases.manage', 'analytics.view'],
    isSystem: true,
  },
  {
    name: 'Support & Leads Analyst',
    slug: 'support-analyst',
    description: 'Handles demo enquiries, contact messages, and support tickets.',
    permissions: ['dashboard.view', 'enquiries.manage', 'support.manage'],
    isSystem: true,
  },
];

const NAVIGATION_ITEMS = [
  { label: 'Product', path: '/product', location: 'header', order: 1 },
  { label: 'Features', path: '/features', location: 'header', order: 2 },
  { label: 'User Panels', path: '/user-panels', location: 'header', order: 3 },
  { label: 'Download', path: '/download', location: 'header', order: 4, badge: 'App' },
  { label: 'Pricing', path: '/pricing', location: 'header', order: 5 },
  { label: 'Resources', path: '/resources', location: 'header', order: 6 },
  { label: 'About', path: '/about', location: 'header', order: 7 },
  { label: 'Contact', path: '/contact', location: 'header', order: 8 },

  { label: 'Overview', path: '/product', location: 'footer_product', order: 1 },
  { label: 'Features', path: '/features', location: 'footer_product', order: 2 },
  { label: 'User Panels', path: '/user-panels', location: 'footer_product', order: 3 },
  { label: 'Pricing', path: '/pricing', location: 'footer_product', order: 4 },
  { label: 'Download Software', path: '/download', location: 'footer_product', order: 5 },

  { label: 'Blog', path: '/blog', location: 'footer_resources', order: 1 },
  { label: 'Documentation', path: '/resources?type=documentation', location: 'footer_resources', order: 2 },
  { label: 'Tutorials', path: '/resources?type=tutorial', location: 'footer_resources', order: 3 },
  { label: 'FAQs', path: '/support#faqs', location: 'footer_resources', order: 4 },
  { label: 'Support', path: '/support', location: 'footer_resources', order: 5 },

  { label: 'About iDigiCampus', path: '/about', location: 'footer_company', order: 1 },
  { label: 'Founder', path: '/about#founder', location: 'footer_company', order: 2 },
  { label: 'Contact', path: '/contact', location: 'footer_company', order: 3 },
  { label: 'Partnerships', path: '/contact?type=partnership', location: 'footer_company', order: 4 },

  { label: 'Privacy Policy', path: '/privacy-policy', location: 'footer_legal', order: 1 },
  { label: 'Terms & Conditions', path: '/terms-and-conditions', location: 'footer_legal', order: 2 },
  { label: 'Cookie Policy', path: '/cookie-policy', location: 'footer_legal', order: 3 },
  { label: 'Refund Policy', path: '/refund-policy', location: 'footer_legal', order: 4 },
  { label: 'Data Protection', path: '/data-protection', location: 'footer_legal', order: 5 },
  { label: 'Software License', path: '/software-license', location: 'footer_legal', order: 6 },
];

const FEATURES = [
  {
    number: 1,
    slug: 'dashboard-analytics',
    title: 'Dashboard & Analytics',
    category: 'Analytics',
    icon: 'BarChart3',
    shortDescription: 'Real-time overview of student strength, staff, attendance, fee collection, pending fees, and school activities.',
    description: 'Real-time overview of student strength, staff, attendance, fee collection, pending fees, and school activities.',
    benefits: [
      'Instant visibility into student strength and staff counts',
      'Live tracking of daily attendance and school activities',
      'Clear summary of fee collection and pending fees',
    ],
    highlights: ['Student & Staff Strength', 'Attendance Overview', 'Fee Collection & Dues', 'School Activity Feed'],
    previewMetrics: [{ label: 'Visibility', value: 'Real-time' }, { label: 'Access', value: 'Role-Based' }],
    isFeatured: true,
    order: 1,
  },
  {
    number: 2,
    slug: 'admission-management',
    title: 'Admission Management',
    category: 'Admissions',
    icon: 'UserPlus',
    shortDescription: 'Online admission enquiries, application tracking, document management, and student enrollment.',
    description: 'Online admission enquiries, application tracking, document management, and student enrollment.',
    benefits: [
      'Centralized online admission enquiry intake',
      'Clear application status tracking from enquiry to approval',
      'Digital document management and direct student enrollment',
    ],
    highlights: ['Online Enquiries', 'Application Tracking', 'Document Management', 'Student Enrollment'],
    previewMetrics: [{ label: 'Pipeline', value: 'End-to-End' }, { label: 'Documents', value: 'Digital' }],
    isFeatured: true,
    order: 2,
  },
  {
    number: 3,
    slug: 'student-teacher-management',
    title: 'Student & Teacher Management',
    category: 'People',
    icon: 'Users',
    shortDescription: 'Student profiles, teacher profiles, class assignments, subject allocation, and academic records.',
    description: 'Student profiles, teacher profiles, class assignments, subject allocation, and academic records.',
    benefits: [
      'Structured student and teacher profiles in one directory',
      'Simple class assignments and subject allocation',
      'Centralized academic records for every student',
    ],
    highlights: ['Student Profiles', 'Teacher Profiles', 'Class Assignments', 'Subject Allocation'],
    previewMetrics: [{ label: 'Profiles', value: 'Centralized' }, { label: 'Records', value: 'Academic' }],
    isFeatured: true,
    order: 3,
  },
  {
    number: 4,
    slug: 'academic-timetable-management',
    title: 'Academic & Timetable Management',
    category: 'Academics',
    icon: 'Calendar',
    shortDescription: 'Academic sessions, classes, sections, subjects, departments, and timetable scheduling.',
    description: 'Academic sessions, classes, sections, subjects, departments, and timetable scheduling.',
    benefits: [
      'Organized academic sessions, classes, and sections',
      'Clear department and subject structure across the school',
      'Conflict-free timetable scheduling for teachers and students',
    ],
    highlights: ['Academic Sessions', 'Classes & Sections', 'Subjects & Departments', 'Timetable Scheduling'],
    previewMetrics: [{ label: 'Scheduling', value: 'Conflict-Free' }, { label: 'Structure', value: 'Session-Wise' }],
    isFeatured: true,
    order: 4,
  },
  {
    number: 5,
    slug: 'attendance-management',
    title: 'Attendance Management',
    category: 'Attendance',
    icon: 'CheckSquare',
    shortDescription: 'Daily student and teacher attendance, attendance reports, and attendance tracking.',
    description: 'Daily student and teacher attendance, attendance reports, and attendance tracking.',
    benefits: [
      'Fast daily attendance marking for students and teachers',
      'Clear attendance tracking across classes and sessions',
      'Structured attendance reports ready for review',
    ],
    highlights: ['Student Attendance', 'Teacher Attendance', 'Attendance Reports', 'Attendance Tracking'],
    previewMetrics: [{ label: 'Tracking', value: 'Daily' }, { label: 'Reports', value: 'Summary Ready' }],
    isFeatured: true,
    order: 5,
  },
  {
    number: 6,
    slug: 'fee-financial-management',
    title: 'Fee & Financial Management',
    category: 'Finance',
    icon: 'Wallet',
    shortDescription: 'Fee collection, pending payments, payment history, digital receipts, and expense tracking.',
    description: 'Fee collection, pending payments, payment history, digital receipts, and expense tracking.',
    benefits: [
      'Clear visibility into collected and pending fees',
      'Complete payment history with downloadable digital receipts',
      'Organized tracking of extra school expenses',
    ],
    highlights: ['Fee Collection', 'Pending Payments', 'Digital Receipts', 'Expense Tracking'],
    previewMetrics: [{ label: 'Receipts', value: 'Digital' }, { label: 'Expenses', value: 'Tracked' }],
    isFeatured: true,
    order: 6,
  },
  {
    number: 7,
    slug: 'examination-marksheet',
    title: 'Examination & Marksheet',
    category: 'Examinations',
    icon: 'Award',
    shortDescription: 'Exam scheduling, marks entry, result management, and marksheet generation.',
    description: 'Exam scheduling, marks entry, result management, and marksheet generation.',
    benefits: [
      'Structured exam scheduling across classes and subjects',
      'Simple marks entry and accurate result management',
      'Instant digital marksheet generation and publishing',
    ],
    highlights: ['Exam Scheduling', 'Marks Entry', 'Result Management', 'Marksheet Generation'],
    previewMetrics: [{ label: 'Results', value: 'Automated' }, { label: 'Marksheets', value: 'Digital' }],
    isFeatured: true,
    order: 7,
  },
  {
    number: 8,
    slug: 'leave-announcements',
    title: 'Leave & Announcements',
    category: 'Communication',
    icon: 'Bell',
    shortDescription: 'Student leave requests, teacher approvals, school announcements, and updates.',
    description: 'Student leave requests, teacher approvals, school announcements, and updates.',
    benefits: [
      'Streamlined student leave request submission',
      'Fast teacher approval workflow with status tracking',
      'School-wide and class-level announcements and updates',
    ],
    highlights: ['Leave Requests', 'Teacher Approvals', 'School Announcements', 'Live Updates'],
    previewMetrics: [{ label: 'Workflow', value: 'Approval-Based' }, { label: 'Updates', value: 'Instant' }],
    isFeatured: true,
    order: 8,
  },
];

const PRICING_PLANS = [
  {
    name: 'Starter',
    slug: 'starter',
    tagline: 'Sample plan for emerging colleges starting digital transformation',
    isSamplePricing: true,
    monthlyPrice: 9999,
    yearlyPrice: 7999,
    currency: 'INR',
    priceDisplayMonthly: '₹9,999',
    priceDisplayYearly: '₹7,999',
    isCustom: false,
    isPopular: false,
    limits: {
      students: 'Up to 500 students (Sample)',
      teachers: 'Up to 40 teachers (Sample)',
      adminAccounts: '3 Admin accounts',
      storage: '50 GB Cloud Storage',
      academicModules: 'Core (Admissions, Attendance, Timetable)',
      financeModules: 'Fee Billing & Receipts',
      mobileAccess: 'Web Responsive + Mobile Ready',
      desktopAccess: 'Optional Windows Client',
      reports: 'Standard Academic & Fee Reports',
      integrations: 'Email & Payment Gateway Ready',
      support: 'Business Hours Email & Ticket Support',
      customBranding: 'Institution Logo & Header',
    },
    features: ['Admission & Student Records', 'Daily Attendance Tracking', 'Timetable & Announcements', 'Fee Collection & Receipts', 'Teacher & Student Portals'],
    ctaLabel: 'Request Starter Quote',
    ctaLink: '/demo?plan=starter',
    order: 1,
  },
  {
    name: 'Professional',
    slug: 'professional',
    tagline: 'Sample plan for growing autonomous & degree institutions',
    isSamplePricing: true,
    monthlyPrice: 24999,
    yearlyPrice: 19999,
    currency: 'INR',
    priceDisplayMonthly: '₹24,999',
    priceDisplayYearly: '₹19,999',
    isCustom: false,
    isPopular: true,
    limits: {
      students: 'Up to 2,500 students (Sample)',
      teachers: 'Up to 200 teachers (Sample)',
      adminAccounts: '4 Role-Based Panels',
      storage: '250 GB Cloud Storage',
      academicModules: 'Academics, Timetable, Exams & Marksheets',
      financeModules: 'Fee Collection, Receipts & Extra Expenses',
      mobileAccess: 'Android & iOS App Access',
      desktopAccess: 'Windows Desktop Software Included',
      reports: 'Dashboard & Attendance/Fee Reports',
      integrations: 'Email & Payment Gateway Ready',
      support: 'Priority Support + Dedicated Onboarding',
      customBranding: 'Custom Domain & Portal Branding',
    },
    features: ['All Starter Modules', 'Examination & Marksheet Generation', 'Daily Student & Teacher Attendance', 'Leave Requests & Teacher Approvals', 'School Announcements & Updates'],
    ctaLabel: 'Book Professional Demo',
    ctaLink: '/demo?plan=professional',
    order: 2,
  },
  {
    name: 'Enterprise',
    slug: 'enterprise',
    tagline: 'Sample plan for large campuses & multi-department colleges',
    isSamplePricing: true,
    monthlyPrice: 49999,
    yearlyPrice: 39999,
    currency: 'INR',
    priceDisplayMonthly: '₹49,999',
    priceDisplayYearly: '₹39,999',
    isCustom: false,
    isPopular: false,
    limits: {
      students: 'Up to 10,000 students (Sample)',
      teachers: 'Unlimited faculty accounts',
      adminAccounts: 'Unlimited RBAC Admin accounts',
      storage: '1 TB Cloud Storage',
      academicModules: 'All 8 Core School ERP Features',
      financeModules: 'Fee Collection, Receipts & Expense Tracking',
      mobileAccess: 'White-Label Ready Mobile Apps',
      desktopAccess: 'Multi-Terminal Windows Desktop Suite',
      reports: 'Executive BI + Custom Report Builder',
      integrations: 'Email, Payment Gateway & Cloud Storage Ready',
      support: '24/7 Priority SLA + Account Manager',
      customBranding: 'Full Institutional White-Labeling',
    },
    features: ['All 8 Core School ERP Features Unlocked', 'Dashboard & Analytics', 'Admission, Student & Teacher Management', 'Attendance, Exam & Marksheet', 'Fees, Expenses, Leave & Announcements'],
    ctaLabel: 'Contact Enterprise Sales',
    ctaLink: '/demo?plan=enterprise',
    order: 3,
  },
  {
    name: 'Custom / University',
    slug: 'custom-university',
    tagline: 'Tailored multi-campus architecture for universities & institution groups',
    isSamplePricing: true,
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: 'INR',
    priceDisplayMonthly: 'Custom',
    priceDisplayYearly: 'Custom',
    isCustom: true,
    isPopular: false,
    limits: {
      students: 'Unlimited / Multi-Campus',
      teachers: 'Unlimited',
      adminAccounts: 'Multi-Tenant Super Admin Hierarchy',
      storage: 'Dedicated Cloud or On-Premise Storage',
      academicModules: 'Custom University Statutes & Workflows',
      financeModules: 'Consolidated Multi-Campus Accounting',
      mobileAccess: 'Custom Branded Play Store / App Store',
      desktopAccess: 'Enterprise Windows Deployment Package',
      reports: 'Custom Compliance & Board Dashboards',
      integrations: 'Custom School ERP API & Email Integrations',
      support: 'Dedicated Engineering & On-Site Training',
      customBranding: '100% Bespoke Institutional Identity',
    },
    features: ['Multi-Campus Consolidated Control', 'Dedicated Database & Cloud Option', 'Custom Migration & Legacy Import', 'On-Site Faculty Training', 'Bespoke Module Engineering'],
    ctaLabel: 'Request Custom Quotation',
    ctaLink: '/demo?plan=custom-university',
    order: 4,
  },
];

const BLOG_CATEGORIES = [
  { name: 'College ERP', slug: 'college-erp', description: 'Guides on modernizing campus administration with ERP software.', order: 1 },
  { name: 'Education Technology', slug: 'education-technology', description: 'Trends and architecture in higher education technology.', order: 2 },
  { name: 'Digital Campus', slug: 'digital-campus', description: 'Strategies for building connected paperless campuses.', order: 3 },
  { name: 'College Management', slug: 'college-management', description: 'Best practices for principals, trustees, and administrators.', order: 4 },
  { name: 'Student Management', slug: 'student-management', description: 'Improving student engagement and academic lifecycle visibility.', order: 5 },
  { name: 'Academic Management', slug: 'academic-management', description: 'Curriculum, timetable, attendance, and examination workflows.', order: 6 },
  { name: 'Campus Automation', slug: 'campus-automation', description: 'Automating fees, notifications, documents, and reporting.', order: 7 },
];

const FAQS = [
  {
    question: 'What is iDigiCampus and which institutions can use it?',
    answer: 'iDigiCampus is an all-in-one College ERP and Digital Campus Management Platform designed for universities, autonomous colleges, affiliated colleges, engineering institutes, medical colleges, and multi-campus educational groups.',
    category: 'general',
    pageScope: ['home', 'product', 'support'],
    order: 1,
  },
  {
    question: 'How does iDigiCampus simplify school administration?',
    answer: 'Instead of juggling disconnected spreadsheets and legacy tools, iDigiCampus unifies dashboard analytics, admissions, student & teacher management, academic & timetable scheduling, daily attendance, fee collection & expenses, examinations & marksheets, and leave & announcements in one centralized platform.',
    category: 'general',
    pageScope: ['home', 'product', 'support'],
    order: 2,
  },
  {
    question: 'Are Windows desktop software and mobile apps available?',
    answer: 'iDigiCampus is built with a cloud-first web platform alongside dedicated Windows desktop, Android, and iOS release channels managed through our verified Download Center. When a platform build is in staging or verification, institutions can request early access directly from the download page.',
    category: 'download',
    pageScope: ['home', 'download', 'support'],
    order: 3,
  },
  {
    question: 'Is the pricing shown on the website final?',
    answer: 'The pricing tiers displayed on our Pricing page serve as configurable sample reference tiers. Final commercial pricing is tailored to your institution’s student strength, active modules, and deployment model—managed cleanly through quotations and demos.',
    category: 'pricing',
    pageScope: ['home', 'pricing', 'support'],
    order: 4,
  },
  {
    question: 'How does iDigiCampus protect institutional and student data?',
    answer: 'iDigiCampus implements role-based access control (RBAC), encrypted authentication, HTTPS transport security, SHA-256 verified software distributions, audit logging, and segregated institutional records.',
    category: 'security',
    pageScope: ['home', 'product', 'download', 'support'],
    order: 5,
  },
  {
    question: 'Can we migrate existing student and fee data into iDigiCampus?',
    answer: 'Yes. Our onboarding team assists institutions with structured CSV/Excel data validation and migration templates for student rosters, faculty profiles, historical fee ledgers, and academic structures.',
    category: 'implementation',
    pageScope: ['home', 'pricing', 'support'],
    order: 6,
  },
];

const TESTIMONIALS = [
  {
    quote: 'Sample Testimonial: Consolidating our admissions, attendance, and semester fee workflows into a single digital portal dramatically reduced administrative turnaround time for our faculty and accounts office.',
    authorName: 'Dr. R. Sharma (Sample)',
    designation: 'Academic Dean — Sample Placeholder Profile',
    institutionName: 'Sample Higher Education Institution',
    rating: 5,
    isSample: true,
    order: 1,
  },
  {
    quote: 'Sample Testimonial: Having role-specific dashboards for the Super Admin, School Admin, teachers, and students eliminated daily spreadsheet reconciliation.',
    authorName: 'Prof. M. Verma (Sample)',
    designation: 'Examination Controller — Sample Placeholder Profile',
    institutionName: 'Sample Autonomous College',
    rating: 5,
    isSample: true,
    order: 2,
  },
  {
    quote: 'Sample Testimonial: Digital fee receipts and instant school announcements improved transparency across our school community.',
    authorName: 'S. Kulkarni (Sample)',
    designation: 'Chief Finance Officer — Sample Placeholder Profile',
    institutionName: 'Sample Group of Institutions',
    rating: 5,
    isSample: true,
    order: 3,
  },
];

const RESOURCES = [
  {
    title: 'Complete Guide to Selecting a Modern School ERP System',
    slug: 'complete-guide-selecting-college-erp',
    type: 'erp_guide',
    summary: 'A practical evaluation checklist covering academic structure, role-based security, fee tracking, and deployment readiness.',
    content: 'Evaluating a School ERP requires looking beyond basic forms. Institutions should verify support for academic sessions, classes, sections, subjects, departments, role-based access control across 4 ERP panels, digital fee receipts, expense tracking, and long-term data portability.',
    readTime: '8 min read',
    category: 'College ERP',
    order: 1,
  },
  {
    title: 'iDigiCampus Quick-Start Architecture & Onboarding Documentation',
    slug: 'idigicampus-onboarding-documentation',
    type: 'documentation',
    summary: 'Step-by-step overview of setting up academic sessions, departments, classes, sections, subjects, and user roles in iDigiCampus.',
    content: 'Start by configuring your academic session, classes, sections, subjects, and departments. Next, assign role-based accounts for your School Admin, Teachers, and Students.',
    readTime: '10 min read',
    category: 'Documentation',
    order: 2,
  },
  {
    title: 'Administrator & Teacher User Manual Overview',
    slug: 'administrator-faculty-user-manual',
    type: 'user_manual',
    summary: 'Operational reference for daily student attendance, leave approvals, and marksheet entry.',
    content: 'Teachers log into their dedicated Teacher Panel to view their timetable, mark daily attendance, review student leave requests, and enter marks for digital marksheets.',
    readTime: '7 min read',
    category: 'User Manuals',
    order: 3,
  },
  {
    title: 'Setting Up School Fee Structures & Digital Receipts',
    slug: 'tutorial-online-fee-structures',
    type: 'tutorial',
    summary: 'Walkthrough on configuring fee collection, pending fees, payment history, digital receipts, and extra expense tracking.',
    content: 'Define fee structures per class and academic session, track pending and paid fees, generate downloadable digital receipts, and record extra school expenses cleanly.',
    readTime: '6 min read',
    category: 'Tutorials',
    order: 4,
  },
  {
    title: 'Video Walkthrough Series: Exploring the 4 School ERP Role Panels',
    slug: 'video-walkthrough-15-role-panels',
    type: 'video_tutorial',
    summary: 'Interactive visual guide to how Super Admins, School Admins, Teachers, and Students collaborate.',
    content: 'Each school role sees only the workflows relevant to their responsibility—keeping the interface focused while feeding live data into the dashboard.',
    readTime: '5 min overview',
    category: 'Video Tutorials',
    order: 5,
  },
  {
    title: 'Platform Release & Security Architecture Highlights',
    slug: 'platform-release-security-highlights',
    type: 'product_update',
    summary: 'Latest enhancements in our verified Download Center, SHA-256 release verification, and modular ERP APIs.',
    content: 'Our release pipeline enforces checksum verification, role-gated publishing, and transparent version history so school IT teams can deploy updates with confidence.',
    readTime: '4 min read',
    category: 'Product Updates',
    order: 6,
  },
  {
    title: 'School Digital Transformation Readiness Checklist',
    slug: 'campus-digital-transformation-checklist',
    type: 'downloadable_guide',
    summary: 'Structured preparation guide for schools migrating from spreadsheets and legacy software to iDigiCampus.',
    content: 'Audit your current student and teacher records, standardize fee structures, organize academic sessions and classes, and prepare your team prior to rollout.',
    readTime: '6 min guide',
    category: 'Downloadable Guides',
    order: 7,
  },
];

const SEO_SETTINGS = [
  {
    routePath: '/',
    title: 'iDigiCampus | Multi-Tenant School ERP Software',
    metaDescription: 'iDigiCampus by NovaNectar is a focused School ERP unifying Dashboard & Analytics, Admissions, Student & Teacher Management, Academics & Timetable, Attendance, Fees & Expenses, Exams & Marksheets, and Leave & Announcements.',
    keywords: ['School Management Software', 'School ERP Software', 'School ERP System', 'iDigiCampus'],
    structuredDataType: 'SoftwareApplication',
  },
  {
    routePath: '/product',
    title: 'Platform Overview | iDigiCampus College Administration Software',
    metaDescription: 'Explore the cloud-first architecture, multi-role panels, automation engine, and enterprise security of the iDigiCampus College ERP platform.',
    keywords: ['College Administration Software', 'Campus Management Software', 'School and College ERP'],
    structuredDataType: 'Product',
  },
  {
    routePath: '/features',
    title: '8 Core School ERP Features | iDigiCampus Features',
    metaDescription: 'Explore iDigiCampus core features: Dashboard & Analytics, Admission Management, Student & Teacher Management, Academic & Timetable, Attendance, Fee & Financial, Examination & Marksheet, and Leave & Announcements.',
    keywords: ['School ERP Features', 'Student Management System', 'Attendance Management', 'Fee Management Software'],
    structuredDataType: 'Product',
  },
  {
    routePath: '/user-panels',
    title: '4 Role-Based User Panels | iDigiCampus ERP',
    metaDescription: 'Dedicated panels for Super Admin, School Admin, Teacher, and Student with strict multi-tenant isolation.',
    keywords: ['School Management Software', 'School ERP Panels'],
    structuredDataType: 'WebPage',
  },
  {
    routePath: '/download',
    title: 'Software Download Center | iDigiCampus Desktop & Mobile Apps',
    metaDescription: 'Official iDigiCampus Download Center for verified Windows desktop installers, Android & iOS applications, release notes, and system requirements.',
    keywords: ['College Software Download', 'College Management App', 'iDigiCampus Download'],
    structuredDataType: 'SoftwareApplication',
  },
  {
    routePath: '/pricing',
    title: 'Plans & Quotations | iDigiCampus College ERP Pricing',
    metaDescription: 'Compare Starter, Professional, Enterprise, and Custom University ERP plans tailored to your institution size and modules.',
    keywords: ['College ERP Software Pricing', 'Campus Management Software'],
    structuredDataType: 'Product',
  },
  {
    routePath: '/demo',
    title: 'Book a Free Personalized Demo | iDigiCampus',
    metaDescription: 'Schedule a live guided walkthrough of iDigiCampus tailored to your college or university administration workflows.',
    keywords: ['College ERP Demo', 'College Management Software'],
    structuredDataType: 'WebPage',
  },
  {
    routePath: '/about',
    title: 'About iDigiCampus | Founded by Avneesh Kumar & Developed by NovaNectar',
    metaDescription: 'Learn about the vision, mission, and product philosophy behind iDigiCampus, founded by Avneesh Kumar and developed by NovaNectar.',
    keywords: ['iDigiCampus', 'Avneesh Kumar', 'NovaNectar'],
    structuredDataType: 'Organization',
  },
  {
    routePath: '/contact',
    title: 'Contact Us | iDigiCampus Sales, Support & Partnerships',
    metaDescription: 'Connect with the iDigiCampus team for institutional sales, technical support, business enquiries, or strategic partnerships.',
    keywords: ['Contact iDigiCampus', 'College ERP Support'],
    structuredDataType: 'WebPage',
  },
  {
    routePath: '/resources',
    title: 'Resource Center & Guides | iDigiCampus',
    metaDescription: 'Access College ERP implementation guides, tutorials, documentation, user manuals, and product updates.',
    keywords: ['College ERP Documentation', 'Education Technology Guides'],
    structuredDataType: 'WebPage',
  },
  {
    routePath: '/blog',
    title: 'Blog & Insights | iDigiCampus Education Technology Journal',
    metaDescription: 'Articles on College ERP transformation, student management, campus automation, and academic administration.',
    keywords: ['College ERP Blog', 'Digital Campus', 'Education Technology'],
    structuredDataType: 'Blog',
  },
  {
    routePath: '/support',
    title: 'Support Center & Ticket Tracking | iDigiCampus',
    metaDescription: 'Browse installation help, troubleshooting guides, FAQs, or submit and track a technical support ticket.',
    keywords: ['iDigiCampus Support', 'College ERP Help'],
    structuredDataType: 'FAQPage',
  },
];

const WEBSITE_SETTINGS_DEFAULT = {
  key: 'default',
  brandName: 'iDigiCampus',
  tagline: 'Transforming Campuses. Connecting Futures.',
  announcementBar: {
    enabled: true,
    text: 'iDigiCampus All-in-One College ERP Platform — Request a live institutional walkthrough today.',
    ctaLabel: 'Book Free Demo',
    ctaLink: '/demo',
  },
  hero: {
    badge: 'Enterprise College ERP & Digital Campus Platform',
    headline: 'One Campus. One Platform. Complete Digital Transformation.',
    subheadline:
      'Manage your entire college ecosystem with one intelligent platform. From admissions and attendance to examinations, fees, faculty and student engagement.',
  },
  statistics: [
    { label: 'Core School ERP Features', value: 8, suffix: '', isPlaceholder: false, note: 'Focused core modules built into iDigiCampus' },
    { label: 'Dedicated Campus Role Panels', value: 15, suffix: '', isPlaceholder: false, note: 'Role-tailored workspaces from Super Admin to Student & Parent' },
    { label: 'Configurable Campus Capacity (Sample)', value: 50000, suffix: '+', isPlaceholder: true, note: 'Configurable scale benchmark — update with verified metrics in Admin' },
    { label: 'Target Platform Availability (Sample)', value: 99.9, suffix: '%', isPlaceholder: true, note: 'Configurable SLA target — update with verified uptime metrics in Admin' },
  ],
  founder: {
    name: 'Avneesh Kumar',
    designation: 'Founder of iDigiCampus',
    developer: 'NovaNectar',
    bio: 'Placeholder founder biography. Verified biography, background, and leadership statement for Avneesh Kumar can be edited directly in the iDigiCampus Website Admin Panel without code changes.',
    photoUrl: '',
    linkedinUrl: '',
  },
  contact: {
    salesEmail: 'sales@idigicampus.example',
    supportEmail: 'support@idigicampus.example',
    partnershipEmail: 'partnerships@idigicampus.example',
    phone: '+91 (Configurable in Admin Panel)',
    officeAddress: 'Configurable Institutional Office Address — Edit in Admin Settings',
    mapEmbedUrl: '',
    socialLinks: {
      linkedin: '',
      twitter: '',
      youtube: '',
      github: '',
    },
  },
  legalPages: {
    privacyPolicy: `<h2>Privacy Policy (Draft Template — Review Before Publication)</h2>
<p>This Privacy Policy outlines how <strong>iDigiCampus</strong> (developed by <strong>NovaNectar</strong>) handles institutional, administrative, and enquiry information collected through this website.</p>
<h3>1. Information We Collect</h3>
<p>We collect details voluntarily submitted via Demo Request, Contact Enquiry, and Support Ticket forms, as well as anonymous technical analytics required for platform reliability.</p>
<h3>2. How Information Is Used</h3>
<p>Submitted enquiry details are used strictly to respond to institutional requests, schedule product walkthroughs, provide technical support, and improve software reliability.</p>
<h3>3. Data Protection & Retention</h3>
<p>All institutional records are protected using role-based access controls and encrypted transport. Legal counsel should review and customize this policy before final production launch.</p>`,
    termsAndConditions: `<h2>Terms and Conditions (Draft Template — Review Before Publication)</h2>
<p>These Terms and Conditions govern access to the <strong>iDigiCampus</strong> public website, documentation, software download center, and evaluation services provided by <strong>NovaNectar</strong>.</p>
<h3>1. Authorized Institutional Use</h3>
<p>Access to software builds and institutional demonstrations is intended for authorized representatives of educational institutions.</p>
<h3>2. Intellectual Property</h3>
<p>All iDigiCampus branding, interface designs, documentation, and software components remain the intellectual property of NovaNectar and its founder Avneesh Kumar unless explicitly licensed.</p>
<h3>3. Commercial Agreements</h3>
<p>Production deployment of iDigiCampus is governed by a separate Master Subscription and Service Level Agreement executed with the institution.</p>`,
    cookiePolicy: `<h2>Cookie Policy (Draft Template — Review Before Publication)</h2>
<p>iDigiCampus uses minimal essential browser storage and optional analytics identifiers to maintain admin authentication sessions, remember user preferences, and measure aggregate site performance.</p>
<h3>Managing Cookies</h3>
<p>You can control or clear cookies through your browser settings at any time. Disabling essential session tokens will log out administrative sessions.</p>`,
    refundPolicy: `<h2>Refund & Cancellation Policy (Draft Template — Review Before Publication)</h2>
<p>Commercial subscriptions and implementation services for iDigiCampus are governed by institutional purchase orders and signed service agreements.</p>
<h3>1. Evaluation & Demo Period</h3>
<p>Institutions are encouraged to complete a comprehensive guided demo before committing to a commercial subscription tier.</p>
<h3>2. Subscription Adjustments</h3>
<p>Any refund, pro-rata credit, or cancellation request is processed according to the executed institutional agreement. Please contact our billing team with your institution reference ID.</p>`,
    dataProtection: `<h2>Data Protection & Institutional Security Policy (Draft Template — Review Before Publication)</h2>
<p>iDigiCampus is engineered with institutional data stewardship at its core. Student, faculty, examination, and financial records remain the sole property of the subscribing institution.</p>
<ul>
<li>Role-Based Access Control (RBAC) across 15+ campus roles</li>
<li>HTTPS/TLS encrypted communication</li>
<li>Bcrypt credential hashing and JWT session security</li>
<li>SHA-256 integrity checksums on published software installers</li>
<li>Audit trails for administrative configuration changes</li>
</ul>`,
    softwareLicense: `<h2>Software License Agreement (Draft Template — Review Before Publication)</h2>
<p>Use of the iDigiCampus Windows desktop software, mobile applications, and institutional web platform is subject to a valid institutional license granted by NovaNectar.</p>
<p>Unauthorized reverse engineering, redistribution of signed installers, or circumvention of role-based security controls is strictly prohibited.</p>`,
  },
  footerCopyrightYear: String(new Date().getFullYear()),
};

const BLOG_ARTICLES = [
  {
    title: 'How a Unified College ERP Eliminates Operational Silos Across Campus Departments',
    slug: 'unified-college-erp-eliminates-campus-silos',
    seoTitle: 'How a Unified College ERP Eliminates Campus Operational Silos | iDigiCampus',
    metaDescription: 'Learn how integrating admissions, attendance, fees, examinations, and LMS inside one College ERP eliminates spreadsheets and delays.',
    categorySlug: 'college-erp',
    author: 'iDigiCampus Editorial Team',
    readTimeMinutes: 6,
    tags: ['College ERP', 'Campus Automation', 'Administration'],
    excerpt: 'Disconnected spreadsheets and isolated departmental software slow down admissions, fee reconciliation, and accreditation reporting. Here is how a single unified architecture changes campus operations.',
    tableOfContents: [
      { id: 'the-hidden-cost-of-fragmented-tools', title: 'The Hidden Cost of Fragmented Tools', level: 2 },
      { id: 'single-source-of-truth-for-student-data', title: 'Single Source of Truth for Student Data', level: 2 },
      { id: 'role-based-visibility-for-leadership', title: 'Role-Based Visibility for Leadership', level: 2 },
    ],
    content: `<h2 id="the-hidden-cost-of-fragmented-tools">The Hidden Cost of Fragmented Tools</h2>
<p>Many colleges operate with one tool for admissions, spreadsheets for attendance, an offline database for fee receipts, and manual documents for exam seating. Every handoff between departments introduces duplicate data entry and reconciliation errors.</p>
<h2 id="single-source-of-truth-for-student-data">Single Source of Truth for Student Data</h2>
<p>When a student is admitted in iDigiCampus, their record flows automatically into academic batches, attendance registers, fee ledgers, library memberships, hostel allocations, and examination hall tickets.</p>
<h2 id="role-based-visibility-for-leadership">Role-Based Visibility for Leadership</h2>
<p>Principals, HODs, and trustees gain real-time dashboards instead of waiting weeks for manual department summaries.</p>`,
  },
  {
    title: 'Automating College Fee Management and Online Reconciliation Without Counter Queues',
    slug: 'automating-college-fee-management-online-reconciliation',
    seoTitle: 'Automating College Fee Management & Online Payments | iDigiCampus',
    metaDescription: 'Discover best practices for configuring multi-head fee structures, scholarship concessions, and online payment reconciliation in colleges.',
    categorySlug: 'campus-automation',
    author: 'iDigiCampus Editorial Team',
    readTimeMinutes: 5,
    tags: ['Fee Management', 'Online Payments', 'Accounts'],
    excerpt: 'Long queues outside the accounts window during semester fee deadlines frustrate students and overwhelm staff. Modern ERP fee automation solves collection and reconciliation together.',
    tableOfContents: [
      { id: 'flexible-fee-structures', title: 'Designing Flexible Fee Structures', level: 2 },
      { id: 'instant-receipts-and-ledger-sync', title: 'Instant Receipts and Ledger Sync', level: 2 },
    ],
    content: `<h2 id="flexible-fee-structures">Designing Flexible Fee Structures</h2>
<p>Higher education institutions manage tuition, laboratory charges, exam fees, hostel dues, transport fees, and category-based scholarships simultaneously. Configurable fee heads ensure accurate billing for every student cohort.</p>
<h2 id="instant-receipts-and-ledger-sync">Instant Receipts and Ledger Sync</h2>
<p>Integrating Razorpay-ready online payments directly with your institutional accounts ledger eliminates manual bank statement matching and issues verified PDF receipts immediately.</p>`,
  },
  {
    title: 'Designing Role-Based Dashboards for 15 Campus Stakeholders',
    slug: 'designing-role-based-dashboards-campus-stakeholders',
    seoTitle: 'Role-Based College ERP Dashboards for 15 Stakeholders | iDigiCampus',
    metaDescription: 'Why Principals, HODs, Teachers, Students, Parents, Librarians, and Wardens each require dedicated, permission-scoped ERP panels.',
    categorySlug: 'college-management',
    author: 'iDigiCampus Editorial Team',
    readTimeMinutes: 5,
    tags: ['User Panels', 'RBAC', 'Security'],
    excerpt: 'A single cluttered dashboard does not work for a campus. Learn how dedicated role panels improve adoption while enforcing strict data governance.',
    tableOfContents: [
      { id: 'clarity-drives-adoption', title: 'Clarity Drives Campus Adoption', level: 2 },
      { id: 'least-privilege-security', title: 'Least-Privilege Access Control', level: 2 },
    ],
    content: `<h2 id="clarity-drives-adoption">Clarity Drives Campus Adoption</h2>
<p>A teacher opening the ERP between lectures needs quick attendance marking and timetable access—not accounting vouchers. A parent wants attendance alerts, exam marks, and fee status at a glance.</p>
<h2 id="least-privilege-security">Least-Privilege Access Control</h2>
<p>Separating iDigiCampus into 15 dedicated panels ensures every user sees exactly what they need while sensitive student, payroll, and examination records remain protected.</p>`,
  },
];

module.exports = {
  PERMISSIONS,
  ROLES,
  NAVIGATION_ITEMS,
  FEATURES,
  PRICING_PLANS,
  BLOG_CATEGORIES,
  FAQS,
  TESTIMONIALS,
  RESOURCES,
  SEO_SETTINGS,
  WEBSITE_SETTINGS_DEFAULT,
  BLOG_ARTICLES,
};
