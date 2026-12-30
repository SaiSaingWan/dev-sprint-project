const { db } = require('./config/firebase');

async function updateHomeDashboard() {
  try {
    // 1. Fetch Top 5 users ordered by totalExp descending
    const usersSnap = await db
      .collection('users')
      .orderBy('totalExp', 'desc')
      .limit(5)
      .get();

    const topPlayers = usersSnap.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        displayName: data.displayName || 'DevSprint Player',
        studentId: data.studentId || doc.id,
        totalExp: data.totalExp || 0,
      };
    });

    // 2. Fetch the latest scenario for the announcement banner
    const scenariosSnap = await db
      .collection('scenarios')
      .orderBy('createdAt', 'desc')
      .limit(1)
      .get();

    let latestScenario = null;
    if (!scenariosSnap.empty) {
      const doc = scenariosSnap.docs[0];
      const data = doc.data();
      latestScenario = {
        id: doc.id,
        title: data.title || 'New Assessment Live!',
        description:
          data.description ||
          'Test your software engineering instincts under real-time production outages.',
      };
    }

    // 3. Write pre-computed cache document
    await db.collection('system').doc('home_dashboard').set(
      {
        topPlayers,
        ...(latestScenario ? { latestScenario } : {}),
        updatedAt: new Date(),
      },
      { merge: true }
    );

    console.log(`[${new Date().toLocaleTimeString()}] ✅ Updated system/home_dashboard (${topPlayers.length} players)`);
    return topPlayers;
  } catch (err) {
    console.error('❌ Error updating home dashboard:', err);
  }
}

// Allow running directly with `node seedDashboard.js`
if (require.main === module) {
  updateHomeDashboard().then(() => process.exit(0));
}

module.exports = { updateHomeDashboard };