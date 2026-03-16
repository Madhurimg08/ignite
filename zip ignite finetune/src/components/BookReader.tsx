
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, FileText, Video, BookOpen, ZoomIn, ZoomOut, Search, X, Maximize, BookMarked, GraduationCap, ExternalLink, Download, Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import Header from "./Header";
import ResourceViewer from "./ResourceViewer";
import PDFViewer from "./PDFViewer";
import { useNavigate, useLocation } from 'react-router-dom';
import { forceUnlockBodyScroll } from "@/utils/scrollLock";
import LoadingIndicator from "./LoadingIndicator";
import { getUserOrgInfo as getUserOrgInfoService, saveAssetTracking } from "@/services/assetTrackingService";
import {
  fetchChaptersForClassSubject as fetchChaptersForClassSubjectService,
  fetchChapterResources as fetchChapterResourcesService
} from "@/services/chapterResourcesService";
import { API_ENDPOINTS } from "@/config/api";
import { apiGetJson } from "@/services/apiClient";

// Clean CSS styles for book reader
const bookReaderStyles = `
  /* Reset all borders and outlines */
 

  /* Main content wrapper */
  .book-content-wrapper {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
    background: #ffffff !important;
    padding: 0 !important;
    margin: 0 !important;
    min-height: 100vh !important;
    height: 100% !important;
    width: 100% !important;
    border: none !important;
  }
  
  /* Target the main content area that might have borders */
  .book-content-wrapper > div,
  .book-content-wrapper > div > div,
  .book-content-wrapper iframe,
  .book-content-wrapper object,
  .book-content-wrapper embed {
    border: none !important;
    outline: none !important;
    box-shadow: none !important;
  }
  
  .book-container {
    display: block !important;
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    border: none !important;
  }
  
  .book-panel {
    background: transparent !important;
    border: none !important;
    padding: 0 !important;
    margin: 0 !important;
    min-height: auto !important;
    box-shadow: none !important;
  }
  
  .book-panel h2 {
    display: none !important;
  }
  
  .book-image {
    text-align: center !important;
    margin: 0 !important;
    padding: 0 !important;
  }
  
  .book-image img {
    max-width: 100% !important;
    height: auto !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    margin: 0 !important;
    padding: 0 !important;
    display: block !important;
  }
  
  .book-caption {
    display: none !important;
  }
  
  .book-speech-bubble {
    display: none !important;
  }
  
  .comic-speech-bubble.left {
    margin-left: 20px !important;
  }
  
  .comic-speech-bubble.right {
    margin-right: 20px !important;
  }
  
  .comic-speech-bubble.left:before {
    content: '' !important;
    position: absolute !important;
    left: -15px !important;
    top: 20px !important;
    border-width: 10px 15px 10px 0 !important;
    border-style: solid !important;
    border-color: transparent #34495e transparent transparent !important;
  }
  
  .comic-speech-bubble.right:before {
    content: '' !important;
    position: absolute !important;
    right: -15px !important;
    top: 20px !important;
    border-width: 10px 0 10px 15px !important;
    border-style: solid !important;
    border-color: transparent transparent transparent #34495e !important;
  }
  
  .comic-speech-bubble.left:after {
    content: '' !important;
    position: absolute !important;
    left: -10px !important;
    top: 22px !important;
    border-width: 8px 12px 8px 0 !important;
    border-style: solid !important;
    border-color: transparent #ecf0f1 transparent transparent !important;
  }
  
  .comic-speech-bubble.right:after {
    content: '' !important;
    position: absolute !important;
    right: -10px !important;
    top: 22px !important;
    border-width: 8px 0 8px 12px !important;
    border-style: solid !important;
    border-color: transparent transparent transparent #ecf0f1 !important;
  }
  
  @media (min-width: 768px) {
    .comic-container {
      grid-template-columns: 1fr 1fr !important;
    }
  }
  
  @media (min-width: 1200px) {
    .comic-container {
      grid-template-columns: 1fr 1fr 1fr !important;
    }
  }
`;

interface BookReaderProps {
  subject: string;
  onClose: () => void;
  onFullscreenChange?: (isFullscreen: boolean) => void;
  selectedChapter: string;
  ebookPath: string;
  userRole?: string;
  combinedSelection?: string;
  onCombinedChange?: (value: string) => void;
  combinedOptions?: any[];
  chapterSelection?: string;
  onChapterChange?: (value: string) => void;
  chapterOptions?: any[];
  isFullscreen?: boolean;
  isHeaderVisible?: boolean;
  // Teacher Tools props
  showResources?: boolean;
  showAssessments?: boolean;
  showLessonPlans?: boolean;
  isResourceFloaterOpen?: boolean;
  onToggleResources?: () => void;
  onToggleAssessments?: () => void;
  onToggleLessonPlans?: () => void;
  onToggleResourceFloater?: () => void;
  onSetSelectedType?: (type: string) => void;
  selectedType?: string;
  resetResourceType?: boolean;
  isMobileDropdownOpen?: boolean;
}

