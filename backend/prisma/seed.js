import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const categoriesData = [
  'Programming & Development',
  'Database Management',
  'Graphic Designing & Multimedia',
  'Virtualization & Networking',
  'Office & Productivity',
];

const serviceCategoriesData = [
  'IT Infrastructure & Networking',
  'Server & Data Center Solutions',
  'CCTV & Security Solutions',
  'Software & Web Development',
  'IT Support & Maintenance',
  'Educational & Institutional IT Solutions',
];

const defaultGuide =
  'Step 1: Publisher ki official website open karein.\n' +
  'Step 2: Apne operating system ke mutabiq installer download karein.\n' +
  'Step 3: Download complete hone par file ko scan karein.\n' +
  'Step 4: Setup run karein aur on-screen instructions follow karein.\n' +
  'Step 5: Installation ke baad software open karein aur updates check karein.';

const softwareData = [
  ['Database Management', 'Oracle Database', 'enterprise data management', 'Enterprise relational database platform.', 'https://www.oracle.com/in/downloads/', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Database Management', 'MongoDB', 'document-based data storage', 'Document-oriented NoSQL database.', 'https://mega.nz/folder/dQcxVCTS#rMXG2MDZcBN0ArBIYGt2Sw', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Database Management', 'MySQL', 'relational database applications', 'Open-source relational database management system.', 'https://info.microsoft.com/ww-landing-sql-server-2025.html?lcid=en-us', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Database Management', 'SQL Server Management Studio (SSMS)', 'SQL Server administration', 'Management environment for SQL Server.', 'https://mega.nz/folder/dMdEQSRI#0m_yG8XHPwFpeZimttGZQQ', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Database Management', 'Microsoft SQL Server', 'relational database management', 'Enterprise relational database platform.', 'https://www.microsoft.com/en-us/evalcenter/evaluate-sql-server-2025', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Graphic Designing & Multimedia', 'Canva', 'online graphic design', 'Template-based visual design platform.', 'https://www.canva.com/download/windows/', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Graphic Designing & Multimedia', 'Adobe After Effects', 'motion graphics aur visual effects', 'Motion graphics and compositing application.', 'https://www.adobe.com/products/aftereffects/free-trial-download.html', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Graphic Designing & Multimedia', 'Adobe Premiere Pro', 'video editing', 'Professional video editing application.', 'https://www.adobe.com/products/premiere.html', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Graphic Designing & Multimedia', 'Adobe Illustrator', 'vector graphic design', 'Vector graphics and illustration application.', 'https://www.adobe.com/products/illustrator/free-trial-download.html', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Graphic Designing & Multimedia', 'Adobe Photoshop', 'image editing aur graphic design', 'Raster image editing and creative design application.', 'https://www.adobe.com/products/photoshop/free-trial-download.html', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Office & Productivity', '7-Zip', 'file compression aur extraction', 'File archiver and compression utility.', 'https://www.win-rar.com/open-zip-file.html', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Office & Productivity', 'Adobe Acrobat Reader', 'PDF documents read karna', 'PDF viewing and annotation application.', 'https://get.adobe.com/reader/', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Office & Productivity', 'Microsoft Visio', 'diagrams aur flowcharts', 'Diagramming and vector graphics application.', 'https://www.microsoft.com/en-us/microsoft-365/visio?ocid=ORSEARCH_Bing', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Office & Productivity', 'Microsoft Project', 'project planning', 'Project scheduling and management application.', 'https://www.microsoft.com/en-us/microsoft-365/visio?ocid=ORSEARCH_Bing', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Office & Productivity', 'Microsoft Office', 'documents, spreadsheets aur presentations', 'Productivity suite for office work.', 'https://mega.nz/file/pIVnVZ6b#wLadneLMhu2vQnysfbUwSReaDt9jI9wCNmFVnfvALxw', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Programming & Development', 'Java JDK', 'Java application development', 'Java Development Kit for compiling and running Java applications.', 'https://www.geeksforgeeks.org/java/download-and-install-jdk-on-windows-mac-and-linux/', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Programming & Development', 'Python', 'automation, scripting aur development', 'Programming language and runtime.', 'https://www.python.org/downloads/', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Programming & Development', 'Eclipse IDE', 'Java aur dusri programming languages', 'Extensible integrated development environment.', 'https://www.eclipse.org/downloads/', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Programming & Development', 'XAMPP', 'local PHP aur MySQL development', 'Local web development stack including Apache, PHP and MariaDB.', 'https://www.apachefriends.org/download.html', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Programming & Development', 'Node.js', 'JavaScript server-side applications', 'JavaScript runtime for backend and tooling.', 'https://nodejs.org/en/download', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Programming & Development', 'Git', 'version control', 'Distributed version control for source code.', 'https://git-scm.com/install/', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Programming & Development', 'Android Studio', 'Android application development', 'Official IDE for Android application development.', 'https://developer.android.com/studio', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Programming & Development', 'IntelliJ IDEA', 'Java aur JVM development', 'IDE with code assistance and project tools.', 'https://www.jetbrains.com/idea/download/?section=windows', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Programming & Development', 'Microsoft Visual Studio', 'desktop, web aur application development', 'Integrated development environment for building applications.', 'https://mega.nz/file/pMEDxJpT#ct8Elkj09GaaeqJYnrXPuoiDyQ1X8jC7P9Z_SjUsjho', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Programming & Development', 'Visual Studio Code', 'code editing aur programming', 'Lightweight source-code editor for web and application development.', 'https://code.visualstudio.com/download', 'https://www.youtube.com/@Softwareshub-g3p'],
  ['Virtualization & Networking', 'PuTTY', 'remote terminal access', 'SSH and terminal client.', '', ''],
  ['Virtualization & Networking', 'WinSCP', 'secure file transfer', 'SFTP, SCP and FTP client for file transfer.', '', ''],
  ['Virtualization & Networking', 'Cisco Packet Tracer', 'network simulation', 'Network simulation and learning tool.', '', ''],
  ['Virtualization & Networking', 'VMware Workstation', 'virtualization and lab environments', 'Desktop hypervisor for virtual machines.', '', ''],
  ['Virtualization & Networking', 'Oracle VirtualBox', 'virtual machines chalana', 'Desktop virtualization software.', '', ''],
];

const servicesData = [
  ['IT Infrastructure & Networking', 'Complete IT Infrastructure Setup', 'Plan and deploy the core IT environment, including endpoint connectivity, equipment layout and network foundations.'],
  ['IT Infrastructure & Networking', 'LAN & WAN Network Installation', 'Design and implement wired and wide-area connectivity for reliable communication between teams and sites.'],
  ['IT Infrastructure & Networking', 'Structured Cabling', 'Organize and install structured cabling for maintainable network and communications infrastructure.'],
  ['IT Infrastructure & Networking', 'Network Switch Configuration', 'Configure managed switches, ports, trunks and VLANs to support secure network segmentation.'],
  ['IT Infrastructure & Networking', 'Router Configuration', 'Configure routing, WAN connectivity and network access according to operational requirements.'],
  ['IT Infrastructure & Networking', 'Enterprise Wi-Fi Installation', 'Deploy wireless coverage with suitable access points, secure authentication and coverage planning.'],
  ['IT Infrastructure & Networking', 'VLAN Configuration', 'Segment networks into logical groups to improve traffic management and access control.'],
  ['IT Infrastructure & Networking', 'Firewall Installation & Configuration', 'Deploy firewall policies, filtering and secure connectivity for network protection.'],
  ['IT Infrastructure & Networking', 'Network Security Solutions', 'Review network exposure and apply practical controls to reduce unauthorized access.'],
  ['IT Infrastructure & Networking', 'Network Troubleshooting', 'Diagnose connectivity, performance and configuration issues across network devices.'],
  ['IT Infrastructure & Networking', 'Multi-Branch Network Connectivity', 'Connect branch locations using suitable secure site-to-site networking.'],
  ['Server & Data Center Solutions', 'Windows Server Installation', 'Install and configure Windows Server for organizational workloads.'],
  ['Server & Data Center Solutions', 'Linux Server Installation', 'Deploy Linux server environments for hosting, applications and infrastructure services.'],
  ['Server & Data Center Solutions', 'Active Directory Configuration', 'Set up centralized identity, users, groups and domain-based administration.'],
  ['Server & Data Center Solutions', 'Domain Controller Setup', 'Configure domain controller services for centralized authentication and policy management.'],
  ['Server & Data Center Solutions', 'DNS & DHCP Configuration', 'Configure name resolution and automated IP address assignment.'],
  ['Server & Data Center Solutions', 'File Server Setup', 'Set up shared storage, permissions and access controls.'],
  ['Server & Data Center Solutions', 'Backup Server Solutions', 'Plan and implement backup storage and recovery workflows.'],
  ['Server & Data Center Solutions', 'Virtualization Setup', 'Build virtualized infrastructure for efficient server resource utilization.'],
  ['Server & Data Center Solutions', 'VMware & Hyper-V Configuration', 'Configure hypervisor platforms and virtual machine environments.'],
  ['Server & Data Center Solutions', 'Server Maintenance', 'Perform routine health checks, updates and troubleshooting.'],
  ['Server & Data Center Solutions', 'Data Center Infrastructure', 'Support structured rack, power, network and server infrastructure.'],
  ['CCTV & Security Solutions', 'CCTV Camera Installation', 'Install cameras with appropriate placement and coverage.'],
  ['CCTV & Security Solutions', 'IP Camera Installation', 'Deploy IP-based surveillance cameras on a network.'],
  ['CCTV & Security Solutions', 'DVR & NVR Configuration', 'Configure recording devices, storage and camera channels.'],
  ['CCTV & Security Solutions', 'Remote CCTV Monitoring', 'Set up authorized remote viewing for surveillance systems.'],
  ['CCTV & Security Solutions', 'Biometric Access Control', 'Deploy biometric identity verification for controlled entry.'],
  ['CCTV & Security Solutions', 'Attendance Machine Installation', 'Install and configure attendance devices and related software.'],
  ['CCTV & Security Solutions', 'Security System Integration', 'Integrate compatible surveillance and access-control components.'],
  ['Software & Web Development', 'Professional Website Designing', 'Create responsive website layouts aligned with the organization’s identity.'],
  ['Software & Web Development', 'Website Development', 'Build and maintain functional websites using suitable web technologies.'],
  ['Software & Web Development', 'E-Commerce Website Development', 'Develop online stores with product, order and customer workflows.'],
  ['Software & Web Development', 'Business Management Systems', 'Develop systems to support business processes and reporting.'],
  ['Software & Web Development', 'Custom Software Development', 'Build software around defined operational requirements.'],
  ['Software & Web Development', 'PHP & MySQL Development', 'Create database-driven web applications using PHP and MySQL.'],
  ['Software & Web Development', 'Java Application Development', 'Develop Java-based applications for suitable business and learning needs.'],
  ['Software & Web Development', 'Android Application Development', 'Build Android applications with user-focused functionality.'],
  ['Software & Web Development', 'Game Development', 'Develop interactive game experiences and prototypes.'],
  ['Software & Web Development', 'Database Development', 'Design database schemas, queries and data workflows.'],
  ['Software & Web Development', 'API Integration', 'Connect applications and services through documented APIs.'],
  ['Software & Web Development', 'Website Maintenance', 'Provide updates, fixes and routine website maintenance.'],
  ['IT Support & Maintenance', 'Computer Hardware Repair', 'Diagnose and repair supported desktop and laptop hardware issues.'],
  ['IT Support & Maintenance', 'Windows Installation', 'Install and configure supported Windows operating systems.'],
  ['IT Support & Maintenance', 'Software Installation', 'Install and configure licensed software and essential tools.'],
  ['IT Support & Maintenance', 'Computer Networking', 'Set up endpoint connectivity and resolve local network issues.'],
  ['IT Support & Maintenance', 'System Troubleshooting', 'Identify and resolve common hardware and software problems.'],
  ['IT Support & Maintenance', 'Hardware Upgrades', 'Recommend and install compatible hardware upgrades.'],
  ['IT Support & Maintenance', 'RAM & SSD Upgrades', 'Upgrade system memory and storage where supported.'],
  ['IT Support & Maintenance', 'IT Annual Maintenance Contracts', 'Provide planned support and maintenance under an agreed service scope.'],
  ['IT Support & Maintenance', 'Remote Technical Support', 'Assist users remotely through authorized support sessions.'],
  ['IT Support & Maintenance', 'IT Consultancy', 'Assess requirements and recommend practical technology options.'],
  ['Educational & Institutional IT Solutions', 'Computer Lab Setup', 'Plan and deploy computer lab systems, network and software.'],
  ['Educational & Institutional IT Solutions', 'Computer Lab Maintenance', 'Maintain lab equipment and troubleshoot operational issues.'],
  ['Educational & Institutional IT Solutions', 'Examination Server Setup', 'Configure server infrastructure for examination environments.'],
  ['Educational & Institutional IT Solutions', 'Online Examination Systems', 'Implement online assessment workflows and supporting systems.'],
  ['Educational & Institutional IT Solutions', 'Student Attendance Systems', 'Set up student attendance tracking workflows.'],
  ['Educational & Institutional IT Solutions', 'Biometric Attendance Integration', 'Integrate biometric attendance devices with supported systems.'],
  ['Educational & Institutional IT Solutions', 'School & College Management Systems', 'Develop or configure management workflows for educational institutions.'],
  ['Educational & Institutional IT Solutions', 'Learning Management Systems', 'Deploy platforms for learning content, classes and assessments.'],
  ['Educational & Institutional IT Solutions', 'Computer Lab Networking', 'Connect lab computers and shared resources through managed networking.'],
  ['Educational & Institutional IT Solutions', 'Institutional IT Infrastructure', 'Support institution-wide IT systems, networks and endpoints.'],
];

const defaultSettings = [
  ['business_email', ''],
  ['facebook_url', ''],
  ['footer_text', 'Software Resources & Professional IT Solutions'],
  ['instagram_url', ''],
  ['linkedin_url', ''],
  ['office_address', ''],
  ['site_title', 'OakTech buddy'],
  ['tagline', 'Your Technology Partner – Software, Solutions & Digital Innovation.'],
  ['whatsapp_number', '0348025445'],
  ['youtube_url', ''],
];

async function main() {
  // Only seed initial admin if admins table has no rows
  const adminCount = await prisma.admin.count();
  if (adminCount === 0) {
    const defaultUser = process.env.SEED_ADMIN_USERNAME || 'owais';
    const defaultPass = process.env.SEED_ADMIN_PASSWORD || 'owais@786';
    const passwordHash = await bcrypt.hash(defaultPass, 10);
    await prisma.admin.create({
      data: { username: defaultUser, passwordHash },
    });
  }

  for (const name of categoriesData) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  for (const name of serviceCategoriesData) {
    await prisma.serviceCategory.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  const categoryMap = new Map(
    (await prisma.category.findMany()).map((c) => [c.name, c.id])
  );
  const serviceCategoryMap = new Map(
    (await prisma.serviceCategory.findMany()).map((c) => [c.name, c.id])
  );

  for (const [catName, name, purpose, shortDescription, downloadUrl, youtubeUrl] of softwareData) {
    const existing = await prisma.software.findFirst({ where: { name } });
    if (!existing) {
      await prisma.software.create({
        data: {
          categoryId: categoryMap.get(catName) ?? null,
          name,
          slug: name.toLowerCase().replace(/\s+/g, '-'),
          shortDescription,
          introduction: `${name} aik software/tool hai jo ${purpose} ke liye use hota hai. Iske features aur istemal aapke project aur skill level ke mutabiq madadgar ho sakte hain. Students isay learning aur practical projects ke liye, jabke professionals development aur daily workflows ke liye use karte hain.`,
          installationGuide: defaultGuide,
          downloadUrl,
          youtubeUrl,
          isPublished: true,
        },
      });
    }
  }

  for (const [catName, title, description] of servicesData) {
    const existing = await prisma.service.findFirst({ where: { title } });
    if (!existing) {
      await prisma.service.create({
        data: {
          categoryId: serviceCategoryMap.get(catName) ?? null,
          title,
          description,
          isPublished: true,
        },
      });
    }
  }

  for (const [settingKey, settingValue] of defaultSettings) {
    await prisma.websiteSetting.upsert({
      where: { settingKey },
      update: {},
      create: { settingKey, settingValue },
    });
  }

  console.log('Seed completed safely (existing records preserved).');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
