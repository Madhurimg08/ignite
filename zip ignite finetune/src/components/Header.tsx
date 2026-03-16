import { useRef, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { 
  ChevronDown, 
  ChevronUp, 
  BookOpen, 
  LogOut, 
  User, 
  Settings, 
  HelpCircle, 
  FileText, 
  Video, 
  BookMarked, 
  GraduationCap,
  BarChart3,
  List,
  Info,
  Menu,
  X
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import MobileSidebar from "./MobileSidebar";
import { getApiBaseUrlSync } from '@/utils/config';
import oxfordIgniteLogo from "@/assets/oxford-ignite-logo.png";
import { useUserDetailsQuery } from '@/hooks/useUserDetailsQuery';
import { useTeacherDetailsQuery } from '@/hooks/useTeacherDetailsQuery';
import { API_ENDPOINTS } from "@/config/api";
import { apiGetJson } from "@/services/apiClient";

// Utility function to truncate text
const truncateText = (text: string, maxLength: number = 25): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

interface ChapterOption {
  id: number;
  name: string;
}

interface CombinedOption {
  id: string;
  label: string;
  className: string;
  subjectName: string;
  planClassId: string;
}

interface HeaderProps {
  onLogout?: () => void;
   isHeaderCollapsed: boolean;
  onToggleHeader: () => void;
  role?: "teacher" | "student";
  combinedSelection?: string;
  onCombinedChange?: (value: string) => void;
  combinedOptions?: CombinedOption[];
  showClassSubjectSelector?: boolean;
  chapterSelection?: string;
  onChapterChange?: (value: string) => void;
  chapterOptions?: Array<{ id: number; name: string }>;
  showChapterSelector?: boolean;
  isAgreeTermsAndCondition?: number;
  pageType?: "login" | "prelogin" | "profile-settings" | "default";
  isFullscreen?: boolean;
  onExitFullscreen?: () => void;
  isDropdownLoading?: boolean;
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
  onTeacherToolsClick?: (chapterId: string) => void;
  isMobileDropdownOpen?: boolean;
  onMobileDropdownChange?: (open: boolean) => void;
}

const Header = ({ 
   onLogout, 
  isHeaderCollapsed, 
  onToggleHeader,
  role = "student",  // Add default values for optional props
  combinedSelection = "",
  onCombinedChange = () => {},
  combinedOptions, 
  showClassSubjectSelector = false, 
  chapterSelection, 
  onChapterChange, 
  chapterOptions, 
  showChapterSelector = false,
  isAgreeTermsAndCondition,
  pageType = "default",
  isFullscreen = false,
  onExitFullscreen,
  isDropdownLoading = false,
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
  selectedType = "0",
  onTeacherToolsClick,
  isMobileDropdownOpen = false,
  onMobileDropdownChange
}: HeaderProps) => {
  const headerRef = useRef<HTMLElement | null>(null);
  const [showMobileStudyMenu, setShowMobileStudyMenu] = useState(false);
  
  const handleLogoutClick = () => {
    try {
      try {
        const token = sessionStorage.getItem('authToken') || '';
        const userId = sessionStorage.getItem('userID') || '';
        window.dispatchEvent(
          new CustomEvent('ignite:logout', {
            detail: {
              token,
              userId
            }
          })
        );
      } catch {
      }

      const keysToRemove = [
        'authToken',
        'userID',
        'userTypeName',
        'loginResponse',
        'loginDetails',
        'userActivitySessionId',
        'userActivityLastInsertKey',
        'userActivityLastInsertTs',
        'firstName',
        'lastName',
        'email',
        'cachedProfileImage',
        'cachedProfileTimestamp',
        'profileImage',
        'userDetails',
        'teacherDetails',
        'studentDetails',
        'subjectsForReader',
        'chaptersForReader',
        'planClassId',
        'selectedClass',
        'selectedSubject',
        'selectedClassName',
        'selectedSubjectName',
        'currentClassName',
        'currentSubjectName',
        'selectedChapter',
        'chapterSelection',
        'chapterId',
        'selectedEbookPath',
        'currentChapterName',
        'currentEbookPath',
        'currentCoverImage',
        'resetPasswordUserId',
        'resetPasswordUsername',
        'resetPasswordSecretQuestion',
        'resetPasswordHintAnswer',
        'secretQuestion',
        'hintAnswer',
        'mobileNUM',
        'address'
      ];

      keysToRemove.forEach((k) => {
        try {
          sessionStorage.removeItem(k);
        } catch {
        }
      });
    } finally {
      if (onLogout) {
        onLogout();
      } else {
        navigate('/');
      }
    }
  };
  
  // Debug header collapse state
  useEffect(() => {
    console.log("Header: isHeaderCollapsed prop changed to:", isHeaderCollapsed);
  }, [isHeaderCollapsed]);

  useEffect(() => {
    const updateHeaderHeightVar = () => {
      const h = headerRef.current?.offsetHeight;
      if (typeof h === "number" && h > 0) {
        document.documentElement.style.setProperty("--app-header-height", `${h}px`);
      }
    };

    updateHeaderHeightVar();
    window.addEventListener("resize", updateHeaderHeightVar);
    return () => {
      window.removeEventListener("resize", updateHeaderHeightVar);
    };
  }, [isHeaderCollapsed]);
  // Debug: Log isFullscreen prop changes
useEffect(() => {
  console.log("Header: isFullscreen prop changed to:", isFullscreen);
}, [isFullscreen]);

// Debug: Log Teacher Tools visibility conditions
useEffect(() => {
  console.log("Header Teacher Tools visibility check:", {
    pageType,
    role,
    shouldShow: pageType === "default" && role === "teacher"
  });
}, [pageType, role]);

// Debug: Log Teacher Tools props
useEffect(() => {
  
}, [showResources, showAssessments, showLessonPlans, isResourceFloaterOpen, onToggleResources, onToggleAssessments, onToggleLessonPlans, onToggleResourceFloater, onSetSelectedType]);

const navigate = useNavigate();
  const location = useLocation();
  const [userTypeName, setUserTypeName] = useState<string>("");
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [securityDetails, setSecurityDetails] = useState<string>("");
  const [localChapterOptions, setLocalChapterOptions] = useState<ChapterOption[]>([]);
  const [isLocalDropdownLoading, setIsLocalDropdownLoading] = useState<boolean>(false);
  const [shouldAutoSelect, setShouldAutoSelect] = useState(false);
  const [localPopoverOpen, setLocalPopoverOpen] = useState(false);
  const [profileImage, setProfileImage] = useState<string>('');
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [isMobileTeacherToolsOpen, setIsMobileTeacherToolsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isClassDropdownOpen, setIsClassDropdownOpen] = useState(false);
  const [isChapterDropdownOpen, setIsChapterDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isClassSubjectLoading, setIsClassSubjectLoading] = useState(false);
  const [chapterLoadSuccess, setChapterLoadSuccess] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);
  const isDefaultImage = (imagePath: string | null | undefined): boolean => {
  if (!imagePath) return true;
  const defaultImages = ['profile.png', 'default.png', 'avatar.png'];
  return defaultImages.some(img => imagePath.toLowerCase().includes(img.toLowerCase()));
};

const getProfileImageUrl = (imagePath: string | null): string | null => {
  // Return null for empty string, single space, or null
  if (!imagePath || imagePath.trim() === '' || imagePath.trim() === ' ') {
    return null;
  }
  
  const trimmedPath = imagePath.trim();
  
  // Check for the exact base URL patterns without any additional path
  if (trimmedPath === 'https://oxford-uat.excelindia.com/OUPI_RootRepository' || 
      trimmedPath === 'https://oxford-uat.excelindia.com/OUPI_RootRepository/' ||
      trimmedPath === 'https://oxfordignite.co.in/OA_RootRepository' ||
      trimmedPath === 'https://oxfordignite.co.in/OA_RootRepository/') {
    return null;
  }
  
  // Check if the path ends with just the base repository (no actual image file)
  if (trimmedPath.endsWith('/OUPI_RootRepository') || 
      trimmedPath.endsWith('/OA_RootRepository') ||
      trimmedPath.endsWith('/OUPI_RootRepository/') ||
      trimmedPath.endsWith('/OA_RootRepository/')) {
    return null;
  }
  
  // If it's already a full URL, data URL, or blob URL, return as is
  if (imagePath.startsWith('http') || imagePath.startsWith('data:image') || imagePath.startsWith('blob:')) {
    return imagePath;
  }

  // Get the base URL from config or fallback
  const baseUrl = getApiBaseUrlSync();
  console.log('Profile image base URL:', baseUrl, 'Image path:', imagePath);
  
  // If it's a Windows path, convert it to a URL
  if (imagePath.includes('\\')) {
    const url = `${baseUrl || ''}${imagePath.replace(/\\/g, '/')}`;
    console.log('Converted Windows path URL:', url);
    return url;
  }
  
  // If it starts with a forward slash, ensure we don't add an extra one
  if (imagePath.startsWith('/')) {
    const url = `${baseUrl || ''}${imagePath}`;
    console.log('Forward slash URL:', url);
    return url;
  }
  
  // Otherwise, assume it's a relative path and add the base URL
  const url = `${baseUrl || ''}/${imagePath}`;
  console.log('Relative path URL:', url);
  return url;
};  

useEffect(() => {
  const cachedProfileImage = sessionStorage.getItem("cachedProfileImage");
  const cachedProfileTimestamp = sessionStorage.getItem("cachedProfileTimestamp");
  const now = Date.now();
  const cacheTtlMs = 30 * 60 * 1000;

  if (cachedProfileImage && cachedProfileTimestamp) {
    const ts = Number(cachedProfileTimestamp);
    if (!Number.isNaN(ts) && now - ts < cacheTtlMs) {
      setProfileImage(cachedProfileImage);
      setIsImageLoading(false);
    }
  }
}, []);

const cachedProfileImage = sessionStorage.getItem("cachedProfileImage");
const cachedProfileTimestamp = sessionStorage.getItem("cachedProfileTimestamp");
const now = Date.now();
const cacheTtlMs = 30 * 60 * 1000;
const isCachedProfileValid = (() => {
  if (!cachedProfileImage || !cachedProfileTimestamp) return false;
  const ts = Number(cachedProfileTimestamp);
  return !Number.isNaN(ts) && now - ts < cacheTtlMs;
})();

const userDetailsQuery = useUserDetailsQuery({
  enabled: !isCachedProfileValid
});

useEffect(() => {
  if (isCachedProfileValid && cachedProfileImage) {
    setProfileImage(cachedProfileImage);
  }
}, [isCachedProfileValid, cachedProfileImage]);

useEffect(() => {
  if (isCachedProfileValid) {
    return;
  }

  if (userDetailsQuery.isLoading) {
    setIsImageLoading(true);
    return;
  }

  setIsImageLoading(false);

  const data = userDetailsQuery.data;
  if (data?.photo1) {
    setProfileImage(data.photo1);
    sessionStorage.setItem("cachedProfileImage", data.photo1);
    sessionStorage.setItem("cachedProfileTimestamp", Date.now().toString());
  } else if (data) {
    setProfileImage('');
  }
}, [isCachedProfileValid, userDetailsQuery.data, userDetailsQuery.isLoading]);

// Sync local popover state with props
useEffect(() => {
    const handleProfileImageUpdate = (event: CustomEvent) => {
      const newImageUrl = event.detail?.imageUrl;
      console.log('Header: Received profile image update event with URL:', newImageUrl);
      
      if (newImageUrl) {
        console.log('Header: Updating profile image state to:', newImageUrl);
        setProfileImage(newImageUrl);
        // If the new image is a blob URL, we don't need to update session storage
        // as it's already been updated in the ProfileSettings component
        if (!newImageUrl.startsWith('blob:')) {
          console.log('Header: Storing image URL in session storage:', newImageUrl);
          sessionStorage.setItem('profileImage', newImageUrl);
        }
      } else {
        console.log('Header: No image URL provided in event');
      }
    };

    // Add event listener for profile image updates
    const eventListener = (e: Event) => handleProfileImageUpdate(e as CustomEvent);
    window.addEventListener('profileImageUpdated', eventListener as EventListener);

    // Clean up event listener on component unmount
    return () => {
      window.removeEventListener('profileImageUpdated', eventListener as EventListener);
    };
  }, []);

  // Sync local popover state with props
useEffect(() => {
  setLocalPopoverOpen(isResourceFloaterOpen || false);
}, [isResourceFloaterOpen]);

// Sync chapter options with props and clear when empty
useEffect(() => {
  // Parent loading state is the only source of truth for the "Loading chapters..." UI.
  if (isDropdownLoading) {
    setLocalChapterOptions([]);
    setIsLocalDropdownLoading(true);
    return;
  }

  if (chapterOptions && chapterOptions.length > 0) {
    setLocalChapterOptions(chapterOptions);
    setIsLocalDropdownLoading(false);
    return;
  }

  // Empty options means "no chapters" (or fetch failed) — do not keep the dropdown stuck in loading.
  setLocalChapterOptions([]);
  setIsLocalDropdownLoading(false);
}, [chapterOptions, isDropdownLoading]);

// Handle popover open/close
const handlePopoverOpenChange = (open: boolean) => {
  setLocalPopoverOpen(open);
  if (open !== isResourceFloaterOpen) {
    onToggleResourceFloater?.();
  }
};
  const [lastPlanClassId, setLastPlanClassId] = useState<string | null>(null);
  const [defaultChapterName, setDefaultChapterName] = useState<string>(() => {
  return sessionStorage.getItem("currentChapterName");
});
  const [teachingDetails, setTeachingDetails] = useState<any[]>([]);
  const [isLoadingTeachingDetails, setIsLoadingTeachingDetails] = useState(false);
  const [studentDetails, setStudentDetails] = useState<any>({});
  const [isLoadingStudentDetails, setIsLoadingStudentDetails] = useState(false);

  const teacherDetailsQuery = useTeacherDetailsQuery({
    enabled: userTypeName === 'Teacher' || userTypeName === 'Student'
  });
  
  // Group teaching details by class-section, then by subject
  const getGroupedTeachingDetails = () => {
    const grouped: { [key: string]: string[] } = {};
    teachingDetails.forEach((item: any) => {
      const classSection = `${item.className}-${item.sectionName}`;
      
      if (!grouped[classSection]) {
        grouped[classSection] = [];
      }
      
      // Add subject if not already in the array
      if (!grouped[classSection].includes(item.subjectName)) {
        grouped[classSection].push(item.subjectName);
      }
    });
    
    return grouped;
  };

  useEffect(() => {
    const storedUserType = sessionStorage.getItem("userTypeName");
    const storedFirstName = sessionStorage.getItem("firstName");
    const storedLastName = sessionStorage.getItem("lastName");
    const storedEmail = sessionStorage.getItem("email");
    const storedSecretQuestion = sessionStorage.getItem("secretQuestion");
    const storedChapterName = sessionStorage.getItem("currentChapterName");
    
    
    if (storedUserType) {
      setUserTypeName(storedUserType);
    }
    if (storedFirstName) {
      setFirstName(storedFirstName);
    }
    if (storedLastName) {
      setLastName(storedLastName);
    }
    if (storedEmail) {
      setEmail(storedEmail);
    }
    if (storedSecretQuestion) {
      setSecurityDetails(storedSecretQuestion);
    }
    if (storedChapterName) {
      setDefaultChapterName(storedChapterName);
    }
  }, []);

  useEffect(() => {
    const data = userDetailsQuery.data;
    if (!data) {
      return;
    }

    if (!userTypeName && typeof data.userTypeName === 'string' && data.userTypeName) {
      setUserTypeName(data.userTypeName);
    }

    if (!firstName && typeof data.firstName === 'string' && data.firstName) {
      setFirstName(data.firstName);
    }

    if (!lastName && typeof data.lastName === 'string' && data.lastName) {
      setLastName(data.lastName);
    }

    if (!email) {
      const possibleEmailFields = ['email', 'emailAddress', 'userEmail', 'loginEmail', 'mail', 'contactEmail'];
      for (const field of possibleEmailFields) {
        const v = (data as any)?.[field];
        if (typeof v === 'string' && v) {
          setEmail(v);
          break;
        }
      }
    }
  }, [email, firstName, lastName, userDetailsQuery.data, userTypeName]);

  useEffect(() => {
    if (userTypeName === 'Teacher') {
      setIsLoadingTeachingDetails(teacherDetailsQuery.isLoading);
      if (teacherDetailsQuery.isError) {
        setTeachingDetails([]);
        return;
      }
      if (teacherDetailsQuery.data) {
        setTeachingDetails(teacherDetailsQuery.data as any);
      }
    } else if (userTypeName === 'Student') {
      setIsLoadingStudentDetails(teacherDetailsQuery.isLoading);
      if (teacherDetailsQuery.isError) {
        setStudentDetails({});
        return;
      }
      if (teacherDetailsQuery.data) {
        setStudentDetails(teacherDetailsQuery.data as any);
      }
    }
  }, [userTypeName, teacherDetailsQuery.data, teacherDetailsQuery.isError, teacherDetailsQuery.isLoading]);

  // Fetch chapters when class-subject changes
  const fetchChaptersForHeader = async (planClassId: string) => {
    try {
      const userId = sessionStorage.getItem("userID");
      const token = sessionStorage.getItem("authToken");
      
      
      if (!userId || !token) {
        console.error("Missing user authentication data in Header");
        return;
      }

      const data = await apiGetJson<any[]>({
        url: API_ENDPOINTS.CLASS_SUBJECTS.CHAPTERS_LIST(
          encodeURIComponent(userId),
          encodeURIComponent(planClassId)
        ),
        token,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      // Update chapter options from API response
      if (data && data.length > 0) {
        const mapped: ChapterOption[] = data.map((ch: any, index: number) => ({
          id: index + 1,
          name: ch.chapterName,
        }));
        setLocalChapterOptions(mapped);
        
        // Store in session storage for consistency
        sessionStorage.setItem("chaptersForReader", JSON.stringify(data));
        
        // Store first chapter data for immediate display
        if (data[0]) {
            sessionStorage.setItem("currentChapterName", data[0].chapterName);
            sessionStorage.setItem("currentEbookPath", data[0].ebookPath || "");
            sessionStorage.setItem("chapterId", data[0].chapterID?.toString() || "");
          
          // Store data in session storage only (not in URL)
          sessionStorage.setItem("selectedSubject", data[0].subjectName);
          sessionStorage.setItem("selectedChapter", data[0].chapterName);
          sessionStorage.setItem("selectedClass", data[0].className);
          
          // Store assetID in session storage for progress tracking
          if (data[0].assetID) {
            sessionStorage.setItem("courseAssetId", data[0].assetID.toString());
          }
          
          if (data[0].ebookPath) {
            sessionStorage.setItem("selectedEbookPath", data[0].ebookPath);
          }
          
          
          // Don't exit fullscreen mode when changing content - let user stay in fullscreen

          // Notify parent of the first chapter selection so BookReaderPage updates
          const firstChapterId = localChapterOptions[0]?.id.toString();
          if (firstChapterId && onChapterChange && !isFullscreen) {
            onChapterChange(firstChapterId);
          } else if (isFullscreen) {
          }
        }
      } else {
        setLocalChapterOptions([]);
      }
    } catch (error) {
      console.error("Header error fetching chapters:", error);
    }
  };

  // Handle chapter change to load ebookPath
  const handleChapterSelectionChange = (value: string) => {
    console.log("Header: Chapter changed to:", value);
    
    // Set loading state immediately
    setIsLocalDropdownLoading(true);
    
    // Get the selected chapter from local options
    const selectedChapter = localChapterOptions.find(ch => ch.id.toString() === value);
    if (selectedChapter) {
      
      // Get the full chapter data from sessionStorage to find ebookPath
      const storedChapters = sessionStorage.getItem("chaptersForReader");
      if (storedChapters) {
        try {
          const chaptersData = JSON.parse(storedChapters);
          console.log("Header: Stored chapters data:", chaptersData);
          const fullChapterData = chaptersData.find((ch: any) => ch.chapterName === selectedChapter.name);
          console.log("Header: Full chapter data found:", fullChapterData);
          
          if (fullChapterData) {
            console.log("Header: Found ebookPath:", fullChapterData.ebookPath);
            
            // Update session storage with new chapter data FIRST
            console.log("Header: Updating chapter to:", fullChapterData.chapterName);

            // Store dropdown selection (index) separately for UI binding
            sessionStorage.setItem("chapterSelection", value);

            // Store real chapterID for API calls
            sessionStorage.setItem("chapterId", fullChapterData.chapterID?.toString() || "");

            // Store assetID for progress tracking when provided
            if (fullChapterData.assetID) {
              sessionStorage.setItem("courseAssetId", fullChapterData.assetID.toString());
            }

            sessionStorage.setItem("currentChapterName", fullChapterData.chapterName);
            sessionStorage.setItem("currentEbookPath", fullChapterData.ebookPath || "");

            // Store data in session storage only (not in URL)
            sessionStorage.setItem("selectedSubject", fullChapterData.subjectName);
            sessionStorage.setItem("selectedChapter", fullChapterData.chapterName);
            sessionStorage.setItem("selectedClass", fullChapterData.className);
            if (fullChapterData.ebookPath) {
              sessionStorage.setItem("selectedEbookPath", fullChapterData.ebookPath);
            }

            // Call onChapterChange AFTER session storage update
            if (onChapterChange) {
              onChapterChange(value);
            }
            
            
            // Don't exit fullscreen mode when changing content - let user stay in fullscreen
          } else {
          }
        } catch (error) {
          console.error("Header: Error parsing stored chapters:", error);
        }
      } else {
        console.log("Header: No stored chapters found in sessionStorage");
      }
    } else {
      console.log("Header: Chapter not found in local options:", value);
    }
    
    // Clear loading state after processing (with delay to show feedback)
    setTimeout(() => {
      setIsLocalDropdownLoading(false);
      setChapterLoadSuccess(true);
      // Clear success message after 2 seconds
      setTimeout(() => {
        setChapterLoadSuccess(false);
      }, 2000);
    }, 300);
  };

  // Debug: Log chapterOptions when they change
  useEffect(() => {

    console.log("Chapter selector conditions:", { 
      showChapterSelector, 
      chapterSelection, 
      onChapterChange: !!onChapterChange, 
      chapterOptions: chapterOptions?.length || 0,
      localChapterOptions: localChapterOptions?.length || 0
    });
  }, [chapterOptions, localChapterOptions, showChapterSelector, chapterSelection, onChapterChange]);

  // Fetch chapters when class-subject selection changes
  useEffect(() => {
    if (!showChapterSelector) {
      return;
    }

    // If the parent controls chapterOptions (e.g. BookReaderPage), Header should not fetch
    // to avoid duplicate API calls for the same planClassId.
    if (chapterOptions !== undefined) {
      return;
    }

    if (combinedSelection && combinedOptions.length > 0) {
      const selectedOption = combinedOptions.find(opt => opt.id === combinedSelection);
      if (selectedOption && selectedOption.planClassId) {
        // Only fetch if this is a different planClassId than before
        if (selectedOption.planClassId !== lastPlanClassId) {
          
          // Store the current subject and class names
          sessionStorage.setItem("currentSubjectName", selectedOption.subjectName);
          sessionStorage.setItem("currentClassName", selectedOption.className);
          
          // Set flag to trigger auto-selection after chapters are loaded
          setShouldAutoSelect(true);
          setLastPlanClassId(selectedOption.planClassId);
          
          fetchChaptersForHeader(selectedOption.planClassId);
        } else {
          console.log("Header: Same planClassId, skipping fetch");
        }
      }
    }
  }, [combinedSelection, combinedOptions, lastPlanClassId]);

  // Auto-select first chapter when localChapterOptions are updated and shouldAutoSelect is true
  useEffect(() => {
    if (localChapterOptions.length > 0 && shouldAutoSelect) {
      const firstChapterId = localChapterOptions[0]?.id.toString();
// Only auto-select if no chapter is currently selected
      if (!chapterSelection || chapterSelection === "") {
        handleChapterSelectionChange(firstChapterId || "1");
      }
      
      setShouldAutoSelect(false); // Reset flag after checking
    }
  }, [localChapterOptions, shouldAutoSelect, chapterSelection]);
  
  // Detect landscape mode for mobile
  useEffect(() => {
    const checkOrientation = () => {
      const isLandscapeMode = window.innerWidth > window.innerHeight && window.innerWidth < 1024;
      setIsLandscape(isLandscapeMode);
    };

    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

return (
  
  <header
    ref={headerRef}
    className={`app-header h-20 fixed left-0 right-0 z-[100001] bg-white shadow-md w-full transition-all duration-300 ${isHeaderCollapsed ? '-top-20' : 'top-0'}`}
    style={{
      position: 'fixed' as any,
      left: 0,
      right: 0,
      width: '100%',
      zIndex: 100001,
      top: isHeaderCollapsed ? '-80px' : '0px',
    }}
  >
      <div className="flex items-center justify-between w-full">
        {/* Left side - Logo and Mobile Menu */}
        <div className="flex items-center gap-3">
          {/* Mobile Hamburger Menu - Visible only on screens < 901px */}
          {/* <div className="max-900:block hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="h-9 w-9"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div> */}
          
          {/* Logo */}
          <div 
            className={`header-brand ${location.pathname === "/" || location.pathname === "/prelogin" || location.pathname === "/reset-password" || location.pathname === "/new-password" ? 'cursor-default' : 'cursor-pointer'}`} 
            onClick={async () => {
              // Don't navigate if on login, prelogin, reset-password, or new-password pages
              if (location.pathname === "/" || location.pathname === "/prelogin" || location.pathname === "/reset-password" || location.pathname === "/new-password") {
                // console.log("Logo clicked on restricted page - staying on current page");
                return;
              }
              
              if (location.pathname === "/chapters") {
                navigate("/chapters");
              } else {
                // Otherwise navigate to chapters page
                navigate("/chapters");
              }
            }}
          >
            <img src={oxfordIgniteLogo} alt="Oxford Ignite" className="h-11 w-auto" />
          </div>
        

      </div>

        {/* Desktop Navigation - Hidden on screens < 901px */}
        <div className=" flex items-center gap-2 ">
          <div className="lg:flex hidden items-center gap-2 md:gap-4 ">
          {showClassSubjectSelector && combinedSelection && onCombinedChange && combinedOptions && (
            <Select value={combinedSelection} onValueChange={onCombinedChange}>
              <SelectTrigger className="flex w-[240px] bg-white dark:bg-white dark:text-black rounded-lg border-2 pointer-events-auto z-[99999]" data-radix-select-trigger>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  <SelectValue placeholder="Select class and subject" />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-white z-[999999] pointer-events-auto max-h-80 overflow-y-auto shadow-xl border border-border" data-radix-select-content style={{ position: 'fixed', minWidth: '240px' }}>
                {combinedOptions.map((option) => (
                  <SelectItem key={option.id} value={option.id} className="dark:text-black">
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {showChapterSelector && onChapterChange && (localChapterOptions.length > 0 || chapterOptions || isDropdownLoading || isLocalDropdownLoading) && (
            <Select value={chapterSelection || ""} onValueChange={handleChapterSelectionChange}>
              <SelectTrigger
                className="flex w-[240px] bg-white dark:bg-white dark:text-black rounded-lg border-2 pointer-events-auto z-[99999]"
                data-radix-select-trigger
                disabled={isLocalDropdownLoading || isDropdownLoading}
              >
                <div className="flex items-center gap-2">
                  <List className="w-4 h-4" />
                  {(isLocalDropdownLoading || isDropdownLoading) ? (
                    <span className="text-muted-foreground">Loading chapters...</span>
                  ) : (
                    <SelectValue placeholder="Select chapter">
                      {chapterSelection && (() => {
                        const selectedChapter = localChapterOptions.find(ch => ch.id.toString() === chapterSelection) || 
                                               chapterOptions?.find(ch => ch.id.toString() === chapterSelection);
                        return selectedChapter ? truncateText(selectedChapter.name, 20) : "Select chapter";
                      })()}
                    </SelectValue>
                  )}
                </div>
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-white z-[999999] pointer-events-auto max-h-80 overflow-y-auto shadow-xl border border-border" data-radix-select-content style={{ position: 'fixed', minWidth: '240px' }}>
                {(isLocalDropdownLoading || isDropdownLoading) ? (
                  <div className="p-3 text-center text-muted-foreground">
                    Loading chapters...
                  </div>
                ) : localChapterOptions && localChapterOptions.length > 0 ? (
                  localChapterOptions.map((chapter) => (
                    <div key={chapter.id} className="relative group w-full">
                      <SelectItem 
                        value={chapter.id.toString()} 
                        className="dark:text-black hover:bg-muted/50 transition-colors duration-200 w-full pr-8"
                        title={chapter.name}
                      >
                        <span className="truncate block">{truncateText(chapter.name, 25)}</span>
                      </SelectItem>
                      <div className="absolute left-full ml-2 top-1/2 transform -translate-y-1/2 px-3 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-[9999] max-w-xs">
                        <div className="truncate">{chapter.name}</div>
                        <div className="absolute right-full top-1/2 transform -translate-y-1/2 -mr-1 w-2 h-2 bg-gray-900 rotate-45"></div>
                      </div>
                    </div>
                  ))
                ) : chapterOptions && chapterOptions.length > 0 ? (
                  chapterOptions.map((chapter) => (
                    <div key={chapter.id} className="relative group w-full">
                      <SelectItem 
                        value={chapter.id.toString()} 
                        className="dark:text-black hover:bg-muted/50 transition-colors duration-200 w-full pr-8"
                        title={chapter.name}
                      >
                        <span className="truncate block">{truncateText(chapter.name, 25)}</span>
                      </SelectItem>
                      <div className="absolute left-full ml-2 top-1/2 transform -translate-y-1/2 px-3 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-[9999] max-w-xs">
                        <div className="truncate">{chapter.name}</div>
                        <div className="absolute right-full top-1/2 transform -translate-y-1/2 -mr-1 w-2 h-2 bg-gray-900 rotate-45"></div>
                      </div>
                    </div>
                  ))
                ) : (
                  <SelectItem value="no-chapters" disabled className="dark:text-black">
                    No chapters available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          )}

          {/* Teacher Tools buttons - positioned beside chapter dropdown */}
          {showChapterSelector && onChapterChange && (localChapterOptions.length > 0 || chapterOptions || isDropdownLoading || isLocalDropdownLoading) && location.pathname !== "/chapters" && (
            <>
              {/* Desktop View - Individual Buttons */}
              <div className="hidden md:flex items-center gap-2">
                {/* Learning Resources Button - Available for both Teachers and Students */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={showResources ? "default" : "outline"}
                      size="sm"
                      className={`h-9 px-3 rounded-lg border-2 ${showResources ? "bg-primary text-white" : "bg-white hover:bg-primary/100"}`}
                      onClick={() => {
                        onToggleResources?.();
                        onSetSelectedType?.("1");
                      }}
                    >
                      <Video className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Learning Resources</p>
                  </TooltipContent>
                </Tooltip>
                
                {/* Assessments Button - Available for both Teachers and Students */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={showAssessments ? "default" : "outline"}
                      size="sm"
                      className={`h-9 px-3 rounded-lg border-2 ${showAssessments ? "bg-primary text-white" : "bg-white hover:bg-primary/100"}`}
                      onClick={() => {
                        onToggleAssessments?.();
                        onSetSelectedType?.("2");
                      }}
                    >
                      <FileText className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Assessments</p>
                  </TooltipContent>
                </Tooltip>
                
                {/* Lesson Plans Button - Only for Teachers */}
                {userTypeName === "Teacher" && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant={showLessonPlans ? "default" : "outline"}
                        size="sm"
                        className={`h-9 px-3 rounded-lg border-2 ${showLessonPlans ? "bg-primary text-white" : "bg-white hover:bg-primary/100"}`}
                        onClick={() => {
                          onToggleLessonPlans?.();
                          onSetSelectedType?.("3");
                        }}
                      >
                        <BookMarked className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Lesson Plans</p>
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            </>
          )}
     
        </div>
            {pageType !== "login" && location.pathname !== "/prelogin" && location.pathname !== "/profile-settings" &&  location.pathname !== "/reset-password" && location.pathname !== "/new-password" && (
            <div className="lg:hidden flex">
           <Button
  variant="ghost"
  size="icon"
  onClick={() => {
    const newState = !isMobileMenuOpen;
    console.log('Toggling mobile menu. New state:', newState, 'Current path:', window.location.pathname);
    setIsMobileMenuOpen(newState);
    onMobileDropdownChange?.(newState);
    console.log('After state update, isMobileMenuOpen:', isMobileMenuOpen);
  }}
  className="h-9 w-9 ml-3 border border-gray-400 rounded-lg"
>
  <Menu className="h-5 w-5" />
</Button>
          </div>
          )}
          
          {/* Study Materials Menu - Mobile only */}
          {pageType !== "login" && location.pathname !== "/prelogin" && location.pathname !== "/profile-settings" &&  location.pathname !== "/reset-password" && location.pathname !== "/new-password" && location.pathname !== "/chapters" && (
            <div className="lg:hidden">
              {/* Menu Button */}
              <DropdownMenu modal={false} open={showMobileStudyMenu} onOpenChange={(open) => {
                setShowMobileStudyMenu(open);
                onMobileDropdownChange?.(open);
              }}>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-9 px-3 bg-white-600 text-black border border-gray-400 rounded-lg"
                  >
                    <BookOpen className="h-4 w-4 m-1" />
                    Study Materials
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56 mt-2 z-[999999]" style={{ zIndex: 999999, position: 'relative' }}>
                  <DropdownMenuSeparator />
                  
                  <DropdownMenuItem 
                    onClick={() => {
                      onToggleResources?.();
                      onSetSelectedType?.("1");
                      setShowMobileStudyMenu(false);
                      onMobileDropdownChange?.(false);
                    }}
                    className={showResources ? "bg-primary/10" : ""}
                  >
                    <Video className="w-4 h-4 mr-2" />
                    Learning Resources
                  </DropdownMenuItem>
                  
                  {/* Assessments */}
                  <DropdownMenuItem 
                    onClick={() => {
                      onToggleAssessments?.();
                      onSetSelectedType?.("2");
                      setShowMobileStudyMenu(false);
                      onMobileDropdownChange?.(false);
                    }}
                    className={showAssessments ? "bg-primary/10" : ""}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Assessments
                  </DropdownMenuItem>
                  
                  {/* Lesson Plans - Only for Teachers */}
                  {userTypeName === "Teacher" && (
                    <DropdownMenuItem 
                      onClick={() => {
                        onToggleLessonPlans?.();
                        onSetSelectedType?.("3");
                        setShowMobileStudyMenu(false);
                        onMobileDropdownChange?.(false);
                      }}
                      className={showLessonPlans ? "bg-primary/10" : ""}
                    >
                      <BookMarked className="w-4 h-4 mr-2" />
                      Lesson Plans
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          <div className="flex items-center gap-2">
          {/* Show Reports button only on default pages (not login or prelogin) */}
          {pageType === "default" && isAgreeTermsAndCondition !== 0 && location.pathname !== "/reset-password" && location.pathname !== "/new-password" && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigate("/reports-coming-soon")}
                  className="h-9 w-9 rounded-lg border-2"
                >
                  <BarChart3 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Reports</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
          {/* Navigation Icons - Desktop only - Chapter selector and Teacher Tools */}
          <div className=" md:flex items-center gap-2">
          </div>

          {/* Profile Dropdown - Always visible at right end of header */}
          {pageType !== "login"  && location.pathname !== "/reset-password" && location.pathname !== "/new-password" && (
            <DropdownMenu
              modal={false}
              open={isProfileDropdownOpen}
              onOpenChange={(open) => {
                setIsProfileDropdownOpen(open);
              }}
            >
              <DropdownMenuTrigger className="flex focus:outline-none">
                <Avatar className="w-9 h-9 cursor-pointer hover:opacity-90 transition-opacity relative">
                  {isImageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-primary"></div>
                    </div>
                  )}
                  <AvatarImage 
                    src={getProfileImageUrl(profileImage) || ""}
                    alt="Profile"
                    onLoad={() => setIsImageLoading(false)}
                    onError={() => {
                      console.error('Failed to load profile image');
                      setIsImageLoading(false);
                    }}
                    className={`object-cover w-full h-full ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
                  />
                  {!isImageLoading && !getProfileImageUrl(profileImage) && (
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {firstName?.[0]}{lastName?.[0] || 'U'}
                    </AvatarFallback>
                  )}
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 bg-popover border-border p-0 z-[100002] max-h-[60vh] max-[600px]:max-h-[50vh] overflow-y-auto" style={{ touchAction: 'auto', overscrollBehavior: 'contain' }}>
                <div className="p-4 text-center">
                  <div className="flex justify-center mb-3">
                    <Avatar className="w-16 h-16 cursor-pointer hover:opacity-90 transition-opacity relative">
                      {isImageLoading && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-primary"></div>
                        </div>
                      )}
                      <AvatarImage 
                        src={getProfileImageUrl(profileImage) || ""}
                        alt="Profile"
                        onLoad={() => setIsImageLoading(false)}
                        onError={() => {
                          console.error('Failed to load small profile image');
                          setIsImageLoading(false);
                        }}
                        className={`object-cover w-full h-full ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
                      />
                      {!isImageLoading && !getProfileImageUrl(profileImage) && (
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                          {firstName?.[0]}{lastName?.[0] || 'U'}
                        </AvatarFallback>
                      )}
                    </Avatar>
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">
                    {firstName || "User"}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-1">
                    {email || "No email available"}
                  </p>
                  <p className="text-xs text-muted-foreground">{userTypeName === "Teacher" ? "Teacher Account" : "Student Account"}</p>
                       
                  {(userTypeName === "Teacher" || userTypeName === "Student") && (
                    <div className="mt-3">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm" className="w-full text-xs h-8">
                            <Info className="w-3 h-3 mr-1.5" />
                            {userTypeName === "Teacher" ? "Teaching Details" : "Student Details"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-72 bg-popover z-[100003] max-w-[320px] max-h-[50vh] overflow-y-auto max-[600px]:w-[90vw] max-[600px]:max-w-[320px] max-[1024px]:max-h-[40vh]" align="center" side="bottom" sideOffset={5}>
                          <div className="space-y-3">
                            <div>
                              <h4 className="font-semibold text-sm mb-2 text-foreground">
                                {userTypeName === "Teacher" ? "Teaching Details" : "Student Details"}
                              </h4>
                              {userTypeName === "Teacher" ? (
                                <>
                                  {isLoadingTeachingDetails ? (
                                    <div className="text-xs text-muted-foreground text-center py-2">
                                      Loading teaching details...
                                    </div>
                                  ) : teachingDetails.length > 0 ? (
                                    <div className="space-y-2 text-xs text-muted-foreground pr-2">
                                      {Object.entries(getGroupedTeachingDetails()).map(([classSection, subjects]) => (
                                        <div key={classSection}>
                                          <p className="style={{fontWeight: '600'}} text-foreground mb-1">{classSection}</p>
                                          <p className="pl-3">{subjects.join(", ")}</p>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="text-xs text-muted-foreground text-center py-2">
                                      No teaching details available
                                    </div>
                                  )}
                                </>
                              ) : (
                                <>
                                  {isLoadingStudentDetails ? (
                                    <div className="text-xs text-muted-foreground text-center py-2">
                                      Loading student details...
                                    </div>
                                  ) : Array.isArray(studentDetails) && studentDetails.length > 0 ? (
                                    <div className="space-y-2 text-xs text-muted-foreground pr-2">
                                      {(() => {
                                        console.log("Student Details Debug - Raw Data:", studentDetails);
                                        console.log("Student Details Debug - Is Array:", Array.isArray(studentDetails));
                                        console.log("Student Details Debug - Length:", studentDetails.length);
                                        
                                        const grouped: { [key: string]: string[] } = {};
                                        studentDetails.forEach((item: any) => {
                                          const classSection = `${item.className}-${item.sectionName}`;
                                          
                                          if (!grouped[classSection]) {
                                            grouped[classSection] = [];
                                          }
                                          
                                          if (!grouped[classSection].includes(item.subjectName)) {
                                            grouped[classSection].push(item.subjectName);
                                          }
                                        });
                                        
                                        console.log("Student Details Debug - Grouped Data:", grouped);
                                        
                                        return Object.entries(grouped).map(([classSection, subjects]) => (
                                          <div key={classSection}>
                                            <p className="style={{fontWeight: '600'}} text-foreground mb-1">{classSection}</p>
                                            <p className="pl-3">{subjects.join(", ")}</p>
                                          </div>
                                        ));
                                      })()}
                                    </div>
                                  ) : (
                                    <div className="text-xs text-muted-foreground text-center py-2">
                                      No student details available
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  )}
                </div>
                <DropdownMenuSeparator className="my-0" />
                <div className="p-2">
                  {isAgreeTermsAndCondition !== 0 && (
                    <DropdownMenuItem 
                      className="cursor-pointer hover:bg-muted rounded-md"
                      onClick={() => navigate("/profile-settings")}
                    >
                      Profile Settings
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem 
                    className="cursor-pointer hover:bg-muted text-destructive rounded-md"
                    onClick={handleLogoutClick}
                  >
                    Logout
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Mobile Menu Drawer - Visible only on screens < lg */}
      {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-[100001]" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="fixed right-0 border rounded top-16 max-h-[calc(100vh-4rem)] w-80 bg-white shadow-xl flex flex-col z-[100002] mobile-menu-drawer overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-2 border-b flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Menu</h2>
                </div>
               <Button
  variant="ghost"
  size="icon"
  onClick={() => {
    // console.log('Mobile menu close button clicked');
    setIsMobileMenuOpen(false);
    onMobileDropdownChange?.(false); // Add this line
  }}
  className="h-8 w-8"
>
  <X className="h-4 w-4" />
</Button>
              </div>
            </div>
            
            <div className="flex-1 p-4 space-y-4 mobile-menu-content overflow-visible">
              {/* Class Subject Selector */}
              {showClassSubjectSelector && combinedSelection && onCombinedChange && combinedOptions && !isChapterDropdownOpen && (
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Class & Subject {isClassSubjectLoading && "(Loading...)"}
                  </label>
                  <Select value={combinedSelection} onValueChange={(value) => {
                    onCombinedChange(value);
                    // Don't close mobile menu immediately - let chapters load first
                  }} onOpenChange={(open) => {
                    setIsClassDropdownOpen(open);
                    if (open) {
                      setIsChapterDropdownOpen(false);
                    }
                  }}>
                    <SelectTrigger className="w-full bg-white dark:bg-white dark:text-black rounded-lg border-2">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4" />
                        <SelectValue placeholder="Select class and subject" />
                      </div>
                    </SelectTrigger>
                    <SelectContent position="popper" side="bottom" align="start" className="bg-white dark:bg-white h-auto overflow-y-auto fixed z-[100001]" data-side="bottom" style={{ maxHeight: window.innerWidth < 1024 ? '127px' : '150px'}}>
                      {combinedOptions.map((option) => (
                        <SelectItem key={option.id} value={option.id} className="dark:text-black">
                          {option.label}
                        </SelectItem>
                      ))}

                    </SelectContent>
                  </Select>
                

                </div>
              )}
              {/* Chapter Selector */}
              {showChapterSelector && onChapterChange && (localChapterOptions.length > 0 || chapterOptions || isDropdownLoading || isLocalDropdownLoading) && !isClassDropdownOpen && (
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Chapter {isLocalDropdownLoading && "(Loading...)"}
                  </label>
                  
                  {/* Show loading spinner when chapters are loading */}
                  {isClassSubjectLoading && !localChapterOptions.length && (
                    <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                      <span className="ml-2 text-sm text-gray-600">Loading chapters...</span>
                    </div>
                  )}
                  
                  {/* Show success message when chapter is loaded */}
                  {chapterLoadSuccess && (
                    <div className="flex items-center justify-center p-3 bg-green-50 rounded-lg mb-2">
                      <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center mr-2">
                        <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 8 8">
                          <path d="M2 4l2 2 4-4" stroke="currentColor" strokeWidth="2" fill="none"/>
                        </svg>
                      </div>
                      <span className="text-sm text-green-700">Chapter loaded successfully!</span>
                    </div>
                  )}
                  
                  {!isClassSubjectLoading && (
                  <Select value={(isLocalDropdownLoading || isDropdownLoading) ? "loading" : (chapterSelection || "")} onValueChange={(value) => {
                    handleChapterSelectionChange(value);
                    // Don't close mobile menu - let user keep it open for multiple selections
                  }} onOpenChange={(open) => {
                    setIsChapterDropdownOpen(open);
                    if (open) {
                      setIsClassDropdownOpen(false);
                    }
                  }}>
                    <SelectTrigger className="w-full bg-white dark:bg-white dark:text-black rounded-lg border-2">
                      <div className="flex items-center gap-2">
                        <List className="w-4 h-4" />
                        {(isLocalDropdownLoading || isDropdownLoading) ? (
                          <span className="text-muted-foreground">Loading chapters...</span>
                        ) : (
                          <SelectValue placeholder="Select chapter">
                            {chapterSelection && (() => {
                              const selectedChapter = localChapterOptions.find(ch => ch.id.toString() === chapterSelection) || 
                                                     chapterOptions?.find(ch => ch.id.toString() === chapterSelection);
                              return selectedChapter ? truncateText(selectedChapter.name, 25) : "Select chapter";
                            })()}
                          </SelectValue>
                        )}
                      </div>
                    </SelectTrigger>
                    <SelectContent position="popper" side="bottom" align="start" className="bg-white dark:bg-white h-auto  overflow-y-auto fixed z-[100001]" data-side="bottom" style={{ maxHeight: window.innerWidth < 1024 ? '127px' : '150px' }}>
                      {(isLocalDropdownLoading || isDropdownLoading) ? (
                        <div className="p-3 text-center text-muted-foreground">
                          Loading chapters...
                        </div>
                      ) : localChapterOptions && localChapterOptions.length > 0 ? (
                        localChapterOptions.map((chapter) => (
                          <SelectItem 
                            key={chapter.id}
                            value={chapter.id.toString()} 
                            className="dark:text-black hover:bg-muted/50"
                            title={chapter.name}
                          >
                            <span className="truncate block">{truncateText(chapter.name, 30)}</span>
                          </SelectItem>
                        ))
                      ) : chapterOptions && chapterOptions.length > 0 ? (
                        chapterOptions.map((chapter) => (
                          <SelectItem 
                            key={chapter.id}
                            value={chapter.id.toString()} 
                            className="dark:text-black hover:bg-muted/50"
                            title={chapter.name}
                          >
                            <span className="truncate block">{truncateText(chapter.name, 30)}</span>
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-chapters" disabled className="dark:text-black">
                          No chapters available
                        </SelectItem>
                      )}  
                    </SelectContent> 
                  </Select>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
export default Header;