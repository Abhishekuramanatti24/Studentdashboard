// utils/pdfGenerator.js
import { jsPDF } from 'jspdf';

export const exportProgressReport = (student, dashboardData) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Theme Colors
  const TEAL = [13, 148, 136];
  const DARK_SLATE = [15, 23, 42];
  const LIGHT_SLATE = [100, 116, 139];
  const BORDER_SLATE = [226, 232, 240];

  // Report Header Bar
  doc.setFillColor(...TEAL);
  doc.rect(0, 0, 210, 40, 'F');

  // Report Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('STUDENT PROGRESS REPORT', 15, 24);

  // Subtitle/Date
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 15, 32);

  // Student Info Header
  doc.setTextColor(...DARK_SLATE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Student Profile', 15, 55);

  // Student Info Details
  doc.setFontSize(11);
  doc.text('Name:', 15, 65);
  doc.setFont('helvetica', 'normal');
  doc.text(student.name || 'N/A', 48, 65);

  doc.setFont('helvetica', 'bold');
  doc.text('Email:', 15, 72);
  doc.setFont('helvetica', 'normal');
  doc.text(student.email || 'N/A', 48, 72);

  doc.setFont('helvetica', 'bold');
  doc.text('Course / Semester:', 15, 79);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.course || 'N/A'} - ${student.semester || 'N/A'}`, 48, 79);

  doc.setFont('helvetica', 'bold');
  doc.text('Study Streak:', 15, 86);
  doc.setFont('helvetica', 'normal');
  doc.text(`${dashboardData.quickStats?.studyStreakDays || 0} Days Active`, 48, 86);

  // Divider Line
  doc.setDrawColor(...BORDER_SLATE);
  doc.line(15, 93, 195, 93);

  // Progress Section Header
  doc.setTextColor(...DARK_SLATE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Curriculum Completion', 15, 105);

  // Large overall progress percentage display
  doc.setFontSize(36);
  doc.setTextColor(...TEAL);
  doc.text(`${dashboardData.overallProgress || 0}%`, 15, 122);

  doc.setFontSize(10);
  doc.setTextColor(...LIGHT_SLATE);
  doc.setFont('helvetica', 'normal');
  doc.text('Overall Progress Completed', 15, 128);

  // Statistical details on the right side
  doc.setTextColor(...DARK_SLATE);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Topics Completed:', 85, 110);
  doc.setFont('helvetica', 'normal');
  doc.text(`${dashboardData.quickStats?.completedTopics || 0} of ${dashboardData.quickStats?.totalTopics || 0} Topics`, 132, 110);

  doc.setFont('helvetica', 'bold');
  doc.text('Chapters Completed:', 85, 118);
  doc.setFont('helvetica', 'normal');
  doc.text(`${dashboardData.quickStats?.completedChapters || 0} of ${dashboardData.quickStats?.totalChapters || 0} Chapters`, 132, 118);

  doc.setFont('helvetica', 'bold');
  doc.text('Subjects Enrolled:', 85, 126);
  doc.setFont('helvetica', 'normal');
  doc.text(`${dashboardData.quickStats?.completedSubjects || 0} of ${dashboardData.quickStats?.totalSubjects || 4} Subjects Finished`, 132, 126);

  // Divider Line
  doc.setDrawColor(...BORDER_SLATE);
  doc.line(15, 136, 195, 136);

  // Subject Performance Section
  doc.setTextColor(...DARK_SLATE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Subject Wise Details', 15, 148);

  // Subject Table Header background
  doc.setFillColor(248, 250, 252);
  doc.rect(15, 155, 180, 8, 'F');

  doc.setFontSize(10);
  doc.text('Subject Name', 20, 160);
  doc.text('Progress %', 110, 160);
  doc.text('Chapters Finished', 150, 160);

  let currentY = 169;
  const subjects = dashboardData.recentSubjects || [];

  doc.setFont('helvetica', 'normal');
  subjects.forEach((subj) => {
    doc.text(subj.name || 'N/A', 20, currentY);
    doc.text(`${subj.progress || 0}%`, 110, currentY);
    doc.text(`${subj.completedChapters || 0} / ${subj.totalChapters || 0}`, 150, currentY);
    
    // Bottom border of row
    doc.setDrawColor(...BORDER_SLATE);
    doc.line(15, currentY + 3, 195, currentY + 3);
    currentY += 10;
  });

  // Footer Disclaimer
  doc.setFontSize(9);
  doc.setTextColor(...LIGHT_SLATE);
  doc.text('Student Learning Dashboard progress report. Confidential medical academic record.', 15, 280);

  // Save report
  doc.save(`Student_Progress_Report_${student.name ? student.name.replace(/\s+/g, '_') : 'Report'}.pdf`);
};

export const exportLectureNotes = (topic) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const TEAL = [13, 148, 136];
  const DARK_SLATE = [15, 23, 42];
  const LIGHT_SLATE = [100, 116, 139];
  const BORDER_SLATE = [226, 232, 240];
  const WHITE = [255, 255, 255];
  const BRAND_LIGHT = [240, 253, 250];

  // Header Banner
  doc.setFillColor(...TEAL);
  doc.rect(0, 0, 210, 45, 'F');

  // Breadcrumb in header
  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const breadcrumb = `${topic.subjectName || 'Medical Subject'} · ${topic.chapterName || 'Chapter Details'}`;
  doc.text(breadcrumb.toUpperCase(), 15, 16);

  // Main Topic Title in header (handle long title wrap)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  const splitTitle = doc.splitTextToSize(topic.name || 'Lecture Notes', 180);
  doc.text(splitTitle, 15, 26);

  // Metadata block below header
  doc.setFillColor(...BRAND_LIGHT);
  doc.rect(15, 53, 180, 12, 'F');
  
  doc.setTextColor(...DARK_SLATE);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('DIFFICULTY:', 20, 61);
  doc.setFont('helvetica', 'normal');
  doc.text(String(topic.difficulty || 'Medium').toUpperCase(), 42, 61);

  doc.setFont('helvetica', 'bold');
  doc.text('STUDY TIME:', 80, 61);
  doc.setFont('helvetica', 'normal');
  doc.text(String(topic.studyTime || '20 min').toUpperCase(), 105, 61);

  doc.setFont('helvetica', 'bold');
  doc.text('DOCUMENT TYPE:', 140, 61);
  doc.setFont('helvetica', 'normal');
  doc.text('LECTURE NOTE', 172, 61);

  // Topic Overview Section
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('Topic Overview', 15, 78);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...DARK_SLATE);
  const splitDesc = doc.splitTextToSize(topic.description || 'No description available for this lecture unit.', 180);
  doc.text(splitDesc, 15, 85);

  // Calculate Y offset after description wrap
  const descHeight = splitDesc.length * 5;
  let nextY = 85 + descHeight + 8;

  // Learning Objectives Section
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('Learning Objectives', 15, nextY);
  nextY += 7;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const objectives = topic.objectives || [];
  if (objectives.length === 0) {
    doc.text('• Review key terminology and concepts.', 20, nextY);
    nextY += 6;
  } else {
    objectives.forEach((obj, index) => {
      // Draw checkbox square
      doc.setDrawColor(...TEAL);
      doc.rect(15, nextY - 3.5, 3.5, 3.5);
      
      doc.setTextColor(...DARK_SLATE);
      const splitObj = doc.splitTextToSize(obj, 170);
      doc.text(splitObj, 22, nextY);
      nextY += (splitObj.length * 5) + 2;
    });
  }

  nextY += 4;

  // Divider line
  doc.setDrawColor(...BORDER_SLATE);
  doc.line(15, nextY, 195, nextY);
  nextY += 8;

  // Core Lecture Notes (Dynamic content based on subject)
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...DARK_SLATE);
  doc.text('Core Study Notes & Summary', 15, nextY);
  nextY += 7;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  let noteParagraphs = [];
  const subjectId = topic.subjectId || '';
  
  if (subjectId === 'SUB001') {
    // Anatomy Notes
    noteParagraphs = [
      '1. Anatomical Position & Orientation: All anatomical descriptions are relative to the standard anatomical position. Use directional terms (anterior/posterior, medial/lateral, proximal/distal) to document positions accurately.',
      '2. Key Structures: Identify the main structural components, muscle attachments, skeletal boundaries, and vascular supply relevant to this anatomical region. Form directly correlates with physiological function.',
      '3. Clinical Correlations: Structural abnormalities (e.g. trauma, vascular stenosis, muscular dystrophy) directly disrupt function, leading to clinical presentation. Review cross-sectional imaging slices and surface anatomy landmarks.'
    ];
  } else if (subjectId === 'SUB002') {
    // Physiology Notes
    noteParagraphs = [
      '1. Cellular Mechanisms: Physiological processes rely on concentration gradients, action potentials, membrane channels, and active transport mechanisms. Review fluid compartmentalization and electrolyte flows.',
      '2. Mechanical Cycle & Regulation: Understand the mechanical sequence (e.g., pressure-volume loops, compliance, cardiac output regulation) and local metabolic auto-regulation mechanisms.',
      '3. Homeostatic Feedback Loops: Analyze response loops (baroreceptor reflexes, RAAS, respiratory compensation) that buffer perturbations to maintain blood pressure, pH, and oxygen saturation.'
    ];
  } else if (subjectId === 'SUB003') {
    // Biochemistry Notes
    noteParagraphs = [
      '1. Molecular Structure & Bonds: Biomolecules are shaped by hydrogen bonding, hydrophobic interactions, ionic forces, and covalent linkages. Structure dictates enzyme affinity and biochemical properties.',
      '2. Enzyme Kinetics & Catalysis: Enzymes accelerate rates by lowering activation energy. Understand Michaelis-Menten dynamics (Km and Vmax), and distinguish competitive, non-competitive, and allosteric inhibitors.',
      '3. Metabolic Integration: Key metabolic processes (glycolysis, TCA cycle, oxidative phosphorylation) yield vital ATP and reducing equivalents (NADH, FADH2). Regulated strictly via rate-limiting key enzymes.'
    ];
  } else if (subjectId === 'SUB004') {
    // Microbiology Notes
    noteParagraphs = [
      '1. Pathogen Identification: Classify microbes based on morphology, gram stain indicators (Gram-positive peptidoglycan vs Gram-negative outer membranes), viral envelopment, and ribosomal features.',
      '2. Host Defenses & Pathogenesis: Pathogens deploy virulence factors (toxins, capsules, intracellular survival) to invade hosts. The immune response triggers innate (inflammation, phagocytosis) and adaptive (B/T-cell) defenses.',
      '3. Antimicrobial Therapy: Antibiotics target specific bacterial structures (cell wall synthesis, protein translation, DNA replication). Understand modes of action and drug resistance pathways.'
    ];
  } else {
    // Fallback Notes
    noteParagraphs = [
      '1. Core Definition: Review the primary vocabulary, definitions, and frameworks introduced in the lecture slides to establish a foundational understanding.',
      '2. Structured Review: Outline key sub-concepts and verify relationship links between components to synthesize knowledge.',
      '3. High-Yield Exam Prep: Focus on highly testable facts, exceptions to standard physiological pathways, and clinical presentations.'
    ];
  }

  noteParagraphs.forEach((para) => {
    const splitPara = doc.splitTextToSize(para, 180);
    // Page check: if y exceeds 270, add a new page (or wrap)
    if (nextY + (splitPara.length * 5) > 275) {
      doc.addPage();
      nextY = 20;
    }
    doc.text(splitPara, 15, nextY);
    nextY += (splitPara.length * 5) + 3;
  });

  // Footer Disclaimer
  doc.setFontSize(8);
  doc.setTextColor(...LIGHT_SLATE);
  doc.text(`Student Learning Dashboard - ${topic.subjectName || 'Medical Catalog'} Study Guide. Generated on: ${new Date().toLocaleDateString()}`, 15, 285);

  // Save PDF
  doc.save(`${topic.name ? topic.name.replace(/\s+/g, '_') : 'Lecture'}_Notes.pdf`);
};
