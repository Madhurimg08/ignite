import { useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchRolePrivilegeList, type RolePrivilegeItem } from '@/services/rolePrivilegeService';
import { insertUserActivity } from '@/services/userActivityService';
import { getUserOrgInfo as getUserOrgInfoService } from '@/services/assetTrackingService';

const getOrCreateSessionId = (): string => {
  const existing = sessionStorage.getItem('userActivitySessionId');
  if (existing) {
    return existing;
  }

  let id = '';
  try {
    const w = window as any;
    if (w?.crypto?.randomUUID) {
      id = w.crypto.randomUUID();
    }
  } catch {
  }

  if (!id) {
    id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  try {
    sessionStorage.setItem('userActivitySessionId', id);
  } catch {
  }

  return id;
};

const normalizePrivUrls = (privUrl: string | null): string[] => {
  if (!privUrl) {
    return [];
  }
  return privUrl
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((u) => {
      try {
        // Some PrivUrl values may be absolute or relative; we only compare path.
        const parsed = new URL(u, window.location.origin);
        return parsed.pathname.toLowerCase();
      } catch {
        return u.toLowerCase();
      }
    });
};

const matchPrivilegeForPath = (items: RolePrivilegeItem[], path: string): RolePrivilegeItem | null => {
  const p = path.toLowerCase();

  // First try exact path match
  for (const it of items) {
    const urls = normalizePrivUrls(it.PrivUrl);
    if (urls.some((u) => u === p)) {
      return it;
    }
  }

  // Fallback: match by last segment heuristic (our SPA routes won't match .aspx)
  const seg = p.split('/').filter(Boolean).pop() || '';
  if (seg) {
    for (const it of items) {
      const urls = normalizePrivUrls(it.PrivUrl);
      if (urls.some((u) => u.includes(seg))) {
        return it;
      }
    }
  }

  // Special case: login page
  if (p === '/' || p === '/login' || p === '/oxfordignite' || p === '/oxfordignite/') {
    return {
      PrivId: 9999,
      PrivName: 'Login',
      PrivDescription: 'Login Page',
      PrivParentId: 0,
      PrivType: 1,
      PrivUrl: '/login',
      PrivilageCode: 'LOGIN001',
      Status: 0,
      ParentIDs: '0',
      order: -1,
      Rows: 0,
      OrderNo: 999,
    };
  }

  return null;
};

const resolveRoleId = (): number | null => {
  const roleIdRaw = sessionStorage.getItem('roleId') || sessionStorage.getItem('roleID') || '';
  const roleIdNum = Number(roleIdRaw);
  if (Number.isFinite(roleIdNum) && roleIdNum > 0) {
    return roleIdNum;
  }
  return null;
};

const normalizeName = (s: string) => s.trim().toLowerCase();

const shouldSkipRecentInsert = (key: string, windowMs: number) => {
  try {
    const prevKey = sessionStorage.getItem('userActivityLastInsertKey') || '';
    const prevTsRaw = sessionStorage.getItem('userActivityLastInsertTs') || '';
    const prevTs = Number(prevTsRaw);
    const now = Date.now();
    if (prevKey === key && Number.isFinite(prevTs) && now - prevTs >= 0 && now - prevTs < windowMs) {
      return true;
    }
    sessionStorage.setItem('userActivityLastInsertKey', key);
    sessionStorage.setItem('userActivityLastInsertTs', String(now));
  } catch {
    // ignore
  }
  return false;
};

const shouldSkipRecentAnyInsert = (windowMs: number) => {
  try {
    const prevTsRaw = sessionStorage.getItem('userActivityLastAnyInsertTs') || '';
    const prevTs = Number(prevTsRaw);
    const now = Date.now();
    if (Number.isFinite(prevTs) && now - prevTs >= 0 && now - prevTs < windowMs) {
      return true;
    }
    sessionStorage.setItem('userActivityLastAnyInsertTs', String(now));
  } catch {
    // ignore
  }
  return false;
};

const shouldSkipRecentShutdownInsert = (windowMs: number) => {
  try {
    const prevTsRaw = sessionStorage.getItem('userActivityShutdownLastTs') || '';
    const prevTs = Number(prevTsRaw);
    const now = Date.now();
    if (Number.isFinite(prevTs) && now - prevTs >= 0 && now - prevTs < windowMs) {
      return true;
    }
    sessionStorage.setItem('userActivityShutdownLastTs', String(now));
  } catch {
    // ignore
  }
  return false;
};

const shouldSkipRecentPanelEvent = (key: string, windowMs: number) => {
  try {
    const prevKey = sessionStorage.getItem('userActivityPanelLastKey') || '';
    const prevTsRaw = sessionStorage.getItem('userActivityPanelLastTs') || '';
    const prevTs = Number(prevTsRaw);
    const now = Date.now();
    if (prevKey === key && Number.isFinite(prevTs) && now - prevTs >= 0 && now - prevTs < windowMs) {
      return true;
    }
    sessionStorage.setItem('userActivityPanelLastKey', key);
    sessionStorage.setItem('userActivityPanelLastTs', String(now));
  } catch {
    // ignore
  }
  return false;
};

export default function UserActivityTracker() {
  const location = useLocation();

  const sessionId = useMemo(() => getOrCreateSessionId(), []);

  const authCacheRef = useRef<{ token: string; userId: number } | null>(null);
  const inFlightInsertKeysRef = useRef<Set<string>>(new Set());

  const privilegesRef = useRef<RolePrivilegeItem[] | null>(null);
  const privilegesRoleIdRef = useRef<number | null>(null);
  const orgInfoRef = useRef<{ organizationId: number; organizationName: string } | null>(null);
  const lastTrackedKeyRef = useRef<string>('');
  const lastTrackedModulePageRef = useRef<{ moduleId: number; pageId: number } | null>(null);
  const lastResolvedPayloadRef = useRef<{
    OrganizationID: number;
    ModuleID: number;
    PageID: number;
  } | null>(null);

  const ensureOrgInfo = async () => {
    if (orgInfoRef.current) {
      return orgInfoRef.current;
    }

    const userId = sessionStorage.getItem('userID') || '';
    const token = sessionStorage.getItem('authToken') || '';
    if (!userId || !token) {
      orgInfoRef.current = { organizationId: 0, organizationName: '' };
      return orgInfoRef.current;
    }

    const info = await getUserOrgInfoService({ userId, token });
    orgInfoRef.current = info;
    return info;
  };

  const ensurePrivileges = async (roleId: number) => {
    if (privilegesRef.current && privilegesRoleIdRef.current === roleId) {
      return privilegesRef.current;
    }

    const token = sessionStorage.getItem('authToken') || '';
    if (!token) {
      privilegesRef.current = [];
      privilegesRoleIdRef.current = roleId;
      return privilegesRef.current;
    }

    try {
      const resp = await fetchRolePrivilegeList({ token, roleId });
      const items = Array.isArray(resp?.data) ? resp.data : [];
      privilegesRef.current = items;
      privilegesRoleIdRef.current = roleId;
      return items;
    } catch {
      privilegesRef.current = [];
      privilegesRoleIdRef.current = roleId;
      return privilegesRef.current;
    }
  };

  // Track Teacher Tools popups
  const trackTeacherToolPopup = async (toolName: string, moduleId: number, pageId: number) => {
    const token = sessionStorage.getItem('authToken') || '';
    const userIdRaw = sessionStorage.getItem('userID') || '';
    const roleId = resolveRoleId();

    if (!token || !userIdRaw || !roleId) {
      return;
    }

    const userId = Number(userIdRaw);
    if (!userId) {
      return;
    }

    const org = await ensureOrgInfo();
    if (!org.organizationId) {
      return;
    }

    console.log(`Tracking Teacher Tool popup: ${toolName}`, { moduleId, pageId });
    console.trace('UserActivityTracker: trackTeacherToolPopup stack');

    const dedupeKey = `${userId}_${org.organizationId}_${pageId}_${moduleId}_${sessionId}_popup`;
    if (shouldSkipRecentInsert(dedupeKey, 800)) {
      return;
    }
    if (inFlightInsertKeysRef.current.has(dedupeKey)) {
      return;
    }
    inFlightInsertKeysRef.current.add(dedupeKey);

    try {
      await insertUserActivity({
        token,
        keepalive: false,
        payload: {
          ApplicationID: 1,
          AssetID: 0,
          ClientIP: '',
          EventID: 4,
          ExtraInformation: null,
          ModuleID: moduleId,
          OrganizationID: org.organizationId,
          PageID: pageId,
          SessionID: sessionId,
          URLReferrer: '',
          UserAgent: '',
          UserID: userId,
          UserLanguage: typeof navigator !== 'undefined' ? navigator.language : 'en-us',
          WorkSpaceID: 0,
        }
      }).catch(() => {
        // ignore
      });
    } finally {
      inFlightInsertKeysRef.current.delete(dedupeKey);
    }

    // Ensure shutdown handlers can close the currently active assessment child tab.
    lastTrackedModulePageRef.current = { moduleId, pageId };
    lastResolvedPayloadRef.current = {
      OrganizationID: org.organizationId,
      ModuleID: moduleId,
      PageID: pageId,
    };
  };

  const trackTeacherToolPanelOpen = async (panel: 'resources' | 'assessments' | 'lessonPlans') => {
    if (shouldSkipRecentPanelEvent(`panel_open_${panel}`, 300)) {
      return;
    }
    const roleId = resolveRoleId();
    if (!roleId) {
      return;
    }

    const privileges = await ensurePrivileges(roleId);
    if (!Array.isArray(privileges) || privileges.length === 0) {
      return;
    }

    const resolvePanelPrivilege = () => {
      const candidates = (() => {
        switch (panel) {
          case 'resources':
            return ['learning resources', 'resources'];
          case 'assessments':
            return ['assessments', 'assessment'];
          case 'lessonPlans':
            return ['lesson plans', 'lesson plan', 'lesson planner', 'lesson planning', 'lessonplan'];
        }
      })();

      return privileges.find((p) => {
        const name = normalizeName(p.PrivName || '');
        return candidates.some((c) => name.includes(c));
      });
    };

    const hit = resolvePanelPrivilege();

    if (!hit) {
      return;
    }

    await trackTeacherToolPopup(hit.PrivName, hit.PrivParentId ?? 0, hit.PrivId ?? 0);
  };

  const trackTeacherToolPanelClose = async (panel: 'resources' | 'assessments' | 'lessonPlans') => {
    // Backend SP updates the previous record EndTime when a new insert happens.
    // We trigger an insert on close as well so durations are updated when the user closes the panel
    // or switches to another panel.
    if (shouldSkipRecentPanelEvent(`panel_close_${panel}`, 300)) {
      return;
    }

    const roleId = resolveRoleId();
    if (!roleId) {
      return;
    }

    const privileges = await ensurePrivileges(roleId);
    if (!Array.isArray(privileges) || privileges.length === 0) {
      return;
    }

    const resolvePanelPrivilege = () => {
      const candidates = (() => {
        switch (panel) {
          case 'resources':
            return ['learning resources', 'resources'];
          case 'assessments':
            return ['assessments', 'assessment'];
          case 'lessonPlans':
            return ['lesson plans', 'lesson plan', 'lesson planner', 'lesson planning', 'lessonplan'];
        }
      })();

      return privileges.find((p) => {
        const name = normalizeName(p.PrivName || '');
        return candidates.some((c) => name.includes(c));
      });
    };

    const hit = resolvePanelPrivilege();
    if (!hit) {
      return;
    }

    const parentId = hit.PrivParentId ?? 0;
    const parent = privileges.find((p) => (p.PrivId ?? 0) === parentId) || null;
    if (!parent) {
      return;
    }

    // Insert the parent privilege once to resume the parent page (book-reader).
    // This will close the panel record in SP and start parent again.
    await trackTeacherToolPopup(parent.PrivName, parent.PrivParentId ?? 0, parent.PrivId ?? 0);
  };

  const trackTeacherAssessmentTabChange = async (tab: 'worksheets' | 'answerKeys') => {
    if (shouldSkipRecentPanelEvent(`assessments_tab_${tab}`, 300)) {
      return;
    }

    const roleId = resolveRoleId();
    if (!roleId) {
      return;
    }

    const privileges = await ensurePrivileges(roleId);
    if (!Array.isArray(privileges) || privileges.length === 0) {
      return;
    }

    const assessments = privileges.find((p) => {
      const name = normalizeName(p.PrivName || '');
      return name.includes('assessments') || name.includes('assessment');
    });
    if (!assessments) {
      return;
    }

    const wantedNames = tab === 'worksheets' ? ['worksheets', 'worksheet'] : ['answer keys', 'answer key'];
    const child = privileges.find((p) => {
      if ((p.PrivParentId ?? 0) !== (assessments.PrivId ?? 0)) {
        return false;
      }
      const name = normalizeName(p.PrivName || '');
      return wantedNames.some((w) => name.includes(w));
    });

    if (!child) {
      return;
    }

    const token = sessionStorage.getItem('authToken') || '';
    const userIdRaw = sessionStorage.getItem('userID') || '';
    if (!token || !userIdRaw) {
      return;
    }
    const userId = Number(userIdRaw);
    if (!userId) {
      return;
    }

    authCacheRef.current = { token, userId };
    const org = await ensureOrgInfo();
    if (!org.organizationId) {
      return;
    }

    const moduleId = child.PrivParentId ?? 0;
    const pageId = child.PrivId ?? 0;
    if (!pageId) {
      return;
    }

    const dedupeKey = `${userId}_${org.organizationId}_${pageId}_${moduleId}_${sessionId}_assessments_tab`;
    if (shouldSkipRecentInsert(dedupeKey, 800)) {
      return;
    }
    if (inFlightInsertKeysRef.current.has(dedupeKey)) {
      return;
    }
    inFlightInsertKeysRef.current.add(dedupeKey);

    try {
      await insertUserActivity({
        token,
        keepalive: false,
        payload: {
          ApplicationID: 1,
          AssetID: 0,
          ClientIP: '',
          EventID: 4,
          ExtraInformation: null,
          ModuleID: moduleId,
          OrganizationID: org.organizationId,
          PageID: pageId,
          SessionID: sessionId,
          URLReferrer: '',
          UserAgent: '',
          UserID: userId,
          UserLanguage: typeof navigator !== 'undefined' ? navigator.language : 'en-us',
          WorkSpaceID: 0,
        }
      }).catch(() => {
        // ignore
      });
    } finally {
      inFlightInsertKeysRef.current.delete(dedupeKey);
    }
  };

  const trackHeaderPopup = async (popup: 'profile') => {
    const roleId = resolveRoleId();
    if (!roleId) {
      return;
    }

    const privileges = await ensurePrivileges(roleId);
    if (!Array.isArray(privileges) || privileges.length === 0) {
      return;
    }

    const resolvePopupPrivilege = () => {
      const candidates = (() => {
        switch (popup) {
          case 'profile':
            return ['profile', 'my profile', 'user profile', 'teacher profile', 'student profile'];
        }
      })();

      return privileges.find((p) => {
        const name = normalizeName(p.PrivName || '');
        return candidates.some((c) => name.includes(c));
      });
    };

    const hit = resolvePopupPrivilege();
    if (hit) {
      await trackTeacherToolPopup(hit.PrivName, hit.PrivParentId ?? 0, hit.PrivId ?? 0);
      return;
    }

    // If we cannot resolve a dedicated privilege for the popup, skip tracking.
    // Falling back to the current page privilege can create duplicate page rows
    // (e.g. Chapters page) when popups auto-close during navigation.
    return;
  };

  const trackHeaderPopupOpen = async (popup: 'profile') => {
    await trackHeaderPopup(popup);
  };

  const trackHeaderPopupClose = async (popup: 'profile') => {
    await trackHeaderPopup(popup);
  };

  const trackTeacherReturnToEbookView = async () => {
    if (shouldSkipRecentPanelEvent('return_to_ebook_view', 300)) {
      return;
    }

    const roleId = resolveRoleId();
    if (!roleId) {
      return;
    }

    const privileges = await ensurePrivileges(roleId);
    if (!Array.isArray(privileges) || privileges.length === 0) {
      return;
    }

    const hit = privileges.find((p) => {
      const name = normalizeName(p.PrivName || '');
      return name.includes('ebook view') || name.includes('ebook reader');
    });

    if (!hit) {
      return;
    }

    await trackTeacherToolPopup(hit.PrivName, hit.PrivParentId ?? 0, hit.PrivId ?? 0);
  };

  // Make function available globally for Teacher Tools to call
  useEffect(() => {
    (window as any).trackTeacherToolPopup = trackTeacherToolPopup;
    (window as any).trackTeacherToolPanelOpen = trackTeacherToolPanelOpen;
    (window as any).trackTeacherToolPanelClose = trackTeacherToolPanelClose;
    (window as any).trackTeacherAssessmentTabChange = trackTeacherAssessmentTabChange;
    (window as any).trackHeaderPopupOpen = trackHeaderPopupOpen;
    (window as any).trackHeaderPopupClose = trackHeaderPopupClose;
    (window as any).trackTeacherReturnToEbookView = trackTeacherReturnToEbookView;
    return () => {
      delete (window as any).trackTeacherToolPopup;
      delete (window as any).trackTeacherToolPanelOpen;
      delete (window as any).trackTeacherToolPanelClose;
      delete (window as any).trackTeacherAssessmentTabChange;
      delete (window as any).trackHeaderPopupOpen;
      delete (window as any).trackHeaderPopupClose;
      delete (window as any).trackTeacherReturnToEbookView;
    };
  }, []);

  const updatePreviousPageEndTime = async () => {
    if (!lastTrackedModulePageRef.current) {
      return;
    }

    const token = sessionStorage.getItem('authToken') || '';
    const userIdRaw = sessionStorage.getItem('userID') || '';
    const roleId = resolveRoleId();

    if (!token || !userIdRaw || !roleId) {
      return;
    }

    const userId = Number(userIdRaw);
    if (!userId) {
      return;
    }

    const org = await ensureOrgInfo();
    console.log('org info:', org);
    if (!org.organizationId) {
      console.log('Skipping track: no organizationId');
      return;
    }

    await insertUserActivity({
      token,
      keepalive: false,
      payload: {
        ApplicationID: 1,
        AssetID: 0,
        ClientIP: '',
        EventID: 4,
        ExtraInformation: null,
        ModuleID: lastTrackedModulePageRef.current.moduleId,
        OrganizationID: org.organizationId,
        PageID: lastTrackedModulePageRef.current.pageId,
        SessionID: sessionId,
        URLReferrer: '',
        UserAgent: '',
        UserID: userId,
        UserLanguage: typeof navigator !== 'undefined' ? navigator.language : 'en-us',
        WorkSpaceID: 0,
      }
    }).catch(() => {
      // ignore
    });

    lastTrackedModulePageRef.current = null;
  };

  const postCachedCloseEvent = (keepalive: boolean) => {
    try {
      if (shouldSkipRecentShutdownInsert(1000)) {
        return false;
      }
      const token = sessionStorage.getItem('authToken') || authCacheRef.current?.token || '';
      const userIdRaw = sessionStorage.getItem('userID') || '';
      const roleId = resolveRoleId();
      const userId = Number(userIdRaw) || authCacheRef.current?.userId || 0;
      const cached = lastResolvedPayloadRef.current;
      if (!token || !userId || !roleId || !cached) {
        return false;
      }

      // Post a minimal insert using cached Module/Page/Org so SP updates EndTime of previous row.
      // This avoids async org/privilege lookups that often fail during tab close.
      insertUserActivity({
        token,
        keepalive,
        payload: {
          ApplicationID: 1,
          AssetID: 0,
          ClientIP: '',
          EventID: 4,
          ExtraInformation: null,
          ModuleID: cached.ModuleID,
          OrganizationID: cached.OrganizationID,
          PageID: cached.PageID,
          SessionID: sessionId,
          URLReferrer: '',
          UserAgent: '',
          UserID: userId,
          UserLanguage: typeof navigator !== 'undefined' ? navigator.language : 'en-us',
          WorkSpaceID: 0,
        }
      }).catch(() => {
        // ignore
      });
      return true;
    } catch {
      // ignore
      return false;
    }
  };

  const trackNow = async (opts: { path: string; keepalive?: boolean }) => {
    console.log('trackNow called for path:', opts.path);
    console.trace('UserActivityTracker: trackNow stack');
    const token = sessionStorage.getItem('authToken') || '';
    const userIdRaw = sessionStorage.getItem('userID') || '';
    const roleId = resolveRoleId();

    console.log('token exists:', !!token);
    console.log('userId exists:', !!userIdRaw);
    console.log('roleId:', roleId);

    if (!token || !userIdRaw || !roleId) {
      console.log('Skipping track: missing token/userId/roleId');
      return;
    }

    const userId = Number(userIdRaw);
    if (!userId) {
      return;
    }

    const org = await ensureOrgInfo();
    console.log('org info:', org);
    if (!org.organizationId) {
      console.log('Skipping track: no organizationId');
      return;
    }

    const privileges = await ensurePrivileges(roleId);
    const match = matchPrivilegeForPath(privileges, opts.path);
    
    console.log('privileges count:', privileges.length);
    console.log('match for path', opts.path, ':', match);

    const moduleId = match?.PrivParentId ?? 0;
    const pageId = match?.PrivId ?? 0;

    console.log('moduleId:', moduleId, 'pageId:', pageId);

    if (pageId === 0) {
      console.log('Skipping track: no pageId');
      return;
    }

    const key = `${userId}_${org.organizationId}_${pageId}_${moduleId}_${sessionId}`;
    if (lastTrackedKeyRef.current === key) {
      return;
    }
    lastTrackedKeyRef.current = key;

    // Prevent duplicates when the same page is reported repeatedly within a short window.
    if (shouldSkipRecentInsert(`${key}_route`, 800)) {
      return;
    }

    await insertUserActivity({
      token,
      keepalive: opts.keepalive ?? false,
      payload: {
        ApplicationID: 1,
        AssetID: 0,
        ClientIP: '',
        EventID: 4,
        ExtraInformation: null,
        ModuleID: moduleId,
        OrganizationID: org.organizationId,
        PageID: pageId,
        SessionID: sessionId,
        URLReferrer: '',
        UserAgent: '',
        UserID: userId,
        UserLanguage: typeof navigator !== 'undefined' ? navigator.language : 'en-us',
        WorkSpaceID: 0,
      }
    }).catch(() => {
      // ignore
    });

    // Remember current page for next EndTime update
    lastTrackedModulePageRef.current = { moduleId, pageId };
    lastResolvedPayloadRef.current = {
      OrganizationID: org.organizationId,
      ModuleID: moduleId,
      PageID: pageId,
    };
  };

  useEffect(() => {
    console.log('UserActivityTracker: pathname changed to', location.pathname);
    trackNow({ path: location.pathname });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    const onPageHide = () => {
      const ok = postCachedCloseEvent(true);
      if (!ok) {
        trackNow({ path: window.location.pathname, keepalive: true });
      }
    };

    const onLogout = () => {
      // Logout clears sessionStorage immediately in Header, so update end time first.
      // Single best-effort insert is enough: SP will update the previous row EndTime.
      const ok = postCachedCloseEvent(true);
      if (!ok) {
        trackNow({ path: window.location.pathname, keepalive: true });
      }
      lastTrackedModulePageRef.current = null;
    };

    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('ignite:logout', onLogout);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('ignite:logout', onLogout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
