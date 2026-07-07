// services/topic.service.js
const { readJson, writeJson } = require('../utils/jsonDb');

const getVideosForTopic = (subjectId, topicName, topicId) => {
  const normName = topicName.toLowerCase();
  
  if (subjectId === 'SUB001') {
    if (normName.includes('skeletal') || normName.includes('bone') || normName.includes('osteology')) {
      return [
        {
          id: 'vid1',
          title: `Osteology: Bone Structure & Classification - ${topicName}`,
          url: 'https://www.youtube.com/embed/8d407U04w3c',
          duration: '18:15',
          instructor: 'Ninja Nerd',
          type: 'Lecture'
        },
        {
          id: 'vid2',
          title: `Skeletal System Overview - ${topicName}`,
          url: 'https://www.youtube.com/embed/rDGqkMH3j5Y',
          duration: '12:45',
          instructor: 'CrashCourse Anatomy',
          type: 'Concept'
        },
        {
          id: 'vid3',
          title: `Histology of Bone Tissue`,
          url: 'https://www.youtube.com/embed/7T4a6XpA724',
          duration: '08:30',
          instructor: 'Dr. Kevin Patton (A&P)',
          type: 'Visual'
        }
      ];
    }
    if (normName.includes('limb') || normName.includes('muscle') || normName.includes('joint')) {
      return [
        {
          id: 'vid1',
          title: `Upper Limb Anatomy: Bones & Joints - ${topicName}`,
          url: 'https://www.youtube.com/embed/7KkS8j3_08w',
          duration: '14:20',
          instructor: 'AnatomyZone',
          type: 'Lecture'
        },
        {
          id: 'vid2',
          title: `Upper Limb Muscles & Nerve Supply - ${topicName}`,
          url: 'https://www.youtube.com/embed/37B6H8jQ7s8',
          duration: '19:45',
          instructor: 'Ninja Nerd',
          type: 'Concept'
        },
        {
          id: 'vid3',
          title: `Visual Walkthrough: Arm Muscle Anatomy`,
          url: 'https://www.youtube.com/embed/l4ZscbC8x18',
          duration: '06:50',
          instructor: 'Dr. Kevin Patton (A&P)',
          type: 'Visual'
        }
      ];
    }
    // Default Anatomy
    return [
      {
        id: 'vid1',
        title: `Introduction to Anatomy & Physiology - ${topicName}`,
        url: 'https://www.youtube.com/embed/Jn7g5LzG7yQ',
        duration: '11:22',
        instructor: 'CrashCourse Anatomy',
        type: 'Lecture'
      },
      {
        id: 'vid2',
        title: `Anatomical Terminology & Body Planes - ${topicName}`,
        url: 'https://www.youtube.com/embed/5gU966P5P4s',
        duration: '15:10',
        instructor: 'Ninja Nerd',
        type: 'Concept'
      },
      {
        id: 'vid3',
        title: `Visual Walkthrough: Body Cavities`,
        url: 'https://www.youtube.com/embed/H0Z_E1G5oBo',
        duration: '07:45',
        instructor: 'A&P Online',
        type: 'Visual'
      }
    ];
  }

  if (subjectId === 'SUB002') {
    if (normName.includes('cardiac') || normName.includes('heart') || normName.includes('blood') || normName.includes('circulation') || normName.includes('cycle')) {
      return [
        {
          id: 'vid1',
          title: `Physiology: The Cardiac Cycle Phases - ${topicName}`,
          url: 'https://www.youtube.com/embed/5tUWOF6wLyM',
          duration: '22:15',
          instructor: 'Ninja Nerd',
          type: 'Lecture'
        },
        {
          id: 'vid2',
          title: `Electrocardiogram (ECG/EKG) Basics - ${topicName}`,
          url: 'https://www.youtube.com/embed/XIZX8KQD23I',
          duration: '11:05',
          instructor: 'Osmosis',
          type: 'Concept'
        },
        {
          id: 'vid3',
          title: `Blood Pressure Regulation & Mechanics`,
          url: 'https://www.youtube.com/embed/xTkvVco95O0',
          duration: '09:20',
          instructor: 'Khan Academy Medicine',
          type: 'Visual'
        }
      ];
    }
    if (normName.includes('respir') || normName.includes('lung') || normName.includes('gas') || normName.includes('oxygen')) {
      return [
        {
          id: 'vid1',
          title: `Respiratory System Physiology - ${topicName}`,
          url: 'https://www.youtube.com/embed/mRqMygdf88A',
          duration: '18:45',
          instructor: 'Ninja Nerd',
          type: 'Lecture'
        },
        {
          id: 'vid2',
          title: `Oxygen-Hemoglobin Dissociation Curve - ${topicName}`,
          url: 'https://www.youtube.com/embed/BY7z7Z14Kkg',
          duration: '13:10',
          instructor: 'Osmosis',
          type: 'Concept'
        },
        {
          id: 'vid3',
          title: `Alveolar Gas Exchange Dynamics`,
          url: 'https://www.youtube.com/embed/4S0s5-D4_U8',
          duration: '06:12',
          instructor: 'Alila Medical Media',
          type: 'Visual'
        }
      ];
    }
    if (normName.includes('renal') || normName.includes('nephron') || normName.includes('urine') || normName.includes('kidney')) {
      return [
        {
          id: 'vid1',
          title: `Renal Physiology: Nephron Function - ${topicName}`,
          url: 'https://www.youtube.com/embed/cM7L4O52-sM',
          duration: '21:30',
          instructor: 'Ninja Nerd',
          type: 'Lecture'
        },
        {
          id: 'vid2',
          title: `Glomerular Filtration Rate (GFR) - ${topicName}`,
          url: 'https://www.youtube.com/embed/2M8Lq_Z8mQ0',
          duration: '10:15',
          instructor: 'Osmosis',
          type: 'Concept'
        },
        {
          id: 'vid3',
          title: `Renin-Angiotensin-Aldosterone System (RAAS)`,
          url: 'https://www.youtube.com/embed/vFhO8iF5Xsw',
          duration: '08:45',
          instructor: 'Armando Hasudungan',
          type: 'Visual'
        }
      ];
    }
    // Default Physiology
    return [
      {
        id: 'vid1',
        title: `Cardiovascular System Physiology - ${topicName}`,
        url: 'https://www.youtube.com/embed/5tUWOF6wLyM',
        duration: '19:15',
        instructor: 'Ninja Nerd',
        type: 'Lecture'
      },
      {
        id: 'vid2',
        title: `Electrocardiogram (ECG) Concept - ${topicName}`,
        url: 'https://www.youtube.com/embed/XIZX8KQD23I',
        duration: '11:05',
        instructor: 'Osmosis',
        type: 'Concept'
      },
      {
        id: 'vid3',
        title: `Oxygen-Hemoglobin Dissociation Curve Overview`,
        url: 'https://www.youtube.com/embed/BY7z7Z14Kkg',
        duration: '12:00',
        instructor: 'Ninja Nerd',
        type: 'Visual'
      }
    ];
  }

  if (subjectId === 'SUB003') {
    if (normName.includes('protein') || normName.includes('amino') || normName.includes('enzyme') || normName.includes('kinetic')) {
      return [
        {
          id: 'vid1',
          title: `Enzymes & Michaelis-Menten Kinetics - ${topicName}`,
          url: 'https://www.youtube.com/embed/qgVFkRn8f10',
          duration: '24:40',
          instructor: 'Ninja Nerd',
          type: 'Lecture'
        },
        {
          id: 'vid2',
          title: `Protein Structure & Folding - ${topicName}`,
          url: 'https://www.youtube.com/embed/H8WJ2KENlK0',
          duration: '15:20',
          instructor: 'Amoeba Sisters',
          type: 'Concept'
        },
        {
          id: 'vid3',
          title: `Enzyme Inhibition & Control Mechanics`,
          url: 'https://www.youtube.com/embed/f_8V9M_dDfg',
          duration: '09:15',
          instructor: 'Osmosis',
          type: 'Visual'
        }
      ];
    }
    if (normName.includes('metabol') || normName.includes('glycolysis') || normName.includes('cycle') || normName.includes('energy')) {
      return [
        {
          id: 'vid1',
          title: `Glycolysis Pathway: Step-by-Step - ${topicName}`,
          url: 'https://www.youtube.com/embed/hDq1aGI57J0',
          duration: '29:50',
          instructor: 'Ninja Nerd',
          type: 'Lecture'
        },
        {
          id: 'vid2',
          title: `Krebs / Citric Acid Cycle Overview - ${topicName}`,
          url: 'https://www.youtube.com/embed/F6vQKrDYClg',
          duration: '21:15',
          instructor: 'Ninja Nerd',
          type: 'Concept'
        },
        {
          id: 'vid3',
          title: `Electron Transport Chain & ATP Synthase`,
          url: 'https://www.youtube.com/embed/mfgCcFX115k',
          duration: '12:35',
          instructor: 'CrashCourse Biology',
          type: 'Visual'
        }
      ];
    }
    // Default Biochemistry
    return [
      {
        id: 'vid1',
        title: `Introduction to Biomolecules - ${topicName}`,
        url: 'https://www.youtube.com/embed/YO244P1e9QM',
        duration: '14:35',
        instructor: 'Amoeba Sisters',
        type: 'Lecture'
      },
      {
        id: 'vid2',
        title: `Protein Structure & Molecular Bonds - ${topicName}`,
        url: 'https://www.youtube.com/embed/H8WJ2KENlK0',
        duration: '22:10',
        instructor: 'Ninja Nerd',
        type: 'Concept'
      },
      {
        id: 'vid3',
        title: `Water & pH Chemistry in Cells`,
        url: 'https://www.youtube.com/embed/u9zV0_O_C98',
        duration: '07:45',
        instructor: 'CrashCourse Biology',
        type: 'Visual'
      }
    ];
  }

  if (subjectId === 'SUB004') {
    if (normName.includes('immun') || normName.includes('antibody') || normName.includes('defense') || normName.includes('lymph')) {
      return [
        {
          id: 'vid1',
          title: `Immunology: Innate Immune System - ${topicName}`,
          url: 'https://www.youtube.com/embed/GIJK3dwCWCw',
          duration: '26:20',
          instructor: 'Ninja Nerd',
          type: 'Lecture'
        },
        {
          id: 'vid2',
          title: `Adaptive Immunity & Lymphocyte Activation - ${topicName}`,
          url: 'https://www.youtube.com/embed/1-8wF_u2u7o',
          duration: '15:45',
          instructor: 'CrashCourse Biology',
          type: 'Concept'
        },
        {
          id: 'vid3',
          title: `Antibody Structure & Neutralization Dynamics`,
          url: 'https://www.youtube.com/embed/vFw_7_v4kLg',
          duration: '08:12',
          instructor: 'Osmosis',
          type: 'Visual'
        }
      ];
    }
    if (normName.includes('bacteri') || normName.includes('wall') || normName.includes('stain') || normName.includes('microbe')) {
      return [
        {
          id: 'vid1',
          title: `Intro to Bacteria & Microbiology - ${topicName}`,
          url: 'https://www.youtube.com/embed/SdBZ_cIepPM',
          duration: '23:30',
          instructor: 'Ninja Nerd',
          type: 'Lecture'
        },
        {
          id: 'vid2',
          title: `Bacterial Cell Wall & Gram Stain - ${topicName}`,
          url: 'https://www.youtube.com/embed/1fR3H0g8n0A',
          duration: '14:20',
          instructor: 'Ninja Nerd',
          type: 'Concept'
        },
        {
          id: 'vid3',
          title: `Gram Staining Laboratory Procedure`,
          url: 'https://www.youtube.com/embed/yGzN_C38mGk',
          duration: '06:15',
          instructor: 'Microbiology Labs',
          type: 'Visual'
        }
      ];
    }
    // Default Microbiology
    return [
      {
        id: 'vid1',
        title: `Introduction to Microbiology - ${topicName}`,
        url: 'https://www.youtube.com/embed/SdBZ_cIepPM',
        duration: '13:55',
        instructor: 'Ninja Nerd',
        type: 'Lecture'
      },
      {
        id: 'vid2',
        title: `Viral Replication Cycle & Mechanics - ${topicName}`,
        url: 'https://www.youtube.com/embed/xP5F3E9M4O0',
        duration: '14:15',
        instructor: 'Ninja Nerd',
        type: 'Concept'
      },
      {
        id: 'vid3',
        title: `Tuberculosis Pathogenesis & Clinical Presentation`,
        url: 'https://www.youtube.com/embed/fD3_sJqHlXQ',
        duration: '11:05',
        instructor: 'Osmosis',
        type: 'Visual'
      }
    ];
  }

  // General Fallback
  return [
    {
      id: 'vid1',
      title: `Core Lecture: ${topicName}`,
      url: 'https://www.youtube.com/embed/Jn7g5LzG7yQ',
      duration: '10:00',
      instructor: 'Medical Education Channel',
      type: 'Lecture'
    }
  ];
};

