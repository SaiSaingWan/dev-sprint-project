import { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import CertificateModal from '../components/CertificateModal';
import { FileText, Award, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import '../styles/ReportsPage.css';

export default function ReportsPage({ user }) {
  const [scenarios, setScenarios] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Accordion State for expanded scenarios
  const [expandedScenarioId, setExpandedScenarioId] = useState(null);

  // Certificate Modal State
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    if (!user?.uid) return;

    async function fetchReportsData() {
      try {
        // 1. Fetch scenarios catalog, user profile, and attempts in parallel
        const [scSnap, userSnap, attSnap] = await Promise.all([
          getDocs(collection(db, 'scenarios')),
          getDoc(doc(db, 'users', user.uid)),
          getDocs(collection(db, 'users', user.uid, 'attempts')),
        ]);

        const scDocs = [];
        scSnap.forEach((d) => scDocs.push({ id: d.id, ...d.data() }));
        setScenarios(scDocs);

        if (userSnap.exists()) {
          setUserProfile(userSnap.data());
        }

        const attDocs = [];
        attSnap.forEach((d) => attDocs.push({ id: d.id, ...d.data() }));
        // Sort newest first so latestAttempt is accurate
        attDocs.sort((a, b) => (b.completedAt?.seconds || 0) - (a.completedAt?.seconds || 0));
        setAttempts(attDocs);
      } catch (err) {
        console.error('Error fetching reports data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchReportsData();
  }, [user?.uid]);

  // Filter played scenarios (scenarios with at least 1 attempt)
  const playedScenarios = scenarios.filter((sc) =>
    attempts.some((att) => att.scenarioId === sc.id || att.scenarioId === sc.firestoreId)
  );

  const getRoleRecord = (scenario, roleKey) => {
    const scId = scenario.id || scenario.firestoreId;
    const highScores = userProfile?.highScores || {};
    const highScoreKey = `${scId}_${roleKey}`;
    const score = highScores[highScoreKey] || 0;

    // Retrieve latest attempt metadata for health/morale/warnings/status
    const roleAttempts = attempts.filter(
      (att) =>
        (att.scenarioId === scId ||
          att.scenarioId === scenario.id ||
          att.scenarioId === scenario.firestoreId) &&
        att.role === roleKey
    );
    const latestAttempt = roleAttempts[0] || {};

    return {
      score,
      played: score > 0 || roleAttempts.length > 0,
      healthStatus: latestAttempt.healthStatus || 'N/A',
      moraleStatus: latestAttempt.moraleStatus || 'N/A',
      warnings: latestAttempt.warnings ?? 0,
      status: latestAttempt.status || (score >= 50 ? 'passed' : 'failed'),
      failReason: latestAttempt.failReason || null,
    };
  };

  const toggleExpand = (scId) => {
    setExpandedScenarioId(expandedScenarioId === scId ? null : scId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="reports-loading-text font-bold animate-pulse flex items-center space-x-2">
          <Sparkles className="reports-loading-icon w-5 h-5 animate-spin" />
          <span>Loading Retrospective Reports...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="reports-title text-2xl font-extrabold tracking-tight">
          Sprint Retrospective Reports
        </h1>
        <p className="reports-subtitle text-sm mt-1">
          Review your highest role scores, explore individual role breakdowns, and download official certificates.
        </p>
      </div>

      {/* Played Scenarios List */}
      <div className="reports-archive-card rounded-2xl p-6 space-y-4">
        <h2 className="reports-section-heading text-lg font-bold flex items-center gap-2">
          <FileText className="reports-section-icon w-5 h-5" /> Played Scenario Archives
        </h2>

        {playedScenarios.length > 0 ? (
          <div className="space-y-3">
            {playedScenarios.map((sc) => {
              const isExpanded = expandedScenarioId === sc.id;
              const roles = ['QA', 'Tester', 'PM'];

              return (
                <div
                  key={sc.id}
                  className="reports-accordion-item rounded-xl overflow-hidden"
                >
                  {/* Scenario Summary Header (Accordion Trigger) */}
                  <div
                    onClick={() => toggleExpand(sc.id)}
                    className="reports-accordion-trigger p-4 flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <span className="reports-diff-badge text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        {sc.difficulty}
                      </span>
                      <h3 className="reports-scenario-title font-bold text-base mt-1">
                        {sc.title}
                      </h3>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="reports-roles-count text-xs font-mono font-bold">
                        3 Roles Tracked
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="reports-chevron w-5 h-5" />
                      ) : (
                        <ChevronDown className="reports-chevron w-5 h-5" />
                      )}
                    </div>
                  </div>

                  {/* Expanded 3 Roles Record Breakdown */}
                  {isExpanded && (
                    <div className="reports-accordion-body p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                      {roles.map((rKey) => {
                        const record = getRoleRecord(sc, rKey);
                        const roleTitle =
                          rKey === 'QA'
                            ? 'QA Engineer'
                            : rKey === 'Tester'
                            ? 'Software Tester'
                            : 'PM';

                        return (
                          <div
                            key={rKey}
                            onClick={() =>
                              record.played &&
                              setSelectedCert({
                                scenarioTitle: sc.title,
                                roleKey: rKey,
                                record,
                              })
                            }
                            className={`reports-role-card p-4 rounded-xl flex flex-col justify-between space-y-3 ${
                              record.played ? 'is-played' : 'is-unplayed'
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <span className="reports-role-title text-xs font-bold">
                                {roleTitle}
                              </span>
                              <span
                                className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                  record.played
                                    ? 'reports-status-completed'
                                    : 'reports-status-unplayed'
                                }`}
                              >
                                {record.played ? 'Completed' : 'Not Played'}
                              </span>
                            </div>

                            <div>
                              <div className="reports-score-label text-[10px] uppercase font-bold">
                                Highest Score Saved
                              </div>
                              <div className="reports-score-value text-2xl font-black font-mono">
                                {record.score}
                                <span className="reports-score-max text-xs">/100</span>
                              </div>
                            </div>

                            {record.played ? (
                              <button className="reports-cert-btn w-full py-2 text-xs font-extrabold uppercase tracking-wider rounded-full flex items-center justify-center space-x-1.5 cursor-pointer">
                                <Award className="w-3.5 h-3.5" />
                                <span>View Certificate</span>
                              </button>
                            ) : (
                              <div className="reports-unplayed-hint text-[11px] text-center py-1">
                                Play role in Missions tab
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="reports-empty-state text-sm p-4 rounded-xl">
            No completed sprint attempts found. Play a mission to unlock reports and certificates!
          </div>
        )}
      </div>

      {/* Certificate Modal Overlay with userProfile passed */}
      {selectedCert && (
        <CertificateModal
          scenarioTitle={selectedCert.scenarioTitle}
          roleKey={selectedCert.roleKey}
          record={selectedCert.record}
          userProfile={userProfile}
          onClose={() => setSelectedCert(null)}
        />
      )}
    </div>
  );
}