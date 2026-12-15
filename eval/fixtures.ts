export interface EvalFixture {
  name: string;
  targetRole: string;
  companies: string[];
  resumeText: string;
}

/** 10 varied resumes used by `npm run eval`. */
export const fixtures: EvalFixture[] = [
  {
    name: 'mid-level software engineer',
    targetRole: 'Senior Backend Engineer',
    companies: ['Stripe', 'Zoho'],
    resumeText: `Priya Raman
priya@example.com | +1 415 555 0134 | San Francisco, CA
Stripe - Software Engineer (Mar 2021 - Present)
- Built a payments retry service handling 2M requests/day, cutting failed charges by 18%.
- Led migration of 12 services to Kubernetes.
Zoho - Junior Developer (Jul 2018 - Feb 2021)
- Developed internal dashboards used by 400 employees.
Skills: TypeScript, Go, PostgreSQL, Redis
Education: B.Tech Computer Science, IIT Madras, 2018`,
  },
  {
    name: 'product manager',
    targetRole: 'Senior Product Manager',
    companies: ['Spotify', 'Atlassian'],
    resumeText: `Daniel Okafor
daniel@example.com | London, UK
Spotify - Product Manager (2020 - Present)
- Owned the discovery roadmap for 3 squads, lifting weekly active listeners by 9%.
- Launched a podcast recommendations feature to 4M users.
Atlassian - Associate PM (2017 - 2020)
- Shipped Jira automation templates adopted by 1,500 teams.
Skills: Roadmapping, A/B testing, SQL, Figma
Education: MBA, London Business School, 2017`,
  },
  {
    name: 'entry-level data analyst',
    targetRole: 'Data Analyst',
    companies: ['Deloitte'],
    resumeText: `Maya Chen
maya@example.com | Toronto, Canada
Deloitte - Data Analyst (Jun 2023 - Present)
- Automated weekly client reports with Python, saving 6 hours per week.
- Built 5 Power BI dashboards for a retail client.
Internship: Deloitte - Analytics Intern (2022 - 2023)
- Cleaned 200K rows of survey data.
Skills: Python, SQL, Power BI, Excel
Education: BSc Statistics, University of Toronto, 2022`,
  },
  {
    name: 'marketing director',
    targetRole: 'VP Marketing',
    companies: ['HubSpot', 'Mailchimp', 'Local Agency'],
    resumeText: `Sofia Alvarez
sofia@example.com | New York, NY
HubSpot - Marketing Director (2019 - Present)
- Managed a $4M budget across paid, content and events, growing MQLs by 42%.
- Built a team of 11 marketers across 3 regions.
Mailchimp - Marketing Manager (2014 - 2019)
- Ran lifecycle campaigns that lifted retention by 12%.
Local Agency - Marketing Associate (2011 - 2014)
- Executed SEO and social campaigns for 20 clients.
Skills: SEO, HubSpot, Google Analytics, Content Strategy
Education: BA Communications, NYU, 2011`,
  },
  {
    name: 'registered nurse',
    targetRole: 'ICU Registered Nurse',
    companies: ['Massachusetts General Hospital', 'Boston Medical Center'],
    resumeText: `James Whitfield
james@example.com | Boston, MA
Massachusetts General Hospital - ICU Nurse (2018 - Present)
- Provided critical care for 12 patients per shift in a 30-bed ICU.
- Trained 25 new nurses on ventilator protocols.
Boston Medical Center - Med-Surg Nurse (2015 - 2018)
- Coordinated discharge planning for 8 patients daily.
Skills: ACLS, BLS, Ventilator Management, EPIC
Education: BSN, Boston College, 2015`,
  },
  {
    name: 'enterprise sales rep',
    targetRole: 'Enterprise Account Executive',
    companies: ['Salesforce', 'Oracle'],
    resumeText: `Marcus Reed
marcus@example.com | Austin, TX
Salesforce - Account Executive (2019 - Present)
- Closed $6.2M in ARR in FY2024, 118% of quota.
- Managed a pipeline of 60 enterprise accounts.
Oracle - Sales Development Rep (2016 - 2019)
- Booked 40 qualified meetings per quarter.
Skills: MEDDIC, Salesforce CRM, Negotiation
Education: BS Business, UT Austin, 2016`,
  },
  {
    name: 'product designer',
    targetRole: 'Senior Product Designer',
    companies: ['Figma', 'Shopify'],
    resumeText: `Aiko Tanaka
aiko@example.com | Remote
Figma - Product Designer (2021 - Present)
- Redesigned the comments experience, improving task completion by 23%.
- Ran 30+ usability sessions.
Shopify - UI Designer (2018 - 2021)
- Shipped a checkout redesign that raised conversion by 4%.
Skills: Figma, Prototyping, User Research, Design Systems
Education: BFA Graphic Design, RISD, 2018`,
  },
  {
    name: 'finance analyst',
    targetRole: 'FP&A Manager',
    companies: ['Goldman Sachs', 'EY'],
    resumeText: `Elena Petrova
elena@example.com | Chicago, IL
Goldman Sachs - Financial Analyst (2020 - Present)
- Built forecasting models covering $250M in annual spend.
- Reduced monthly close time by 3 days.
EY - Audit Associate (2017 - 2020)
- Audited 15 public company filings.
Skills: Excel, SQL, PowerPoint, Financial Modeling
Education: BSc Finance, University of Chicago, 2017`,
  },
  {
    name: 'student / intern',
    targetRole: 'Software Engineering Intern',
    companies: ['Google'],
    resumeText: `Noah Kim
noah@example.com | Seattle, WA
Google - Software Engineering Intern (Jun 2025 - Sep 2025)
- Built an internal tool used by 80 engineers.
Hackathon Winner (2024)
- Led a team of 4 to build a campus rideshare app.
Skills: Python, React, Git
Education: BS Computer Science, University of Washington, expected 2026`,
  },
  {
    name: 'devops engineer',
    targetRole: 'Staff Platform Engineer',
    companies: ['Netflix', 'Uber'],
    resumeText: `Omar Haddad
omar@example.com | Los Gatos, CA
Netflix - Senior DevOps Engineer (2020 - Present)
- Reduced deploy time from 40 minutes to 6 minutes across 300 services.
- Cut cloud spend by $1.8M annually.
Uber - Infrastructure Engineer (2016 - 2020)
- Maintained a 5,000-node Kubernetes fleet with 99.98% uptime.
Skills: Terraform, Kubernetes, AWS, Go, Prometheus
Education: BS Computer Engineering, UC Berkeley, 2016`,
  },
];
