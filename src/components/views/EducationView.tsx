import React, { useState } from 'react';
import { GameState } from '../../types/game';
import { getNeighborhood } from '../../data/accraData';
import { EDUCATION_PROGRAMS } from '../../data/expansionData';
import { formatGhs } from '../../engine/simulationEngine';
import { Award, Bed, BookOpen, CheckCircle2, GraduationCap } from 'lucide-react';

interface EducationViewProps {
  state: GameState;
  onEnroll: (programId: string, withHostel: boolean) => { ok: boolean; message: string };
  onAttendLecture: () => { ok: boolean; message: string };
  onSitExam: () => { ok: boolean; message: string };
  onToggleHostel: () => { ok: boolean; message: string };
}

export const EducationView: React.FC<EducationViewProps> = ({
  state,
  onEnroll,
  onAttendLecture,
  onSitExam,
  onToggleHostel,
}) => {
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [wantHostel, setWantHostel] = useState(false);

  const edu = state.education;
  const activeProg = edu.enrolledProgramId
    ? EDUCATION_PROGRAMS.find((p) => p.id === edu.enrolledProgramId) || null
    : null;

  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-br from-indigo-500 to-blue-600 border-2 border-indigo-300 rounded-3xl p-5 shadow-lg text-white">
        <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-amber-200" /> Schools & University
        </h1>
        <p className="text-xs text-indigo-50 mt-1">
          Join school, attend classes, pass your exams, and unlock higher-paying careers in Accra.
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs font-semibold border ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Earned Credentials */}
      <div className="bg-white border-2 border-indigo-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2 text-xs text-[#5C4F42]">
          <Award className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Your Certificates:</span>
          <strong className="text-[#1C1611]">
            {edu.completedDegrees.length > 0
              ? edu.completedDegrees.map((d) => d.toUpperCase()).join(' · ')
              : 'None yet (Start with Basic School)'}
          </strong>
        </div>
      </div>

      {/* Active Enrollment Card */}
      {activeProg && (
        <div className="bg-white border-2 border-amber-400 rounded-3xl p-5 space-y-4 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs text-indigo-700 font-bold">
                Studying Now · {getNeighborhood(activeProg.neighborhoodId).name}
              </div>
              <h2 className="text-lg font-extrabold text-[#1C1611] mt-0.5">{activeProg.title}</h2>
              <div className="text-xs text-[#5C4F42]">{activeProg.institution}</div>
            </div>
            <div className="font-mono tabular-nums text-sm font-extrabold text-indigo-700">
              Classes: {edu.lecturesCompleted}/{activeProg.lecturesRequired}
            </div>
          </div>

          <div className="h-2.5 bg-indigo-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all"
              style={{
                width: `${Math.min(100, (edu.lecturesCompleted / activeProg.lecturesRequired) * 100)}%`,
              }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={
                edu.lecturesCompleted >= activeProg.lecturesRequired ||
                Boolean(state.activeActivity) ||
                Boolean(state.activeTravel)
              }
              onClick={() => {
                const r = onAttendLecture();
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className="game-press min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-200 disabled:text-stone-400 text-[#1C1611] font-extrabold text-xs inline-flex items-center gap-1.5"
            >
              <BookOpen className="w-4 h-4" />
              {edu.lecturesCompleted >= activeProg.lecturesRequired
                ? 'Classes Done'
                : 'Go to Class (15s · -14 Energy)'}
            </button>

            <button
              type="button"
              disabled={
                edu.lecturesCompleted < activeProg.lecturesRequired ||
                Boolean(state.activeActivity) ||
                Boolean(state.activeTravel)
              }
              onClick={() => {
                const r = onSitExam();
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className="game-press min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-200 disabled:text-stone-400 text-white font-extrabold text-xs inline-flex items-center gap-1.5"
            >
              <GraduationCap className="w-4 h-4" />
              Take Final Exam ({formatGhs(activeProg.examFeeGhs)})
            </button>

            <button
              type="button"
              onClick={() => {
                const r = onToggleHostel();
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className={`game-press min-h-[44px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                edu.hostelActive
                  ? 'bg-sky-100 border-sky-400 text-sky-900'
                  : 'bg-[#FBF6EC] border-amber-200 text-[#1C1611]'
              }`}
            >
              <Bed className="w-4 h-4" />
              {edu.hostelActive
                ? `Campus Hostel On (${formatGhs(activeProg.hostelFeePerCycleGhs)}/cycle)`
                : `Book Hostel (${formatGhs(activeProg.hostelFeePerCycleGhs)})`}
            </button>
          </div>
        </div>
      )}

      {/* Admissions Catalog */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-[#1C1611]">Schools & Courses</h2>
          <label className="inline-flex items-center gap-2 text-xs text-[#5C4F42] font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={wantHostel}
              onChange={(e) => setWantHostel(e.target.checked)}
            />
            Add Campus Hostel when joining
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EDUCATION_PROGRAMS.map((prog) => {
            const graduated = edu.graduatedPrograms.includes(prog.id) || edu.completedDegrees.includes(prog.level);
            const isCurrent = edu.enrolledProgramId === prog.id;
            const hasPrereq = !prog.prerequisite || edu.completedDegrees.includes(prog.prerequisite);
            const hood = getNeighborhood(prog.neighborhoodId);

            return (
              <div
                key={prog.id}
                className="bg-white border-2 border-indigo-200 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-indigo-700 font-bold">
                      {prog.institution} · {hood.name}
                    </span>
                    {graduated && (
                      <span className="text-xs text-emerald-700 font-extrabold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Finished
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-extrabold text-[#1C1611] mt-0.5">{prog.title}</h3>
                  <p className="text-xs text-[#5C4F42] mt-1.5">{prog.description}</p>
                  <div className="mt-3 text-[11px] text-[#5C4F42] flex flex-wrap gap-2 font-mono tabular-nums font-semibold">
                    <span>Fees: {formatGhs(prog.tuitionGhs)}</span>
                    <span>·</span>
                    <span>Hostel: {formatGhs(prog.hostelFeePerCycleGhs)}/cycle</span>
                    <span>·</span>
                    <span>{prog.lecturesRequired} Classes</span>
                    {prog.prerequisite && (
                      <>
                        <span>·</span>
                        <span className={hasPrereq ? 'text-emerald-700' : 'text-rose-600'}>
                          Needs {prog.prerequisite.toUpperCase()}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={graduated || isCurrent || !hasPrereq || Boolean(edu.enrolledProgramId)}
                  onClick={() => {
                    const r = onEnroll(prog.id, wantHostel);
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press w-full min-h-[44px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:bg-stone-200 disabled:text-stone-400 text-white font-extrabold text-xs"
                >
                  {graduated
                    ? 'Passed'
                    : isCurrent
                      ? 'Studying Now'
                      : !hasPrereq
                        ? `Finish ${prog.prerequisite?.toUpperCase()} First`
                        : edu.enrolledProgramId
                          ? 'Finish Current Course First'
                          : `Join & Pay (${formatGhs(prog.tuitionGhs + (wantHostel ? prog.hostelFeePerCycleGhs : 0))})`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
