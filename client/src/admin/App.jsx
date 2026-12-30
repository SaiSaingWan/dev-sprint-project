import { useEffect, useMemo, useState } from "react";
import { AdminLayout } from "./components/Sidebar";
import { AnalyticsPanel } from "./pages/Analysis";
import { DashboardPanel } from "./pages/Dashboard";
import { MissionDialogs } from "./components/MissionDialogs";
import { MissionLibrary } from "./pages/ScenarioLibrary";
import { SettingsPanel } from "./pages/Settings";
import { StudentAttempts, StudentRoster } from "./pages/StudentPerformance";
import ScenarioWorkspace from "./pages/CreateScenario";
import { Button, Card, Heading } from "./components/ui";
import { duplicateMission, upsertMission } from "./services/missionModel";
import { adminDataService } from "./services/adminDataService";
import { missionToScenarioDocument, scenarioToMission, studentsToRowsAndAttempts } from "./services/missionAdapter";
function Shield() {
  return <svg aria-hidden="true" width="26" height="30" viewBox="0 0 26 30" fill="none">
    <path d="M13 1L2 5.5V15C2 21 7 26.5 13 29C19 26.5 24 21 24 15V5.5L13 1Z" fill="#F8BD43" />
    <path d="M9 15L12 18L17 12" stroke="#192957" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}