const mockPages = [
  {
    id: 1,
    title: "The Adventure Begins",
    content: `<div class="comic-container">
      <div class="comic-panel">
        <h2>Panel 1: The Discovery</h2>
        <div class="comic-image">
          <img src="https://via.placeholder.com/400x300/FF6B6B/FFFFFF?text=Comic+Panel+1" alt="Discovery Scene" />
        </div>
        <div class="comic-caption">
          <p><strong>SARAH:</strong> "What's this strange light coming from the old library?"</p>
        </div>
        <div class="comic-speech-bubble left">
          <p>The mysterious glow grew stronger as Sarah approached the ancient books...</p>
        </div>
      </div>
      
      <div class="comic-panel">
        <h2>Panel 2: The Magical Book</h2>
        <div class="comic-image">
          <img src="https://via.placeholder.com/400x300/4ECDC4/FFFFFF?text=Comic+Panel+2" alt="Magical Book" />
        </div>
        <div class="comic-caption">
          <p><strong>NARRATOR:</strong> "The book seemed to pulse with an otherworldly energy..."</p>
        </div>
        <div class="comic-speech-bubble right">
          <p>As she opened the cover, pages began to turn by themselves!</p>
        </div>
      </div>
      
      <div class="comic-panel">
        <h2>Panel 3: The Transformation</h2>
        <div class="comic-image">
          <img src="https://via.placeholder.com/400x300/45B7D1/FFFFFF?text=Comic+Panel+3" alt="Transformation" />
        </div>
        <div class="comic-caption">
          <p><strong>SARAH:</strong> "Whoa! Everything's changing around me!"</p>
        </div>
        <div class="comic-speech-bubble left">
          <p>The room transformed into a magical realm filled with wonder...</p>
        </div>
      </div>
    </div>`,
    annotations: [
      { id: 'a1', type: 'video', title: 'Comic Introduction', url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', position: 280 },
      { id: 'a2', type: 'pdf', title: 'Comic Reference Guide', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', position: 520 },
      { id: 'a3', type: 'video', title: 'Drawing Tutorial', url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', position: 780 },
    ],
    resources: [
      { id: 1, type: "video", title: "Comic Creation Video", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
      { id: 2, type: "pdf", title: "Comic Art Guide", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" },
    ],
  },
  {
    id: 2,
    title: "Core Concepts",
    content: `Let's explore the fundamental concepts of this subject. Understanding the core principles is essential for mastering this field.

The foundation of knowledge begins with understanding basic terminology and concepts. Each concept builds upon the previous one, creating a comprehensive framework for learning.

As we delve deeper into the subject matter, you'll discover how these concepts interconnect and support one another. This interconnected web of knowledge forms the basis of expertise in this domain.

Practice and application are key to truly grasping these concepts. Theory alone is insufficient; you must engage with the material actively to develop true understanding and competence.`,
    annotations: [
      { id: 'a4', type: 'pdf', title: 'Core Concepts Guide', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', position: 180 },
      { id: 'a5', type: 'video', title: 'Visual Learning Aid', url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', position: 360 },
    ],
    resources: [
      { id: 3, type: "video", title: "Core Concepts Explained", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
    ],
  },
  {
    id: 3,
    title: "Advanced Topics",
    content: `Dive deeper into advanced topics and applications. This chapter explores sophisticated concepts that build upon your foundational knowledge.

Advanced learners will find these topics particularly engaging as they push the boundaries of conventional understanding. The complexity increases, but so does the reward of mastery.

Real-world applications of these advanced concepts demonstrate their practical value. You'll see how theory translates into practice in professional settings.

Critical thinking and analysis become paramount at this level. You're encouraged to question, explore, and develop your own insights as you progress through this material.`,
    annotations: [
      { id: 'a6', type: 'video', title: 'Advanced Tutorial', url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', position: 200 },
      { id: 'a7', type: 'pdf', title: 'Advanced Reading Material', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', position: 450 },
      { id: 'a8', type: 'video', title: 'Case Study Examples', url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', position: 650 },
    ],
    resources: [
      { id: 4, type: "pdf", title: "Advanced Reading", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" },
    ],
  },
];



const chapters = [
  { id: 1, name: "Fun with Words" },
  { id: 2, name: "Jo Jo Laali (A jogula)" },
  { id: 3, name: "Kamala's First Day at School" },
  { id: 4, name: "Friends" },
  { id: 5, name: "A Little Clock" },
  { id: 6, name: "Let's Play Hide-and-Seek!" },
  { id: 7, name: "Healthy Habits" },
  { id: 8, name: "Four Seasons" },
];

const mockWorksheets = [
  { id: 1, title: "Worksheet 1", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 1 },
  { id: 2, title: "Worksheet 2", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 1 },
  { id: 3, title: "Worksheet 1", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 2 },
  { id: 4, title: "Worksheet 2", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 2 },
  { id: 5, title: "Worksheet 1", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 3 },
];

const mockAnswerKeys = [
  { id: 1, title: "Answer Key 1", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 1 },
  { id: 2, title: "Answer Key 2", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 1 },
  { id: 3, title: "Answer Key 1", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 2 },
  { id: 4, title: "Answer Key 2", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 2 },
  { id: 5, title: "Answer Key 1", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 3 },
];

const mockLessonPlans = [
  { id: 1, title: "Week 1 Lesson Plan", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 1 },
  { id: 2, title: "Week 2 Lesson Plan", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 1 },
  { id: 3, title: "Week 3 Lesson Plan", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 2 },
  { id: 4, title: "Week 4 Lesson Plan", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 3 },
];

const mockAssessments = [
  { id: 1, title: "Chapter 1 Quiz", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 1 },
  { id: 2, title: "Chapter 2 Quiz", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 2 },
  { id: 3, title: "Chapter 3 Quiz", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 3 },
  { id: 4, title: "Mid-term Assessment", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", chapterId: 1 },
];

const BookReader = ({ 
  subject, 
  onClose, 
  selectedChapter, 
  ebookPath, 
  userRole,
  onFullscreenChange,
  combinedSelection,
  onCombinedChange,
  combinedOptions,
  chapterSelection,
  onChapterChange,
  chapterOptions,
  isFullscreen = false,
  isHeaderVisible = true,
  // Teacher Tools props
  showResources = false,
  showAssessments = false,
  showLessonPlans = false,
  isResourceFloaterOpen = false,
  onToggleResources,
  onToggleAssessments,
  onToggleLessonPlans,
  onToggleResourceFloater,
  onSetSelectedType,
  selectedType = "1",
  resetResourceType = false,
  isMobileDropdownOpen = false
}: BookReaderProps) => {
  console.log('BookReader - ebookPath:', ebookPath);
  
  // Check if this is a lesson plan PDF
  const isLessonPlan = ebookPath?.toLowerCase().includes('lessonplan.pdf');
  
  // Reset internal resource type when trigger changes
  useEffect(() => {
    console.log("BookReader: resetResourceType changed to:", resetResourceType);
    if (resetResourceType) {
      console.log("BookReader: Resetting selectedResourceType to All, but keeping selectedType as:", selectedType);
      setSelectedResourceType("0"); // Keep filter at "All"
    }
  }, [resetResourceType]);

  const resolveActualChapterIdFromSelection = useCallback((selectionValue?: string | null) => {
    const selectionRaw = (selectionValue ?? sessionStorage.getItem('chapterSelection') ?? '').toString();
    if (!selectionRaw) {
      return null;
    }

    const chaptersData = sessionStorage.getItem('chaptersForReader');
    if (!chaptersData) {
      return null;
    }

    try {
      const chapters = JSON.parse(chaptersData);
      if (!Array.isArray(chapters) || chapters.length === 0) {
        return null;
      }

      // Case A: selectionRaw is already the actual chapterID (e.g. "4310")
      const directMatch = chapters.find((ch: any) => ch?.chapterID?.toString() === selectionRaw);
      if (directMatch?.chapterID) {
        return directMatch.chapterID.toString();
      }

      // Case B: selectionRaw is the 1-based dropdown index ("1", "2", ...)
      // IMPORTANT: This must run before customID matching because customID values can
      // be duplicated across chapters (we've seen customID=2 for multiple chapters).
      const idx = parseInt(selectionRaw, 10);
      if (!Number.isNaN(idx) && idx > 0 && idx <= chapters.length) {
        const ch = chapters[idx - 1];
        return ch?.chapterID ? ch.chapterID.toString() : null;
      }

      // Case C: selectionRaw is a customID
      const customMatch = chapters.find((ch: any) => ch?.customID?.toString() === selectionRaw);
      if (customMatch?.chapterID) {
        return customMatch.chapterID.toString();
      }

      return null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    const handleRefetchResources = (event: CustomEvent) => {
      // console.log("BookReader: Received refetchResources event:", event.detail);
      const raw = event.detail?.chapterId;
      if (!raw) {
        return;
      }

      const resolved = resolveActualChapterIdFromSelection(raw?.toString?.() ?? String(raw)) || String(raw);
      // console.log("BookReader: Updating resources for resolved chapter:", resolved, "(raw:", raw, ")");

      setCurrentChapterId(resolved);
      sessionStorage.setItem('chapterId', resolved);
      fetchChapterResources(resolved);
    };

    window.addEventListener('refetchResources', handleRefetchResources as EventListener);

    return () => {
      window.removeEventListener('refetchResources', handleRefetchResources as EventListener);
    };
  }, [resolveActualChapterIdFromSelection]);

  // Inject book reader styles
  useEffect(() => {
    const styleId = 'book-reader-styles';
    
    // Remove existing style if present
    const existingStyle = document.getElementById(styleId);
    if (existingStyle) {
      existingStyle.remove();
    }
    
    // Create and inject new style
    const styleElement = document.createElement('style');
    styleElement.id = styleId;
    styleElement.textContent = bookReaderStyles;
    document.head.appendChild(styleElement);
    
    // console.log('Book reader styles injected successfully');
    
    return () => {
      const style = document.getElementById(styleId);
      if (style) {
        style.remove();
      }
    };
  }, []);
  
  const [selectedResource, setSelectedResource] = useState<any>(null);
  const [isPdfOrVideoLoaded, setIsPdfOrVideoLoaded] = useState(false);
  const [isPdfVideoContextActive, setIsPdfVideoContextActive] = useState(false);

  // Cleanup event listeners when component unmounts
  useEffect(() => {
    // console.log('[DEBUG] Cleanup useEffect mounted');
    return () => {
      // console.log('[DEBUG] Cleanup useEffect running - component unmounting');
      // Clean up any existing event listeners
      if ((window as any).pdfVideoCleanup) {
        // console.log('[DEBUG] Running pdfVideoCleanup');
        (window as any).pdfVideoCleanup();
        (window as any).pdfVideoCleanup = null;
      }
    };
  }, []); // Empty dependency array means this only runs on unmount

  
  const assetTrackingSessionIdPopupRef = useRef<string>(
    (() => {
      try {
        const w = window as any;
        if (w?.crypto?.randomUUID) {
          return w.crypto.randomUUID();
        }
      } catch {
      }
      return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    })()
  );

  const assetTrackingSessionIdExternalRef = useRef<string>(
    (() => {
      try {
        const w = window as any;
        if (w?.crypto?.randomUUID) {
          return w.crypto.randomUUID();
        }
      } catch {
      }
      return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    })()
  );

  const lastTeacherToolTrackingKeyRef = useRef<string>("");
  const openTeacherToolRef = useRef<null | {
    assetId: number;
    assetName: string;
    classId: number;
    className: string;
    subjectId: number;
    subjectName: string;
    organizationId: number;
    organizationName: string;
    assetSubTypeName: string;
  }>(null);

  const openTeacherToolExternalRef = useRef<null | {
    assetId: number;
    assetName: string;
    classId: number;
    className: string;
    subjectId: number;
    subjectName: string;
    organizationId: number;
    organizationName: string;
    assetSubTypeName: string;
  }>(null);

  const teacherToolExternalWindowRef = useRef<Window | null>(null);
  const teacherToolExternalPollRef = useRef<number | null>(null);

  const assetTrackingSessionIdScormRef = useRef<string>(
    (() => {
      try {
        const w = window as any;
        if (w?.crypto?.randomUUID) {
          return w.crypto.randomUUID();
        }
      } catch {
      }
      return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    })()
  );

  const openScormResourceRef = useRef<null | {
    assetId: number;
    assetName: string;
    classId: number;
    className: string;
    subjectId: number;
    subjectName: string;
    organizationId: number;
    organizationName: string;
    assetSubTypeName: string;
  }>(null);

  const lastScormOpenDedupeRef = useRef<{ assetId: number; at: number } | null>(null);
  const scormRootIframeRef = useRef<HTMLIFrameElement | null>(null);

  const hashToPositiveInt = useCallback((input: string) => {
    let h = 0;
    for (let i = 0; i < input.length; i++) {
      h = (h * 31 + input.charCodeAt(i)) | 0;
    }
    return Math.abs(h) || 1;
  }, []);

  const saveScormAssetTracking = useCallback(async (opts: {
    assetId: number;
    assetName: string;
    classId: number;
    className: string;
    subjectId: number;
    subjectName: string;
    organizationId: number;
    organizationName: string;
    assetSubTypeName: string;
    type: 1 | 2;
    auth?: {
      token?: string;
      userId?: string;
    };
  }) => {
    const token = opts.auth?.token || sessionStorage.getItem('authToken') || '';
    const userId = opts.auth?.userId || sessionStorage.getItem('userID') || '';
    if (!token || !userId) {
      return;
    }

    const payload = {
      UserId: Number(userId),
      OrganizationId: opts.organizationId,
      ScheduleUserId: 0,
      AssetId: opts.assetId,
      ClassId: opts.classId,
      SectionId: 0,
      SubjectId: opts.subjectId,
      AssetName: opts.assetName,
      OrganizationName: opts.organizationName,
      ClassName: opts.className,
      SubjectName: opts.subjectName,
      SectionName: 'default',
      SessionID: assetTrackingSessionIdScormRef.current,
      AssetSubTypeId: 0,
      AssetTypeName: 'Resource',
      AssetSubTypeName: opts.assetSubTypeName,
      LanguageCode: 'en-us',
      Type: opts.type,
      IsTest: 0
    };

    try {
      console.log('[SCORM-TRACK] posting AssetTracking/save', {
        type: opts.type,
        assetId: opts.assetId,
        assetName: opts.assetName,
        assetSubTypeName: opts.assetSubTypeName,
        sessionId: assetTrackingSessionIdScormRef.current
      });
      const res = await saveAssetTracking({ token, payload, options: { keepalive: true } });
      console.log('[SCORM-TRACK] AssetTracking/save completed', {
        type: opts.type,
        assetId: opts.assetId,
        result: res
      });
    } catch (e) {
      console.warn('[SCORM-TRACK] AssetTracking/save failed', {
        type: opts.type,
        assetId: opts.assetId,
        error: e
      });
    }
  }, []);

  const closeScormResource = useCallback((auth?: { token?: string; userId?: string }) => {
    const open = openScormResourceRef.current;
    if (!open) {
      return;
    }
    console.log('[SCORM-TRACK] closing open resource', {
      assetId: open.assetId,
      assetName: open.assetName,
      assetSubTypeName: open.assetSubTypeName
    });
    saveScormAssetTracking({ ...open, type: 2, auth });
    openScormResourceRef.current = null;
  }, [saveScormAssetTracking]);

  const saveTeacherToolAssetTracking = useCallback(async (opts: {
    assetId: number;
    assetName: string;
    classId: number;
    className: string;
    subjectId: number;
    subjectName: string;
    organizationId: number;
    organizationName: string;
    assetSubTypeName: string;
    type: 1 | 2;
    source: 'popup' | 'external';
    auth?: {
      token?: string;
      userId?: string;
    };
  }) => {
    const token = opts.auth?.token || sessionStorage.getItem('authToken') || '';
    const userId = opts.auth?.userId || sessionStorage.getItem('userID') || '';
    if (!token || !userId) {
      return;
    }

    const sessionId =
      opts.source === 'external'
        ? assetTrackingSessionIdExternalRef.current
        : assetTrackingSessionIdPopupRef.current;
    const dedupeKey = `${userId}_${opts.assetId}_${opts.type}_${opts.source}_${sessionId}`;
    if (lastTeacherToolTrackingKeyRef.current === dedupeKey) {
      return;
    }
    lastTeacherToolTrackingKeyRef.current = dedupeKey;

    const payload = {
      UserId: Number(userId),
      OrganizationId: opts.organizationId,
      ScheduleUserId: 0,
      AssetId: opts.assetId,
      ClassId: opts.classId,
      SectionId: 0,
      SubjectId: opts.subjectId,
      AssetName: opts.assetName,
      OrganizationName: opts.organizationName,
      ClassName: opts.className,
      SubjectName: opts.subjectName,
      SectionName: 'default',
      SessionID: sessionId,
      AssetSubTypeId: 0,
      AssetTypeName: 'Resource',
      AssetSubTypeName: opts.assetSubTypeName,
      LanguageCode: 'en-us',
      Type: opts.type,
      IsTest: 0
    };

    await saveAssetTracking({ token, payload, options: { keepalive: true } });
  }, []);

  const getClassSubjectInfo = useCallback(() => {
    const fallbackClassName = sessionStorage.getItem('currentClassName') || '';
    const fallbackSubjectName = sessionStorage.getItem('currentSubjectName') || '';
    const fallbackClassId = Number(sessionStorage.getItem('planClassId') || 0);

    const selection = (chapterSelection || sessionStorage.getItem('chapterSelection') || '').toString();
    const idx = Math.max(0, parseInt(selection, 10) - 1);
    try {
      const chaptersRaw = sessionStorage.getItem('chaptersForReader');
      const chapters = chaptersRaw ? JSON.parse(chaptersRaw) : [];
      const ch = Array.isArray(chapters) ? chapters[idx] : null;
      if (ch) {
        return {
          classId: Number(ch.planClassId ?? fallbackClassId ?? 0),
          className: String(ch.className || fallbackClassName),
          subjectId: Number(ch.subjectID ?? 0),
          subjectName: String(ch.subjectName || fallbackSubjectName)
        };
      }
    } catch {
    }

    return {
      classId: fallbackClassId,
      className: fallbackClassName,
      subjectId: Number(sessionStorage.getItem('selectedSubjectId') || 0),
      subjectName: fallbackSubjectName
    };
  }, [chapterSelection]);

  const trackTeacherToolOpen = useCallback(async (resource: any) => {
    const assetId = Number(resource?.resourceId ?? resource?.assetId ?? 0);
    const assetName = String(resource?.resourceName || resource?.title || '');
    if (!assetId || !assetName) {
      return;
    }

    const userId = sessionStorage.getItem('userID') || '';
    const token = sessionStorage.getItem('authToken') || '';
    const { organizationId, organizationName } = await getUserOrgInfoService({ userId, token });
    const { classId, className, subjectId, subjectName } = getClassSubjectInfo();

    if (!organizationId || !classId || !subjectId) {
      return;
    }

    const resourceType = (resource?.resourceType || '').toString();
    const assetSubTypeName = getResourceTypeName(resourceType || getResourceTypeFromUrl(resource?.resourceUrl || ''));

    const payload = {
      assetId,
      assetName,
      classId,
      className,
      subjectId,
      subjectName,
      organizationId,
      organizationName,
      assetSubTypeName
    };

    if (openTeacherToolRef.current && openTeacherToolRef.current.assetId !== payload.assetId) {
      saveTeacherToolAssetTracking({ ...openTeacherToolRef.current, type: 2, source: 'popup' });
      openTeacherToolRef.current = null;
    }

    openTeacherToolRef.current = payload;
    saveTeacherToolAssetTracking({ ...payload, type: 1, source: 'popup' });
  }, [getClassSubjectInfo, saveTeacherToolAssetTracking]);

  const trackTeacherToolClose = useCallback((auth?: { token?: string; userId?: string }) => {
    const open = openTeacherToolRef.current;
    if (!open) {
      return;
    }
    saveTeacherToolAssetTracking({ ...open, type: 2, source: 'popup', auth });
    openTeacherToolRef.current = null;
  }, [saveTeacherToolAssetTracking]);

  const trackTeacherToolExternalClose = useCallback((auth?: { token?: string; userId?: string }) => {
    const open = openTeacherToolExternalRef.current;
    if (!open) {
      return;
    }
    saveTeacherToolAssetTracking({ ...open, type: 2, source: 'external', auth });
    openTeacherToolExternalRef.current = null;
    teacherToolExternalWindowRef.current = null;
    if (teacherToolExternalPollRef.current) {
      window.clearInterval(teacherToolExternalPollRef.current);
      teacherToolExternalPollRef.current = null;
    }
  }, [saveTeacherToolAssetTracking]);

  const trackTeacherToolExternalOpen = useCallback(async (resource: any) => {
    const assetId = Number(resource?.resourceId ?? resource?.assetId ?? 0);
    const assetName = String(resource?.resourceName || resource?.title || '');
    const url = String(resource?.resourceUrl || resource?.url || '');
    if (!assetId || !assetName || !url) {
      return;
    }

    const userId = sessionStorage.getItem('userID') || '';
    const token = sessionStorage.getItem('authToken') || '';
    const { organizationId, organizationName } = await getUserOrgInfoService({ userId, token });
    const { classId, className, subjectId, subjectName } = getClassSubjectInfo();
    if (!organizationId || !classId || !subjectId) {
      return;
    }

    const resourceType = (resource?.resourceType || '').toString();
    const assetSubTypeName = getResourceTypeName(resourceType || getResourceTypeFromUrl(url));

    const payload = {
      assetId,
      assetName,
      classId,
      className,
      subjectId,
      subjectName,
      organizationId,
      organizationName,
      assetSubTypeName
    };

    // Close previous external resource tracking if a different asset is opened.
    if (openTeacherToolExternalRef.current && openTeacherToolExternalRef.current.assetId !== payload.assetId) {
      saveTeacherToolAssetTracking({ ...openTeacherToolExternalRef.current, type: 2, source: 'external' });
      openTeacherToolExternalRef.current = null;
    }

    openTeacherToolExternalRef.current = payload;
    saveTeacherToolAssetTracking({ ...payload, type: 1, source: 'external' });

    try {
      const w = window.open(url, '_blank');
      teacherToolExternalWindowRef.current = w;

      if (teacherToolExternalPollRef.current) {
        window.clearInterval(teacherToolExternalPollRef.current);
      }

      teacherToolExternalPollRef.current = window.setInterval(() => {
        const ww = teacherToolExternalWindowRef.current;
        if (!ww || ww.closed) {
          trackTeacherToolExternalClose();
        }
      }, 500);
    } catch {
      // If popup blocked or open fails, close tracking immediately to avoid dangling open events.
      trackTeacherToolExternalClose();
    }
  }, [getClassSubjectInfo, saveTeacherToolAssetTracking, trackTeacherToolExternalClose]);

  useEffect(() => {
    const onBeforeUnload = () => {
      trackTeacherToolClose();
      trackTeacherToolExternalClose();
      closeScormResource();
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      trackTeacherToolClose();
      trackTeacherToolExternalClose();
      closeScormResource();
    };
  }, [trackTeacherToolClose, trackTeacherToolExternalClose, closeScormResource]);

  useEffect(() => {
    const onLogout = () => {
      trackTeacherToolClose();
      trackTeacherToolExternalClose();

      try {
        const w = teacherToolExternalWindowRef.current;
        if (w && !w.closed) {
          w.close();
        }
      } catch {
      }
    };

    const onLogoutWithAuth = (evt: Event) => {
      const ce = evt as CustomEvent;
      const detail: any = ce?.detail;
      const token = typeof detail?.token === 'string' ? detail.token : '';
      const userId = typeof detail?.userId === 'string' ? detail.userId : '';
      const auth = token || userId ? { token, userId } : undefined;

      trackTeacherToolClose(auth);
      trackTeacherToolExternalClose(auth);
      closeScormResource(auth);

      try {
        const w = teacherToolExternalWindowRef.current;
        if (w && !w.closed) {
          w.close();
        }
      } catch {
      }
    };

    window.addEventListener('ignite:logout', onLogoutWithAuth as EventListener);
    return () => {
      window.removeEventListener('ignite:logout', onLogoutWithAuth as EventListener);
    };
  }, [trackTeacherToolClose, trackTeacherToolExternalClose, closeScormResource]);

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | null = null;

    console.log('[SCORM-TRACK] effect init');

    const normalizeResourcePathForMatch = (raw: string) => {
      try {
        const u = new URL(raw, window.location.href);
        const path = decodeURIComponent(u.pathname || '').toLowerCase();
        return path.replace(/\/+/g, '/');
      } catch {
        try {
          const pathOnly = decodeURIComponent(String(raw || '')).toLowerCase();
          return pathOnly.replace(/\/+/g, '/');
        } catch {
          return (raw || '').toLowerCase();
        }
      }
    };

    const tryResolveBackendAssetIdFromSession = (hrefAbs: string): number | null => {
      try {
        const raw = sessionStorage.getItem('classSubjects') || sessionStorage.getItem('class-subjects') || '';
        if (!raw) return null;
        const parsed = JSON.parse(raw);

        // Accept either the whole API response shape or just an object that contains resources
        const resources = (parsed?.resources || parsed?.data?.resources || parsed?.result?.resources) as any[];
        if (!Array.isArray(resources) || resources.length === 0) return null;

        const target = normalizeResourcePathForMatch(hrefAbs);

        const safeFilename = (p: string) => {
          const clean = (p || '').split('?')[0].split('#')[0];
          const parts = clean.split('/').filter(Boolean);
          return (parts[parts.length - 1] || '').toLowerCase();
        };

        const targetFile = safeFilename(target);
        const ctxClass = (sessionStorage.getItem('currentClassName') || sessionStorage.getItem('selectedClassName') || '').toLowerCase();
        const ctxSubject = (sessionStorage.getItem('currentSubjectName') || sessionStorage.getItem('selectedSubjectName') || '').toLowerCase();
        const ctxChapter = (sessionStorage.getItem('currentChapterName') || sessionStorage.getItem('selectedChapter') || '').toLowerCase();

        const candidates = resources
          .map((r) => {
            const rp = String(r?.resourcePath || r?.resourcepath || r?.path || '');
            const norm = rp ? normalizeResourcePathForMatch(rp) : '';
            return { r, rp, norm, file: safeFilename(norm) };
          })
          .filter((x) => !!x.norm);

        // 1) Exact pathname match (best)
        let found = candidates.find((c) => c.norm === target);
        let strategy: string | null = found ? 'exact-path' : null;

        // 2) Suffix match (SCORM might return a shortened path)
        if (!found) {
          found = candidates.find((c) => c.norm.endsWith(target) || target.endsWith(c.norm));
          if (found) strategy = 'suffix-path';
        }

        // 3) Filename match constrained by class/subject/chapter context
        if (!found && targetFile) {
          const filteredByCtx = candidates.filter((c) => {
            const classOk = !ctxClass || String(c.r?.className || '').toLowerCase() === ctxClass;
            const subjectOk = !ctxSubject || String(c.r?.subjectName || '').toLowerCase() === ctxSubject;
            const chapterOk = !ctxChapter || String(c.r?.chapterName || '').toLowerCase() === ctxChapter;
            return classOk && subjectOk && chapterOk;
          });

          const ctxMatches = filteredByCtx.filter((c) => c.file === targetFile);
          if (ctxMatches.length === 1) {
            found = ctxMatches[0];
            strategy = 'filename+context';
          }
        }

        // 4) Unique filename match (last resort)
        if (!found && targetFile) {
          const fileMatches = candidates.filter((c) => c.file === targetFile);
          if (fileMatches.length === 1) {
            found = fileMatches[0];
            strategy = 'filename-unique';
          }
        }

        const id = Number((found as any)?.r?.rAssetID ?? (found as any)?.r?.rassetid ?? 0);
        if (id > 0 && strategy) {
          console.log('[SCORM-TRACK] resolved backend rAssetID', {
            strategy,
            hrefAbs,
            target,
            targetFile,
            rAssetID: id,
            resourcePath: (found as any)?.rp
          });
        }
        return id > 0 ? id : null;
      } catch {
        return null;
      }
    };

    const tryResolveBackendAssetNameFromSession = (backendAssetId: number): string | null => {
      try {
        if (!backendAssetId) return null;
        const raw = sessionStorage.getItem('classSubjects') || sessionStorage.getItem('class-subjects') || '';
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        const resources = (parsed?.resources || parsed?.data?.resources || parsed?.result?.resources) as any[];
        if (!Array.isArray(resources) || resources.length === 0) return null;

        const hit = resources.find((r) => Number(r?.rAssetID ?? r?.rassetid ?? 0) === backendAssetId);
        const name = String(hit?.rAssetName ?? hit?.rassetname ?? '').trim();
        return name ? name : null;
      } catch {
        return null;
      }
    };

    const isProbablyResourceUrl = (url: string) => {
      const u = (url || '').toLowerCase();
      if (!u) return false;

      // Exclude SCORM/internal book assets & navigation pages (should not be tracked as resources)
      if (u.endsWith('.json') || u.includes('.json?') || u.includes('.json#')) return false;
      if (u.endsWith('booktext.json') || u.includes('booktext.json?') || u.includes('booktext.json#')) return false;
      if (u.endsWith('.html') || u.includes('.html?') || u.includes('.html#') || u.includes('index.html')) return false;

      // Handle common direct paths like "/OAIgnite/Animation.mp4" (no query needed)
      if (u.endsWith('.mp4') || u.includes('.mp4?') || u.includes('.mp4#')) return true;
      if (u.endsWith('.pdf') || u.includes('.pdf?') || u.includes('.pdf#')) return true;

      return (
        u.includes('.pdf') ||
        u.includes('.mp4') ||
        u.includes('.m4v') ||
        u.includes('.webm') ||
        u.includes('.ogv') ||
        u.includes('.mp3') ||
        u.includes('.wav') ||
        u.includes('.m4a') ||
        u.includes('.jpg') ||
        u.includes('.jpeg') ||
        u.includes('.png') ||
        u.includes('.gif') ||
        u.includes('resource') ||
        u.includes('animation') ||
        // Some SCORM packages use predictable folders for media
        u.includes('/media/') ||
        u.includes('/video/')
      );
    };

    const isProbablyNavigationUrl = (url: string) => {
      const u = (url || '').toLowerCase();
      if (!u) return false;
      // SCORM pages are typically html; treat these as navigation (close signal)
      // rather than a resource open event.
      return u.includes('.html') || u.endsWith('/') || u.includes('index.html');
    };

    const resolveRootIframe = (): HTMLIFrameElement | null => {
      try {
        const iframes = Array.from(document.querySelectorAll('iframe')) as HTMLIFrameElement[];
        if (iframes.length === 0) return null;

        const getScore = (ifr: HTMLIFrameElement) => {
          let score = 0;
          try {
            const rect = ifr.getBoundingClientRect();
            if (rect.width > 200 && rect.height > 200) score += 10;
            if (rect.width > 500 && rect.height > 500) score += 10;
          } catch {
          }
          try {
            const src = (ifr.getAttribute('src') || '').toString();
            if (src) score += 5;
            if (src.toLowerCase().includes('scorm')) score += 10;
            if (src.toLowerCase().includes('ebook')) score += 3;
          } catch {
          }
          try {
            if (ifr.contentDocument) score += 2;
          } catch {
          }
          return score;
        };

        const scored = iframes
          .map((ifr) => ({ ifr, score: getScore(ifr) }))
          .sort((a, b) => b.score - a.score);

        console.log('[SCORM-TRACK] iframe candidates',
          scored.slice(0, 5).map((x) => {
            try {
              const rect = x.ifr.getBoundingClientRect();
              return {
                score: x.score,
                src: x.ifr.getAttribute('src') || '',
                w: Math.round(rect.width),
                h: Math.round(rect.height)
              };
            } catch {
              return { score: x.score, src: x.ifr.getAttribute('src') || '' };
            }
          })
        );

        return scored[0]?.ifr || null;
      } catch {
        return document.querySelector('iframe');
      }
    };

    const attach = async () => {
      const rootIframe = resolveRootIframe();
      if (!rootIframe) {
        console.warn('[SCORM-TRACK] no iframe found yet (will retry)');
        return;
      }

      if (scormRootIframeRef.current && scormRootIframeRef.current !== rootIframe) {
        console.log('[SCORM-TRACK] root iframe changed; resetting instrumentation');
        try {
          cleanup?.();
        } catch {
        }
        cleanup = null;
        openScormResourceRef.current = null;
        lastScormOpenDedupeRef.current = null;
        assetTrackingSessionIdScormRef.current = (() => {
          try {
            const w = window as any;
            if (w?.crypto?.randomUUID) {
              return w.crypto.randomUUID();
            }
          } catch {
          }
          return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        })();
      }

      scormRootIframeRef.current = rootIframe as HTMLIFrameElement;

      const cleanups: Array<() => void> = [];
      const attachedWindows = new WeakSet<any>();

      const handleDetectedResourceUrl = async (url: string, source: string, baseUrl?: string) => {
        try {
          const hrefRaw = (url || '').toString();
          const href = (() => {
            try {
              return new URL(hrefRaw, baseUrl || window.location.href).toString();
            } catch {
              return hrefRaw;
            }
          })();

           // Check if this is a learning resource (PDF, video, worksheet, etc.) - let it load normally in iframe
          const isLearningResource = href.toLowerCase().includes('.pdf') ||
                                       href.toLowerCase().includes('.mp4') ||
                                       href.toLowerCase().includes('.webm') ||
                                       href.toLowerCase().includes('.avi') ||
                                       href.toLowerCase().includes('.mov') ||
                                       href.toLowerCase().includes('.doc') ||
                                       href.toLowerCase().includes('.docx') ||
                                       href.toLowerCase().includes('.ppt') ||
                                       href.toLowerCase().includes('.pptx') ||
                                       href.toLowerCase().includes('.xls') ||
                                       href.toLowerCase().includes('.xlsx') ||
                                       href.toLowerCase().includes('.zip') ||
                                       href.toLowerCase().includes('.rar') ||
                                       href.toLowerCase().includes('.pdf') ||  // worksheet and other learning resources
                                       href.toLowerCase().includes('.html') ||
                                       href.toLowerCase().includes('.htm');
          
          if (isLearningResource) {
            // console.log('[SCORM-TRACK] Learning resource detected in iframe, loading normally', { href, source, resourceType: 'learning' });
            // Set flags to hide fullscreen buttons and mark context as active
            console.log('[DEBUG] Setting isPdfOrVideoLoaded to true and marking context active');
            setIsPdfOrVideoLoaded(true);
            setIsPdfVideoContextActive(true);
            
            // Add event listener to detect when PDF viewer is closed
            const iframe = document.querySelector('iframe');
            if (iframe) {
              // console.log('[DEBUG] Found iframe, setting up event listeners');
              
              // Clean up any existing event listeners first
              if ((window as any).pdfVideoCleanup) {
                // console.log('[DEBUG] Cleaning up existing event listeners');
                (window as any).pdfVideoCleanup();
              }
              
              const handleIframeLoad = () => {
                // console.log('[DEBUG] Iframe load event triggered');
                // Check if the iframe content is back to regular HTML (not PDF viewer)
                try {
                  const iframeSrc = iframe.src || iframe.contentWindow?.location?.href;
                  // console.log('[DEBUG] Iframe loaded with URL:', iframeSrc);
                  
                  // Immediate detection: Check if this is PDF viewer or regular HTML
                  const isPdfViewer = iframeSrc && iframeSrc.includes('pdfjs/web/viewer.html');
                  const isVideo = iframeSrc && (
                    iframeSrc.includes('.mp4') ||
                    iframeSrc.includes('.webm') ||
                    iframeSrc.includes('.avi') ||
                    iframeSrc.includes('.mov')
                  );
                  
                  console.log('[DEBUG] Content type detection:', {
                    iframeSrc,
                    isPdfViewer,
                    isVideo,
                    isPdfOrVideoLoaded,
                    isPdfVideoContextActive
                  });
                  
                  // If iframe shows regular HTML but states say PDF/video is loaded, reset states
                  if (!isPdfViewer && !isVideo && (isPdfOrVideoLoaded || isPdfVideoContextActive)) {
                    // console.log('[DEBUG] iframe shows HTML but states indicate PDF/video, resetting states');
                    setIsPdfOrVideoLoaded(false);
                    setIsPdfVideoContextActive(false);
                    
                    // Stop monitoring timer if running
                    if (pdfViewerCheckInterval) {
                      clearInterval(pdfViewerCheckInterval);
                      pdfViewerCheckInterval = null;
                    }
                  }
                  
                  // If iframe shows PDF/video and states are false, update states
                  if ((isPdfViewer || isVideo) && (!isPdfOrVideoLoaded || !isPdfVideoContextActive)) {
                    // console.log('[DEBUG] iframe shows PDF/video but states are false, updating states');
                    setIsPdfOrVideoLoaded(true);
                    setIsPdfVideoContextActive(true);
                    
                    // Start monitoring timer
                    startPdfViewerCheck();
                  }
                  
                } catch (e) {
                  // Cross-origin error, but we can still check if it's not a PDF viewer
                  // console.log('[DEBUG] Cannot access iframe content, staying in PDF context');
                }
              };
              
              // Monitor iframe URL changes as fallback
              let lastIframeSrc = iframe.src;
              const checkIframeUrl = () => {
                try {
                  const currentSrc = iframe.src || iframe.contentWindow?.location?.href;
                  
                  // Enhanced detection: Check if we're back to HTML
                  const isPdfViewer = currentSrc && currentSrc.includes('pdfjs/web/viewer.html');
                  const isVideo = currentSrc && (
                    currentSrc.includes('.mp4') ||
                    currentSrc.includes('.webm') ||
                    currentSrc.includes('.avi') ||
                    currentSrc.includes('.mov')
                  );
                  
                  if (currentSrc !== lastIframeSrc) {
                    // console.log('[DEBUG] Iframe URL changed from', lastIframeSrc, 'to', currentSrc);
                    lastIframeSrc = currentSrc;
                    
                    // If URL changed away from PDF/video to HTML, reset states immediately
                    if (!isPdfViewer && !isVideo && (isPdfOrVideoLoaded || isPdfVideoContextActive)) {
                      // console.log('[DEBUG] Returned to HTML page, resetting states immediately');
                      setIsPdfOrVideoLoaded(false);
                      setIsPdfVideoContextActive(false);
                      
                      // Stop monitoring timer if running
                      if (pdfViewerCheckInterval) {
                        clearInterval(pdfViewerCheckInterval);
                        pdfViewerCheckInterval = null;
                      }
                    }
                  }
                  
                  // Additional check: Even if URL didn't change, verify content matches states
                  if (!isPdfViewer && !isVideo && (isPdfOrVideoLoaded || isPdfVideoContextActive)) {
                    // console.log('[DEBUG] URL monitoring detected HTML content with PDF/video states, resetting states');
                    setIsPdfOrVideoLoaded(false);
                    setIsPdfVideoContextActive(false);
                    
                    // Stop monitoring timer if running
                    if (pdfViewerCheckInterval) {
                      clearInterval(pdfViewerCheckInterval);
                      pdfViewerCheckInterval = null;
                    }
                  }
                  
                } catch (e) {
                  console.log('[DEBUG] Error checking iframe URL:', e);
                }
              };
              
              // Start URL monitoring more frequently
              const urlMonitorInterval = setInterval(checkIframeUrl, 200);
              
              // Aggressive fallback: Check if PDF viewer is still active every 2 seconds
              // Only start timer if PDF/video is actually loaded
              let pdfViewerCheckCount = 0;
              let pdfViewerCheckInterval: NodeJS.Timeout | null = null;
              
              const startPdfViewerCheck = () => {
                if (pdfViewerCheckInterval) return; // Already running
                
                console.log('[DEBUG] Starting PDF viewer monitoring timer');
                pdfViewerCheckInterval = setInterval(() => {
                  pdfViewerCheckCount++;
                  console.log(`[DEBUG] PDF viewer check #${pdfViewerCheckCount}`);
                  
                  try {
                    const iframeSrc = iframe.src || iframe.contentWindow?.location?.href;
                    const isPdfViewerActive = iframeSrc && iframeSrc.includes('pdfjs/web/viewer.html');
                    
                    console.log('[DEBUG] PDF viewer status check:', {
                      iframeSrc,
                      isPdfViewerActive,
                      isPdfOrVideoLoaded,
                      isPdfVideoContextActive
                    });
                    
                    // If PDF viewer should be active but iframe doesn't show it, reset states
                    if (isPdfOrVideoLoaded && isPdfVideoContextActive && !isPdfViewerActive) {
                      console.log('[DEBUG] PDF viewer no longer active, resetting states via timer check');
                      setIsPdfOrVideoLoaded(false);
                      setIsPdfVideoContextActive(false);
                      if (pdfViewerCheckInterval) {
                        clearInterval(pdfViewerCheckInterval);
                        pdfViewerCheckInterval = null;
                      }
                    }
                    
                    // Safety: If we've checked 10 times and PDF viewer still shows error, reset states
                    if (pdfViewerCheckCount >= 10) {
                      console.log('[DEBUG] Max checks reached, resetting states as safety measure');
                      setIsPdfOrVideoLoaded(false);
                      setIsPdfVideoContextActive(false);
                      if (pdfViewerCheckInterval) {
                        clearInterval(pdfViewerCheckInterval);
                        pdfViewerCheckInterval = null;
                      }
                    }
                  } catch (e) {
                    console.log('[DEBUG] Error in PDF viewer check:', e);
                  }
                }, 2000); // Check every 2 seconds
              };
              
              // Start monitoring only when states are set to true
              if (isPdfOrVideoLoaded && isPdfVideoContextActive) {
                startPdfViewerCheck();
              }
              
              // Listen for postMessage from iframe content
              const handleMessage = (event: MessageEvent) => {
                console.log('[DEBUG] PostMessage received:', event.data);
                
                if (event.data && event.data.type === 'CLOSE_PDF_VIEWER') {
                  // console.log('[DEBUG] PDF viewer close message received, resetting states');
                  setIsPdfOrVideoLoaded(false);
                  setIsPdfVideoContextActive(false);
                }
              };
              
              // Also monitor for click events that might close the PDF viewer
              const handleClick = (event: MouseEvent) => {
                console.log('[DEBUG] Click detected:', {
                  target: event.target,
                  className: (event.target as Element).className,
                  id: (event.target as Element).id,
                  classList: (event.target as Element).classList?.toString()
                });
                
                // Check if click is on a close button within the PDF viewer
                const target = event.target as Element;
                
                // Enhanced detection for closebttn class and variations
                const isCloseButton = target && (
                  target.classList.contains('closebttn') ||
                  target.className.includes('closebttn') ||
                  target.id === 'SPopupYes' ||
                  target.closest('.closebttn') ||
                  target.closest('#SPopupYes') ||
                  target.closest('[class*="closebttn"]') ||
                  target.closest('[class*="close"]')
                );
                
                if (isCloseButton) {
                  // console.log('[DEBUG] PDF viewer close button clicked, resetting states immediately');
                  setIsPdfOrVideoLoaded(false);
                  setIsPdfVideoContextActive(false);
                  
                  // Stop monitoring timer if running
                  if (pdfViewerCheckInterval) {
                    clearInterval(pdfViewerCheckInterval);
                    pdfViewerCheckInterval = null;
                  }
                  
                  // Also check iframe URL immediately after click
                  setTimeout(() => {
                    const currentSrc = iframe.src || iframe.contentWindow?.location?.href;
                    console.log('[DEBUG] iframe URL after close button click:', currentSrc);
                  }, 100);
                }
              };
              
              iframe.addEventListener('load', handleIframeLoad);
              document.addEventListener('click', handleClick, true); // Use capture phase
              window.addEventListener('message', handleMessage, true); // Listen for postMessage
              
              // Add a test click listener to verify click detection works
              const testClickHandler = (e) => {
                console.log('[DEBUG] Global test click detected - click listeners are working!', e);
              };
              document.addEventListener('click', testClickHandler, true); // Use capture phase
              
              // Add immediate click test
              // console.log('[DEBUG] Adding click listeners, testing immediate click...');
              setTimeout(() => {
                // console.log('[DEBUG] Click listeners should be active now');
              }, 100);
              
              // console.log('[DEBUG] PDF event listeners attached - checking if they work');
              // console.log('[DEBUG] Click listeners added to document');
              
              // Store cleanup function globally for later use
              (window as any).pdfVideoCleanup = () => {
                console.log('[DEBUG] PDF event listeners cleaned up');
                iframe.removeEventListener('load', handleIframeLoad);
                document.removeEventListener('click', handleClick, true);
                document.removeEventListener('click', testClickHandler, true);
                window.removeEventListener('message', handleMessage, true);
                clearInterval(urlMonitorInterval); // Clear URL monitoring
                if (pdfViewerCheckInterval) {
                  clearInterval(pdfViewerCheckInterval); // Clear PDF viewer check
                  pdfViewerCheckInterval = null;
                }
              };
            } else {
              console.log('[DEBUG] No iframe found');
            }
            
            // Don't intercept - let it load in iframe normally
            return;
          }
          // Use the same learning resource detection logic from PDF section
          if (isLearningResource) {
            console.log('[SCORM-TRACK] Learning resource detected in iframe, loading normally', { href, source, resourceType: 'learning' });
            // Set flags to hide fullscreen buttons and mark context as active
            // console.log('[DEBUG] Setting isPdfOrVideoLoaded to true and marking context active');
            setIsPdfOrVideoLoaded(true);
            setIsPdfVideoContextActive(true);
            
            // Add event listener to detect when video is closed
            const iframe = document.querySelector('iframe');
            if (iframe) {
              const handleIframeLoad = () => {
                // Check if the iframe content is back to regular HTML (not video)
                try {
                  const iframeSrc = iframe.src || iframe.contentWindow?.location?.href;
                  if (iframeSrc && !iframeSrc.includes('.mp4') && !iframeSrc.includes('.webm') && !iframeSrc.includes('.avi') && !iframeSrc.includes('.mov')) {
                    // console.log('[DEBUG] Video closed, resetting states');
                    setIsPdfOrVideoLoaded(false);
                    setIsPdfVideoContextActive(false);
                  }
                } catch (e) {
                  // Cross-origin error, but we can still check if it's not a video
                  // console.log('[DEBUG] Cannot access iframe content, staying in video context');
                }
              };
              
              // Monitor iframe URL changes as fallback
              let lastIframeSrc = iframe.src;
              const checkIframeUrl = () => {
                try {
                  const currentSrc = iframe.src || iframe.contentWindow?.location?.href;
                  if (currentSrc !== lastIframeSrc) {
                    console.log('[DEBUG] Video iframe URL changed from', lastIframeSrc, 'to', currentSrc);
                    lastIframeSrc = currentSrc;
                    
                    // If URL changed away from video, reset states
                    if (currentSrc && !currentSrc.includes('.mp4') && !currentSrc.includes('.webm') && !currentSrc.includes('.avi') && !currentSrc.includes('.mov')) {
                      // console.log('[DEBUG] Video closed via URL change, resetting states');
                      setIsPdfOrVideoLoaded(false);
                      setIsPdfVideoContextActive(false);
                    }
                  }
                } catch (e) {
                  console.log('[DEBUG] Error checking video iframe URL:', e);
                }
              };
              
              // Start URL monitoring
              const urlMonitorInterval = setInterval(checkIframeUrl, 500);
              
              // Note: Removed video monitoring timer - states are managed by actual content changes only
              
              // Listen for postMessage from iframe content
              const handleMessage = (event: MessageEvent) => {
                console.log('[DEBUG] PostMessage received (video):', event.data);
                
                if (event.data && event.data.type === 'CLOSE_VIDEO_VIEWER') {
                  // console.log('[DEBUG] Video viewer close message received, resetting states');
                  setIsPdfOrVideoLoaded(false);
                  setIsPdfVideoContextActive(false);
                }
              };
              
              // Also monitor for click events that might close the video
              const handleClick = (event: MouseEvent) => {
                console.log('[DEBUG] Click detected (video):', {
                  target: event.target,
                  className: (event.target as Element).className,
                  id: (event.target as Element).id,
                  classList: (event.target as Element).classList?.toString()
                });
                
                // Check if click is on a close button within the video
                const target = event.target as Element;
                
                // Enhanced detection for closebttn class and variations
                const isCloseButton = target && (
                  target.classList.contains('closebttn') ||
                  target.className.includes('closebttn') ||
                  target.id === 'SPopupYes' ||
                  target.closest('.closebttn') ||
                  target.closest('#SPopupYes') ||
                  target.closest('[class*="closebttn"]') ||
                  target.closest('[class*="close"]')
                );
                
                if (isCloseButton) {
                  // console.log('[DEBUG] Video close button clicked, resetting states');
                  setIsPdfOrVideoLoaded(false);
                  setIsPdfVideoContextActive(false);
                }
              };
              
              iframe.addEventListener('load', handleIframeLoad);
              document.addEventListener('click', handleClick, true); // Use capture phase
              window.addEventListener('message', handleMessage, true); // Listen for postMessage
              
              // Add a test click listener to verify click detection works
              const testClickHandler = (e) => {
                console.log('[DEBUG] Global test click detected (video) - click listeners are working!', e);
              };
              document.addEventListener('click', testClickHandler, true); // Use capture phase
              
              // console.log('[DEBUG] Video event listeners attached');
              
              // Store cleanup function globally for later use
              (window as any).pdfVideoCleanup = () => {
                console.log('[DEBUG] Video event listeners cleaned up');
                iframe.removeEventListener('load', handleIframeLoad);
                document.removeEventListener('click', handleClick, true);
                document.removeEventListener('click', testClickHandler, true);
                window.removeEventListener('message', handleMessage, true);
                clearInterval(urlMonitorInterval); // Clear URL monitoring
                // Note: videoViewerCheckInterval removed - no longer needed
              };
            }
            
            // Don't intercept - let it load in iframe normally
            return;
          }

          // If a resource is currently open and SCORM navigates back to an html page,
          // treat it as a close signal (this is the common "close resource inside same container" flow).
          if (openScormResourceRef.current && isProbablyNavigationUrl(href) && !isProbablyResourceUrl(href)) {
            console.log('[SCORM-TRACK] navigation detected while resource is open; closing resource', {
              href,
              source
            });
            // Reset PDF/video loaded state and context when navigating back to HTML
            console.log('[DEBUG] Setting isPdfOrVideoLoaded to false and context inactive (navigation back to HTML)');
            setIsPdfOrVideoLoaded(false);
            setIsPdfVideoContextActive(false);
            closeScormResource();
            return;
          }

          // If navigating to a regular HTML page (not PDF/video), reset both flags
          if (isPdfVideoContextActive && isProbablyNavigationUrl(href) && !href.toLowerCase().includes('.pdf') && !href.toLowerCase().includes('.mp4') && !href.toLowerCase().includes('.webm') && !href.toLowerCase().includes('.avi') && !href.toLowerCase().includes('.mov')) {
            console.log('[SCORM-TRACK] navigating away from PDF/video to HTML; showing fullscreen buttons', { href, source });
            // console.log('[DEBUG] Setting isPdfOrVideoLoaded to false and context inactive (navigating away from PDF/video)');
            setIsPdfOrVideoLoaded(false);
            setIsPdfVideoContextActive(false);
          }

          if (!href || !isProbablyResourceUrl(href)) {
            // console.log('[SCORM-TRACK] detected url is not considered resource url - skipping', { href, source });
            return;
          }

          const chapterId = sessionStorage.getItem('chapterId') || '';
          const backendAssetId = tryResolveBackendAssetIdFromSession(href);
          const assetId = backendAssetId || hashToPositiveInt(`${chapterId}_${href}`);
          const assetName = (backendAssetId && tryResolveBackendAssetNameFromSession(backendAssetId)) || href;

          if (backendAssetId) {
            console.log('[SCORM-TRACK] matched backend rAssetID for resource', {
              href,
              assetId: backendAssetId,
              source
            });
          }

          const userId = sessionStorage.getItem('userID') || '';
          const token = sessionStorage.getItem('authToken') || '';
          if (!userId || !token) {
            console.warn('[SCORM-TRACK] missing auth; cannot track (detected url)', {
              hasUserId: !!userId,
              hasToken: !!token,
              source,
              href
            });
            return;
          }

          const { organizationId, organizationName } = await getUserOrgInfoService({ userId, token });
          const { classId, className, subjectId, subjectName } = getClassSubjectInfo();
          if (!organizationId || !classId || !subjectId) {
            console.warn('[SCORM-TRACK] missing org/class/subject; cannot track (detected url)', {
              organizationId,
              classId,
              subjectId,
              source,
              href
            });
            return;
          }

          const payload = {
            assetId,
            assetName,
            classId,
            className,
            subjectId,
            subjectName,
            organizationId,
            organizationName,
            assetSubTypeName: 'ScormResource'
          };

          // Dedupe repeated Type=1 triggers (MutationObserver + media.play + media.src, etc.)
          // If the same asset is already open, or was just opened moments ago, skip.
          if (openScormResourceRef.current && openScormResourceRef.current.assetId === payload.assetId) {
            console.log('[SCORM-TRACK] same resource already open; skipping open tracking', {
              assetId: payload.assetId,
              source,
              href
            });
            return;
          }
          const now = Date.now();
          const last = lastScormOpenDedupeRef.current;
          if (last && last.assetId === payload.assetId && now - last.at < 2000) {
            console.log('[SCORM-TRACK] deduped rapid repeated open tracking', {
              assetId: payload.assetId,
              source,
              href,
              msSinceLast: now - last.at
            });
            return;
          }

          if (openScormResourceRef.current && openScormResourceRef.current.assetId !== payload.assetId) {
            console.log('[SCORM-TRACK] detected different resource; closing previous before opening new', {
              prevAssetId: openScormResourceRef.current.assetId,
              nextAssetId: payload.assetId,
              source
            });
            closeScormResource();
          }

          openScormResourceRef.current = payload;
          lastScormOpenDedupeRef.current = { assetId: payload.assetId, at: now };
          console.log('[SCORM-TRACK] sending open tracking (detected url)', {
            assetId: payload.assetId,
            assetSubTypeName: payload.assetSubTypeName,
            source,
            href
          });
          saveScormAssetTracking({ ...payload, type: 1 });
        } catch {
          console.warn('[SCORM-TRACK] error in detected-url handler', { source });
        }
      };

      const attachToWindow = (win: any, doc: Document, label: string) => {
        if (!win || !doc) return;
        if (attachedWindows.has(win)) return;
        attachedWindows.add(win);

        console.log('[SCORM-TRACK] attachToWindow', { label, url: (() => { try { return doc.URL; } catch { return ''; } })() });

        const baseUrl = (() => {
          try {
            return doc.URL || win.location?.href;
          } catch {
            return window.location.href;
          }
        })();

        const mediaCloseHandlers: Array<() => void> = [];
        const registerMediaCloseSignals = (el: any, tag: string) => {
          try {
            if (!el || typeof el.addEventListener !== 'function') return;
            const handler = (evt: any) => {
              try {
                if (!openScormResourceRef.current) return;
                const currentSrc = (el as any)?.currentSrc || (el as any)?.src;
                const t = (evt?.type || '').toString();
                if (t === 'pause') {
                  const ct = Number((el as any)?.currentTime || 0);
                  const duration = Number((el as any)?.duration || 0);
                  const srcCleared = !currentSrc;
                  const resetLike = ct === 0 && (!duration || duration > 0);
                  if (!srcCleared && !resetLike) {
                    return;
                  }
                }
                console.log('[SCORM-TRACK] media close signal detected; closing resource', { tag, type: t, currentSrc, label });
                closeScormResource();
              } catch {
              }
            };
            el.addEventListener('ended', handler);
            el.addEventListener('emptied', handler);
            el.addEventListener('abort', handler);
            el.addEventListener('error', handler);
            el.addEventListener('pause', handler);
            mediaCloseHandlers.push(() => {
              try {
                el.removeEventListener('ended', handler);
                el.removeEventListener('emptied', handler);
                el.removeEventListener('abort', handler);
                el.removeEventListener('error', handler);
                el.removeEventListener('pause', handler);
              } catch {
              }
            });
          } catch {
          }
        };

        const instrumentationKey = '__igniteScormTrackInstrumented__';
        if (!win[instrumentationKey]) {
          win[instrumentationKey] = true;

          try {
            const originalFetch = win.fetch?.bind(win);
            if (typeof originalFetch === 'function') {
              win.fetch = (input: any, init?: any) => {
                try {
                  const url = typeof input === 'string' ? input : input?.url;
                  if (url) {
                    console.log('[SCORM-TRACK] iframe fetch detected', { url, label });
                    handleDetectedResourceUrl(String(url), 'fetch', baseUrl);
                  }
                } catch {
                }
                return originalFetch(input, init);
              };
            }
          } catch {
          }

          try {
            const XHR = win.XMLHttpRequest;
            if (XHR && XHR.prototype) {
              const origOpen = XHR.prototype.open;
              const origSend = XHR.prototype.send;
              XHR.prototype.open = function (...args: any[]) {
                try {
                  (this as any).__igniteTrackUrl = args?.[1];
                } catch {
                }
                return origOpen.apply(this, args as any);
              };
              XHR.prototype.send = function (...args: any[]) {
                try {
                  const url = (this as any).__igniteTrackUrl;
                  if (url) {
                    console.log('[SCORM-TRACK] iframe XHR detected', { url, label });
                    handleDetectedResourceUrl(String(url), 'xhr', baseUrl);
                  }
                } catch {
                }
                return origSend.apply(this, args as any);
              };
            }
          } catch {
          }

          try {
            const origOpenWin = win.open?.bind(win);
            if (typeof origOpenWin === 'function') {
              win.open = (url: any, target?: any, features?: any) => {
                try {
                  if (url) {
                    console.log('[SCORM-TRACK] iframe window.open detected', { url, label });
                    handleDetectedResourceUrl(String(url), 'window.open', baseUrl);
                  }
                } catch {
                }
                return origOpenWin(url, target, features);
              };
            }
          } catch {
          }

          try {
            const MediaProto = win.HTMLMediaElement?.prototype;
            if (MediaProto) {
              const srcDesc = Object.getOwnPropertyDescriptor(MediaProto, 'src');
              if (srcDesc?.set && srcDesc?.get) {
                Object.defineProperty(MediaProto, 'src', {
                  configurable: true,
                  enumerable: true,
                  get: srcDesc.get,
                  set: function (value: any) {
                    try {
                      if (value) {
                        console.log('[SCORM-TRACK] media.src set detected', { value, label });
                        handleDetectedResourceUrl(String(value), 'media.src', baseUrl);
                      }
                    } catch {
                    }
                    return srcDesc.set!.call(this, value);
                  }
                });
              }

              const origSetAttr = MediaProto.setAttribute;
              if (typeof origSetAttr === 'function') {
                MediaProto.setAttribute = function (name: any, value: any) {
                  try {
                    if (String(name).toLowerCase() === 'src' && value) {
                      console.log('[SCORM-TRACK] media setAttribute(src) detected', { value, label });
                      handleDetectedResourceUrl(String(value), 'media.setAttribute', baseUrl);
                    }
                  } catch {
                  }
                  return origSetAttr.call(this, name, value);
                };
              }

              const origPlay = MediaProto.play;
              if (typeof origPlay === 'function') {
                MediaProto.play = function (...args: any[]) {
                  try {
                    const src = (this as any)?.currentSrc || (this as any)?.src;
                    if (src) {
                      console.log('[SCORM-TRACK] media.play detected', { src, label });
                      handleDetectedResourceUrl(String(src), 'media.play', baseUrl);
                    }
                  } catch {
                  }
                  return origPlay.apply(this, args as any);
                };
              }
            }
          } catch {
          }
        }

        // Hash change detection - SCORM may use hash navigation to close resources
        const onHashChange = () => {
          if (openScormResourceRef.current) {
            console.log('[SCORM-TRACK] hashchange detected while resource open; closing resource', { hash: (() => { try { return win.location.hash; } catch { return ''; } })(), label });
            closeScormResource();
          }
        };
        try {
          win.addEventListener('hashchange', onHashChange);
          cleanups.push(() => {
            try {
              win.removeEventListener('hashchange', onHashChange);
            } catch {
            }
          });
        } catch {
        }

        const onPopState = () => {
          if (openScormResourceRef.current) {
            console.log('[SCORM-TRACK] popstate detected while resource open; closing resource', { label });
            closeScormResource();
          }
        };
        try {
          win.addEventListener('popstate', onPopState);
          cleanups.push(() => {
            try {
              win.removeEventListener('popstate', onPopState);
            } catch {
            }
          });
        } catch {
        }

        // MutationObserver per document
        let mo: MutationObserver | null = null;
        try {
          mo = new MutationObserver((mutations) => {
            for (const mut of mutations) {
              if (mut.type === 'childList' && mut.addedNodes.length) {
                for (let i = 0; i < mut.addedNodes.length; i++) {
                  const node = mut.addedNodes[i] as HTMLElement;
                  if (!node || !node.tagName) continue;

                  // Recurse into newly added iframes
                  if (node.tagName.toLowerCase() === 'iframe') {
                    try {
                      const inner = node as any as HTMLIFrameElement;
                      const innerDoc = inner.contentDocument;
                      const innerWin = inner.contentWindow;
                      if (innerDoc && innerWin) {
                        attachToWindow(innerWin, innerDoc, `${label}::nested-iframe`);
                      }
                    } catch {
                    }
                  }

                  const collectSrcs = (root: any) => {
                    try {
                      const out: string[] = [];
                      const add = (v: any) => {
                        if (v && typeof v === 'string') out.push(v);
                      };
                      add(root?.src);
                      add(root?.currentSrc);
                      add(root?.data);
                      try {
                        const sources = root?.querySelectorAll ? root.querySelectorAll('source') : [];
                        sources?.forEach?.((s: any) => add(s?.src));
                      } catch {
                      }
                      return out.filter(Boolean);
                    } catch {
                      return [];
                    }
                  };

                  const tag = node.tagName.toLowerCase();
                  if (tag === 'video' || tag === 'audio' || tag === 'embed' || tag === 'object' || tag === 'source') {
                    const srcs = collectSrcs(node);
                    srcs.forEach((src) => {
                      handleDetectedResourceUrl(src, `dom-added-${tag}`, baseUrl);
                    });
                    if (tag === 'video' || tag === 'audio') {
                      registerMediaCloseSignals(node, tag);
                    }
                  } else {
                    try {
                      const nested = (node as any).querySelectorAll?.('video, audio, source, embed, object, iframe');
                      nested?.forEach?.((el: any) => {
                        const t = (el?.tagName || '').toString().toLowerCase();
                        if (t === 'iframe') {
                          try {
                            const inner = el as any as HTMLIFrameElement;
                            const innerDoc = inner.contentDocument;
                            const innerWin = inner.contentWindow;
                            if (innerDoc && innerWin) {
                              attachToWindow(innerWin, innerDoc, `${label}::nested-iframe`);
                            }
                          } catch {
                          }
                          return;
                        }

                        const srcs = collectSrcs(el);
                        srcs.forEach((src: string) => {
                          handleDetectedResourceUrl(src, `dom-added-nested-${t}`, baseUrl);
                        });
                        if (t === 'video' || t === 'audio') {
                          registerMediaCloseSignals(el, t);
                        }
                      });
                    } catch {
                    }
                  }
                }
              }

              if (mut.type === 'childList' && mut.removedNodes.length) {
                if (!openScormResourceRef.current) continue;
                for (let i = 0; i < mut.removedNodes.length; i++) {
                  const node = mut.removedNodes[i] as HTMLElement;
                  if (!node || !node.tagName) continue;
                  const tag = node.tagName.toLowerCase();
                  const isEmbed =
                    tag === 'embed' ||
                    tag === 'object' ||
                    tag === 'iframe' ||
                    tag === 'video' ||
                    tag === 'audio' ||
                    (tag === 'div' && ((node.id || '').toLowerCase().includes('viewer') ||
                                       (node.id || '').toLowerCase().includes('pdf') ||
                                       (node.id || '').toLowerCase().includes('resource') ||
                                       (node.id || '').toLowerCase().includes('video') ||
                                       (node.id || '').toLowerCase().includes('animation') ||
                                       (node.className || '').toString().toLowerCase().includes('viewer') ||
                                       (node.className || '').toString().toLowerCase().includes('pdf') ||
                                       (node.className || '').toString().toLowerCase().includes('resource') ||
                                       (node.className || '').toString().toLowerCase().includes('video') ||
                                       (node.className || '').toString().toLowerCase().includes('animation')));
                  if (isEmbed) {
                    console.log('[SCORM-TRACK] resource embed removed from DOM; closing resource', { tag, label });
                    closeScormResource();
                    return;
                  }
                }
              }
            }
          });
          mo.observe(doc.body || doc, { childList: true, subtree: true });
          cleanups.push(() => {
            try {
              mo?.disconnect();
            } catch {
            }
            try {
              mediaCloseHandlers.forEach((fn) => fn());
            } catch {
            }
          });
        } catch {
        }

        const onClickCapture = async (evt: MouseEvent) => {
        try {
          const target = evt.target as HTMLElement | null;
          if (!target) {
            // console.log('[SCORM-TRACK] click without target');
            return;
          }

          // Heuristic close detection: many SCORM overlays use div/buttons for close/back.
          // If we have an open resource and the user clicks a likely close control, fire Type=2.
          if (openScormResourceRef.current) {
            const looksLikeCloseFromEl = (el: HTMLElement | null) => {
              if (!el) return false;
              const id = ((el as any)?.id || '').toString().toLowerCase();
              const cls = ((el as any)?.className || '').toString().toLowerCase();
              const txt = ((el as any)?.textContent || '').toString().trim().toLowerCase();
              const aria = (el.getAttribute?.('aria-label') || '').toString().trim().toLowerCase();
              const title = (el.getAttribute?.('title') || '').toString().trim().toLowerCase();
              const dataAction = (el.getAttribute?.('data-action') || '').toString().trim().toLowerCase();
              const role = (el.getAttribute?.('role') || '').toString().trim().toLowerCase();
              const tag = (el as any)?.tagName?.toString?.().toLowerCase?.() || '';

              const anyText = `${id} ${cls} ${txt} ${aria} ${title} ${dataAction}`;
              const keywordMatch =
                anyText.includes('close') ||
                anyText.includes('back') ||
                anyText.includes('cancel') ||
                anyText.includes('return') ||
                anyText.includes('done') ||
                anyText.includes('exit') ||
                anyText.includes('dismiss');

              // Icon-only buttons (X) often have no text but contain an SVG.
              const isIconButton = tag === 'button' || role === 'button';
              const hasSvg = !!(el.querySelector?.('svg, path'));
              const smallText = txt === '×' || txt === '✕' || txt === 'x';
              const iconClose = isIconButton && hasSvg && (aria.includes('close') || title.includes('close') || cls.includes('close'));

              return keywordMatch || smallText || iconClose;
            };

            let closeEl: HTMLElement | null = target;
            let matched = looksLikeCloseFromEl(closeEl);
            let hops = 0;
            while (!matched && closeEl && hops < 6) {
              closeEl = closeEl.parentElement;
              matched = looksLikeCloseFromEl(closeEl);
              hops++;
            }

            if (matched) {
              console.log('[SCORM-TRACK] likely close/back click detected; closing resource', {
                targetTag: (target as any)?.tagName,
                targetId: (target as any)?.id,
                targetClass: (target as any)?.className,
                matchedTag: (closeEl as any)?.tagName,
                matchedId: (closeEl as any)?.id,
                matchedClass: (closeEl as any)?.className
              });
              closeScormResource();
            }
          }

          const anchor = target.closest('a') as HTMLAnchorElement | null;

             
          // Check if any clicked element has "close" in tag name, id, or className
          const tagName = (target as any)?.tagName?.toLowerCase() || '';
          const elementId = (target as any)?.id?.toLowerCase() || '';
          const elementClassName = (target as any)?.className?.toLowerCase() || '';
          
          // Enhanced detection: Handle empty className and specific IMG tags
          const isCloseElement = (
            tagName.includes('close') ||
            elementId.includes('close') ||
            elementClassName.includes('close') ||
            (tagName === 'img' && (elementId === '' || elementId.includes('closebttn') || elementClassName.includes('closebttn'))) ||
            (elementId === 'SPopupYes') ||
            elementClassName.includes('closebttn')
          );
          
          if (isCloseElement) {
            console.log('[SCORM-TRACK] close element detected, resetting PDF/video states', {
              tag: (target as any)?.tagName,
              id: (target as any)?.id,
              className: (target as any)?.className
            });
            
            // Reset PDF/video states immediately
            setIsPdfOrVideoLoaded(false);
            setIsPdfVideoContextActive(false);
            
            return;
          }
          if (!anchor) {
            console.log('[SCORM-TRACK] click target is not inside <a>', {
              tag: (target as any)?.tagName,
              id: (target as any)?.id,
              className: (target as any)?.className
            });
            return;
          }

          const href = anchor?.href || '';
          console.log('[SCORM-TRACK] anchor click detected', {
            href,
            text: (anchor?.textContent || '').trim()
          });

          if (!href || !isProbablyResourceUrl(href)) {
            console.log('[SCORM-TRACK] href is not considered a resource url - skipping', { href });
            return;
          }

          const titleRaw = (anchor?.textContent || '').trim();
          const assetName = titleRaw || href;
          const chapterId = sessionStorage.getItem('chapterId') || '';
          const assetId = hashToPositiveInt(`${chapterId}_${href}`);

          const userId = sessionStorage.getItem('userID') || '';
          const token = sessionStorage.getItem('authToken') || '';
          if (!userId || !token) {
            console.warn('[SCORM-TRACK] missing auth; cannot track', {
              hasUserId: !!userId,
              hasToken: !!token
            });
            return;
          }

          console.log('[SCORM-TRACK] auth ok', { userId });

          const { organizationId, organizationName } = await getUserOrgInfoService({ userId, token });
          const { classId, className, subjectId, subjectName } = getClassSubjectInfo();
          if (!organizationId || !classId || !subjectId) {
            console.warn('[SCORM-TRACK] missing org/class/subject; cannot track', {
              organizationId,
              classId,
              subjectId
            });
            return;
          }

          console.log('[SCORM-TRACK] context ok', {
            organizationId,
            classId,
            subjectId
          });

          const payload = {
            assetId,
            assetName,
            classId,
            className,
            subjectId,
            subjectName,
            organizationId,
            organizationName,
            assetSubTypeName: 'ScormResource'
          };

          if (openScormResourceRef.current && openScormResourceRef.current.assetId !== payload.assetId) {
            console.log('[SCORM-TRACK] different resource clicked; closing previous before opening new', {
              prevAssetId: openScormResourceRef.current.assetId,
              nextAssetId: payload.assetId
            });
            closeScormResource();
          }

          openScormResourceRef.current = payload;
          console.log('[SCORM-TRACK] sending open tracking', {
            assetId: payload.assetId,
            assetName: payload.assetName,
            assetSubTypeName: payload.assetSubTypeName
          });
          saveScormAssetTracking({ ...payload, type: 1 });
        } catch {
          console.warn('[SCORM-TRACK] error in click handler');
        }
      };

        doc.addEventListener('click', onClickCapture, true);
        cleanups.push(() => {
          try {
            doc.removeEventListener('click', onClickCapture, true);
          } catch {
          }
        });
      };

      // Attach to root iframe and any nested iframes we can access
      try {
        const rootDoc = (rootIframe as HTMLIFrameElement).contentDocument;
        const rootWin = (rootIframe as HTMLIFrameElement).contentWindow as any;
        if (rootDoc && rootWin) {
          attachToWindow(rootWin, rootDoc, 'root');
        }
      } catch {
      }

      cleanup = () => {
        cleanups.forEach((fn) => {
          try {
            fn();
          } catch {
          }
        });
      };
    };

    const poll = window.setInterval(() => {
      if (disposed) {
        return;
      }
      attach();
      if (cleanup) {
        console.log('[SCORM-TRACK] attach successful, stopping poll');
        window.clearInterval(poll);
      }
    }, 500);

    return () => {
      disposed = true;
      window.clearInterval(poll);
      cleanup?.();
      console.log('[SCORM-TRACK] effect cleanup');
    };
  }, [getClassSubjectInfo, getUserOrgInfoService, hashToPositiveInt, saveScormAssetTracking, closeScormResource]);
  const [selectedResourceType, setSelectedResourceType] = useState<string>(() => {
    return sessionStorage.getItem('selectedResourceType') || '0'; // Default to '0' (All)
  });
  const [isLoadingResources, setIsLoadingResources] = useState(true);
  // const [selectedClass, setSelectedClass] = useState<string>("6");
    const [worksheetSearch, setWorksheetSearch] = useState("");
  const [answerKeySearch, setAnswerKeySearch] = useState("");
  const [lessonPlanSearch, setLessonPlanSearch] = useState("");
  const [showEbookIframe, setShowEbookIframe] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [assessmentSearch, setAssessmentSearch] = useState("");
  const [internalIsFullscreen, setInternalIsFullscreen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [chapterResources, setChapterResources] = useState<any[]>([]);
  const latestResourcesRequestIdRef = useRef(0);
  const latestChapterDataRequestIdRef = useRef(0);
  const [currentPageBeforeFullscreen, setCurrentPageBeforeFullscreen] = useState(1);
  const [fullscreenEbookPath, setFullscreenEbookPath] = useState('');
  const [isNavigatingBack, setIsNavigatingBack] = useState(false);
  const [currentChapterId, setCurrentChapterId] = useState<string | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  useEffect(() => {
    const updateIsMobileViewport = () => {
      setIsMobileViewport(window.innerWidth < 900);
    };

    updateIsMobileViewport();
    window.addEventListener('resize', updateIsMobileViewport);

    return () => {
      window.removeEventListener('resize', updateIsMobileViewport);
    };
  }, []);

  // Detect video playing or PDF displayed in iframe
  useEffect(() => {
    const checkForContent = () => {
      const iframes = document.querySelectorAll('iframe');
      let shouldHideButton = false;
      
      iframes.forEach(iframe => {
        try {
          const iframeDoc = iframe.contentDocument;
          if (iframeDoc) {
            // Check for playing videos
            const videos = iframeDoc.querySelectorAll('video');
            videos.forEach(video => {
              if (!video.paused && !video.ended) {
                shouldHideButton = true;
              }
            });
            
            // Check for PDF content (embed, object with PDF, or canvas from PDF.js)
            const pdfElements = iframeDoc.querySelectorAll('embed[type="application/pdf"], object[type="application/pdf"], canvas[id*="canvas"]');
            if (pdfElements.length > 0) {
              shouldHideButton = true;
            }
            
            // Also check for PDF-related URLs or content
            const bodyText = iframeDoc.body?.textContent || '';
            const iframeSrc = iframe.src.toLowerCase();
            const docUrl = iframeDoc.URL?.toLowerCase() || '';
            
            // More comprehensive PDF detection
            if (bodyText.toLowerCase().includes('pdf') || 
                iframeSrc.includes('.pdf') ||
                docUrl.includes('.pdf') ||
                iframeSrc.includes('pdfjs') ||
                docUrl.includes('pdfjs') ||
                bodyText.toLowerCase().includes('pdf viewer') ||
                bodyText.toLowerCase().includes('pdf document')) {
              shouldHideButton = true;
            }
          }
        } catch (e) {
          // Cross-origin iframe, check src for PDF
          if (iframe.src.toLowerCase().includes('.pdf')) {
            shouldHideButton = true;
          }
        }
      });
      
      setIsVideoPlaying(shouldHideButton);
    };

    // Check immediately
    checkForContent();
    
    // Set up interval to check periodically
    const interval = setInterval(checkForContent, 1000);
    
    return () => {
      clearInterval(interval);
    };
  }, []);

  const isMobileStudyPanelOpen =
    isMobileViewport && (showResources || showAssessments || showLessonPlans);

  const isMobileStudyPanelOpenRef = useRef(false);
  const showResourcesRef = useRef(false);
  const showAssessmentsRef = useRef(false);
  const showLessonPlansRef = useRef(false);
  const mobilePreventScrollRef = useRef<EventListener | null>(null);
  const didInitTeacherToolsTrackingRef = useRef(false);
  const prevShowAssessmentsRef = useRef<boolean>(!!showAssessments);

  useEffect(() => {
    isMobileStudyPanelOpenRef.current = isMobileStudyPanelOpen;
    showResourcesRef.current = !!showResources;
    showAssessmentsRef.current = !!showAssessments;
    showLessonPlansRef.current = !!showLessonPlans;
  }, [isMobileStudyPanelOpen, showResources, showAssessments, showLessonPlans]);

  const mobileStudyPanelTop = isHeaderVisible
    ? 'calc(var(--app-header-height, 80px) + env(safe-area-inset-top))'
    : 'env(safe-area-inset-top)';

  const mobileStudyPanelHeight = isHeaderVisible
    ? 'calc(100vh - (var(--app-header-height, 80px) + env(safe-area-inset-top)))'
    : 'calc(100vh - env(safe-area-inset-top))';

  useEffect(() => {
    if (!isMobileStudyPanelOpen) return;

    const scrollY = window.scrollY;
    const previousBodyOverflow = document.body.style.overflow;
    const previousBodyPosition = document.body.style.position;
    const previousBodyWidth = document.body.style.width;
    const previousBodyTop = document.body.style.top;
    const previousBodyLeft = document.body.style.left;
    const previousBodyRight = document.body.style.right;
    const previousBodyHeight = document.body.style.height;
    const previousBodyTouchAction = document.body.style.touchAction;
    const previousBodyOverscrollBehavior = (document.body.style as any).overscrollBehavior;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousHtmlPosition = document.documentElement.style.position;
    const previousHtmlTouchAction = document.documentElement.style.touchAction;
    const previousHtmlHeight = document.documentElement.style.height;
    const previousHtmlOverscrollBehavior = (document.documentElement.style as any).overscrollBehavior;

    const preventScroll = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.closest('.study-panel-scroll') ||
          target.closest('[data-radix-select-content]') ||
          target.closest('[data-radix-popover-content]') ||
          target.closest('[data-radix-dialog-content]') ||
          target.closest('[data-radix-popper-content-wrapper]'))
      ) {
        (e as any).stopPropagation?.();
        return;
      }
      e.preventDefault();
    };

    mobilePreventScrollRef.current = preventScroll as unknown as EventListener;

    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.height = '100%';
    (document.body.style as any).overscrollBehavior = 'none';

    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.position = 'fixed';
    document.documentElement.style.height = '100%';
    (document.documentElement.style as any).overscrollBehavior = 'none';

    document.addEventListener('touchmove', preventScroll, { passive: false });
    document.addEventListener('wheel', preventScroll, { passive: false });

    return () => {
      // Always fully unlock to avoid restoring stale locked styles (can break dropdown scrolling on Android).
      forceUnlockBodyScroll();

      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.height = '';
      document.body.style.touchAction = '';
      (document.body.style as any).overscrollBehavior = '';

      document.documentElement.style.overflow = '';
      document.documentElement.style.position = '';
      document.documentElement.style.touchAction = '';
      document.documentElement.style.height = '';
      (document.documentElement.style as any).overscrollBehavior = '';

      document.removeEventListener('touchmove', preventScroll as EventListener);
      document.removeEventListener('wheel', preventScroll as EventListener);

      if (mobilePreventScrollRef.current === (preventScroll as unknown as EventListener)) {
        mobilePreventScrollRef.current = null;
      }

      window.scrollTo(0, scrollY);
    };
  }, [isMobileStudyPanelOpen]);

  const handleCloseMobileStudyPanels = () => {
    if (showResources) onToggleResources?.();
    if (showAssessments) onToggleAssessments?.();
    if (showLessonPlans) onToggleLessonPlans?.();
  };

  useEffect(() => {
    if (!isMobileStudyPanelOpen) return;
    // Ensure Android back closes the panel first (without leaving the page).
    window.history.pushState({ mobileStudyPanel: true }, '', window.location.href);
  }, [isMobileStudyPanelOpen]);
  useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const urlChapterId = urlParams.get('chapterId');
  const storedChapterId = sessionStorage.getItem('chapterId');
  const initialChapterId = urlChapterId || storedChapterId;
  
  if (initialChapterId) {
    console.log("Setting initial chapter ID:", initialChapterId);
    setCurrentChapterId(initialChapterId);
    // Fetch resources for the initial chapter
    fetchChapterResources(initialChapterId);
  }
}, []);
useEffect(() => {
  const handleBackButton = () => {
    if (!isMobileStudyPanelOpenRef.current) return;

    // Close panels using latest open flags (avoid stale closure).
    if (showResourcesRef.current) onToggleResources?.();
    if (showAssessmentsRef.current) onToggleAssessments?.();
    if (showLessonPlansRef.current) onToggleLessonPlans?.();

    // Fully release any scroll-lock styles.
    forceUnlockBodyScroll();

    // Ensure the global preventDefault listeners are removed immediately (not waiting for effect cleanup).
    if (mobilePreventScrollRef.current) {
      document.removeEventListener('touchmove', mobilePreventScrollRef.current);
      document.removeEventListener('wheel', mobilePreventScrollRef.current);
      mobilePreventScrollRef.current = null;
    }

    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.width = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.height = '';
    document.body.style.touchAction = '';
    (document.body.style as any).overscrollBehavior = '';

    document.documentElement.style.overflow = '';
    document.documentElement.style.position = '';
    document.documentElement.style.touchAction = '';
    document.documentElement.style.height = '';
    (document.documentElement.style as any).overscrollBehavior = '';

    // Keep the user on this page; back press should only close the panel.
    window.history.pushState(null, '', window.location.href);
  };

  window.addEventListener('popstate', handleBackButton);
  return () => {
    window.removeEventListener('popstate', handleBackButton);
  };
}, [onToggleResources, onToggleAssessments, onToggleLessonPlans]);
// Add this state initialization with other state declarations
const [internalSelectedType, setInternalSelectedType] = useState<string>(() => {
  return selectedType || sessionStorage.getItem('selectedAssessmentType') || '1';
});

// Add this effect with other effects, after the state declarations
useEffect(() => {
  if (selectedType && selectedType !== internalSelectedType) {
    setInternalSelectedType(selectedType);
  }
}, [selectedType]);
  // Helper function to get dynamic fallback path
  const getDynamicFallbackPath = (): string => {
    // Only try to get ebookPath from session storage
    const storedEbookPath = sessionStorage.getItem("currentEbookPath");
    if (storedEbookPath) {
      console.log("Using ebookPath from session storage:", storedEbookPath);
      return storedEbookPath;
    }
    
    // If no stored ebookPath, return empty string
    console.log("No ebookPath found in session storage");
    return "";
  };

  // Helper function to get the correct PDF path (prioritize ebookPath from server)
  const getPdfPath = (): string => {
    // Log the current state for debugging
    console.log('getPdfPath called with:', { 
      ebookPath, 
      isFullscreen, 
      fullscreenEbookPath,
      selectedChapter
    });

    // If ebookPath prop is valid server URL, use it (this allows chapter changes in fullscreen)
    if (ebookPath && (ebookPath.startsWith('http') || ebookPath.startsWith('/'))) {
      console.log("Using ebookPath from props:", ebookPath);
      // Update fullscreen ebookPath when chapter changes in fullscreen
      if (isFullscreen && ebookPath !== fullscreenEbookPath) {
        console.log("Updating fullscreenEbookPath to:", ebookPath);
        setFullscreenEbookPath(ebookPath);
      }
      return ebookPath;
    }
    
    // If in fullscreen mode and no valid ebookPath prop, use the stored ebookPath
    if (isFullscreen && fullscreenEbookPath) {
      console.log("Using stored ebookPath for fullscreen:", fullscreenEbookPath);
      return fullscreenEbookPath;
    }

    // Otherwise, use dynamic fallback (which tries session storage first)
    const fallbackPath = getDynamicFallbackPath();
    console.log("Using fallback path:", fallbackPath);
    return fallbackPath;
  };
  
  const toggleFullscreen = () => {
    const newFullscreenState = !isFullscreen;
  
    if (!isFullscreen) {
      // Store current page and ebookPath before entering fullscreen
      setCurrentPageBeforeFullscreen(currentPage);
      setFullscreenEbookPath(getPdfPath());
      console.log("Storing current page before fullscreen:", currentPage);
      console.log("Storing current ebookPath before fullscreen:", getPdfPath());
        if (showResources && onToggleResources) onToggleResources();
    if (showAssessments && onToggleAssessments) onToggleAssessments();
    if (showLessonPlans && onToggleLessonPlans) onToggleLessonPlans();
    } else {
      // When exiting fullscreen, keep the current page (don't restore the old page)
      console.log("Exiting fullscreen, keeping current page:", currentPage);
      // Clear the stored ebookPath after a delay to allow effects to skip properly
      setTimeout(() => {
      setFullscreenEbookPath('');
        // console.log("Cleared fullscreenEbookPath after delay");
      }, 1000);
    }
    
    setInternalIsFullscreen(newFullscreenState);
    console.log("BookReader: toggleFullscreen - changing state from", isFullscreen, "to", newFullscreenState);
    
    if (onFullscreenChange) {
      console.log("BookReader: Calling onFullscreenChange with:", newFullscreenState);
      onFullscreenChange(newFullscreenState);
    }
  };

  // Handle page changes from PDFViewer
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    
    // Update stored page when in fullscreen to preserve current page when exiting
    if (internalIsFullscreen) {
      setCurrentPageBeforeFullscreen(page);
      console.log("Updated current page in fullscreen:", page);
    }
  };

  // Add ESC key listener to exit fullscreen
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && internalIsFullscreen) {
        // console.log("ESC key pressed, exiting fullscreen");
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [internalIsFullscreen]);

  // Fetch chapter resources when showResources becomes true
  useEffect(() => {
    if (showResources) {
      sessionStorage.setItem('selectedAssessmentType', '1'); // Learning Resources
      setIsLoadingResources(true);
      setChapterResources([]);
      fetchCurrentChapterData();
    }
  }, [showResources]);

  // Update type when showAssessments becomes true
  useEffect(() => {
    const prev = prevShowAssessmentsRef.current;
    prevShowAssessmentsRef.current = !!showAssessments;

    if (!didInitTeacherToolsTrackingRef.current) {
      didInitTeacherToolsTrackingRef.current = true;
    } else {
      try {
        if (!prev && showAssessments) {
          // Tabs uses defaultValue="worksheets"; onValueChange won't fire on first open.
          // Track the default tab so its EndTime can be updated when the panel closes.
          (window as any).trackTeacherAssessmentTabChange?.('worksheets');
        } else if (prev && !showAssessments) {
          (window as any).trackTeacherReturnToEbookView?.();
        }
      } catch {
        // ignore
      }
    }

    if (showAssessments) {
      sessionStorage.setItem('selectedAssessmentType', '2'); // Assessments
      setIsLoadingResources(true);
      setChapterResources([]);
      fetchCurrentChapterData();
    }
  }, [showAssessments]);

  // Update type when showLessonPlans becomes true
  useEffect(() => {
    if (showLessonPlans) {
      sessionStorage.setItem('selectedAssessmentType', '3'); // Lesson Plans
      setIsLoadingResources(true);
      setChapterResources([]);
      fetchCurrentChapterData();
    }
  }, [showLessonPlans]);

  const fetchCurrentChapterData = async () => {
    const requestId = ++latestChapterDataRequestIdRef.current;
    setIsLoadingResources(true);
    try {
      // Get the latest values right before making the API call
      const userId = sessionStorage.getItem("userID");
      const planClassId = sessionStorage.getItem("planClassId");
      const token = sessionStorage.getItem("authToken");
      // Resolve the intended chapterId from the dropdown selection (authoritative).
      // This prevents toggling teacher tools from reverting to an older chapterId.
      const resolvedChapterId = resolveActualChapterIdFromSelection(sessionStorage.getItem("chapterSelection"));

      if (resolvedChapterId) {
        setCurrentChapterId(resolvedChapterId);
        sessionStorage.setItem("chapterId", resolvedChapterId);
      }

      // Use let to allow updating the chapterId if needed
      let currentChapterId = resolvedChapterId || sessionStorage.getItem("chapterId");
      // Get the latest selectedChapter from session storage instead of prop
      const latestSelectedChapter = sessionStorage.getItem("chapterSelection") || selectedChapter;

      console.log("Fetching current chapter data:", { 
        userId, 
        planClassId, 
        currentChapterId,
        hasToken: !!token, 
        selectedChapter: latestSelectedChapter, 
        ebookPath 
      });

      if (!userId || !token) {
        toast.error("Authentication required. Please log in again.");
        setIsLoadingResources(false);
        return;
      }

      // First call the chapters API to get current chapter info
      if (!currentChapterId) {
        throw new Error("No chapter ID found in session storage");
      }

      const chaptersData = await fetchChaptersForClassSubjectService({
        userId,
        planClassId: planClassId || '',
        chapterId: currentChapterId,
        token
      });
      console.log("Chapters API Response:", chaptersData);

      if (requestId !== latestChapterDataRequestIdRef.current) {
        return;
      }
      
      // Store the chapterId from the API response in sessionStorage
      if (chaptersData?.chapterID) {
        const apiChapterId = chaptersData.chapterID.toString();
        console.log("Storing chapterId from API response in sessionStorage:", apiChapterId);
        console.log("Previous chapterId in sessionStorage:", sessionStorage.getItem("chapterId"));

        // Only allow API to set chapterId if we don't already have a resolved selection,
        // or if it matches the resolved selection.
        if (!resolvedChapterId || resolvedChapterId === apiChapterId) {
          sessionStorage.setItem("chapterId", apiChapterId);
          setCurrentChapterId(apiChapterId);

          const storedChapterId = sessionStorage.getItem("chapterId");
          console.log("Verified chapterId in sessionStorage after setting:", storedChapterId);

          currentChapterId = apiChapterId;
          console.log("This chapterId will be used in fetchChapterResources");
        } else {
          console.warn(
            "BookReader: Ignoring chapters API chapterID because it does not match current selection",
            { resolvedChapterId, apiChapterId }
          );
        }
      }

      // Store all chapters data in session storage for future use
      if (Array.isArray(chaptersData)) {
        sessionStorage.setItem("allChaptersData", JSON.stringify(chaptersData));
      } else if (chaptersData.chapters && Array.isArray(chaptersData.chapters)) {
        sessionStorage.setItem("allChaptersData", JSON.stringify(chaptersData.chapters));
      }

      // Get the chapters array from the same source as dropdown (chaptersForReader)
      let chaptersArray = [];
      const chaptersForReaderData = sessionStorage.getItem("chaptersForReader");
      if (chaptersForReaderData) {
        try {
          chaptersArray = JSON.parse(chaptersForReaderData);
        } catch (error) {
          console.error("Error parsing chaptersForReader:", error);
          // Fallback to API data
          if (Array.isArray(chaptersData)) {
            chaptersArray = chaptersData;
          } else if (chaptersData.chapters && Array.isArray(chaptersData.chapters)) {
            chaptersArray = chaptersData.chapters;
          }
        }
      } else {
        // Fallback to API data
        if (Array.isArray(chaptersData)) {
          chaptersArray = chaptersData;
        } else if (chaptersData.chapters && Array.isArray(chaptersData.chapters)) {
          chaptersArray = chaptersData.chapters;
        }
      }

      // Find the current chapter based on selectedChapter, URL params, or ebookPath
      let currentChapter = null;
      
      // First, try to get chapter name from session storage
      const sessionChapterName = sessionStorage.getItem('selectedChapter');
      const sessionEbookPath = sessionStorage.getItem('selectedEbookPath');
      
      console.log("Chapter matching debug:", {
        selectedChapter: latestSelectedChapter,
        sessionChapterName,
        sessionEbookPath,
        chaptersArrayLength: chaptersArray.length,
        availableChapters: chaptersArray.map(ch => ({ chapterName: ch.chapterName, chapterID: ch.chapterID }))
      });
      
      if (latestSelectedChapter) {
        // Check if latestSelectedChapter is a number (dropdown index)
        const selectedChapterIndex = parseInt(latestSelectedChapter);
        if (!isNaN(selectedChapterIndex) && selectedChapterIndex > 0) {
          // It's a dropdown index (1-based), convert to 0-based array index
          currentChapter = chaptersArray[selectedChapterIndex - 1];
          console.log("Trying to find chapter by dropdown index:", latestSelectedChapter, "Found:", currentChapter?.chapterName, "at array index:", selectedChapterIndex - 1);
        } else {
          // Try to find by chapter name
          currentChapter = chaptersArray.find((chapter: any) => 
            chapter.chapterName === latestSelectedChapter || 
            chapter.customID?.toString() === latestSelectedChapter
          );
          console.log("Trying to find chapter by selectedChapter:", latestSelectedChapter, "Found:", currentChapter?.chapterName);
        }
      }
      
      // If not found and we have session chapter name, try to find by session chapter name
      if (!currentChapter && sessionChapterName) {
        currentChapter = chaptersArray.find((chapter: any) => 
          chapter.chapterName === sessionChapterName
        );
        console.log("Trying to find chapter by session chapter name:", sessionChapterName, "Found:", currentChapter?.chapterName);
      }
      
      if (!currentChapter && (sessionEbookPath || ebookPath)) {
        // Try to find by ebookPath (prefer session ebookPath)
        const targetEbookPath = sessionEbookPath || ebookPath;
        currentChapter = chaptersArray.find((chapter: any) => 
          chapter.ebookPath === targetEbookPath ||
          chapter.ebookPath?.includes(targetEbookPath) ||
          targetEbookPath.includes(chapter.ebookPath || '')
        );
        console.log("Trying to find chapter by ebookPath:", targetEbookPath, "Found:", currentChapter?.chapterName);
      }
      
      if (!currentChapter) {
        // Fallback to first chapter - but don't update session storage
        currentChapter = chaptersArray[0];
        console.log("Using first chapter as fallback - not updating session storage");
        
        // Don't update session storage when using fallback, just fetch resources
        fetchChapterResources(resolvedChapterId || undefined);
        return;
      }

      if (currentChapter && currentChapter.chapterID) {
        // Always update chapterId in session storage to ensure we're using the correct one
        const currentStoredChapterId = sessionStorage.getItem("chapterId");
        const currentStoredChapterName = sessionStorage.getItem("currentChapterName");
        const currentStoredEbookPath = sessionStorage.getItem("currentEbookPath");
        
        // Update if chapterId, chapterName, or ebookPath has changed
        if (currentStoredChapterId !== currentChapter.chapterID.toString() ||
            currentStoredChapterName !== currentChapter.chapterName || 
            currentStoredEbookPath !== currentChapter.ebookPath) {
          
          // Store all chapter information in session storage
          sessionStorage.setItem("chapterId", currentChapter.chapterID.toString());
          sessionStorage.setItem("currentChapterName", currentChapter.chapterName);
          sessionStorage.setItem("currentEbookPath", currentChapter.ebookPath);
          sessionStorage.setItem("currentClassName", currentChapter.className);
          sessionStorage.setItem("currentSubjectName", currentChapter.subjectName);
          
          console.log("Updated chapter data in session storage:", {
            chapterID: currentChapter.chapterID,
            chapterName: currentChapter.chapterName,
            ebookPath: currentChapter.ebookPath,
            className: currentChapter.className,
            subjectName: currentChapter.subjectName
          });
        } else {
          console.log("Chapter data unchanged, skipping session storage update");
        }
        
        // Now fetch resources with the correct chapterID
        fetchChapterResources(resolvedChapterId || currentChapter.chapterID.toString());
      } else {
        console.error("No valid chapter found in response");
        toast.error("No chapter data available");
        setChapterResources([]);
        setIsLoadingResources(false);
      }
    } catch (error) {
      console.error("Error fetching chapter data:", error);
      setChapterResources([]);
      setIsLoadingResources(false);
    }
  };

  // Fetch chapter resources when component mounts or when selectedType changes
// Handle type changes and ensure chapter ID is properly updated
useEffect(() => {
  if (selectedType && selectedType !== internalSelectedType) {
    console.log("Selected type changed to:", selectedType, "(previous type:", internalSelectedType + ")");
    sessionStorage.setItem('selectedAssessmentType', selectedType);
    
    // Update the internal state
    setInternalSelectedType(selectedType);
    
    // Get the current chapter ID from session storage
    const currentChapterId = sessionStorage.getItem("chapterId");
    console.log("Current chapter ID when type changed:", currentChapterId);
    
    // Only fetch resources if we have a valid chapter ID
    if (currentChapterId) {
      fetchChapterResources(currentChapterId);
    } else {
      console.warn("No chapter ID available when type changed");
      toast.warning("Please select a chapter first");
    }
  }
}, [selectedType]);

useEffect(() => {
  const handleChapterChange = () => {
    // Resolve the correct chapterID from the dropdown selection to avoid races with sessionStorage updates.
    window.setTimeout(() => {
      const resolvedChapterId = resolveActualChapterIdFromSelection(sessionStorage.getItem('chapterSelection'));
      if (resolvedChapterId) {
        setCurrentChapterId(resolvedChapterId);
        sessionStorage.setItem('chapterId', resolvedChapterId);
        fetchChapterResources(resolvedChapterId);
        return;
      }

      // Fallback to whatever is already stored.
      fetchChapterResources(sessionStorage.getItem('chapterId') || undefined);
    }, 0);
  };

  window.addEventListener('chapterChanged', handleChapterChange);
  
  return () => {
    window.removeEventListener('chapterChanged', handleChapterChange);
  };
}, [selectedType, resolveActualChapterIdFromSelection]); // Add selectedType to the dependency array

  useEffect(() => {
    if (!(showResources || showAssessments || showLessonPlans)) {
      return;
    }

    const resolvedChapterId = resolveActualChapterIdFromSelection(chapterSelection);
    if (!resolvedChapterId) {
      return;
    }

    setCurrentChapterId(resolvedChapterId);
    sessionStorage.setItem('chapterId', resolvedChapterId);
    fetchChapterResources(resolvedChapterId);
  }, [chapterSelection, showResources, showAssessments, showLessonPlans, resolveActualChapterIdFromSelection]);

useEffect(() => {
  const handleClearResources = () => {
    console.log("Clearing chapter resources");
    setIsLoadingResources(true);
    setChapterResources([]);
  };
  window.addEventListener('clearResources', handleClearResources);
  return () => {
    window.removeEventListener('clearResources', handleClearResources);
  };
}, []);

  const fetchChapterResourcesWithNewType = async (newResourceType: string) => {
    const requestId = ++latestResourcesRequestIdRef.current;
    setChapterResources([]);
    setIsLoadingResources(true);
    try {
      // Get the current chapter ID from session storage
      const currentChapterId = sessionStorage.getItem("chapterId");
      if (!currentChapterId) {
        console.error("No chapter ID found when changing resource type");
        toast.error("No chapter selected. Please select a chapter first.");
        return;
      }
      // Get the latest values right before making the API call
      const userId = sessionStorage.getItem("userID");
      const planClassId = sessionStorage.getItem("planClassId");
      const token = sessionStorage.getItem("authToken");
      
      // Get chapterId right before the API call to ensure it's the latest
      let chapterId = sessionStorage.getItem("chapterId");
      
      console.log("BookReader API call with new type:", { 
        userId, 
        planClassId, 
        chapterId, 
        newResourceType, 
        type: selectedType || "1",
        hasToken: !!token 
      });
      
      // Debug: Check what's in session storage
      console.log("Session storage contents:", {
        userID: sessionStorage.getItem("userID"),
        planClassId: sessionStorage.getItem("planClassId"),
        chapterId: sessionStorage.getItem("chapterId"),
        authToken: sessionStorage.getItem("authToken") ? "exists" : "missing"
      });

      // If we're missing any required data, try to fetch it
      if (!userId || !token || !planClassId || !chapterId) {
        console.log("Missing required data, fetching current chapter data first...");
        await fetchCurrentChapterData();
        
        // Get a fresh chapterId after fetching current chapter data
        chapterId = sessionStorage.getItem("chapterId");
        
        if (!chapterId) {
          throw new Error("Unable to determine current chapter. Please try again.");
        }
      }

      const currentType = selectedType || "1";

      const data = await fetchChapterResourcesService({
        userId: userId || '',
        planClassId: planClassId || '',
        chapterId: chapterId || '',
        resourceType: newResourceType,
        type: currentType,
        token: token || ''
      });
      console.log("BookReader Chapter Resources API Response with new type:", data);

      if (requestId !== latestResourcesRequestIdRef.current) {
        return;
      }
      
      // Handle the response format - assuming it returns an array of resources
      if (Array.isArray(data)) {
        setChapterResources(data);
      } else if (data.resources && Array.isArray(data.resources)) {
        setChapterResources(data.resources);
      } else {
        setChapterResources([]);
      }
    } catch (error) {
      console.error("Error fetching chapter resources with new type:", error);
      if (requestId === latestResourcesRequestIdRef.current) {
        setChapterResources([]);
      }
    } finally {
      if (requestId === latestResourcesRequestIdRef.current) {
        setIsLoadingResources(false);
      }
    }
  };


  const fetchChapterResources = async (chapterIdParam?: string) => {
  const requestId = ++latestResourcesRequestIdRef.current;
  setChapterResources([]);
  setIsLoadingResources(true);
  try {
    const userId = sessionStorage.getItem("userID");
    const planClassId = sessionStorage.getItem("planClassId");
    const token = sessionStorage.getItem("authToken");
    
    // Use the provided chapterId, then state, then resolve from dropdown selection.
    // This avoids stale reads from sessionStorage during fast chapter switching.
    let chapterIdToUse = chapterIdParam || currentChapterId || null;
    if (!chapterIdToUse) {
      chapterIdToUse = resolveActualChapterIdFromSelection(chapterSelection) || resolveActualChapterIdFromSelection(null) || sessionStorage.getItem("chapterId");
    }
    
    if (!chapterIdToUse) {
      console.error("No chapter ID available for fetching resources");
      return;
    }

    console.log("Fetching resources for chapter ID:", chapterIdToUse);
    
    // Get resourceType and type from session storage
    const resourceType = sessionStorage.getItem('selectedResourceType') || '0'; // Default to '0' (All)
    const type = sessionStorage.getItem('selectedAssessmentType') || selectedType || '1'; // Default to '1' (Learning Resources)
    
    console.log("Using resourceType:", resourceType, "and type:", type);

    const data = await fetchChapterResourcesService({
      userId: userId || '',
      planClassId: planClassId || '',
      chapterId: chapterIdToUse,
      resourceType,
      type,
      token: token || ''
    });

    // After chapter-resources is available, also fetch class-subjects LIST so we can map
    // resourcePath -> rAssetID for exact AssetId in SCORM embedded tracking.
    try {
      if (userId && planClassId && token) {
        const classSubjects = await apiGetJson<any>({
          url: API_ENDPOINTS.CLASS_SUBJECTS.LIST(encodeURIComponent(userId), encodeURIComponent(String(planClassId))),
          token
        });
        sessionStorage.setItem('classSubjects', JSON.stringify(classSubjects));
      }
    } catch {
    }
    if (requestId !== latestResourcesRequestIdRef.current) {
      return;
    }

    if (Array.isArray(data)) {
      setChapterResources(data);
    } else if ((data as any)?.resources && Array.isArray((data as any).resources)) {
      setChapterResources((data as any).resources);
    } else {
      setChapterResources([]);
    }
  } catch (error) {
    console.error("Error fetching chapter resources:", error);
  } finally {
    if (requestId === latestResourcesRequestIdRef.current) {
      setIsLoadingResources(false);
    }
  }
};
  // In BookReader.tsx, update the fetchChapterResources function
// const fetchChapterResources = async (typeOverride?: string) => {
//   setIsLoadingResources(true);
//   try {
//     // Clear existing resources immediately when starting a new fetch
//     setChapterResources([]);
    
//     const userId = sessionStorage.getItem("userID");
//     const planClassId = sessionStorage.getItem("planClassId");
//     const token = sessionStorage.getItem("authToken");
    
//     // Always get the latest chapter ID from session storage when fetching resources
//     const currentChapterId = sessionStorage.getItem("chapterId") || '';
//     const resourceType = selectedResourceType || "0";
    
//     // Use the type in this priority: override > sessionStorage > prop > default
//     const currentType = typeOverride || 
//                        sessionStorage.getItem('selectedAssessmentType') || 
//                        selectedType || 
//                        '1';
    
//     // Ensure we have a valid chapter ID before proceeding
//     if (!currentChapterId) {
//       console.error("No chapter ID found in session storage");
//       toast.error("No chapter selected. Please select a chapter first.");
//       return;
//     }
    
//     const chapterId = currentChapterId;

//     if (!userId || !planClassId || !chapterId || !token) {
//       console.error("Missing required parameters for fetching chapter resources");
//       toast.error("Unable to load resources. Missing required parameters.");
//       return;
//     }

//     console.log("Fetching resources for:", {
//       userId,
//       planClassId,
//       chapterId,
//       resourceType,
//       currentType
//     });

//     const response = await fetch(
//       `${import.meta.env.VITE_API_BASE_URL}/class-subjects/chapter-resources?userId=${userId}&planClassId=${planClassId}&chapterId=${chapterId}&resourceType=${resourceType}&type=${currentType}`,
//       {
//         headers: {
//           "Content-Type": "application/json",
//           "Authorization": `Bearer ${token}`,
//         },
//       }
//     );

//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`);
//     }

//     const data = await response.json();
//     console.log("Fetched chapter resources:", data);
    
//     // Always set the resources, even if empty
//     setChapterResources(Array.isArray(data) ? data : (data.resources || []));
    
//   } catch (error) {
//     console.error("Error fetching chapter resources:", error);
//     // Ensure resources are cleared on error
//     setChapterResources([]);
//   } finally {
//     setIsLoadingResources(false);
//   }
// };


// const fetchChapterResources = async (typeOverride?: string) => {
//   setIsLoadingResources(true);
//   try {
//     // Get the latest values right before making the API call
//     const userId = sessionStorage.getItem("userID");
//     const planClassId = sessionStorage.getItem("planClassId");
//     const token = sessionStorage.getItem("authToken");
//     const currentChapterId = sessionStorage.getItem("chapterId"); // Changed from chapterId to currentChapterId for consistency
//     const resourceType = selectedResourceType || "0";
    
//     // Use the type in this priority: override > sessionStorage > prop > default
//     const currentType =
//       typeOverride ||
//       sessionStorage.getItem('selectedAssessmentType') ||
//       selectedType ||
//       '1';
    
//     // Use currentChapterId consistently
//     const chapterId = currentChapterId; // Use the same variable name as in the chapters API call

//     if (!userId || !planClassId || !chapterId || !token) {
//       console.error("Missing required parameters for fetching chapter resources");
//       toast.error("Unable to load resources. Missing required parameters.");
//       return;
//     }

//     const response = await fetch(
//       `${import.meta.env.VITE_API_BASE_URL}/class-subjects/chapter-resources?userId=${userId}&planClassId=${planClassId}&chapterId=${chapterId}&resourceType=${resourceType}&type=${currentType}`,
//       {
//         headers: {
//           "Content-Type": "application/json",
//           "Authorization": `Bearer ${token}`,
//         },
//       }
//     );

//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`);
//     }

//     const data = await response.json();
//     setChapterResources(data);
//     console.log("Fetched chapter resources:", data);
//   } catch (error) {
//     console.error("Error fetching chapter resources:", error);
//   } finally {
//     setIsLoadingResources(false);
//   }
// };

  const getResourceTypeFromString = (resourceType: string) => {
    const typeMap: { [key: string]: string } = {
      'Interactivity': '1',
      'PDF': '2',
      'Animation': '3',
      'Audio': '4',
      'Video': '5',
      'Image': '6',
      'Document': '7',
      'Game': '8'
    };
    return typeMap[resourceType] || resourceType;
  };

  const getResourceTypeFromUrl = (url: string) => {
    const extension = url.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'bmp':
      case 'svg':
        return '6'; // Image
      case 'pdf':
        return '2'; // PDF
      case 'mp4':
      case 'avi':
      case 'mov':
      case 'wmv':
      case 'flv':
        return '5'; // Video
      case 'mp3':
      case 'wav':
      case 'ogg':
        return '4'; // Audio
      default:
        return '7'; // Document
    }
  };

  const getResourceTypeName = (resourceType: string | number) => {
    // First check if it's already a string type name
    const typeStr = resourceType.toString().toLowerCase();
    switch (typeStr) {
      case 'interactivity': return 'Interactivity';
      case 'pdf': return 'PDF';
      case 'animation': return 'Animation';
      case 'audio': return 'Audio';
      case 'video': return 'Video';
      case 'image': return 'Image';
      case 'document': return 'Document';
      case 'game': return 'Game';
      case 'lessonplan': return 'LessonPlan';
      case 'worksheet': return 'Worksheet';
    }
    
    // If not a string, try numeric codes
    const type = parseInt(resourceType.toString());
    switch (type) {
      case 1: return 'Interactivity';
      case 2: return 'PDF';
      case 3: return 'Animation';
      case 4: return 'Audio';
      case 5: return 'Video';
      case 6: return 'Image';
      case 7: return 'Document';
      case 8: return 'Game';
      case 9: return 'LessonPlan';
      default: return 'Unknown';
    }
  };

  const handleResourceClick = (resource: any) => {
    // Determine resource type from file extension if resourceType is empty
    let resourceType = resource.resourceType;
    if (!resourceType) {
      resourceType = getResourceTypeFromUrl(resource.resourceUrl);
    }

    // Convert to lowercase string for comparison
    const typeStr = resourceType.toString().toLowerCase();

    // Lesson Plans panel currently lists PDFs; ensure we track them distinctly as LessonPlan.
    const trackingResource = (() => {
      if (selectedType === '3' && (typeStr === '2' || typeStr === 'pdf' || typeStr === 'lessonplan')) {
        return { ...resource, resourceType: 'lessonplan' };
      }
      return resource;
    })();

    // Track Teacher Tools resource open for all learning resources where we have an identifiable asset.
    trackTeacherToolOpen(trackingResource);

    // Handle resource display based on resourceType
    switch (typeStr) {
      case '1': // Interactivity
      case 'interactivity':
        // Open interactivity in ResourceViewer
        setSelectedResource({
          type: resource.resourceType,
          title: resource.resourceName || 'Interactive Content',
          url: resource.resourceUrl
        });
        break;
      case '2': // PDF
      case 'pdf':
      case 'worksheet': // Worksheet (PDF type)
        // Set resource for ResourceViewer modal
        setSelectedResource({
          type: resource.resourceType,
          assetId: resource.resourceId,
          title: resource.resourceName || 'PDF Document',
          url: resource.resourceUrl
        });
        break;
      case '3': // Animation
      case 'animation':
        // Open animation in new tab
       setSelectedResource({
          type: resource.resourceType,
          title: resource.resourceName || 'PDF Document',
          url: resource.resourceUrl
        });
        break;
      case '4': // Audio
      case 'audio':
        // Open audio in new tab
       setSelectedResource({
          type: resource.resourceType,
          title: resource.resourceName || 'PDF Document',
          url: resource.resourceUrl
        });
        break;
      case '5': // Video
      case 'video':
        // Open video player
       setSelectedResource({
          type: resource.resourceType,
          assetId: resource.resourceId,
          title: resource.resourceName || 'PDF Document',
          url: resource.resourceUrl
        });
        break;
      case '6': // Image
      case 'image':
        // Open image in new tab
     setSelectedResource({
          type: resource.resourceType,
          title: resource.resourceName || 'PDF Document',
          url: resource.resourceUrl
        });
        break;
      case '7': // Document
      case 'document':
        // Open document in new tab
        setSelectedResource({
          type: resource.resourceType,
          title: resource.resourceName || 'PDF Document',
          url: resource.resourceUrl
        });
        break;
      case 'lessonplan':
        // Set resource for ResourceViewer modal
        setSelectedResource({
          type: resource.resourceType,
          assetId: resource.resourceId,
          title: resource.resourceName || 'Lesson Plan',
          url: resource.resourceUrl
        });
        break;  
      case '8': // Game
      case 'game':
        // Open game in new tab
        setSelectedResource({
          type: resource.resourceType,
          title: resource.resourceName || 'PDF Document',
          url: resource.resourceUrl
        });
        break;
      default:
        toast.error("Unknown resource type");
    }
  };
  
  // Handle ESC key to exit fullscreen
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && internalIsFullscreen) {
        setInternalIsFullscreen(false);
        if (onFullscreenChange) {
          onFullscreenChange(false);
        }
      }
    };
    
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('keydown', handleEsc);
    };
  }, [internalIsFullscreen, onFullscreenChange]);
  
  // Disable body scroll when fullscreen is active
  useEffect(() => {
    if (internalIsFullscreen) {
      // For HTML/SCORM content, locking body/html overflow can prevent touch scrolling
      // inside the iframe on some mobile browsers (especially in landscape).
      const isNonPdfContent = !!ebookPath && !ebookPath.toLowerCase().endsWith('.pdf');
      if (!isNonPdfContent) {
        // Disable background scrolling for PDF fullscreen
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
      } else {
        // Keep scroll enabled so the SCORM/HTML iframe can scroll
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
      }
    } else {
      // Re-enable scrolling
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    
    // Cleanup when component unmounts
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [internalIsFullscreen, ebookPath]);
  
  // Handle parent fullscreen state changes
  useEffect(() => {
    if (isFullscreen !== internalIsFullscreen) {
      console.log("BookReader: Parent fullscreen state changed to:", isFullscreen);
      setInternalIsFullscreen(isFullscreen);
      
      // Restore page when exiting fullscreen
      if (!isFullscreen && internalIsFullscreen) {
        console.log("BookReader: Restoring page after parent fullscreen exit:", currentPageBeforeFullscreen);
        setCurrentPage(currentPageBeforeFullscreen);
        setFullscreenEbookPath('');
      }
    }
  }, [isFullscreen, internalIsFullscreen, currentPageBeforeFullscreen]);
  
  // PDF-specific states
  const [pdfDocument, setPdfDocument] = useState<any>(null);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [isRendering, setIsRendering] = useState(false);
  
  // PDF refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const currentRenderTask = useRef<any>(null);

  // Manage loading state when ebookPath changes (but not when just exiting fullscreen)
  useEffect(() => {
    // Skip this effect during fullscreen transitions
    // Use a ref to track if we're in a fullscreen transition
    if (internalIsFullscreen) {
      console.log("BookReader: Skipping ebookPath effect - fullscreen mode");
      return;
    }
    
    // Skip if we just exited fullscreen (check if fullscreenEbookPath was recently set)
    if (fullscreenEbookPath) {
      console.log("BookReader: Skipping ebookPath effect - just exited fullscreen");
      return;
    }
    
      console.log("BookReader: ebookPath changed, setting loading to true");
      setLoading(true);
      setError('');
      
      // Set a reasonable timeout for loading
      const timer = setTimeout(() => {
        console.log("BookReader: Loading timeout reached, setting loading to false");
        setLoading(false);
      }, 3000); // 3 seconds timeout
      
      return () => clearTimeout(timer);
  }, [ebookPath]);

  // Log when ebookPath changes
  useEffect(() => {
    console.log('BookReader: ebookPath changed to:', ebookPath);
    if (ebookPath) {
      console.log('BookReader: Triggering PDF reload for new ebookPath');
      setLoading(true);
      
      // Force a re-render after a short delay
      const timer = setTimeout(() => {
        setLoading(false);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [ebookPath]);

  // Also trigger loading when chapter selection changes
  useEffect(() => {
    if (selectedChapter) {
      console.log("BookReader: selectedChapter changed, setting loading to true");
      setLoading(true);
      setError('');
      
      // Reset page to 1 when chapter changes
      console.log("BookReader: Resetting page to 1 due to chapter change");
      setCurrentPage(1);
      
      // Set loading to false after a short delay to show the loading state
      const timer = setTimeout(() => {
        console.log("BookReader: Chapter change loading completed, setting loading to false");
        setLoading(false);
      }, 1500); // 1.5 seconds for chapter change
      
      return () => clearTimeout(timer);
    }
  }, [selectedChapter]);

  // Trigger loading when URL params change (class/subject change)
  useEffect(() => {
    // Skip this effect during fullscreen transitions
    if (internalIsFullscreen) {
      console.log("BookReader: Skipping URL params effect - fullscreen mode");
      return;
    }
    
    // Skip if we just exited fullscreen
    if (fullscreenEbookPath) {
      console.log("BookReader: Skipping URL params effect - just exited fullscreen");
      return;
    }
    
      console.log("BookReader: URL params changed, setting loading to true");
      setLoading(true);
      setError('');
      
      // Reset page to 1 when class/subject changes
      console.log("BookReader: Resetting page to 1 due to class/subject change");
      setCurrentPage(1);
      
      // Set loading to false after a reasonable delay
      const timer = setTimeout(() => {
        console.log("BookReader: URL params loading completed, setting loading to false");
        setLoading(false);
      }, 2000); // 2 seconds for URL changes
      
      return () => clearTimeout(timer);
  }, [window.location.search]);


  // Get the page data, using modulo to cycle through mock pages safely
  const pageIndex = 0; // Simplified since we're not using pages anymore
  const page = mockPages[pageIndex] || mockPages[0];

  // Filter resources based on selected chapter
  const filteredResources = selectedChapter === "all" 
    ? (page?.resources || [])
    : (page?.resources || []).filter(r => r.id === parseInt(selectedChapter));

  // Filter lesson plans based on selected chapter and resource type
  const filteredLessonPlans = selectedChapter === "all"
    ? chapterResources.filter((resource: any) => {
        const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
        const typeStr = resourceType.toString().toLowerCase();
        return typeStr === 'pdf' || typeStr === '2' || typeStr === 'lessonplan';
      })
    : chapterResources.filter((resource: any) => {
        const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
        const typeStr = resourceType.toString().toLowerCase();
        return (typeStr === 'pdf' || typeStr === '2' || typeStr === 'lessonplan') && 
               resource.resourceName.toLowerCase().includes(lessonPlanSearch.toLowerCase());
      });

  // Filter assessments based on selected chapter and resource type
  const filteredAssessments = selectedChapter === "all"
    ? chapterResources.filter((resource: any) => {
        const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
        const typeStr = resourceType.toString().toLowerCase();
        return typeStr === 'pdf' || typeStr === '2' || typeStr === 'worksheet' || typeStr === 'answerkey';
      })
    : chapterResources.filter((resource: any) => {
        const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
        const typeStr = resourceType.toString().toLowerCase();
        return (typeStr === 'pdf' || typeStr === '2' || typeStr === 'worksheet' || typeStr === 'answerkey') && 
               resource.resourceName.toLowerCase().includes(assessmentSearch.toLowerCase());
      });

  // Function to render content with annotations
  const renderContentWithAnnotations = () => {
    const content = page.content;
    const annotations = page.annotations || [];
    
    console.log('Rendering content:', content.substring(0, 100) + '...');
    
    // Check if content contains HTML (for comic book layout)
    if (content.includes('<div class="comic-container">')) {
      console.log('Detected comic content, rendering with HTML');
      return (
        <div 
          className="comic-content-wrapper"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      );
    }
    
    if (annotations.length === 0) {
      return <div className="text-foreground leading-relaxed whitespace-pre-line text-justify">{content}</div>;
    }

    // Sort annotations by position
    const sortedAnnotations = [...annotations].sort((a, b) => a.position - b.position);
    
    const parts = [];
    let lastIndex = 0;

    sortedAnnotations.forEach((annotation, idx) => {
      // Add text before annotation
      parts.push(
        <span key={`text-${idx}`}>
          {content.substring(lastIndex, annotation.position)}
        </span>
      );

      // Add annotation icon
      parts.push(
        <button
          key={`annotation-${annotation.id}`}
          onClick={() => setSelectedResource(annotation)}
          className="inline-flex items-center justify-center w-6 h-6 mx-1 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors group relative"
          title={annotation.title}
        >
          {annotation.type === 'video' ? (
            <Video className="w-3.5 h-3.5 text-primary" />
          ) : (
            <FileText className="w-3.5 h-3.5 text-secondary" />
          )}
          <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-md">
            {annotation.title}
          </span>
        </button>
      );

      lastIndex = annotation.position;
    });

    // Add remaining text
    parts.push(
      <span key="text-end">
        {content.substring(lastIndex)}
      </span>
    );

    return <div className="text-foreground leading-relaxed text-justify">{parts}</div>;
  };

  return (
    <>
      {isNavigatingBack && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
          <div className="bg-white p-6 rounded-lg shadow-xl">
            <LoadingIndicator size="large" />
            <p className="text-center">Loading content...</p>
          </div>
        </div>
      )}
      <div className="flex flex-col h-full bg-background w-full overflow-x-hidden">

      {/* Fullscreen Button - Fixed Position */}
      {(() => {
        console.log('[DEBUG] Fullscreen button visibility check:', {
          isPdfOrVideoLoaded,
          isPdfVideoContextActive,
          selectedResource,
          isLessonPlan,
          internalIsFullscreen,
          isFullscreen,
          isMobileViewport,
          showResources,
          showAssessments,
          showLessonPlans,
          shouldShow: !isPdfVideoContextActive && !(selectedResource && (selectedResource.type === 'video' || selectedResource.type === '5' || selectedResource.url?.includes('.mp4'))) && !isLessonPlan && !internalIsFullscreen && !isFullscreen && !(isMobileViewport && (showResources || showAssessments || showLessonPlans))
        });
        return !isPdfOrVideoLoaded && !(selectedResource && (selectedResource.type === 'video' || selectedResource.type === '5' || selectedResource.url?.includes('.mp4'))) && !isLessonPlan && !internalIsFullscreen && !isFullscreen && !(isMobileViewport && (showResources || showAssessments || showLessonPlans));
      })() && (
        <div className={`fixed z-[50] right-5 top-10`}>
          {/* <Button
            variant="ghost"
            size="icon"
            onClick={toggleFullscreen}
            className={`bg-primary text-white rounded-lg px-2 py-2 border-2 flex items-center gap-2 mr-2 mt-2 transition-opacity duration-300`}
            title="Fullscreen"
          >
            <Maximize className="w-4 h-4" />
          </Button> */}
        </div>
      )}

      {/* Body */}
      <div className={`flex-1 flex w-full ${isMobileStudyPanelOpen ? 'overflow-hidden touch-none' : 'overflow-visible'}`}>
        {/* Main Content - PDF View */}
        <div className={`flex-1 flex flex-col bg-muted/30 relative transition-all duration-300 w-full ${(showResources || showAssessments || showLessonPlans) ? 'md:mr-0' : ''} ${isMobileStudyPanelOpen ? 'overflow-hidden touch-none pointer-events-none' : 'overflow-visible'}`}> 
          <div className={`flex-1 flex flex-col items-start justify-start p-2 sm:p-3 min-h-[850px] transition-all duration-300 ${(showResources || showAssessments || showLessonPlans) ? 'md:w-full md:max-w-none' : ''} ${isMobileStudyPanelOpen ? 'overflow-hidden touch-none' : 'overflow-visible'}`}>
                 {!isPdfVideoContextActive && !(selectedResource && (selectedResource.type === 'video' || selectedResource.type === '5' || selectedResource.url?.includes('.mp4'))) && !isLessonPlan && !internalIsFullscreen && !isFullscreen && !(isMobileViewport && (showResources || showAssessments || showLessonPlans)) && (
                <div className={`absolute z-[50] flex gap-2 right-8 top-10`}>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleFullscreen}
                    className={`bg-primary text-white rounded-lg px-2 py-2  border-2  flex items-center gap-2  transition-opacity duration-300 `}
                    title="Fullscreen"
                  >
                    <Maximize className="w-4 h-4" />
                  </Button>
                </div>
              )}
              {!isPdfVideoContextActive && !(selectedResource && (selectedResource.type === 'video' || selectedResource.type === '5' || selectedResource.url?.includes('.mp4'))) && !isLessonPlan && !(isMobileViewport && (showResources || showAssessments || showLessonPlans)) && internalIsFullscreen &&  (
                  <>
                    {/* Single exit button - top-right */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleFullscreen}
                    className={`fixed top-10 right-5 z-[10002] bg-primary text-white rounded-lg px-2 py-2 border-2 flex items-center gap-2 transition-opacity duration-300`}
                    title="Exit Full screen (ESC)"
                  >
                      <Minimize2 className="w-4 h-4" />
                  </Button>
                  </>
              )}
            {/* PDF Document Container */}
            <div className={`bg-card shadow-2xl p-2 rounded-lg border border-border w-full flex-1 flex items-start justify-start relative transition-all duration-300 ${(showResources || showAssessments || showLessonPlans) ? 'md:w-full md:max-w-none' : ''} ${isMobileStudyPanelOpen ? 'overflow-hidden touch-none' : 'overflow-visible'}`}>
              
              {/* Fullscreen PDF Viewer - handled by single PDFViewer instance */}
              {/* {internalIsFullscreen && (
                  <>
                                      <button
                    onClick={toggleFullscreen}
                      className={`fixed top-12 right-5 z-[10002] bg-primary text-white rounded-lg px-2 py-2  border-2  flex items-center gap-2 mr-2 transition-opacity duration-300
                      `}
                      title="Exit Full screen (ESC)"
                  >
                      <Minimize2 className="w-4 h-4" />
                  </button>
                  </>
              )} */}
              
              {/* Ebook Iframe */}
              {showEbookIframe && ebookPath && (
                <div className="absolute inset-2 bg-background rounded-lg border border-border shadow-2xl z-20">
                  <div className="h-full flex flex-col">
                    <div className="flex items-center justify-between p-3 border-b border-border bg-gray-50">
                      <h3 className="font-semibold text-foreground">Ebook Viewer</h3>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(ebookPath, '_blank')}
                          className="flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Open in New Tab
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowEbookIframe(false)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className={`flex-1 p-2 bg-white`}>
                      <PDFViewer 
                        pdfPath={getPdfPath()} 
                        className="w-full h-full "
                        initialPage={currentPage}
                        onPageChange={handlePageChange}
                        onFullscreenToggle={toggleFullscreen}
                        isFullscreen={false}
                        isHeaderVisible={isHeaderVisible}
                      />
                    </div>
                  </div>
                </div>
              )}
              
              {/* Ebook Viewer - Centered and Fitted */}
              {/* <div className="w-full flex flex-col overflow-hidden p-2" style={{ height: '1000px' }}> */}
<div className={`w-full flex items-center justify-center overflow-hidden p-0 transition-all duration-300 ${(showResources || showAssessments || showLessonPlans) ? 'md:w-full md:max-w-none' : ''} ${isFullscreen ? 'w-full flex items-center justify-center overflow-hidden transition-all duration-300' : (isHeaderVisible ? 'h-[98%] ' : 'h-[98%] pt-0')}`}>                  {/* Enhanced PDF Viewer */}
                
                      
                      {(!ebookPath || ebookPath.trim() === "") && !loading ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                          <div className="text-red-500 text-base">The PDF for this chapter is not available.</div>
                        </div>
                      ) : loading ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                          <LoadingIndicator size="large" />
                          <div className="text-muted-foreground/70 text-sm">Loading...</div>
                        </div>
                      ) : (
                        <div className="w-full h-full">
                          <PDFViewer 
                            pdfPath={getPdfPath()} 
                            className={`h-full w-full transition-all duration-300 ${(showResources || showAssessments || showLessonPlans) ? 'md:w-full md:max-w-none' : ''} ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
                            initialPage={currentPage}
                            onPageChange={handlePageChange}
                            onFullscreenToggle={toggleFullscreen}
                            isFullscreen={isFullscreen}
                            isHeaderVisible={isHeaderVisible}
                          />
                        </div>
                      )}
                  
                </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Learning Resources */}
        {showResources && (
          <div
            className={
            isMobileViewport
              ? "fixed inset-x-0 bottom-0 z-[100002] w-full bg-card flex flex-col shadow-xl overflow-hidden rounded-t-2xl min-h-0"
                : "relative w-80 lg:w-96 bg-card border-l mt-3 mb-3 border-border flex flex-col shadow-none rounded-l-lg z-10 min-h-0 overflow-hidden"
            }
            style={{
              // Mobile: full height sheet
              top: isMobileViewport ? mobileStudyPanelTop : undefined,
              height: isMobileViewport ? mobileStudyPanelHeight : (isHeaderVisible ? '' : 'calc(100vh - 4rem)'),
              maxHeight: isMobileViewport ? mobileStudyPanelHeight : (isHeaderVisible ? '' : 'calc(100vh - 4rem)'),
              // margin: isMobileViewport ? '76px auto 20px' : ' ',
              margin: isMobileViewport ? 0 : '1rem 0',
              alignSelf: 'stretch',
             
              
            }}
          >
            {/* Header */}
            <div
              className="flex-shrink-0 p-4 border-b border-border sticky bg-card z-30"
              style={{ top: 0 }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-foreground">Resources</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onToggleResources?.()}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="mt-4">
                <h4 className="text-base font-semibold text-foreground mb-3">Filter by Type</h4>
                <Select 
                  key={`resource-type-${selectedResourceType}`} 
                  value={selectedResourceType} 
                  onValueChange={(value) => {
                    setSelectedResourceType(value);
                    sessionStorage.setItem('selectedResourceType', value);
                    fetchChapterResourcesWithNewType(value);
                  }}
                >
                  <SelectTrigger className="w-full border-2 border-primary bg-background hover:bg-muted transition-colors">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background border-border z-[100002]" position="popper" side="bottom" align="start" sideOffset={4} style={{ zIndex: 100002 }}>
                    <SelectItem value="0">All</SelectItem>
                    <SelectItem value="1">Interactivity</SelectItem>
                    <SelectItem value="2">PDF</SelectItem>
                    <SelectItem value="3">Animation</SelectItem>
                    <SelectItem value="4">Audio</SelectItem>
                    <SelectItem value="5">Video</SelectItem>
                    <SelectItem value="6">Image</SelectItem>
                    <SelectItem value="7">Document</SelectItem>
                    <SelectItem value="8">Game</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Scrollable Content */}
            <div className="study-panel-scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] resources-scrollbar max-[768px]:scrollbar-width-none max-[768px]:[-ms-overflow-style:none] max-[768px]:[&::-webkit-scrollbar]:hidden">
              <div className="p-3 sm:p-4 md:p-6 pt-4">
                <div className="space-y-3">
                  {isLoadingResources ? (
                    <div className="flex items-center justify-center py-8">
                      <LoadingIndicator size="large" inline={true} />
                      <span className="text-sm text-muted-foreground">Loading resources...</span>
                    </div>
                  ) : chapterResources.length > 0 ? (
                    chapterResources
                      .filter((resource: any) => {
                        const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
                        const typeNum = getResourceTypeFromString(resourceType).toString();
                        
                        // Debug log to see what we're working with
                        console.log('Resource:', {
                          name: resource.resourceName,
                          type: resourceType,
                          typeNum: typeNum,
                          selectedResourceType,
                          selectedType
                        });
                        
                        // If no specific type is selected, show all resources
                        if (selectedResourceType === "0") {
                          return true;
                        }
                        
                        // Check if the resource type matches the selected filter
                        const typeMatch = selectedResourceType === typeNum;
                        
                        // For backward compatibility, also check string type names
                        const typeName = getResourceTypeName(typeNum).toLowerCase();
                        const selectedTypeName = getResourceTypeName(selectedResourceType).toLowerCase();
                        const nameMatch = typeName === selectedTypeName;
                        
                        return typeMatch || nameMatch;
                      })
                      .map((resource: any) => {
                        const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
                        const typeStr = resourceType.toString().toLowerCase();
                        const isVideo = typeStr === 'video' || typeStr === '5';
                        return (
                          <div
                            key={resource.resourceId}
                            onClick={() => handleResourceClick(resource)}
                            className="p-4 rounded-lg border border-border bg-card hover:bg-muted cursor-pointer transition-all hover:shadow-md"
                          >
                            <div className="flex items-start gap-3">
                              {isVideo ? (
                                <div className="p-2 bg-primary/10 rounded-lg">
                                  <Video className="w-5 h-5 text-primary" />
                                </div>
                              ) : (
                                <div className="p-2 bg-secondary/10 rounded-lg">
                                  <FileText className="w-5 h-5 text-secondary" />
                                </div>
                              )}
                              <div className="flex-1">
                                <p className="text-sm style={{fontWeight: '600'}} text-foreground mb-1">
                                  {resource.resourceName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Click to preview • {getResourceTypeName(resourceType)}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">
                        No resources available for this chapter.
                      </p>
                      <Button 
  variant="outline" 
  size="sm" 
  className="mt-2"
  onClick={() => fetchChapterResources()}
>
  Refresh Resources
</Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Right Panel - Assessments */}
        {showAssessments && (
          <div
            className={
            isMobileViewport
              ? "fixed inset-x-0 bottom-0 z-[100002] w-full bg-card flex flex-col shadow-xl overflow-hidden rounded-t-2xl min-h-0"
                : "relative w-80 lg:w-96 mt-3 mb-3 bg-card border-l border-border flex flex-col shadow-none rounded-l-lg z-10 min-h-0 overflow-hidden"
            }
            style={{
              top: isMobileViewport ? mobileStudyPanelTop : undefined,
              height: isMobileViewport ? mobileStudyPanelHeight : (isHeaderVisible ? ' ' : 'calc(100vh - 4rem)'),
              maxHeight: isMobileViewport ? mobileStudyPanelHeight : (isHeaderVisible ? ' ' : 'calc(100vh - 4rem)'),
              margin: isMobileViewport ? 0 : '1rem 0',
              alignSelf: 'stretch',
            }}
          >
            <div
              className="flex-shrink-0 p-4 border-b border-border sticky bg-card z-30"
              style={{ top: 0 }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-foreground">Assessments</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onToggleAssessments?.()}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>


            <div className="study-panel-scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] p-4 sm:p-6">
              <Tabs
                defaultValue="worksheets"
                className="mt-6"
                onValueChange={(v) => {
                  try {
                    if (v === 'worksheets') {
                      (window as any).trackTeacherAssessmentTabChange?.('worksheets');
                    } else if (v === 'answer-keys') {
                      (window as any).trackTeacherAssessmentTabChange?.('answerKeys');
                    }
                  } catch {
                    // ignore
                  }
                }}
              >
                <TabsList className="grid w-full grid-cols-2 h-auto">
                  <TabsTrigger value="worksheets" className="text-xs sm:text-sm">Worksheets</TabsTrigger>
                  <TabsTrigger value="answer-keys" className="text-xs sm:text-sm">Answer Keys</TabsTrigger>
                </TabsList>

                <TabsContent value="worksheets" className="mt-4">
                  <div className="search-container mb-4">
                    <Search className="search-icon w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="Search worksheets..."
                      value={worksheetSearch}
                      onChange={(e) => setWorksheetSearch(e.target.value)}
                      className="search-input"
                    />
                  </div>
                  <div className="space-y-2">
                    {isLoadingResources ? (
                      <div className="flex items-center justify-center py-8">
                        <LoadingIndicator size="large" inline={true} />
                        <span className="text-sm text-muted-foreground">Loading assessments...</span>
                      </div>
                    ) : chapterResources
                      .filter((resource: any) => {
                        const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
                        const typeStr = resourceType.toString().toLowerCase();
                        // Show only worksheets/assessments (PDFs) when selectedType is 2
                        return selectedType === "2" && (typeStr === 'pdf' || typeStr === '2' || typeStr === 'worksheet');
                      })
                      .filter((resource: any) => resource.resourceName.toLowerCase().includes(worksheetSearch.toLowerCase()))
                      .length === 0 && (
                        <div className="flex flex-col items-center justify-center text-center">
                          <div className="text-muted-foreground/70 text-sm">Assessments are not available for this chapter.</div>
                        </div>
                      )}
                    {chapterResources
                      .filter((resource: any) => {
                        const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
                        const typeStr = resourceType.toString().toLowerCase();
                        // Show only worksheets/assessments (PDFs) when selectedType is 2
                        return selectedType === "2" && (typeStr === 'pdf' || typeStr === '2' || typeStr === 'worksheet');
                      })
                      .filter((resource: any) => resource.resourceName.toLowerCase().includes(worksheetSearch.toLowerCase()))
                      .map((resource: any) => {
                        return (
                          <div
                            key={resource.resourceId}
                            onClick={() => handleResourceClick(resource)}
                            className="p-3 rounded-lg hover:bg-muted cursor-pointer transition-colors border border-border"
                          >
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-primary" />
                              <div className="flex-1">
                                <p className="text-sm text-foreground style={{fontWeight: '600'}}">
                                  {resource.resourceName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {getResourceTypeName(resource.resourceType)}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  trackTeacherToolExternalOpen(resource);
                                }}
                              >
                                Preview
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </TabsContent>

                <TabsContent value="answer-keys" className="mt-4">
                  <div className="search-container mb-4">
                    <Search className="search-icon w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="Search answer keys..."
                      value={answerKeySearch}
                      onChange={(e) => setAnswerKeySearch(e.target.value)}
                      className="search-input"
                    />
                  </div>
                  <div className="space-y-2">
                    {isLoadingResources ? (
                      <div className="flex items-center justify-center py-8">
                        <LoadingIndicator size="large" inline={true} />
                        <span className="text-sm text-muted-foreground">Loading answer keys...</span>
                      </div>
                    ) : chapterResources
                      .filter((resource: any) => {
                        const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
                        const typeStr = resourceType.toString().toLowerCase();
                        // Show only answer keys (PDFs) when selectedType is 2
                        return selectedType === "2" && (typeStr === 'pdf' || typeStr === '2' || typeStr === 'answerkey');
                      })
                      .filter((resource: any) => resource.resourceName.toLowerCase().includes(answerKeySearch.toLowerCase()))
                      .length === 0 && (
                        <div className="flex flex-col items-center justify-center text-center">
                          <div className="text-muted-foreground/70 text-sm">Assessments are not available for this chapter.</div>
                        </div>
                      )}
                    {chapterResources
                      .filter((resource: any) => {
                        const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
                        const typeStr = resourceType.toString().toLowerCase();
                        // Show only answer keys (PDFs) when selectedType is 2
                        return selectedType === "2" && (typeStr === 'pdf' || typeStr === '2' || typeStr === 'answerkey');
                      })
                      .filter((resource: any) => resource.resourceName.toLowerCase().includes(answerKeySearch.toLowerCase()))
                      .map((resource: any) => {
                        return (
                          <div
                            key={resource.resourceId}
                            onClick={() => handleResourceClick(resource)}
                            className="p-3 rounded-lg hover:bg-muted cursor-pointer transition-colors border border-border"
                          >
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-primary" />
                              <div className="flex-1">
                                <p className="text-sm text-foreground style={{fontWeight: '600'}}">
                                  {resource.resourceName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {getResourceTypeName(resource.resourceType)}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  trackTeacherToolExternalOpen(resource);
                                }}
                              >
                                Preview
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        )}

        {/* Right Panel - Lesson Plans */}
        {showLessonPlans && (
          <div
            className={
            isMobileViewport
              ? "fixed inset-x-0 bottom-0 z-[100002] w-full bg-card flex flex-col shadow-xl overflow-hidden rounded-t-2xl"
                : "relative w-80 lg:w-96 mt-3 mb-3 bg-card border-l border-border flex flex-col shadow-none rounded-l-lg z-10 min-h-0 overflow-hidden"
            }
            style={{
              top: isMobileViewport ? mobileStudyPanelTop : undefined,
              height: isMobileViewport ? mobileStudyPanelHeight : (isHeaderVisible ? '' : 'calc(100vh - 4rem)'),
              maxHeight: isMobileViewport ? mobileStudyPanelHeight : (isHeaderVisible ? ' ' : 'calc(100vh - 4rem)'),
              margin: isMobileViewport ? 0 : '1rem 0',
              alignSelf: 'stretch',
            }}
          >
            <div
              className="flex-shrink-0 p-4 border-b border-border sticky bg-card z-30"
              style={{ top: 0 }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-foreground">Lesson Plans</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onToggleLessonPlans?.()}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="study-panel-scroll flex-1 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y p-4 sm:p-6">

              <div className="search-container mb-4">
                <Search className="search-icon w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Search lesson plans..."
                  value={lessonPlanSearch}
                  onChange={(e) => setLessonPlanSearch(e.target.value)}
                  className="search-input"
                />
              </div>
              <div className="space-y-2">
                {isLoadingResources ? (
                  <div className="flex items-center justify-center py-8">
                    <LoadingIndicator size="large" inline={true} />
                    <span className="text-sm text-muted-foreground">Loading lesson plans...</span>
                  </div>
                ) : chapterResources
                  .filter((resource: any) => {
                    const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
                    const typeStr = resourceType.toString().toLowerCase();
                    // Show only lesson plans (PDFs) when selectedType is 3
                    return selectedType === "3" && (typeStr === 'pdf' || typeStr === '2' || typeStr === 'lessonplan');
                  })
                  .filter((resource: any) => resource.resourceName.toLowerCase().includes(lessonPlanSearch.toLowerCase()))
                  .length === 0 && (
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="text-muted-foreground/70 text-sm">Lesson Plans are not available for this chapter.</div>
                    </div>
                  )}
                {chapterResources
                  .filter((resource: any) => {
                    const resourceType = resource.resourceType || getResourceTypeFromUrl(resource.resourceUrl);
                    const typeStr = resourceType.toString().toLowerCase();
                    // Show only lesson plans (PDFs) when selectedType is 3
                    return selectedType === "3" && (typeStr === 'pdf' || typeStr === '2' || typeStr === 'lessonplan');
                  })
                  .filter((resource: any) => resource.resourceName.toLowerCase().includes(lessonPlanSearch.toLowerCase()))
                  .map((resource: any) => {
                    return (
                      <div
                        key={resource.resourceId}
                        onClick={() => handleResourceClick(resource)}
                        className="p-3 rounded-lg hover:bg-muted cursor-pointer transition-colors border border-border"
                      >
                        <div className="flex items-center gap-2">
                          <BookMarked className="w-4 h-4 text-primary" />
                          <div className="flex-1">
                            <p className="text-sm text-foreground style={{fontWeight: '600'}}">
                              {resource.resourceName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {getResourceTypeName(resource.resourceType)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              trackTeacherToolExternalOpen({ ...resource, resourceType: 'lessonplan' });
                            }}
                          >
                            Preview
                          </Button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </div>
      </div>

      {/* Resource Viewer Modal */}
      {selectedResource && (
        <div className="fixed inset-0 bg-background/95 z-[100003]">
          <ResourceViewer
            resource={selectedResource}
            onClose={() => {
              trackTeacherToolClose();
              setSelectedResource(null);
            }}
          />
        </div>
      )}
    </>
  );
};

export default BookReader;
