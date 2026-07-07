// utils/assessmentQuestions.js

export const getQuestionsForTopic = (subjectId, topicName, topicId) => {
  const normName = (topicName || '').toLowerCase();

  // Anatomy (SUB001)
  if (subjectId === 'SUB001') {
    if (normName.includes('skeletal') || normName.includes('bone') || normName.includes('osteology')) {
      return [
        {
          question: "Which cell type is primarily responsible for the resorption and breakdown of bone matrix during remodeling?",
          options: ["Osteoblasts", "Osteocytes", "Osteoclasts", "Osteogenic cells"],
          correctIndex: 2,
          explanation: "Osteoclasts are large, multinucleated cells derived from monocytes/macrophages that resorb bone matrix by secreting hydrochloric acid and lysosomal enzymes."
        },
        {
          question: "Where in a long bone is the primary center of ossification located during endochondral ossification?",
          options: ["Epiphysis", "Diaphysis", "Metaphysis", "Articular cartilage"],
          correctIndex: 1,
          explanation: "The primary center of ossification forms in the diaphysis (the shaft) of long bones during embryonic development."
        },
        {
          question: "Which of the following bones is classified as a sesamoid bone?",
          options: ["Patella", "Scapula", "Sternum", "Femur"],
          correctIndex: 0,
          explanation: "The patella (kneecap) is the largest sesamoid bone in the body, developing within the tendon of the quadriceps femoris muscle."
        }
      ];
    }

    if (normName.includes('limb') || normName.includes('muscle') || normName.includes('joint')) {
      return [
        {
          question: "Injury to the radial nerve in the spiral groove of the humerus typically results in which clinical sign?",
          options: ["Claw hand", "Wrist drop", "Ape hand", "Winged scapula"],
          correctIndex: 1,
          explanation: "The radial nerve innervates the extensor muscles of the wrist and fingers. Injury leads to paralysis of these muscles, causing wrist drop."
        },
        {
          question: "Which of the following muscles is a member of the rotator cuff group?",
          options: ["Teres major", "Deltoid", "Supraspinatus", "Latissimus dorsi"],
          correctIndex: 2,
          explanation: "The rotator cuff comprises four muscles: Supraspinatus, Infraspinatus, Teres minor, and Subscapularis (SITS)."
        },
        {
          question: "What type of joint is the glenohumeral (shoulder) joint?",
          options: ["Hinge joint", "Saddle joint", "Ball-and-socket joint", "Pivot joint"],
          correctIndex: 2,
          explanation: "The glenohumeral joint is a multi-axial ball-and-socket synovial joint, providing a wide range of motion."
        }
      ];
    }

    // Default Anatomy
    return [
      {
        question: "A coronal (frontal) plane divides the body into which anatomical sections?",
        options: ["Superior and Inferior", "Anterior and Posterior", "Right and Left halves", "Medial and Lateral"],
        correctIndex: 1,
        explanation: "The coronal or frontal plane divides the body vertically into anterior (front) and posterior (back) portions."
      },
      {
        question: "Which body cavity contains the pleural cavities, pericardial cavity, and mediastinum?",
        options: ["Dorsal cavity", "Pelvic cavity", "Abdominal cavity", "Thoracic cavity"],
        correctIndex: 3,
        explanation: "The thoracic cavity is located in the chest and contains the pleural cavities (lungs), pericardial cavity (heart), and mediastinum."
      },
      {
        question: "Which term describes a structure that is located closer to the midline of the body?",
        options: ["Lateral", "Medial", "Proximal", "Distal"],
        correctIndex: 1,
        explanation: "Medial indicates a position closer to the sagittal midline of the body (e.g., the nose is medial to the eyes)."
      }
    ];
  }

  // Physiology (SUB002)
  if (subjectId === 'SUB002') {
    if (normName.includes('cardiac') || normName.includes('heart') || normName.includes('blood') || normName.includes('circulation') || normName.includes('cycle')) {
      return [
        {
          question: "During which phase of the cardiac cycle do all heart valves remain closed while ventricular pressure rises rapidly?",
          options: ["Isovolumetric relaxation", "Ventricular filling", "Isovolumetric contraction", "Ventricular ejection"],
          correctIndex: 2,
          explanation: "Isovolumetric contraction occurs at the beginning of systole. Both AV and semilunar valves are closed, and ventricles contract without changing volume, raising pressure."
        },
        {
          question: "What causes the first heart sound (S1, 'lub')?",
          options: ["Closure of semilunar valves", "Closure of atrioventricular (AV) valves", "Opening of AV valves", "Opening of semilunar valves"],
          correctIndex: 1,
          explanation: "S1 is caused by the turbulence created by the closure of the mitral (bicuspid) and tricuspid AV valves at the start of ventricular systole."
        },
        {
          question: "Which node serves as the primary pacemaker of the heart, generating action potentials at the fastest rate?",
          options: ["Atrioventricular (AV) node", "Sinoatrial (SA) node", "Bundle of His", "Purkinje fibers"],
          correctIndex: 1,
          explanation: "The sinoatrial (SA) node, located in the right atrium, is the primary pacemaker due to its high intrinsic rhythm of self-excitation."
        }
      ];
    }

    // Default Physiology
    return [
      {
        question: "Which transport process requires ATP to move solutes against their electrochemical gradients?",
        options: ["Simple diffusion", "Facilitated diffusion", "Primary active transport", "Osmosis"],
        correctIndex: 2,
        explanation: "Primary active transport directly consumes ATP energy to pump ions/molecules across a membrane against concentration gradients."
      },
      {
        question: "What ion is primarily responsible for the rapid depolarization phase of a neuronal action potential?",
        options: ["Potassium (K+)", "Sodium (Na+)", "Calcium (Ca2+)", "Chloride (Cl-)"],
        correctIndex: 1,
        explanation: "The opening of voltage-gated sodium channels allows rapid influx of Na+ into the cell, depolarizing the membrane potential."
      },
      {
        question: "Which feedback mechanism acts to reverse or negate a deviation from a homeostatic setpoint?",
        options: ["Positive feedback", "Negative feedback", "Feedforward regulation", "Antagonistic regulation"],
        correctIndex: 1,
        explanation: "Negative feedback systems reduce or shut off the original stimulus, returning variables (like blood pressure or temperature) back to baseline."
      }
    ];
  }

  // Biochemistry (SUB003)
  if (subjectId === 'SUB003') {
    if (normName.includes('enzyme') || normName.includes('kinetic') || normName.includes('coenzyme') || normName.includes('cataly')) {
      return [
        {
          question: "How does a competitive inhibitor affect the Michaelis-Menten parameters of an enzyme-catalyzed reaction?",
          options: ["Increases Vmax, no change in Km", "Decreases Vmax, decreases Km", "No change in Vmax, increases Km", "No change in Vmax, decreases Km"],
          correctIndex: 2,
          explanation: "Competitive inhibitors compete with substrate for the active site. This increases the apparent Km (requires more substrate to reach half Vmax), but Vmax remains unchanged at high substrate concentration."
        },
        {
          question: "What is represented by the Km (Michaelis constant) value of an enzyme?",
          options: ["Maximum catalytic rate", "Substrate concentration at half-maximal velocity", "The turnover number", "Equilibrium constant of the reaction"],
          correctIndex: 1,
          explanation: "Km is defined as the substrate concentration [S] at which the reaction velocity is exactly half of Vmax. It reflects enzyme-substrate binding affinity."
        },
        {
          question: "Which of the following describes an allosteric enzyme regulator?",
          options: ["Binds directly to the active site", "Binds to a distinct regulatory site, changing conformation", "Covalently modifies peptide bonds", "Denatures the enzyme permanently"],
          correctIndex: 1,
          explanation: "Allosteric regulators bind to a non-active site (allosteric site) and induce conformational changes that increase or decrease catalytic activity."
        }
      ];
    }

    // Default Biochemistry
    return [
      {
        question: "What is the net yield of ATP molecules per molecule of glucose processed during anaerobic glycolysis?",
        options: ["2 ATP", "4 ATP", "32 ATP", "36 ATP"],
        correctIndex: 0,
        explanation: "Anaerobic glycolysis consumes 2 ATP and produces 4 ATP, yielding a net of 2 ATP molecules per glucose."
      },
      {
        question: "Which organelle is the site of the citric acid (TCA) cycle and oxidative phosphorylation?",
        options: ["Lysosome", "Golgi apparatus", "Ribosome", "Mitochondria"],
        correctIndex: 3,
        explanation: "The mitochondria host the TCA cycle (in the matrix) and the electron transport chain (along the inner mitochondrial membrane)."
      },
      {
        question: "What type of chemical bond holds the amino acids together in a protein's primary structure?",
        options: ["Hydrogen bond", "Disulfide bond", "Peptide bond", "Ionic bond"],
        correctIndex: 2,
        explanation: "Primary structure is stabilized by covalent peptide bonds linking the carboxyl group of one amino acid to the amino group of another."
      }
    ];
  }

  // Microbiology (SUB004)
  if (subjectId === 'SUB004') {
    if (normName.includes('stain') || normName.includes('gram') || normName.includes('envelope') || normName.includes('cell wall')) {
      return [
        {
          question: "Which structural component is thick and highly cross-linked in Gram-positive bacterial cell walls, retaining the crystal violet stain?",
          options: ["Lipopolysaccharide (LPS)", "Peptidoglycan", "Teichoic acid", "Outer membrane"],
          correctIndex: 1,
          explanation: "Gram-positive bacteria have a thick, multi-layered peptidoglycan cell wall that traps the crystal violet-iodine complex during decolorization."
        },
        {
          question: "What is the function of the decolorizer (usually alcohol or acetone) in the Gram staining procedure?",
          options: ["Form insoluble complexes with dyes", "Stain Gram-negative cells pink", "Dissolve the lipid-rich outer membrane of Gram-negative cells", "Fix the bacterial smear to the glass slide"],
          correctIndex: 2,
          explanation: "Decolorizer washes out crystal violet from Gram-negative cells by dissolving their outer membrane and dehydrating the thin peptidoglycan layer."
        },
        {
          question: "Which molecule is an endotoxin found exclusively in the outer membrane of Gram-negative bacteria?",
          options: ["Peptidoglycan", "Teichoic acid", "Lipopolysaccharide (LPS)", "Mycolic acid"],
          correctIndex: 2,
          explanation: "Lipopolysaccharide (LPS) is situated in the outer leaflet of Gram-negative outer membranes. Its lipid A component acts as a potent endotoxin."
        }
      ];
    }

    // Default Microbiology
    return [
      {
        question: "Which of the following targets is inhibited by beta-lactam antibiotics (e.g., penicillin)?",
        options: ["DNA replication", "Protein synthesis (ribosome)", "Cell wall synthesis (transpeptidation)", "Cell membrane integrity"],
        correctIndex: 2,
        explanation: "Beta-lactam antibiotics bind to penicillin-binding proteins (PBPs), inhibiting the transpeptidation cross-linking of bacterial cell walls."
      },
      {
        question: "Which virus structure is composed of protein subunits called capsomeres that protect the viral nucleic acid?",
        options: ["Envelope", "Capsid", "Spike protein", "Nucleosome"],
        correctIndex: 1,
        explanation: "The viral capsid is the protein shell surrounding the genome, composed of structural subunits known as capsomeres."
      },
      {
        question: "Which cell type is primarily responsible for the production of humoral antibodies during an immune response?",
        options: ["Cytotoxic T cells (CD8+)", "Helper T cells (CD4+)", "Plasma B cells", "Natural Killer (NK) cells"],
        correctIndex: 2,
        explanation: "Plasma B cells are terminally differentiated B lymphocytes that synthesize and secrete large quantities of antigen-specific antibodies."
      }
    ];
  }

  // General Fallback
  return [
    {
      question: `Which of the following best describes the clinical importance of studying "${topicName}"?`,
      options: ["Establishing diagnostic criteria", "Understanding underlying pathophysiology", "Developing treatment plans", "All of the above"],
      correctIndex: 3,
      explanation: "Active knowledge of medical topics allows students to bridge basic science with clinical application, diagnostic reasoning, and therapy."
    },
    {
      question: `What is the primary objective when reviewing study notes for "${topicName}"?`,
      options: ["Memorizing slide titles", "Connecting foundational theory to clinical practice", "Relying purely on historical trends", "Avoiding self-assessment"],
      correctIndex: 1,
      explanation: "Active connection of core concepts to clinical situations forms the basis of medical competency and problem-solving in clinical rotations."
    },
    {
      question: "Which of the following practices is most effective for long-term retention of medical knowledge?",
      options: ["Passive re-reading of textbooks", "Cramming the night before an exam", "Active recall and spaced retrieval practice", "Studying only easy chapters"],
      correctIndex: 2,
      explanation: "Active recall (quizzing, summarizing) combined with spaced intervals is scientifically proven to build durable memory pathways."
    }
  ];
};