const mapTopicForStudent = (topic, studentId) => ({
  id: topic.id,
  chapterId: topic.chapterId,
  subjectId: topic.subjectId,
  name: topic.name,
  studyTime: topic.studyTime,
  difficulty: topic.difficulty,
  description: topic.description,
  objectives: topic.objectives,
  completed: Boolean(topic.completedByStudent[studentId]),
  videos: topic.videos || getVideosForTopic(topic.subjectId, topic.name, topic.id),
});

// GET /api/chapters/:id/topics
const getTopicsByChapter = (chapterId, studentId) => {
  const topics = readJson('topics.json');
  return topics
    .filter((t) => t.chapterId === chapterId)
    .map((t) => mapTopicForStudent(t, studentId));
};

// GET /api/topics/:id — single topic for the Learning Unit page
const getTopicById = (topicId, studentId) => {
  const topics = readJson('topics.json');
  const topic = topics.find((t) => t.id === topicId);
  if (!topic) return null;
  return mapTopicForStudent(topic, studentId);
};

// All topics across every chapter, annotated for this student. Used by the
// Search module, which needs to scan across the whole catalog.
const getAllTopics = (studentId) => {
  const topics = readJson('topics.json');
  return topics.map((t) => mapTopicForStudent(t, studentId));
};

module.exports = { getTopicsByChapter, getTopicById, getAllTopics };