function toTeacher(profile) {
  return {
    name: profile.name,
    email: profile.email,
    role: profile.role,
    className: profile.className,
    alerts: true,
    compact: false
  };
}
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
export default function AdminDashboard() {
  const [scenarios, setScenarios] = useState([]);
  const [students, setStudents] = useState([]);
  const [teacher, setTeacher] = useState({
    name: "",
    email: "",
    role: "",
    className: "",
    alerts: true,
    compact: false
  });
  const [teacherId, setTeacherId] = useState("");
  const [loading, setLoading] = useState(true);
  const [dataErrors, setDataErrors] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [page, setPage] = useState("dashboard");
  const [sessionMissions, setSessionMissions] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [workspaceMission, setWorkspaceMission] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [toast, setToast] = useState("");
  useEffect(() => {
    let cancelled = false;
    void Promise.allSettled([adminDataService.loadScenarios(), adminDataService.loadStudents(), adminDataService.loadTeacher()]).then(([scenarioResult, studentResult, teacherResult]) => {
      if (cancelled) return;
      const errors = [];
      if (scenarioResult.status === "fulfilled") {
        setScenarios(scenarioResult.value);
      } else {
        errors.push(`Scenarios: ${errorMessage(scenarioResult.reason)}`);
      }
      if (studentResult.status === "fulfilled") {
        setStudents(studentResult.value);
      } else {
        errors.push(`Students and attempts: ${errorMessage(studentResult.reason)}`);
      }
      if (teacherResult.status === "fulfilled") {
        setTeacherId(teacherResult.value.id);
        setTeacher(toTeacher(teacherResult.value));
      } else {
        errors.push(`Teacher profile: ${errorMessage(teacherResult.reason)}`);
      }
      setDataErrors(errors);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4_000);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const missions = useMemo(() => {
    const sourceMissions = scenarios.map(scenarioToMission);
    const sessionIds = new Set(sessionMissions.map(mission => mission.id));
    return [...sessionMissions, ...sourceMissions.filter(mission => !sessionIds.has(mission.id))];
  }, [scenarios, sessionMissions]);
  const {
    students: studentRows,
    attempts
  } = useMemo(() => studentsToRowsAndAttempts(students), [students]);
  const selectedStudent = studentRows.find(student => student.id === selectedStudentId) ?? null;
  const selectedAttempts = selectedStudent ? attempts.filter(attempt => attempt.studentId === selectedStudent.id) : [];
  const selectedFollowUp = selectedStudent ? followUps.find(item => item.studentId === selectedStudent.id) : undefined;
  const activities = useMemo(() => {
    const byStudentId = new Map(studentRows.map(student => [student.id, student.name]));
    const missionTitles = new Map(missions.map(mission => [mission.id, mission.title]));
    return [...attempts].filter(attempt => attempt.date).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map(attempt => ({
      id: attempt.id,
      label: `${byStudentId.get(attempt.studentId) ?? "—"} ${attempt.score === null ? "started" : "completed"} ${missionTitles.get(attempt.missionId) || "—"}${attempt.score === null ? "" : ` with ${attempt.score}%`}`,
      date: attempt.date,
      icon: attempt.score === null ? "file" : "check"
    }));
  }, [attempts, missions, studentRows]);
  function notify(message) {
    if (teacher.alerts) setToast(message);
  }
  function navigate(nextPage) {
    setPage(nextPage);
    if (nextPage === "students") setSelectedStudentId(null);
  }
  function createMission() {
    setWorkspaceMission(null);
    setPage("create-scenario");
  }
  function editMission(mission) {
    setDialog(null);
    setWorkspaceMission(mission);
    setPage("create-scenario");
  }
  async function saveMission(mission, status) {
    const saved = {
      ...mission,
      status,
      source: "session",
      updatedAt: new Date().toISOString()
    };
    try {
      const result = await adminDataService.saveScenario(missionToScenarioDocument(saved, status));
      const persisted = {
        ...saved,
        status,
        id: result.id,
        source: result.source
      };
      setSessionMissions(current => upsertMission(current, persisted, status));
      setWorkspaceMission(null);
      setPage("scenarios");
      setToast(status === "Published" ? "Marked as published in this prototype session. The Student Site is unchanged." : status === "Archived" ? "Scenario archived in this prototype session." : "Draft saved for this prototype session. Reloading clears session data.");
      return true;
    } catch (error) {
      setToast(`Scenario could not be saved: ${errorMessage(error)}`);
      return false;
    }
  }
  async function applyMissionDialog() {
    if (!dialog) return;
    const {
      mission,
      action
    } = dialog;
    if (action === "archive" || action === "restore") {
      const status = action === "archive" ? "Archived" : "Draft";
      if (await saveMission({
        ...mission,
        source: mission.source ?? "session"
      }, status)) setDialog(null);
      return;
    }
    const status = mission.status === "Published" ? "Draft" : "Published";
    const updated = {
      ...mission,
      updatedAt: new Date().toISOString()
    };
    if (await saveMission(updated, status)) setDialog(null);
  }
  function duplicate(mission) {
    const copy = duplicateMission(mission);
    void saveMission(copy, "Draft");
  }
  function updateFollowUp(note) {
    if (!selectedStudent) return;
    const trimmed = note.trim();
    if (!trimmed) {
      setToast("Add a follow-up note before saving.");
      return;
    }
    setFollowUps(current => current.some(item => item.studentId === selectedStudent.id) ? current.map(item => item.studentId === selectedStudent.id ? {
      ...item,
      note: trimmed
    } : item) : [...current, {
      studentId: selectedStudent.id,
      note: trimmed
    }]);
    notify("Follow-up note saved for this prototype session.");
  }
  function removeFollowUp() {
    if (!selectedStudent) return;
    setFollowUps(current => current.filter(item => item.studentId !== selectedStudent.id));
    notify("Follow-up note removed from this prototype session.");
  }
  const shield = <Shield />;
  return <AdminLayout active={page} teacher={teacher} shield={shield} navigate={navigate}>
    <div className="space-y-5">
      {loading && <Card><p className="p-4 text-sm text-inkmuted" role="status">Loading Admin workspace data…</p></Card>}
      {dataErrors.length > 0 && <Card className="flex flex-wrap items-start justify-between gap-3 border-[#f3d88e] bg-[#fff9e9] p-4 text-sm text-[#745013]" role="alert">
        <div className="min-w-0 flex-1"><strong>Workspace data could not be loaded.</strong> No sample data is substituted.
          <details className="mt-1"><summary className="cursor-pointer">Load errors</summary>{dataErrors.map(error => <p key={error} className="mt-1 break-words">{error}</p>)}</details>
        </div>
        <Button onClick={() => { setLoading(true); setRefreshKey(key => key + 1); }}>Retry</Button>
      </Card>}
      {!loading && <p className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-inkmuted">
        Prototype data starts empty. Records created here remain in memory for this page session and reset when you reload. Firestore, AI generation, and Student Site publishing are not connected.
      </p>}

      {page === "dashboard" && <DashboardPanel teacher={teacher} shield={shield} missions={missions} studentCount={studentRows.length} attempts={attempts} activities={activities} navigate={navigate} create={createMission} open={mission => setDialog({
        mission,
        action: "detail"
      })} />}
      {page === "create-scenario" && <ScenarioWorkspace initial={workspaceMission} shield={shield} save={saveMission} back={() => {
        setWorkspaceMission(null);
        setPage("scenarios");
      }} />}
      {page === "scenarios" && <MissionLibrary missions={missions} attempts={attempts} create={createMission} open={mission => setDialog({
        mission,
        action: "detail"
      })} edit={editMission} preview={mission => setDialog({
        mission,
        action: "preview"
      })} duplicate={duplicate} archive={mission => setDialog({
        mission,
        action: "archive"
      })} publish={mission => setDialog({
        mission,
        action: mission.status === "Archived" ? "restore" : "publish"
      })} />}
      {page === "students" && (selectedStudent ? <div className="space-y-4">
          <Heading label="Class roster" title={selectedStudent.name || "—"} description={`${selectedStudent.id || "—"} · ${selectedStudent.email || "No email on record"}`} action={<Button onClick={() => setSelectedStudentId(null)}>Back to roster</Button>} />
          <StudentAttempts key={selectedStudent.id} attempts={selectedAttempts} missions={missions} student={selectedStudent} flag={selectedFollowUp} update={updateFollowUp} remove={removeFollowUp} />
        </div> : <StudentRoster students={studentRows} attempts={attempts} missions={missions} flags={followUps} open={setSelectedStudentId} />)}
      {page === "analysis" && <AnalyticsPanel attempts={attempts} missions={missions} students={studentRows} />}
      {page === "settings" && <SettingsPanel teacher={teacher} save={async nextTeacher => {
        await adminDataService.saveTeacher({
          id: teacherId,
          name: nextTeacher.name,
          email: nextTeacher.email,
          role: nextTeacher.role,
          className: nextTeacher.className
        });
        setTeacher(nextTeacher);
        notify("Teacher settings saved for this prototype session.");
      }} />}
    </div>

    {dialog && <MissionDialogs dialog={dialog} close={() => setDialog(null)} edit={editMission} show={setDialog} shield={shield} apply={applyMissionDialog} />}
    {toast && <div role="status" className="fixed right-4 bottom-20 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl bg-command p-3 text-sm font-semibold text-white shadow-xl sm:bottom-5">
      <span>{toast}</span><button aria-label="Dismiss notification" className="rounded px-2 py-1 text-mission" onClick={() => setToast("")}>Dismiss</button>
    </div>}
  </AdminLayout>;
}
