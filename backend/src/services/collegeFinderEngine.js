import { INDIAN_COLLEGES_DATABASE } from './curatedColleges.js';
import { CAREER_DATABASE } from './curatedCareers.js';

/**
 * AI College Recommendation Engine for BHAVISHYA
 * Multi-factor matching, class-aware guidance, verified cutoff citations, and personalized explainers
 */

export const recommendColleges = (profile, discover, assessment, challenge, careerId, locationPreference = 'all_india') => {
  const studentName = profile?.fullName ? profile.fullName.split(' ')[0] : 'Student';
  const classLevel = profile?.classLevel || '9th Standard';
  const studentCity = (profile?.city || '').trim();
  const favoriteSubjects = (profile?.favoriteSubjects || []).map(s => s.toLowerCase());
  const hobbies = (discover?.hobbies || []).map(h => h.toLowerCase());
  const interests = (discover?.interests || []).map(i => i.toLowerCase());

  const aptLogical = assessment?.aptitudeScores?.logical || 80;
  const aptNumerical = assessment?.aptitudeScores?.numerical || 75;
  const aptProblem = assessment?.aptitudeScores?.problemSolving || 80;
  const skillCreative = assessment?.skillScores?.creativity || 80;
  const challengePractical = challenge?.evaluation?.practical || 80;
  const studentAcademicAvg = Math.round((aptLogical + aptNumerical + aptProblem + skillCreative + challengePractical) / 5);

  const targetCareerId = careerId || 'data-scientist-ai';
  const career = CAREER_DATABASE.find(c => c.id === targetCareerId) || CAREER_DATABASE[0];
  const careerTitle = career.title;

  // Flatten and match colleges with courses matching the target career
  const matchedList = [];

  INDIAN_COLLEGES_DATABASE.forEach(college => {
    college.courses.forEach(course => {
      if (course.careerIds.includes(targetCareerId)) {
        // Calculate multi-factor match score
        let careerMatchScore = 95;
        let courseMatchScore = 92;
        let academicFitScore = 85;
        let locationFitScore = 80;
        let interestFitScore = 85;

        // 1. Location Fit
        const collegeCityLower = college.city.toLowerCase();
        const studentCityLower = studentCity.toLowerCase();
        const isSameCity = studentCityLower && (collegeCityLower.includes(studentCityLower) || studentCityLower.includes(collegeCityLower));
        const isMaharashtra = college.state.toLowerCase() === 'maharashtra';

        if (locationPreference === 'my_city' && isSameCity) {
          locationFitScore = 98;
        } else if (locationPreference === 'my_state' && isMaharashtra) {
          locationFitScore = 94;
        } else if (isSameCity) {
          locationFitScore = 95;
        } else if (locationPreference === 'all_india') {
          locationFitScore = 88;
        }

        // 2. Academic Fit
        if (college.campusTier === 'Tier 1') {
          academicFitScore = studentAcademicAvg >= 88 ? 94 : (studentAcademicAvg >= 75 ? 86 : 78);
        } else {
          academicFitScore = studentAcademicAvg >= 75 ? 92 : 88;
        }

        // 3. Interest Fit
        if (hobbies.some(h => course.name.toLowerCase().includes(h) || careerTitle.toLowerCase().includes(h))) {
          interestFitScore += 7;
        }
        if (interests.some(i => course.name.toLowerCase().includes(i))) {
          interestFitScore += 6;
        }
        interestFitScore = Math.min(98, interestFitScore);

        // Weighted overall match
        const totalMatch = Math.round(
          (careerMatchScore * 0.30) +
          (courseMatchScore * 0.25) +
          (academicFitScore * 0.20) +
          (locationFitScore * 0.15) +
          (interestFitScore * 0.10)
        );

        // Classification: Target / Ambitious / Safe
        let tierCategory = 'Target';
        let badgeColor = 'emerald';
        if (college.id.includes('iit-bombay') || college.id.includes('nid-ahmedabad') || college.id.includes('isi-kolkata')) {
          tierCategory = studentAcademicAvg >= 92 ? 'Target' : 'Ambitious';
          badgeColor = tierCategory === 'Ambitious' ? 'amber' : 'emerald';
        } else if (college.type.includes('Premier State') || college.type.includes('Heritage')) {
          tierCategory = 'Target';
          badgeColor = 'emerald';
        } else {
          tierCategory = 'Safe';
          badgeColor = 'blue';
        }

        // Generate personalized "Why AI Recommends It"
        const primaryHobby = discover?.hobbies?.[0] || 'your creative strengths';
        const reason = `Bhavishya recommends ${college.name} because your top career trajectory is ${careerTitle}, your aptitude in ${aptLogical >= 85 ? 'logical thinking' : 'problem solving'} (${Math.max(aptLogical, aptProblem)}%) strongly fits ${course.name}, and your passion for ${primaryHobby} aligns directly with this program's hands-on curriculum. Its historical entrance benchmark (${course.previousCutoff}) fits your target growth profile.`;

        // Target Performance Gap Analysis
        let targetScore = 90;
        let currentEstimated = Math.min(95, Math.max(65, studentAcademicAvg));
        let scoreGap = Math.max(0, targetScore - currentEstimated);

        matchedList.push({
          collegeId: college.id,
          collegeName: college.name,
          city: college.city,
          state: college.state,
          type: college.type,
          campusTier: college.campusTier,
          websiteUrl: college.websiteUrl,
          admissionPortalUrl: college.admissionPortalUrl,
          courseName: course.name,
          duration: course.duration,
          degreeType: course.degreeType,
          admissionRoute: course.admissionRoute,
          previousCutoff: course.previousCutoff,
          cutoffYear: course.cutoffYear,
          verifiedSource: course.verifiedSource,
          eligibility: course.eligibility,
          matchScore: totalMatch,
          tierCategory,
          badgeColor,
          whyAIRecommends: reason,
          scoreBreakdown: {
            careerMatch: careerMatchScore,
            courseMatch: courseMatchScore,
            academicFit: academicFitScore,
            locationFit: locationFitScore,
            interestFit: interestFitScore
          },
          targetMetrics: {
            currentPerformance: `${currentEstimated}% (Aptitude & Practice Index)`,
            previousCutoff: course.previousCutoff,
            cutoffYear: course.cutoffYear,
            recommendedTarget: `${targetScore}% Aggregate / Top Percentile Bracket`,
            gap: `${scoreGap}%`,
            disclaimer: 'Previous cutoffs are historical references from official counselling portals, not guaranteed admission cutoffs.'
          }
        });
      }
    });
  });

  // Sort descending by matchScore
  matchedList.sort((a, b) => b.matchScore - a.matchScore);

  // Assign Ranking Labels (🥇 Best Match, 🥈 Strong Match, 🥉 Good Match, etc.)
  const rankedColleges = matchedList.map((item, idx) => {
    let rankBadge = 'Recommended Match';
    if (idx === 0) rankBadge = '🥇 Best Match';
    else if (idx === 1) rankBadge = '🥈 Strong Match';
    else if (idx === 2) rankBadge = '🥉 Good Match';

    return {
      ...item,
      rankPosition: idx + 1,
      rankBadge
    };
  });

  // Class-aware admission roadmap guidance
  const isEarlyGrade = classLevel.includes('8') || classLevel.includes('9') || classLevel.includes('10');
  const isClass11 = classLevel.includes('11');
  const isClass12 = classLevel.includes('12');

  const classGuidance = {
    classLevel,
    phaseTitle: isEarlyGrade
      ? 'Foundational College Preparation (9th - 10th Standard)'
      : isClass11
      ? 'Stream Alignment & Entrance Test Focus (11th Standard)'
      : 'Entrance Applications & Cutoff Strategy (12th Standard)',
    actionPoints: isEarlyGrade
      ? [
          'Maintain strong fundamentals in Mathematics, Science, and English (aim for ≥85% in Board exams).',
          'Build creative and technical projects to establish an early portfolio for design & engineering colleges.',
          'Participate in national science and aptitude competitions (e.g. Olympiads, Hackathons).'
        ]
      : isClass11
      ? [
          'Master NCERT PCM/PCB concepts for competitive entrance benchmarks (JEE Main, UCEED, CET, CUET).',
          'Begin tracking official previous year cutoffs and mock examination scores quarterly.',
          'Develop specialized domain skills corresponding to your chosen degree.'
        ]
      : [
          'Register early on official entrance exam and counselling portals (JoSAA, CET Cell, CUET Samarth).',
          'Target scoring 5-10% above previous year cutoff benchmarks to secure Category-1 / Open merit seats.',
          'Prepare verified caste, domicile, and academic certificates for document verification.'
        ]
  };

  return {
    studentName,
    classLevel,
    careerId: targetCareerId,
    careerTitle,
    locationPreference,
    totalFound: rankedColleges.length,
    rankedColleges,
    classGuidance
  };
};

