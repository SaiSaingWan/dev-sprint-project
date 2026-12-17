import { useRef } from 'react';
import html2canvas from 'html2canvas';
import { Award, Download, X, ShieldCheck, AlertTriangle, Sparkles } from 'lucide-react';
import { calculateFinalSprintScore } from '../utils/scoreUtils';
import '../styles/CertificateModal.css';

export default function CertificateModal({
  scenarioTitle,
  roleKey,
  record,
  userProfile,
  isPostSprint = false,
  onClose
}) {
  const certRef = useRef(null);

  const scoreResult = calculateFinalSprintScore(record?.healthStatus, record?.moraleStatus);
  const scoreToDisplay = record?.score ?? scoreResult.finalScore;

  // Determine Pass/Fail & Full-Card Theme (<50 Red, 50-79 Amber/Orange, >=80 Green)
  const isPass = scoreToDisplay >= 50;
  const scoreTheme =
    scoreToDisplay < 50 ? 'red' : scoreToDisplay < 80 ? 'amber' : 'green';

  const exportBgMap = {
    red: '#3b0a14',
    amber: '#5c3104',
    green: '#06372c',
  };

  const handleDownloadImage = async () => {
    if (!certRef.current) return;
    try {
      const canvas = await html2canvas(certRef.current, {
        backgroundColor: exportBgMap[scoreTheme],
        scale: 2,
      });
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `DevSprint_Certificate_${roleKey}_${scenarioTitle.replace(/\s+/g, '_')}.png`;
      link.click();
    } catch (err) {
      console.error('Failed to generate image:', err);
    }
  };

  const roleTitleMap = {
    QA: 'QA Engineer Specialist',
    Tester: 'Software Tester Analyst',
    PM: 'Project Manager',
  };

  const displayName = userProfile?.displayName || 'Alex Developer';
  const studentId = userProfile?.studentId ? ` (${userProfile.studentId})` : ' (DEV-88492)';

  const getRankBadgeInfo = (score) => {
    if (score >= 80) {
      return {
        title: '🏆 Zero-Downtime Hero',
        subtitle: '(SLA God)'
      };
    }
    if (score >= 50) {
      return {
        title: '🩹 Band-Aid Specialist',
        subtitle: "(It's ugly, but it's live!)"
      };
    }
    return {
      title: '🔥 Firefighter',
      subtitle: '(Barely survived the crash!)'
    };
  };

  const badgeInfo = getRankBadgeInfo(scoreToDisplay);

  return (
    <div className="cert-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="cert-modal-shell rounded-2xl sm:rounded-3xl max-w-2xl w-full p-4 sm:p-8 relative space-y-4 sm:space-y-6 my-auto">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="cert-close-btn absolute top-4 right-4 p-2 rounded-full z-10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* CERTIFICATE DISPLAY BOX (Themed red / amber / green) */}
        <div
          ref={certRef}
          className={`cert-canvas-card theme-${scoreTheme} rounded-xl sm:rounded-2xl p-4 sm:p-8 relative overflow-hidden text-center space-y-4 sm:space-y-5`}
        >
          <div className="cert-glow-top absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 rounded-full blur-2xl pointer-events-none" />
          <div className="cert-glow-bottom absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 rounded-full blur-2xl pointer-events-none" />

          {/* Header Branding */}
          <div className="cert-header-bar flex justify-between items-center pb-3">
            <div className="cert-brand-text flex items-center space-x-1.5 font-extrabold text-xs sm:text-sm tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>DevSprint Academy</span>
            </div>
            <span className="cert-official-label text-[9px] sm:text-[10px] font-mono uppercase tracking-widest">
              {isPass ? 'OFFICIAL SPRINT CREDENTIAL' : 'ASSESSMENT REPORT — FAIL'}
            </span>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="cert-award-box w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mx-auto">
              {isPass ? <Award className="w-7 h-7 sm:w-8 sm:h-8" /> : <AlertTriangle className="w-7 h-7 sm:w-8 sm:h-8" />}
            </div>
            <h2 className="cert-title text-xl sm:text-3xl font-black tracking-tight">
              Certificate of Assessment
            </h2>
            <p className="cert-subtitle text-[11px] sm:text-xs max-w-md mx-auto leading-relaxed">
              This credential certifies that the software engineer has completed the production crisis assessment:
            </p>
          </div>

          {/* Scenario & Role Details */}
          <div className="cert-scenario-panel rounded-xl p-3 sm:p-4 space-y-1">
            <div className="cert-scenario-name text-[10px] sm:text-xs uppercase tracking-widest font-bold">
              {scenarioTitle}
            </div>
            <div className="cert-role-title text-base sm:text-lg font-extrabold">
              {roleTitleMap[roleKey] || roleKey}
            </div>

            <div className="cert-rank-pill inline-flex items-center space-x-1 mt-1 px-3 py-1 rounded-full font-bold text-[10px] uppercase">
              <span>{badgeInfo.title}</span>
              <span className="cert-rank-sub font-normal lowercase tracking-normal">
                {badgeInfo.subtitle}
              </span>
            </div>
          </div>

          {/* PRIMARY: Hero Final Score */}
          <div className="cert-hero-score-box rounded-2xl p-4 sm:p-5">
            <div className="cert-metric-label text-[10px] sm:text-xs uppercase font-bold tracking-widest">
              {isPostSprint ? 'Final Score' : 'Highest Score'}
            </div>
            <div className="cert-hero-score text-4xl sm:text-5xl font-black tracking-tight mt-1 font-mono">
              {scoreToDisplay}
              <span className="text-lg sm:text-xl opacity-60 font-bold">/100</span>
            </div>
            <div className="cert-verified-badge inline-flex items-center space-x-1.5 text-xs font-bold mt-2 uppercase tracking-wider">
              {isPass ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              <span>{isPass ? 'Passed' : 'Failed — Retry Recommended'}</span>
            </div>
          </div>

          {/* SECONDARY: Health, Team Morale & Warnings */}
          <div className="grid grid-cols-3 gap-3">
            <div className="cert-metric-box p-2.5 sm:p-3 rounded-xl">
              <div className="cert-metric-label text-[9px] sm:text-[10px] uppercase font-bold">
                Health Record
              </div>
              <div className="cert-metric-health text-xs sm:text-sm font-bold mt-1 truncate">
                {record?.healthStatus || 'N/A'}
              </div>
            </div>

            <div className="cert-metric-box p-2.5 sm:p-3 rounded-xl">
              <div className="cert-metric-label text-[9px] sm:text-[10px] uppercase font-bold">
                Team Morale
              </div>
              <div className="cert-metric-morale text-xs sm:text-sm font-bold mt-1 truncate">
                {record?.moraleStatus || 'N/A'}
              </div>
            </div>

            <div className="cert-metric-box p-2.5 sm:p-3 rounded-xl">
              <div className="cert-metric-label text-[9px] sm:text-[10px] uppercase font-bold">
                Warnings
              </div>
              <div className="cert-metric-morale text-xs sm:text-sm font-bold mt-1 truncate">
                {record?.warnings ?? 0}/3
              </div>
            </div>
          </div>

          {/* Footer Signature */}
          <div className="cert-footer pt-3 flex justify-between items-center text-left">
            <div>
              <div className="cert-issued-label text-[9px] sm:text-[10px]">Issued to Student:</div>
              <div className="cert-issued-name text-xs sm:text-sm font-bold">
                {displayName}{studentId}
              </div>
            </div>
            <div className="cert-verified-badge flex items-center space-x-1 text-xs font-bold">
              {isPass ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              <span>{isPass ? 'Verified Pass' : 'Status: FAIL'}</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleDownloadImage}
          className={`cert-download-btn theme-${scoreTheme} w-full py-3 font-extrabold text-xs uppercase tracking-wider rounded-full flex items-center justify-center space-x-2 cursor-pointer`}
        >
          <Download className="w-4 h-4" />
          <span>Download Certificate Image (.PNG)</span>
        </button>
      </div>
    </div>
  );
}