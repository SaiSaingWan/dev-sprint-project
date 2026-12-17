import { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, getDocs } from 'firebase/firestore';
import SprintRunnerModal from '../components/SprintRunnerModal';
import { Play, X, ShieldAlert, Sparkles } from 'lucide-react';
import '../styles/MissionsPage.css';

export default function MissionsPage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');

  // Modal Selection States
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [selectedRoleKey, setSelectedRoleKey] = useState('QA');
  const [isRunnerOpen, setIsRunnerOpen] = useState(false);

  useEffect(() => {
    async function fetchScenarios() {
      try {
        const querySnapshot = await getDocs(collection(db, 'scenarios'));
        const docs = [];
        querySnapshot.forEach((doc) => {
          docs.push({ firestoreId: doc.id, ...doc.data() });
        });
        setScenarios(docs);
      } catch (err) {
        console.error("Error fetching scenarios:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchScenarios();
  }, []);

  const filteredScenarios = scenarios.filter((s) => {
    if (activeFilter === 'All') return true;
    return s.difficulty === activeFilter;
  });

  const handleOpenRoleModal = (sc) => {
    setSelectedScenario(sc);
    setSelectedRoleKey('QA');
    setIsRoleModalOpen(true);
  };

  const handleStartRunner = () => {
    setIsRoleModalOpen(false);
    setIsRunnerOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="missions-loading-text font-bold animate-pulse flex items-center space-x-2">
          <Sparkles className="missions-loading-icon w-5 h-5 animate-spin" />
          <span>Loading Scenarios from Firestore...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="missions-title text-2xl font-extrabold tracking-tight">Scenario Test Catalog</h1>
          <p className="missions-subtitle text-sm mt-1">
            Select a scenario to launch a timed assessment with interactive narrative decision trees.
          </p>
        </div>

        {/* FILTER PILLS */}
        <div className="missions-filter-bar flex items-center space-x-1.5 p-1 rounded-xl self-start md:self-auto">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`missions-filter-btn px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                activeFilter === filter ? 'is-active' : ''
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* SCENARIO CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredScenarios.map((sc) => {
          const diffClass =
            sc.difficulty === 'Beginner'
              ? 'mission-diff-beginner'
              : sc.difficulty === 'Intermediate'
              ? 'mission-diff-intermediate'
              : 'mission-diff-advanced';

          return (
            <div
              key={sc.firestoreId || sc.id}
              className="mission-card rounded-2xl p-6 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className={`${diffClass} border text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase`}>
                    {sc.difficulty} • {sc.timeLimitMinutes || 15} Mins
                  </span>
                  <span className="mission-meta-tag text-xs font-mono">10 Questions / Role</span>
                </div>
                <h3 className="mission-card-title text-xl font-bold">{sc.title}</h3>
                <p className="mission-card-desc text-xs mt-2 leading-relaxed">{sc.description}</p>

                <div className="mission-roles-box mt-4 p-3 rounded-xl space-y-1.5 text-xs">
                  <div className="mission-roles-heading text-[10px] font-bold uppercase tracking-wider mb-1">
                    Available Assessment Roles
                  </div>
                  <div className="mission-role-row flex justify-between">
                    <span>QA Engineer:</span> <strong className="mission-role-count-qa">10 Questions</strong>
                  </div>
                  <div className="mission-role-row flex justify-between">
                    <span>Software Tester:</span> <strong className="mission-role-count-tester">10 Questions</strong>
                  </div>
                  <div className="mission-role-row flex justify-between">
                    <span>Project Manager:</span> <strong className="mission-role-count-prog">10 Questions</strong>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleOpenRoleModal(sc)}
                className="mission-start-btn w-full py-3 font-extrabold rounded-full text-xs uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Select Role & Start Test</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* MODAL 1: ROLE SELECTION MODAL */}
      {isRoleModalOpen && selectedScenario && (
        <div className="mission-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="mission-modal-card rounded-2xl max-w-lg w-full p-6 space-y-5">
            <div className="mission-modal-header flex justify-between items-center pb-3">
              <div>
                <span className="mission-diff-intermediate px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border">
                  {selectedScenario.difficulty}
                </span>
                <h3 className="mission-card-title font-extrabold text-lg mt-1">{selectedScenario.title}</h3>
              </div>
              <button
                onClick={() => setIsRoleModalOpen(false)}
                className="mission-modal-close cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="mission-modal-label text-xs font-bold uppercase tracking-wider block mb-2">
                Select Your Target Role:
              </label>
              <div className="space-y-3">
                {[
                  { key: 'QA', title: 'QA Engineer', desc: 'Focus: Edge-cases & System Boundaries' },
                  { key: 'Tester', title: 'Software Tester', desc: 'Focus: Automated scripts & Assertions' },
                  { key: 'PM', title: 'Project Manager', desc: 'Focus: Incident Prioritization & Stakeholder Comms' },
                ].map((r) => (
                  <label
                    key={r.key}
                    onClick={() => setSelectedRoleKey(r.key)}
                    className={`mission-role-option flex items-center justify-between p-3.5 rounded-xl cursor-pointer ${
                      selectedRoleKey === r.key ? 'is-selected' : ''
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <input
                        type="radio"
                        name="selected-role"
                        checked={selectedRoleKey === r.key}
                        onChange={() => setSelectedRoleKey(r.key)}
                        className="accent-[var(--bg-navy)] focus:ring-0"
                      />
                      <div>
                        <div className="mission-role-option-title font-bold text-sm">{r.title}</div>
                        <div className="mission-role-option-desc text-[11px]">{r.desc}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="mission-rules-box p-3.5 rounded-xl text-xs space-y-1">
              <p className="mission-rules-heading font-bold flex items-center space-x-1">
                <ShieldAlert className="w-4 h-4 mr-1" /> Assessment Rules:
              </p>
              <p>• <strong>10 Sequential Crisis Questions</strong></p>
              <p>• Time Limit: <strong>{selectedScenario.timeLimitMinutes || 15} Minutes</strong></p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setIsRoleModalOpen(false)}
                className="mission-cancel-btn w-1/3 py-2.5 rounded-full font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleStartRunner}
                className="mission-start-btn w-2/3 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider cursor-pointer"
              >
                Start Scenario Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXTRACTED TEST RUNNER MODAL */}
      {isRunnerOpen && selectedScenario && (
        <SprintRunnerModal
          scenario={selectedScenario}
          roleKey={selectedRoleKey}
          onClose={() => setIsRunnerOpen(false)}
        />
      )}
    </div>
  );
}