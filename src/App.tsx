import React, { useMemo, useState } from 'react';
import {
  Bot,
  GraduationCap,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  MapPin,
  Trash2,
  Wind,
  Eraser,
  Check,
  CheckCircle2,
  Clock,
  Radio,
  RotateCcw,
  LogOut,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';

type Role = 'student' | 'cleaner';
type FloorId = '1' | '2' | '3';
type SpaceType = 'კლასი' | 'დერეფანი' | 'კაბინეტი' | 'საპირფარეშო';
type ProblemType = 'ურნა სავსეა' | 'ცუდი სუნია' | 'დასვრილია';
type TaskStatus = 'გაგზავნილია' | 'მიღებულია' | 'შესრულდა';

interface TaskItem {
  id: string;
  schoolCode: string;
  floor: FloorId;
  spaceType: SpaceType;
  roomLabel: string;
  problem: ProblemType;
  source: 'მოსწავლე / მასწავლებელი' | 'სენსორი';
  status: TaskStatus;
  createdAtMinutesAgo: number;
  isMyLastRequest?: boolean;
}

interface SchoolState {
  tasks: TaskItem[];
  badAirAlarm: boolean;
  alarmFloor: FloorId;
  alarmRoom: string;
  fullBinAlarm: boolean;
  binAlarmFloor: FloorId;
  binAlarmRoom: string;
  lastStudentTaskId: string | null;
}

const FLOORS: { id: FloorId; label: string; short: string }[] = [
  { id: '1', label: 'I სართული', short: '1-ლი სართული' },
  { id: '2', label: 'II სართული', short: 'მე-2 სართული' },
  { id: '3', label: 'III სართული', short: 'მე-3 სართული' },
];

const SPACE_TYPES: SpaceType[] = ['კლასი', 'დერეფანი', 'კაბინეტი', 'საპირფარეშო'];

const ROOM_OPTIONS: Record<FloorId, Record<SpaceType, string[]>> = {
  '1': {
    კლასი: ['კლასი №101', 'კლასი №102', 'კლასი №103'],
    დერეფანი: ['დერეფანი (ცენტრალური)', 'დერეფანი (მარცხენა ფრთა)'],
    კაბინეტი: ['დირექტორის კაბინეტი', 'სამასწავლებლო'],
    საპირფარეშო: ['საპირფარეშო (მარცხენა)', 'საპირფარეშო (მარჯვენა)'],
  },
  '2': {
    კლასი: ['კლასი №201', 'კლასი №204', 'კლასი №205'],
    დერეფანი: ['დერეფანი (ცენტრალური)', 'დერეფანი (მარჯვენა ფრთა)'],
    კაბინეტი: ['რესურს-ოთახი', 'კომპიუტერული კაბინეტი'],
    საპირფარეშო: ['საპირფარეშო (მარცხენა)', 'საპირფარეშო (მარჯვენა)'],
  },
  '3': {
    კლასი: ['კლასი №301', 'კლასი №302', 'კლასი №306'],
    დერეფანი: ['დერეფანი (ცენტრალური)', 'დერეფანი (მარცხენა ფრთა)'],
    კაბინეტი: ['ბიბლიოთეკა / კაბინეტი', 'მეთოდისტის კაბინეტი'],
    საპირფარეშო: ['საპირფარეშო (მარცხენა)', 'საპირფარეშო (მარჯვენა)'],
  },
};

const PROBLEMS: {
  id: ProblemType;
  description: string;
  iconBoxClass: string;
  iconColorClass: string;
}[] = [
  {
    id: 'ურნა სავსეა',
    description: 'სწრაფი სიგნალი სავსე ურნაზე',
    iconBoxClass: 'bg-rose-50 border-rose-100',
    iconColorClass: 'text-rose-500',
  },
  {
    id: 'ცუდი სუნია',
    description: 'ჰაერის/სუნის მყისიერი შეტყობინება',
    iconBoxClass: 'bg-amber-50 border-amber-100',
    iconColorClass: 'text-amber-500',
  },
  {
    id: 'დასვრილია',
    description: 'იატაკის ან ზედაპირის დაბინძურება',
    iconBoxClass: 'bg-sky-50 border-sky-100',
    iconColorClass: 'text-sky-600',
  },
];

const CLEANER_PASSCODE = '1234';

function createInitialSchoolState(schoolCode: string): SchoolState {
  const normalized = schoolCode.trim().toUpperCase() || 'SCH-104';
  return {
    badAirAlarm: true,
    alarmFloor: '2',
    alarmRoom: 'საპირფარეშო (მარცხენა)',
    fullBinAlarm: true,
    binAlarmFloor: '1',
    binAlarmRoom: 'დერეფანი (ცენტრალური)',
    lastStudentTaskId: 'task-init-2',
    tasks: [
      {
        id: 'task-init-1',
        schoolCode: normalized,
        floor: '2',
        spaceType: 'საპირფარეშო',
        roomLabel: 'საპირფარეშო (მარცხენა)',
        problem: 'ცუდი სუნია',
        source: 'სენსორი',
        status: 'გაგზავნილია',
        createdAtMinutesAgo: 4,
      },
      {
        id: 'task-init-2',
        schoolCode: normalized,
        floor: '2',
        spaceType: 'კლასი',
        roomLabel: 'კლასი №204',
        problem: 'ურნა სავსეა',
        source: 'მოსწავლე / მასწავლებელი',
        status: 'გაგზავნილია',
        createdAtMinutesAgo: 2,
        isMyLastRequest: true,
      },
      {
        id: 'task-init-3',
        schoolCode: normalized,
        floor: '1',
        spaceType: 'დერეფანი',
        roomLabel: 'დერეფანი (ცენტრალური)',
        problem: 'დასვრილია',
        source: 'მოსწავლე / მასწავლებელი',
        status: 'მიღებულია',
        createdAtMinutesAgo: 6,
      },
    ],
  };
}

function getFloorShort(floorId: FloorId): string {
  return FLOORS.find((f) => f.id === floorId)?.short ?? `${floorId}-ლი სართული`;
}

export function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [schoolCodeInput, setSchoolCodeInput] = useState('SCH-104');
  const [activeSchoolCode, setActiveSchoolCode] = useState('SCH-104');
  const [selectedRole, setSelectedRole] = useState<Role>('cleaner');
  const [cleanerPassword, setCleanerPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [schoolsData, setSchoolsData] = useState<Record<string, SchoolState>>(() => ({
    'SCH-104': createInitialSchoolState('SCH-104'),
  }));

  const [floor, setFloor] = useState<FloorId>('3');
  const [spaceType, setSpaceType] = useState<SpaceType>('საპირფარეშო');
  const [roomLabel, setRoomLabel] = useState<string>('საპირფარეშო (მარცხენა)');
  const [selectedProblem, setSelectedProblem] = useState<ProblemType>('დასვრილია');
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: 'success' | 'duplicate' | 'error';
    text: string;
  } | null>(null);

  const [filterFloor, setFilterFloor] = useState<'ALL' | FloorId>('ALL');
  const [filterSpace, setFilterSpace] = useState<'ALL' | SpaceType>('ALL');
  const [toastText, setToastText] = useState<string | null>(null);

  const currentSchool: SchoolState = useMemo(() => {
    return schoolsData[activeSchoolCode] ?? createInitialSchoolState(activeSchoolCode);
  }, [schoolsData, activeSchoolCode]);

  const showToast = (msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const ensureSchoolExists = (code: string) => {
    setSchoolsData((prev) => {
      if (prev[code]) return prev;
      return {
        ...prev,
        [code]: createInitialSchoolState(code),
      };
    });
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = schoolCodeInput.trim().toUpperCase();
    if (!cleanedCode) {
      setLoginError('გთხოვთ მიუთითოთ სკოლის უნიკალური კოდი.');
      return;
    }

    if (selectedRole === 'cleaner') {
      if (cleanerPassword !== CLEANER_PASSCODE) {
        setLoginError('დამლაგებლის პაროლი არასწორია. (დემო პაროლი: 1234)');
        return;
      }
    }

    setLoginError('');
    setActiveSchoolCode(cleanedCode);
    ensureSchoolExists(cleanedCode);
    setFeedbackMessage(null);
    setIsLoggedIn(true);
  };

  const handleSwitchRoleInHeader = (targetRole: Role) => {
    if (targetRole === selectedRole) return;
    if (targetRole === 'cleaner') {
      setLoginError('');
      setCleanerPassword('');
      setSelectedRole('cleaner');
      setIsLoggedIn(false);
    } else {
      setSelectedRole('student');
      setFeedbackMessage(null);
    }
  };

  const handleFloorChange = (newFloor: FloorId) => {
    setFloor(newFloor);
    const rooms = ROOM_OPTIONS[newFloor][spaceType];
    setRoomLabel(rooms[0]);
    setFeedbackMessage(null);
  };

  const handleSpaceTypeChange = (newSpace: SpaceType) => {
    setSpaceType(newSpace);
    const rooms = ROOM_OPTIONS[floor][newSpace];
    setRoomLabel(rooms[0]);
    setFeedbackMessage(null);
  };

  const handleSendRequest = () => {
    const duplicateTask = currentSchool.tasks.find(
      (t) =>
        t.schoolCode === activeSchoolCode &&
        t.floor === floor &&
        t.spaceType === spaceType &&
        t.roomLabel === roomLabel &&
        t.problem === selectedProblem &&
        t.status !== 'შესრულდა'
    );

    if (duplicateTask) {
      setSchoolsData((prev) => {
        const school = prev[activeSchoolCode] ?? createInitialSchoolState(activeSchoolCode);
        return {
          ...prev,
          [activeSchoolCode]: {
            ...school,
            lastStudentTaskId: duplicateTask.id,
          },
        };
      });
      setFeedbackMessage({
        type: 'duplicate',
        text: `ამ ლოკაციაზე („${roomLabel}“) პრობლემა „${selectedProblem}“ უკვე აქტიურია — დუბლიკატი არ შეიქმნა.`,
      });
      return;
    }

    const newTaskId = `task-${Date.now()}`;
    const newTask: TaskItem = {
      id: newTaskId,
      schoolCode: activeSchoolCode,
      floor,
      spaceType,
      roomLabel,
      problem: selectedProblem,
      source: 'მოსწავლე / მასწავლებელი',
      status: 'გაგზავნილია',
      createdAtMinutesAgo: 0,
      isMyLastRequest: true,
    };

    setSchoolsData((prev) => {
      const school = prev[activeSchoolCode] ?? createInitialSchoolState(activeSchoolCode);
      const updatedExisting = school.tasks.map((t) => ({ ...t, isMyLastRequest: false }));
      return {
        ...prev,
        [activeSchoolCode]: {
          ...school,
          tasks: [newTask, ...updatedExisting],
          lastStudentTaskId: newTaskId,
        },
      };
    });

    setFeedbackMessage({
      type: 'success',
      text: `მოთხოვნა გაიგზავნა (${getFloorShort(floor)} • ${roomLabel} — ${selectedProblem}).`,
    });
  };

  const handleConfirmTask = (taskId: string) => {
    setSchoolsData((prev) => {
      const school = prev[activeSchoolCode] ?? createInitialSchoolState(activeSchoolCode);
      return {
        ...prev,
        [activeSchoolCode]: {
          ...school,
          tasks: school.tasks.map((t) =>
            t.id === taskId ? { ...t, status: 'მიღებულია' } : t
          ),
        },
      };
    });
    showToast('დავალება დადასტურდა (სტატუსი: მიღებულია)');
  };

  const handleCompleteTask = (taskId: string) => {
    setSchoolsData((prev) => {
      const school = prev[activeSchoolCode] ?? createInitialSchoolState(activeSchoolCode);
      return {
        ...prev,
        [activeSchoolCode]: {
          ...school,
          tasks: school.tasks.map((t) =>
            t.id === taskId ? { ...t, status: 'შესრულდა' } : t
          ),
        },
      };
    });
    showToast('დავალება შესრულდა და წაიშალა აქტიური სიიდან.');
  };

  const handleDeleteTask = (taskId: string) => {
    setSchoolsData((prev) => {
      const school = prev[activeSchoolCode] ?? createInitialSchoolState(activeSchoolCode);
      const remainingTasks = school.tasks.filter((t) => t.id !== taskId);
      const nextLastId =
        school.lastStudentTaskId === taskId
          ? remainingTasks[0]?.id ?? null
          : school.lastStudentTaskId;

      return {
        ...prev,
        [activeSchoolCode]: {
          ...school,
          tasks: remainingTasks,
          lastStudentTaskId: nextLastId,
        },
      };
    });
    showToast('დავალება წაიშალა სიიდან');
  };

  const handleResolveAirAlarm = () => {
    setSchoolsData((prev) => {
      const school = prev[activeSchoolCode] ?? createInitialSchoolState(activeSchoolCode);
      const cleanedTasks = school.tasks.filter(
        (t) =>
          !(
            t.source === 'სენსორი' &&
            t.spaceType === 'საპირფარეშო' &&
            t.problem === 'ცუდი სუნია'
          )
      );
      return {
        ...prev,
        [activeSchoolCode]: {
          ...school,
          badAirAlarm: false,
          tasks: cleanedTasks,
        },
      };
    });
    showToast('საპირფარეშოს ჰაერის განგაში მოგვარდა');
  };

  const handleSimulateAirAlarm = () => {
    setSchoolsData((prev) => {
      const school = prev[activeSchoolCode] ?? createInitialSchoolState(activeSchoolCode);
      const hasSensorTask = school.tasks.some(
        (t) =>
          t.source === 'სენსორი' &&
          t.spaceType === 'საპირფარეშო' &&
          t.problem === 'ცუდი სუნია' &&
          t.status !== 'შესრულდა'
      );
      const sensorTask: TaskItem = {
        id: `sensor-air-${Date.now()}`,
        schoolCode: activeSchoolCode,
        floor: school.alarmFloor,
        spaceType: 'საპირფარეშო',
        roomLabel: school.alarmRoom,
        problem: 'ცუდი სუნია',
        source: 'სენსორი',
        status: 'გაგზავნილია',
        createdAtMinutesAgo: 0,
      };
      return {
        ...prev,
        [activeSchoolCode]: {
          ...school,
          badAirAlarm: true,
          tasks: hasSensorTask ? school.tasks : [sensorTask, ...school.tasks],
        },
      };
    });
    showToast('სენსორმა დააფიქსირა ცუდი ჰაერი საპირფარეშოში');
  };

  const handleResolveBinAlarm = () => {
    setSchoolsData((prev) => {
      const school = prev[activeSchoolCode] ?? createInitialSchoolState(activeSchoolCode);
      return {
        ...prev,
        [activeSchoolCode]: {
          ...school,
          fullBinAlarm: false,
        },
      };
    });
    showToast('ურნის სენსორის განგაში მოგვარდა');
  };

  const handleSimulateBinAlarm = () => {
    setSchoolsData((prev) => {
      const school = prev[activeSchoolCode] ?? createInitialSchoolState(activeSchoolCode);
      return {
        ...prev,
        [activeSchoolCode]: {
          ...school,
          fullBinAlarm: true,
        },
      };
    });
    showToast('ურნის სენსორმა დააფიქსირა სავსე ურნა');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCleanerPassword('');
    setLoginError('');
  };

  const trackedStudentTask = useMemo(() => {
    const schoolTasks = currentSchool.tasks.filter(
      (t) => t.schoolCode === activeSchoolCode && t.source === 'მოსწავლე / მასწავლებელი'
    );
    if (currentSchool.lastStudentTaskId) {
      const found = schoolTasks.find((t) => t.id === currentSchool.lastStudentTaskId);
      if (found) return found;
    }
    return schoolTasks[0] ?? null;
  }, [currentSchool.tasks, currentSchool.lastStudentTaskId, activeSchoolCode]);

  const activeTasksForSchool = useMemo(() => {
    return currentSchool.tasks.filter(
      (t) => t.schoolCode === activeSchoolCode && t.status !== 'შესრულდა'
    );
  }, [currentSchool.tasks, activeSchoolCode]);

  const filteredCleanerTasks = useMemo(() => {
    return activeTasksForSchool.filter((task) => {
      const matchesFloor = filterFloor === 'ALL' || task.floor === filterFloor;
      const matchesSpace = filterSpace === 'ALL' || task.spaceType === filterSpace;
      return matchesFloor && matchesSpace;
    });
  }, [activeTasksForSchool, filterFloor, filterSpace]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] text-slate-900 flex flex-col justify-between px-4 py-6">
        <div className="w-full max-w-[420px] mx-auto">
          <div className="flex flex-col items-center text-center mb-5">
            <div className="w-16 h-16 rounded-full bg-white shadow-sm border border-sky-100 flex items-center justify-center mb-3 relative">
              <div className="w-12 h-12 rounded-full bg-gradient-to-b from-sky-400 to-[#0056b3] flex items-center justify-center text-white shadow-inner">
                <Bot className="w-6 h-6" />
              </div>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-slate-900">
              HERBIE — შესვლა
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              მიუთითეთ სკოლის კოდი და აირჩიეთ როლი
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <label
                htmlFor="school-code-input"
                className="block text-[13px] font-bold text-slate-900 mb-2"
              >
                სკოლის უნიკალური კოდი
              </label>
              <input
                id="school-code-input"
                type="text"
                value={schoolCodeInput}
                onChange={(e) => {
                  setSchoolCodeInput(e.target.value.toUpperCase());
                  if (loginError) setLoginError('');
                }}
                placeholder="მაგ: SCH-104"
                className="w-full rounded-xl bg-slate-100/90 border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0056b3] focus:ring-2 focus:ring-[#0056b3]/15 transition"
              />
              <p className="text-[11px] text-slate-400 mt-2">
                მხოლოდ ამ სკოლის წევრებისთვის (დემო კოდი: SCH-104)
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
              <div className="text-[13px] font-bold text-slate-900">აირჩიეთ როლი</div>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('student');
                  setLoginError('');
                }}
                className={`w-full text-left rounded-xl p-3.5 border transition flex items-center justify-between gap-3 ${
                  selectedRole === 'student'
                    ? 'border-[#0056b3] bg-[#f0f6ff] ring-1 ring-[#0056b3]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      selectedRole === 'student'
                        ? 'bg-[#0056b3] text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-slate-900 leading-snug">
                      მოსწავლე / მასწავლებელი
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      პირდაპირი შესვლა პაროლის გარეშე
                    </div>
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                    selectedRole === 'student'
                      ? 'bg-[#0056b3] border-[#0056b3] text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {selectedRole === 'student' && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('cleaner');
                  setLoginError('');
                }}
                className={`w-full text-left rounded-xl p-3.5 border transition flex items-center justify-between gap-3 ${
                  selectedRole === 'cleaner'
                    ? 'border-[#0056b3] bg-[#f0f6ff] ring-1 ring-[#0056b3]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      selectedRole === 'cleaner'
                        ? 'bg-[#0056b3] text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-slate-900 leading-snug">
                      დამლაგებელი
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      დაცული შესვლა პაროლით
                    </div>
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                    selectedRole === 'cleaner'
                      ? 'bg-[#0056b3] border-[#0056b3] text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {selectedRole === 'cleaner' && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </button>
            </div>

            {selectedRole === 'cleaner' && (
              <div className="bg-white rounded-2xl border border-[#0056b3]/40 p-4 shadow-[0_2px_10px_rgba(0,86,179,0.06)]">
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="cleaner-password-input"
                    className="text-[13px] font-bold text-slate-900 flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#0056b3]" />
                    დამლაგებლის პაროლი
                  </label>
                  <span className="text-[11px] font-medium text-slate-400">
                    დემო: 1234
                  </span>
                </div>
                <div className="relative">
                  <input
                    id="cleaner-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={cleanerPassword}
                    onChange={(e) => {
                      setCleanerPassword(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="შეიყვანეთ პაროლი"
                    className="w-full rounded-xl bg-slate-100/90 border border-slate-200 pl-3.5 pr-10 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0056b3] focus:ring-2 focus:ring-[#0056b3]/15 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="პაროლის ჩვენება"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {loginError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#0056b3] hover:bg-[#004494] active:scale-[0.99] text-white font-bold text-[15px] py-3.5 shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>შესვლა</span>
            </button>
          </form>
        </div>

        <footer className="mt-8 text-center text-[11px] text-slate-400 tracking-wide">
          HERBIE MVP · Smart School Solutions
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 pb-10">
      {toastText && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[400px] rounded-xl bg-slate-900 text-white px-3.5 py-2.5 text-xs font-medium shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastText}</span>
        </div>
      )}

      <div className="w-full max-w-[430px] mx-auto px-3.5 pt-3.5 space-y-3.5">
        <header className="bg-white rounded-2xl border border-slate-200/90 p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-gradient-to-b from-sky-400 to-[#0056b3] flex items-center justify-center text-white shrink-0 shadow-sm">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-extrabold text-[15px] tracking-tight text-slate-900">
                    HERBIE
                  </span>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-sky-100 text-[#0056b3]">
                    MVP
                  </span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {activeSchoolCode}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  სკოლის სისუფთავის სისტემა
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleLogout}
                title="გასვლა / სკოლის კოდის შეცვლა"
                className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => handleSwitchRoleInHeader('student')}
              className={`py-2 px-2.5 rounded-lg text-xs font-bold leading-tight transition cursor-pointer ${
                selectedRole === 'student'
                  ? 'bg-[#0056b3] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              მოსწავლე / მასწავლებელი
            </button>
            <button
              type="button"
              onClick={() => handleSwitchRoleInHeader('cleaner')}
              className={`py-2 px-2.5 rounded-lg text-xs font-bold leading-tight transition flex items-center justify-center gap-1 cursor-pointer ${
                selectedRole === 'cleaner'
                  ? 'bg-[#0056b3] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {selectedRole !== 'cleaner' && <Lock className="w-3 h-3 opacity-70" />}
              <span>დამლაგებელი</span>
            </button>
          </div>
        </header>

        {selectedRole === 'student' && (
          <main className="space-y-3.5">
            <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center gap-2 text-[15px] font-bold text-slate-900">
                <MapPin className="w-4 h-4 text-[#0056b3]" />
                <h2>ლოკაცია</h2>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-slate-500 mb-1.5">
                  სართული
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {FLOORS.map((f) => {
                    const active = floor === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => handleFloorChange(f.id)}
                        className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          active
                            ? 'bg-[#0056b3] border-[#0056b3] text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-slate-500 mb-1.5">
                  სივრცე / ოთახი
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SPACE_TYPES.map((sp) => {
                    const active = spaceType === sp;
                    return (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => handleSpaceTypeChange(sp)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                          active
                            ? 'bg-[#0056b3] border-[#0056b3] text-white shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {sp}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <select
                  aria-label="კონკრეტული ლოკაცია"
                  value={roomLabel}
                  onChange={(e) => {
                    setRoomLabel(e.target.value);
                    setFeedbackMessage(null);
                  }}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#0056b3] focus:ring-2 focus:ring-[#0056b3]/15"
                >
                  {ROOM_OPTIONS[floor][spaceType].map((rm) => (
                    <option key={rm} value={rm}>
                      {rm}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
              <div className="text-[15px] font-bold text-slate-900">აირჩიეთ პრობლემა</div>

              <div className="space-y-2.5">
                {PROBLEMS.map((prob) => {
                  const isSelected = selectedProblem === prob.id;
                  return (
                    <button
                      key={prob.id}
                      type="button"
                      onClick={() => {
                        setSelectedProblem(prob.id);
                        setFeedbackMessage(null);
                      }}
                      className={`w-full text-left rounded-xl p-3 border transition flex items-center justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'border-[#0056b3] bg-[#f4f8ff] ring-1 ring-[#0056b3]'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${prob.iconBoxClass} ${prob.iconColorClass}`}
                        >
                          {prob.id === 'ურნა სავსეა' && <Trash2 className="w-5 h-5" />}
                          {prob.id === 'ცუდი სუნია' && <Wind className="w-5 h-5" />}
                          {prob.id === 'დასვრილია' && <Eraser className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="text-[14px] font-bold text-slate-900">
                            {prob.id}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                          isSelected
                            ? 'bg-[#0056b3] border-[#0056b3] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {feedbackMessage && (
                <div
                  className={`rounded-xl px-3 py-2.5 text-xs font-medium border ${
                    feedbackMessage.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {feedbackMessage.text}
                </div>
              )}

              <button
                type="button"
                onClick={handleSendRequest}
                className="w-full rounded-xl bg-[#0056b3] hover:bg-[#004494] active:scale-[0.99] text-white font-bold text-[14px] py-3.5 shadow-sm transition cursor-pointer"
              >
                მოთხოვნის გაგზავნა
              </button>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[14px] font-bold text-slate-900 leading-snug">
                  ჩემი გაგზავნილი მოთხოვნა
                </h2>
                {trackedStudentTask ? (
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                      trackedStudentTask.status === 'მიღებულია'
                        ? 'bg-sky-100 text-[#0056b3]'
                        : trackedStudentTask.status === 'შესრულდა'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {trackedStudentTask.status}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 shrink-0">
                    არ არის
                  </span>
                )}
              </div>

              {trackedStudentTask ? (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>{trackedStudentTask.problem}</span>
                    <span className="text-[11px] font-normal text-slate-500">
                      {trackedStudentTask.createdAtMinutesAgo === 0
                        ? 'ახლახან'
                        : `${trackedStudentTask.createdAtMinutesAgo} წთ-ის წინ`}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {getFloorShort(trackedStudentTask.floor)} · {trackedStudentTask.roomLabel}
                  </div>
                  <p className="text-[11px] pt-1 font-medium text-slate-600">
                    {trackedStudentTask.status === 'გაგზავნილია' &&
                      'მოთხოვნა გაგზავნილია — ელოდება დამლაგებლის მიღებას.'}
                    {trackedStudentTask.status === 'მიღებულია' &&
                      'დამლაგებელმა მიიღო მოთხოვნა და მიმდინარეობს შესრულება.'}
                    {trackedStudentTask.status === 'შესრულდა' &&
                      'მოთხოვნა შესრულდა.'}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  აქტიური მოთხოვნა შესრულდა ან ჯერ არ გაგზავნილა. შეგიძლიათ ახალი მოთხოვნის გაგზავნა ზემოთ.
                </p>
              )}
            </section>
          </main>
        )}

        {selectedRole === 'cleaner' && (
          <main className="space-y-3.5">
            {/* Sensors Status Block (Air + Bin) */}
            <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-bold text-slate-900">სენსორების მდგომარეობა</h2>
                <span className="text-[10px] font-extrabold tracking-wider px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700">
                  LIVE
                </span>
              </div>

              {/* Bathroom Bad Air Sensor */}
              {currentSchool.badAirAlarm ? (
                <div className="rounded-2xl bg-[#fff8f8] border border-rose-200 p-3.5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 text-rose-600 shrink-0">
                        <Wind className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[14px] font-extrabold text-slate-900 leading-snug">
                          განგაში: საპირფარეშოში ცუდი ჰაერია
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {getFloorShort(currentSchool.alarmFloor)} · {currentSchool.alarmRoom}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 shrink-0">
                      განგაში
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleResolveAirAlarm}
                    className="w-full rounded-xl bg-[#157347] hover:bg-[#12623c] active:scale-[0.99] text-white font-bold text-xs py-2.5 shadow-sm transition cursor-pointer"
                  >
                    მოგვარდა
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        ჰაერის სენსორი ნორმაშია
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {getFloorShort(currentSchool.alarmFloor)} · {currentSchool.alarmRoom}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulateAirAlarm}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>ჰაერის ტესტი</span>
                  </button>
                </div>
              )}

              {/* Test Trash Bin Sensor */}
              {currentSchool.fullBinAlarm ? (
                <div className="rounded-2xl bg-[#fff8f8] border border-rose-200 p-3.5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 text-rose-600 shrink-0">
                        <Trash2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[14px] font-extrabold text-slate-900 leading-snug">
                          განგაში: ნაგვის ურნა სავსეა
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          ლოკაცია: {getFloorShort(currentSchool.binAlarmFloor)} · {currentSchool.binAlarmRoom}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 shrink-0">
                      განგაში
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleResolveBinAlarm}
                    className="w-full rounded-xl bg-[#157347] hover:bg-[#12623c] active:scale-[0.99] text-white font-bold text-xs py-2.5 shadow-sm transition cursor-pointer"
                  >
                    მოგვარდა
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        ურნის სენსორი ნორმაშია
                      </div>
                      <div className="text-[11px] text-slate-500">
                        ლოკაცია: {getFloorShort(currentSchool.binAlarmFloor)} · {currentSchool.binAlarmRoom}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulateBinAlarm}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>ურნის ტესტი</span>
                  </button>
                </div>
              )}
            </section>

            {/* Incoming Tasks Block */}
            <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-bold text-slate-900">შემოსული დავალებები</h2>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                  {activeTasksForSchool.length} აქტიური
                </span>
              </div>

              <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 p-2.5 space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilterFloor('ALL')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                      filterFloor === 'ALL'
                        ? 'bg-[#0056b3] text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    ყველა სართული
                  </button>
                  {FLOORS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilterFloor(f.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                        filterFloor === f.id
                          ? 'bg-[#0056b3] text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {f.short}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilterSpace('ALL')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                      filterSpace === 'ALL'
                        ? 'bg-[#0056b3] text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    ყველა ლოკაცია
                  </button>
                  {(['საპირფარეშო', 'დერეფანი', 'კლასი', 'კაბინეტი'] as SpaceType[]).map(
                    (sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setFilterSpace(sp)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                          filterSpace === sp
                            ? 'bg-[#0056b3] text-white'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {sp}
                      </button>
                    )
                  )}
                </div>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                „შესრულდა“ ავტომატურად შლის დავალებას აქტიური სიიდან.
              </p>

              {filteredCleanerTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-8 px-4 text-center">
                  <p className="text-xs font-semibold text-slate-500">
                    არჩეული ფილტრით აქტიური დავალებები არ მოიძებნა.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredCleanerTasks.map((task) => {
                    const isSensor = task.source === 'სენსორი';
                    return (
                      <article
                        key={task.id}
                        className={`rounded-2xl border p-3.5 space-y-2.5 transition ${
                          isSensor
                            ? 'bg-[#fffafa] border-rose-200'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {isSensor ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                                <Radio className="w-3 h-3" />
                                <span>სენსორი</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                <UserCheck className="w-3 h-3" />
                                <span>მოსწავლე/მასწავლებელი</span>
                              </span>
                            )}

                            {task.status === 'მიღებულია' && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-[#0056b3]">
                                მიღებულია
                              </span>
                            )}
                          </div>

                          <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 shrink-0">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{task.createdAtMinutesAgo} წთ</span>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-[15px] font-extrabold text-slate-900">
                            {task.problem}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {getFloorShort(task.floor)} · {task.roomLabel}
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleConfirmTask(task.id)}
                            className={`rounded-xl py-2 px-2 text-[11px] font-bold transition cursor-pointer ${
                              task.status === 'მიღებულია'
                                ? 'bg-sky-700 text-white'
                                : 'bg-[#0056b3] hover:bg-[#004494] text-white'
                            }`}
                          >
                            {task.status === 'მიღებულია' ? 'დადასტურებულია' : 'დადასტურება'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCompleteTask(task.id)}
                            className="rounded-xl bg-[#157347] hover:bg-[#12623c] text-white py-2 px-2 text-[11px] font-bold transition cursor-pointer"
                          >
                            შესრულდა
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteTask(task.id)}
                            className="rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 py-2 px-2 text-[11px] font-bold transition cursor-pointer"
                          >
                            წაშლა
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </main>
        )}
      </div>
    </div>
  );
}

export default App;
