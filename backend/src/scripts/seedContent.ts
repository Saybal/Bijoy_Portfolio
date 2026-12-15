import type { ImageAsset } from '../utils/assets.js';

export type UploadFn = (file: string, folder: string, alt: string) => Promise<ImageAsset>;

/** All portfolio content (taken from the reference site). `upload` decides where images come from. */
export async function buildSeedContent(upload: UploadFn) {
  const many = (files: string[], folder: string, alt: string) =>
    Promise.all(files.map((f, i) => upload(f, folder, `${alt} (${i + 1} of ${files.length})`)));

  const [profileImg, contactImg] = await Promise.all([
    upload('profile.jpg', 'profile', 'Portrait of Bijoy Das'),
    upload('contact.jpg', 'contact', 'Portrait of Bijoy Das for the contact section'),
  ]);
  const shed = await many(['shed-1.jpg', 'shed-2.png', 'shed-3.png'], 'projects', 'Steel portal frame shed: SPACE GASS model and bolted connection design');
  const masonry = await many(['masonry-1.png', 'masonry-2.png'], 'projects', 'Masonry wall: existing clay brick wall and proposed reinforced CMU wall');
  const traffic = await many(['traffic-1.jpg', 'traffic-2.jpg', 'traffic-3.png', 'traffic-4.png'], 'projects', 'Two-way stop intersection: SIDRA analysis and AutoCAD layout');
  const beam25 = await many(['beam25-1.png', 'beam25-2.png', 'beam25-3.png'], 'projects', 'Prestressed continuous beam 2 × 25 m: plan, bending moment diagram and cross-section');
  const beam15 = await many(['beam15-1.png', 'beam15-2.png', 'beam15-3.png', 'beam15-4.png', 'beam15-5.png'], 'projects', 'Prestressed continuous beam 2 × 15 m: tendon profile, moments and section checks');
  const pavement = await many(['pavement-1.jpg', 'pavement-2.png', 'pavement-3.png'], 'projects', 'Pavement design: granular, PCP rigid and CRCP rigid options');
  const thesisImgs = await many(['thesis-1.png', 'thesis-2.png', 'thesis-3.png', 'thesis-4.png'], 'thesis', 'Steel lattice mortar thesis: methodology and fabrication');

  const profile = {
    key: 'main',
    siteTitle: 'Bijoy Das | Civil Engineer',
    metaDescription: 'Portfolio of Bijoy Das, civil engineering graduate and Master of Engineering (Civil) candidate in Melbourne, specialising in steel and timber structures.',
    hero: {
      eyebrow: 'Melbourne, VIC · Civil / Structural',
      name: 'Bijoy Das',
      headline: 'Civil Engineering Graduate | Master of Engineering (Civil) Candidate',
      tagline: 'Structural design and construction engineering, specialising in steel and timber structures.',
      primaryCtaLabel: 'View projects',
      secondaryCtaLabel: 'Download CV',
      tertiaryCtaLabel: 'Get in touch',
      image: profileImg,
      stats: [
        { value: '5.5/7.0', label: 'GPA' },
        { value: '06', label: 'Design projects' },
        { value: 'Jul 2027', label: 'Graduating' },
      ],
    },
    about:
      'I am a civil engineering student completing a Master of Engineering (Civil) at CQUniversity, Melbourne, with expertise in structural design and construction engineering, specialising in steel and timber structures. I have experience in project management, construction planning and structural modelling using SPACE GASS, AutoCAD, ETABS, Revit and Excel. I am proficient in budgeting and cost control, quality assurance, and compliance with safety regulations and Australian Standards, with strong skills in contract negotiation, team management, problem solving and communication.',
    projectCategories: ['Steel', 'Masonry', 'Concrete', 'Transport', 'Pavement'],
    cvUrl: '',
    cv: null,
    contact: {
      headline: 'Open to opportunities.',
      blurb: 'Open to civil and structural engineering opportunities in Australia.',
      location: 'Melbourne, VIC',
      email: 'bijoydas1632@gmail.com',
      image: contactImg,
    },
    socials: [],
  };

  const education = [
    {
      order: 0, period: '2025 to Jul 2027', periodNote: 'Expected',
      degree: 'Master of Engineering (Civil Engineering)',
      institution: 'CQUniversity, Melbourne Campus, Australia · Current GPA 5.5 / 7.0',
      summary: 'Thesis (ongoing): An Experimental Investigation into the Compressive Properties and Active Confinement Mechanics of Mortar Reinforced with Steel Lattices',
      tags: ['Steel and Masonry Design', 'Concrete Design', 'Advanced Transportation', 'Geotechnical Design', 'Australian Engineering Practice'],
    },
    {
      order: 1, period: 'Feb 2017 to Jan 2023', periodNote: '',
      degree: 'B.Sc. in Civil Engineering',
      institution: 'Sylhet Engineering College, Shahjalal University of Science & Technology, Sylhet, Bangladesh',
      summary: 'CGPA 3.25 / 4.00 · 160 credits · EQF Level 6\nThesis: Geomorphological Analysis of a Part of the Surma River Basin Using Remote Sensing and ArcGIS Technique',
      tags: ['Engineering Mechanics', 'Mechanics of Solids', 'Engineering Materials', 'Surveying', 'Details of Construction', 'Project Planning', 'Professional Practices', 'Structural Engineering'],
    },
  ];

  const experience = [
    { order: 0, period: 'Jan 2026 to Present', title: 'Site Engineering Assistant (part-time)', organization: 'Example Construction Pty Ltd, Melbourne', description: 'Site reports, QA and safety checklists.', isSample: true },
    { order: 1, period: 'Mar 2023 to Dec 2024', title: 'Junior Civil Engineer', organization: 'Sample Engineering Consultants, Bangladesh', description: 'Drawings, quantity estimates, site inspections.', isSample: true },
  ];

  const projects = [
    { order: 0, category: 'Steel', title: 'Steel Portal Frame Shed', summary: 'SPACE GASS model, bending moments and bolted connection design.', tags: ['AS 4100', 'SPACE GASS'], images: shed },
    { order: 1, category: 'Masonry', title: 'Masonry Wall Design', summary: 'Existing 110 mm clay brick wall and proposed 190 mm reinforced block wall with N16 bars.', tags: ['AS 3700'], images: masonry },
    { order: 2, category: 'Transport', title: 'Advanced Traffic Analysis', summary: 'Two-way stop intersection, highest degree of saturation 0.77.', tags: ['SIDRA Intersection', 'AutoCAD'], images: traffic },
    { order: 3, category: 'Concrete', title: 'Prestressed Continuous Beam, 2 × 25 m', summary: 'Service load 40.375 kN/m, moments +17.74 and -3154 kNm.', tags: ['AS 3600'], images: beam25 },
    { order: 4, category: 'Concrete', title: 'Prestressed Continuous Beam, 2 × 15 m', summary: '900 mm I-beam, draped tendons, ultimate moment checks.', tags: ['AS 3600'], images: beam15 },
    { order: 5, category: 'Pavement', title: 'Pavement Design', summary: 'One flexible and two rigid options for a 34-year design life and about 9.3 million DESA on a CBR 3% subgrade. Flexible pavement damage factors checked in CIRCLY against spreadsheet calculations.', tags: ['Austroads', 'CIRCLY', 'Excel'], images: pavement },
  ];

  const thesis = [
    {
      order: 0, level: "Master's", status: 'Ongoing',
      title: 'An Experimental Investigation into the Compressive Properties and Active Confinement Mechanics of Mortar Reinforced with Steel Lattices',
      summary: 'Project methodology, mesh and wire selection, and fabrication of a 40 × 40 × 40 mm 3D steel lattice. The mesh and wire were cut, welded with an electric welding machine, measured, and modelled in CAD.',
      tags: ['Steel mesh', 'Welding', 'CAD'], images: thesisImgs,
    },
    { order: 1, level: "Bachelor's", status: '', title: 'Geomorphological Analysis of a Part of the Surma River Basin Using Remote Sensing and ArcGIS Technique', summary: '', tags: [], images: [] },
  ];

  const skills = [
    { order: 0, title: 'Structural design', description: 'SPACE GASS, ETABS, AS 3600 concrete, AS 4100 steel, AS 3700 masonry, AS/NZS 1170 loading and wind, prestressed concrete' },
    { order: 1, title: 'Drafting', description: 'AutoCAD, Revit' },
    { order: 2, title: 'Project management and scheduling', description: 'Microsoft Project, Excel-based Gantt charts, WBS scheduling, construction planning, resource allocation' },
    { order: 3, title: 'Cost control and contracts', description: 'Budgeting and cost control, contract negotiation, monitoring material quantities, tracking project expenditure' },
    { order: 4, title: 'Quality and safety', description: 'QA standards, construction safety protocols, compliance' },
    { order: 5, title: 'Transport and pavements', description: 'SIDRA Intersection, CIRCLY, Austroads design, traffic analysis' },
    { order: 6, title: 'Digital and coding', description: 'Microsoft Excel, Python, C/C++, generative AI tools' },
    { order: 7, title: 'Languages', description: 'English, Bengali, Hindi', isSample: true },
  ];
  return { profile, education, experience, projects, thesis, skills };
}