/**
 * Recalculate College Recommendations for "What If?" alternative career exploration
 */
export const recalculateWhatIf = (profile, discover, assessment, challenge, alternativeCareerId, locationPreference) => {
  return recommendColleges(profile, discover, assessment, challenge, alternativeCareerId, locationPreference);
};

/**
 * Structured 4-Way Side-by-Side Comparison Generator
 */
export const compareColleges = (collegeIds, profile, discover, assessment, challenge, careerId) => {
  const recommendations = recommendColleges(profile, discover, assessment, challenge, careerId);
  const selected = (recommendations.rankedColleges || []).filter(c => collegeIds.includes(c.collegeId));

  const comparisonAttributes = [
    { key: 'matchScore', label: 'Match Score', format: (c) => `${c.matchScore}%` },
    { key: 'tierCategory', label: 'Admission Category', format: (c) => c.tierCategory },
    { key: 'courseName', label: 'Recommended Degree', format: (c) => c.courseName },
    { key: 'city', label: 'Campus Location', format: (c) => `${c.city}, ${c.state}` },
    { key: 'type', label: 'Institution Type', format: (c) => c.type },
    { key: 'admissionRoute', label: 'Admission Pathway', format: (c) => c.admissionRoute },
    { key: 'previousCutoff', label: 'Historical Cutoff', format: (c) => `${c.previousCutoff} (${c.cutoffYear})` },
    { key: 'verifiedSource', label: 'Verified Source', format: (c) => c.verifiedSource },
    { key: 'eligibility', label: 'Eligibility Criteria', format: (c) => c.eligibility }
  ];

  return {
    careerTitle: recommendations.careerTitle,
    colleges: selected,
    attributes: comparisonAttributes
  };
};
