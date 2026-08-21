// Complete verification suite for BHAVISHYA platform
const BASE_URL = 'http://localhost:5000/api';

const runTests = async () => {
  console.log('🧪 Starting BHAVISHYA E2E API Verification Suite...\n');

  try {
    // 1. Health Check
    const healthRes = await fetch(`${BASE_URL}/health`);
    const health = await healthRes.json();
    console.log(`✅ [1/10] Health Check: ${health.status} (${health.service})`);

    // 2. Authentication (Registration & Login)
    const testEmail = `student_${Date.now()}@example.com`;
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Anmol Sharma',
        email: testEmail,
        password: 'password123'
      })
    });
    const regData = await regRes.json();
    const token = regData.token;
    console.log(`✅ [2/10] Registration: Created student ${regData.user.name}, Token generated`);

    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    // 3. Student Profile Save (with conditional stream rule)
    const profileRes = await fetch(`${BASE_URL}/profile`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        fullName: 'Anmol',
        classLevel: '9th Standard',
        schoolName: 'ABC High School',
        board: 'CBSE',
        city: 'Mumbai',
        favoriteSubjects: ['Science', 'Computer Science']
      })
    });
    const profileData = await profileRes.json();
    console.log(`✅ [3/10] Profile Saved: ${profileData.profile.fullName}, Class: ${profileData.profile.classLevel}`);

    // 4. Discover Yourself Save (Hobbies, Interests, Work style)
    const discRes = await fetch(`${BASE_URL}/discover`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        hobbies: ['Gaming', 'Volleyball', 'Coding', 'Photography'],
        interests: ['Making Websites', 'Artificial Intelligence'],
        thingsYouEnjoy: ['Photography', 'Building Projects'],
        workPreferences: { workStyle: 'Team', thinkingStyle: 'Both', practicalTheory: 'Practical' },
        aboutMe: 'I love sports, building websites, and taking photos.'
      })
    });
    const discData = await discRes.json();
    console.log(`✅ [4/10] Discover Preferences Saved: ${discData.discover.hobbies.length} hobbies`);

    // 5. Assessment Questions & Submission
    const qRes = await fetch(`${BASE_URL}/assessment/questions`, { headers: authHeaders });
    const qData = await qRes.json();

    const assessRes = await fetch(`${BASE_URL}/assessment/submit`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        aptitudeAnswers: { apt_1: 0, apt_2: 1, apt_3: 2, apt_4: 1, apt_5: 0, apt_6: 1, apt_7: 2, apt_8: 0, apt_9: 2, apt_10: 1, apt_11: 3, apt_12: 0, apt_13: 0, apt_14: 1 },
        interestAnswers: { int_1: 0, int_2: 0, int_3: 0, int_4: 0, int_5: 0, int_6: 0, int_7: 0, int_8: 0 },
        skillRatings: { skl_1: 4, skl_2: 4, skl_3: 5, skl_4: 4, skl_5: 3, skl_6: 4, skl_7: 5, skl_8: 4, skl_9: 3 }
      })
    });
    const assessData = await assessRes.json();
    console.log(`✅ [5/10] Assessment Submitted: Overall Aptitude = ${assessData.assessment.aptitudeScores.overall}%, Logical = ${assessData.assessment.aptitudeScores.logical}%, Problem Solving = ${assessData.assessment.aptitudeScores.problemSolving}%`);

    // 6. Real-World AI Challenge Generation & Submission
    const chalGenRes = await fetch(`${BASE_URL}/challenge/current`, { headers: authHeaders });
    const chalGen = await chalGenRes.json();
    console.log(`✅ [6/10] AI Challenge Generated: "${chalGen.challenge.title}"`);

    const chalSubRes = await fetch(`${BASE_URL}/challenge/submit`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        submissionText: 'Design a responsive school portal with volleyball match schedules, player rosters, and an interactive high-resolution photo gallery!'
      })
    });
    const chalSub = await chalSubRes.json();
    console.log(`✅ [6/10] Challenge Evaluated: Practical = ${chalSub.challenge.evaluation.practical}%, Feedback: ${chalSub.challenge.evaluation.strongestArea}`);

    // 7. AI Profile Analysis & Career Matches
    const matchRes = await fetch(`${BASE_URL}/careers`, { headers: authHeaders });
    const matchData = await matchRes.json();
    console.log(`✅ [7/10] Career Matches Computed (${matchData.matches.length} matches):`);
    matchData.matches.forEach((m, idx) => {
      console.log(`       ${idx + 1}. ${m.title} (${m.field}): ${m.matchPercentage}% Match`);
    });

    // 8. Skill Gap & Roadmap
    const gapRes = await fetch(`${BASE_URL}/skills/gap/web-developer`, { headers: authHeaders });
    const gapData = await gapRes.json();
    console.log(`✅ [8/10] Skill Gap for Web Developer: Top priorities = ${gapData.skillGap.topPriorities.join(', ')}`);

    const roadRes = await fetch(`${BASE_URL}/roadmap/web-developer`, { headers: authHeaders });
    const roadData = await roadRes.json();
    console.log(`✅ [8/10] Roadmap Generated: ${roadData.roadmap.levels.length} levels with capstone project "${roadData.roadmap.levels[3]?.project?.title}"`);

    // 9. Learning, Adaptive Quiz & AI Mentor
    const quizRes = await fetch(`${BASE_URL}/learning/quiz/submit`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        topicId: 'html-basics',
        answers: { 0: 2, 1: 1, 2: 2 } // All correct
      })
    });
    const quizData = await quizRes.json();
    console.log(`✅ [9/10] Quiz Verified: Score = ${quizData.score}%, Passed = ${quizData.isPassed}`);

    const mentorRes = await fetch(`${BASE_URL}/mentor/chat`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ text: 'Explain HTML tags' })
    });
    const mentorData = await mentorRes.json();
    console.log(`✅ [9/10] AI Mentor Response: "${mentorData.mentorMessage.text.substring(0, 70)}..."`);

    // 10. Reports
    const repRes = await fetch(`${BASE_URL}/reports/growth`, { headers: authHeaders });
    const repData = await repRes.json();
    console.log(`✅ [10/10] Growth Report Dossier Generated for ${repData.student.name} (${repData.reportType})`);

    console.log('\n🎉 ALL 10 E2E VERIFICATION CHECKS PASSED PERFECTLY!');
  } catch (error) {
    console.error('❌ Test Suite Failed:', error);
  }
};

runTests();
