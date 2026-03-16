// API Configuration - Centralized base URLs for all services

import { getAdminUrlSync, getApiBaseUrlSync } from '@/utils/config';

export const API_BASE_URL = getApiBaseUrlSync();
export const ADMIN_BASE_URL = getAdminUrlSync();

const base = () => getApiBaseUrlSync();
const admin = () => getAdminUrlSync();

// Service-specific base URLs
export const API_ENDPOINTS = {
  // Authentication endpoints
  AUTH: {
    LOGIN: () => `${base()}/login`,
    TOKEN: () => `${base()}/api/token`,
    LOGOUT: () => `${base()}/logout`,
    RESET_PASSWORD: () => `${base()}/reset-password`,
  },
  
  // User management endpoints
  USER: {
    BASE: () => `${base()}/users`,
    DETAILS: (userId: string) => `${base()}/users/get-user-details/${userId}`,
    VERIFY_DETAILS: (queryString: string) => `${base()}/api/UserDetails?${queryString}`,
    UPDATE: () => `${base()}/users/update-profile`,
    UPDATE_USER_DETAILS: () => `${base()}/users/update-user-details`,
    CHANGE_PASSWORD: () => `${base()}/login/change-password`,
  },
  
  // Content endpoints
  CONTENT: {
    BASE: () => `${base()}/content`,
    CHAPTERS: (userId: string, planClassId: string) => 
      `${base()}/chapters?userId=${userId}&planClassId=${planClassId}`,
    LESSON_PLANS: () => `${base()}/lesson-plans`,
    ASSESSMENTS: () => `${base()}/assessments`,
    RESOURCES: () => `${base()}/resources`,
  },

  CLASS_SUBJECTS: {
    LIST: (userId: string, planClassId: string | number) =>
      `${base()}/class-subjects?userId=${userId}&planClassID=${String(planClassId)}`,
    CHAPTERS_LIST: (userId: string, planClassId: string | number) =>
      `${base()}/class-subjects/chapters?userId=${userId}&planClassId=${String(planClassId)}`,
    CHAPTERS: (userId: string, planClassId: string, chapterId: string) =>
      `${base()}/class-subjects/chapters?userId=${userId}&planClassId=${planClassId}&chapterId=${chapterId}`,
    CHAPTER_RESOURCES: (
      userId: string,
      planClassId: string,
      chapterId: string,
      resourceType: string,
      type: string
    ) =>
      `${base()}/class-subjects/chapter-resources?userId=${userId}&planClassId=${planClassId}&chapterId=${chapterId}&resourceType=${resourceType}&type=${type}`,
  },
  
  // Progress tracking endpoints
  PROGRESS: {
    BASE: () => `${base()}/progress`,
    TRACK: () => `${base()}/track-progress`,
    COMPLETION: () => `${base()}/mark-complete`,
  },

  USER_PROGRESS: {
    SEARCH: (queryString: string) => `${base()}/api/UserProgress/search?${queryString}`,
    UPDATE: () => `${base()}/api/UserProgress/update`,
  },

  TEACHER: {
    DETAILS: (userId: string) => `${base()}/teachers/${userId}`,
  },
  
  // File upload endpoints
  UPLOAD: {
    PROFILE_IMAGE: () => `${base()}/upload/profile-image`,
    DOCUMENT: () => `${base()}/upload/document`,
  },

  ASSET_TRACKING: {
    SAVE: () => `${base()}/api/AssetTracking/save`,
  },

  ROLE_PRIVILEGE: {
    LIST: (queryString: string) => `${base()}/api/RolePrivilege/list?${queryString}`,
  },

  USER_ACTIVITY: {
    INSERT: () => `${base()}/api/UserActivity/insert`,
  },
  
  // External links
  EXTERNAL: {
    ADMIN_LOGIN: () => admin(),
    ADMIN: () => admin(),
    SUPPORT: () => `${base()}/support`,
    HELP: () => `${base()}/help`,
  }
} as const;

// Page-specific base URLs for routing
export const PAGE_BASE_URLS = {
  LOGIN: '/login',
  PROFILE_SETTINGS: '/profile-settings',
  PRELOGIN: '/prelogin',
  CHAPTERS: '/chapters',
  DASHBOARD: '/dashboard',
  BOOK_READER: '/book-reader',
  ADMIN: ADMIN_BASE_URL,
} as const;

// Default configurations
export const DEFAULT_CONFIG = {
  API_TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  CACHE_DURATION: 30 * 60 * 1000, // 30 minutes in milliseconds
  SCROLL_THRESHOLD: 100,
  ZOOM_MIN: 0.5,
  ZOOM_MAX: 3.0,
  ZOOM_STEP: 0.25,
} as const;

// Export main API base URL for backward compatibility
export default API_BASE_URL;
