/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Header } from './components/Header';
import { AboutSection } from './components/AboutSection';
import { ExperienceSection } from './components/ExperienceSection';
import { DeliverablesSection } from './components/DeliverablesSection';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ToastContainer, ToastMessage } from './components/Toast';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { AdminModal } from './components/AdminModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PostsFeedView } from './components/PostsFeedView';
import { ScrollProgressBar } from './components/MotionPrimitives';

import { Language, Moment, Comment, SystemSettings, ClipzoneImage, FeedPost } from './types';
import {
  STORAGE_KEYS,
  DEFAULT_SYSTEM_SETTINGS,
  DEFAULT_MOMENTS,
  DEFAULT_COMMENTS_MAP,
} from './data/defaults';
import {
  subscribeToClipzoneImages,
  subscribeToSystemSettings,
  subscribeToFeedPosts,
} from './services/firebase';

declare global {
  interface Window {
    __INITIAL_POSTS__?: FeedPost[];
  }
}

const LOCAL_POSTS_CACHE_KEY = 'rajababu_news_posts_cache_v4';

const toLightweightCachePosts = (posts: FeedPost[]): FeedPost[] =>
  posts.map((p) => ({
    ...p,
    authorPhoto: '/favicon-96x96.png',
    images: Array.isArray(p.images)
      ? p.images.map((img, idx) =>
          typeof img === 'string' && img.startsWith('data:image/')
            ? idx === 0
              ? `/api/post-image/${p.id}.jpg`
              : `/api/post-image/${p.id}.jpg?idx=${idx}`
            : img
        )
      : [],
  }));

const FIXED_HERO_IMAGE = '/hero-portrait.png';

// Helper converter functions
const clipzoneImageToMoment = (img: ClipzoneImage): Moment => ({
  id: img.id,
  titleEn: img.title,
  titleNe: img.titleNe || img.title,
  descEn: img.description || '',
  descNe: img.descNe || img.description || '',
  imgUrl: img.imgUrl,
  likes: img.likes || 0,
  category: img.category || 'HamroLms',
  date: img.uploadDate ? new Date(img.uploadDate).toLocaleDateString() : 'Recent',
  isUserUploaded: true,
  uploadedAt: img.uploadDate,
  lastModified: Date.now(),
});

export default function App() {
  // 1. Language State
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LANGUAGE);
    return saved === 'NE' || saved === 'EN' ? saved : 'EN';
  });

  // Helper to ensure profile and about settings strictly reflect developer/student/AI explainer status
  const sanitizeSettings = (raw: any): SystemSettings => {
    return {
      ...DEFAULT_SYSTEM_SETTINGS,
      ...(raw || {}),
      profile: {
        ...DEFAULT_SYSTEM_SETTINGS.profile,
        ...(raw?.profile || {}),
        name: 'Rajababu Mehta',
        titleEn: DEFAULT_SYSTEM_SETTINGS.profile.titleEn,
        titleNe: DEFAULT_SYSTEM_SETTINGS.profile.titleNe,
        taglineEn: DEFAULT_SYSTEM_SETTINGS.profile.taglineEn,
        taglineNe: DEFAULT_SYSTEM_SETTINGS.profile.taglineNe,
        welcomeBadgeEn: DEFAULT_SYSTEM_SETTINGS.profile.welcomeBadgeEn,
        welcomeBadgeNe: DEFAULT_SYSTEM_SETTINGS.profile.welcomeBadgeNe,
        heroImage: FIXED_HERO_IMAGE,
      },
      about: {
        ...DEFAULT_SYSTEM_SETTINGS.about,
        ...(raw?.about || {}),
        headingEn: DEFAULT_SYSTEM_SETTINGS.about.headingEn,
        headingNe: DEFAULT_SYSTEM_SETTINGS.about.headingNe,
        badgeEn: DEFAULT_SYSTEM_SETTINGS.about.badgeEn,
        badgeNe: DEFAULT_SYSTEM_SETTINGS.about.badgeNe,
        bioParagraph1En: DEFAULT_SYSTEM_SETTINGS.about.bioParagraph1En,
        bioParagraph1Ne: DEFAULT_SYSTEM_SETTINGS.about.bioParagraph1Ne,
        bioParagraph2En: DEFAULT_SYSTEM_SETTINGS.about.bioParagraph2En,
        bioParagraph2Ne: DEFAULT_SYSTEM_SETTINGS.about.bioParagraph2Ne,
        mottoEn: DEFAULT_SYSTEM_SETTINGS.about.mottoEn,
        mottoNe: DEFAULT_SYSTEM_SETTINGS.about.mottoNe,
        values: DEFAULT_SYSTEM_SETTINGS.about.values,
      },
      experience: {
        ...DEFAULT_SYSTEM_SETTINGS.experience,
        ...(raw?.experience || {}),
        badgeEn: DEFAULT_SYSTEM_SETTINGS.experience.badgeEn,
        badgeNe: DEFAULT_SYSTEM_SETTINGS.experience.badgeNe,
        headingEn: DEFAULT_SYSTEM_SETTINGS.experience.headingEn,
        headingNe: DEFAULT_SYSTEM_SETTINGS.experience.headingNe,
        skills: DEFAULT_SYSTEM_SETTINGS.experience.skills,
        milestones: DEFAULT_SYSTEM_SETTINGS.experience.milestones,
        quoteEn: DEFAULT_SYSTEM_SETTINGS.experience.quoteEn,
        quoteNe: DEFAULT_SYSTEM_SETTINGS.experience.quoteNe,
        quoteAuthor: DEFAULT_SYSTEM_SETTINGS.experience.quoteAuthor,
      },
      contact: {
        ...DEFAULT_SYSTEM_SETTINGS.contact,
        ...(raw?.contact || {}),
        headingEn: '',
        headingNe: '',
        email: 'support@rajababumehta.com.np',
        phone: '9816689232',
        locationEn: 'Birgunj, Nepal',
        locationNe: 'वीरगञ्ज, नेपाल',
        facebookUrl: 'https://www.facebook.com/share/1JMEFsQwNA/',
        instagramUrl: 'https://www.instagram.com/mr.rajababumehta',
        whatsappNumber: '9816689232',
      },
      autoLikes: {
        ...DEFAULT_SYSTEM_SETTINGS.autoLikes,
        ...(raw?.autoLikes || {}),
      },
    };
  };

  // 2. System Settings State (Profile, About, Experience, Contact, AutoLikes)
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SYSTEM_SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        const cleaned = sanitizeSettings(parsed);
        localStorage.setItem(STORAGE_KEYS.SYSTEM_SETTINGS, JSON.stringify(cleaned));
        return cleaned;
      }
    } catch (e) {
      console.error('Failed to load system settings from localStorage', e);
    }
    return DEFAULT_SYSTEM_SETTINGS;
  });

  // 3. Moments Gallery State
  const [moments, setMoments] = useState<Moment[]>(() => {
    try {
      const deletedIdsStr = localStorage.getItem(STORAGE_KEYS.DELETED_MOMENT_IDS);
      const deletedIds: string[] = deletedIdsStr ? JSON.parse(deletedIdsStr) : [];

      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_MOMENTS);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Filter out legacy unsplash mock images, ai generated images and deleted IDs
          const validMoments = parsed.filter(
            (m: Moment) =>
              !deletedIds.includes(m.id) &&
              !m.imgUrl?.includes('unsplash.com') &&
              !m.imgUrl?.includes('rajababu_nature_moment') &&
              !['moment-1', 'moment-2', 'moment-3', 'moment-4', 'moment-5', 'moment-6', 'moment-rajababu-nature'].includes(m.id)
          );
          const defaultUniques = DEFAULT_MOMENTS.filter(
            (def) => !deletedIds.includes(def.id) && !validMoments.some((v) => v.id === def.id)
          );
          if (validMoments.length > 0 || defaultUniques.length > 0) {
            return [...validMoments, ...defaultUniques].map((m) => ({ ...m, imgUrl: '' }));
          }
        }
      }
      return DEFAULT_MOMENTS.filter((m) => !deletedIds.includes(m.id)).map((m) => ({ ...m, imgUrl: '' }));
    } catch (e) {
      console.error('Failed to load moments from localStorage', e);
    }
    return DEFAULT_MOMENTS;
  });

  // 4. Comments Map State
  const [commentsMap, setCommentsMap] = useState<Record<string, Comment[]>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMMENTS_MAP);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load comments from localStorage', e);
    }
    return DEFAULT_COMMENTS_MAP;
  });

  // 5. User Liked Moments (Browser state)
  const [userLikedMoments, setUserLikedMoments] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER_LIKED_MOMENTS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load liked moments', e);
    }
    return [];
  });

  // 6. Toast Notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // 7. Firebase Admin Modal State
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const handleOpenAdmin = () => setIsAdminOpen(true);
  const handleCloseAdmin = () => setIsAdminOpen(false);

  // 7.5 Prefetched News & Official Posts (0ms instant load for Posts section)
  const [prefetchedPosts, setPrefetchedPosts] = useState<FeedPost[]>(() => {
    if (typeof window !== 'undefined' && Array.isArray(window.__INITIAL_POSTS__) && window.__INITIAL_POSTS__.length > 0) {
      return window.__INITIAL_POSTS__;
    }
    try {
      const raw = localStorage.getItem(LOCAL_POSTS_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [];
  });
  const [hasResolvedPosts, setHasResolvedPosts] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && Array.isArray(window.__INITIAL_POSTS__) && window.__INITIAL_POSTS__.length > 0) {
      return true;
    }
    try {
      const raw = localStorage.getItem(LOCAL_POSTS_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return true;
      }
    } catch {}
    return false;
  });

  // 8. Posts Feed View State (Directly open post section & details on shared links)
  const [isPostsViewOpen, setIsPostsViewOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const urlParams = new URLSearchParams(window.location.search);
    const postParam = urlParams.get('post');
    const pathname = window.location.pathname;
    const pathMatch = pathname.match(/^\/(?:posts|post|news)\/([a-zA-Z0-9_\-]+)/);
    const hash = window.location.hash;
    let savedSession: string | null = null;
    try {
      savedSession = sessionStorage.getItem('open_post_id');
    } catch {}
    return Boolean(
      postParam ||
      pathMatch ||
      pathname === '/posts' ||
      pathname === '/news' ||
      hash.startsWith('#post-') ||
      hash.startsWith('#post/') ||
      hash === '#posts' ||
      savedSession
    );
  });

  const [initialPostId, setInitialPostId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const urlParams = new URLSearchParams(window.location.search);
    const postParam = urlParams.get('post');
    if (postParam) return postParam;
    const pathname = window.location.pathname;
    const pathMatch = pathname.match(/^\/(?:posts|post|news)\/([a-zA-Z0-9_\-]+)/);
    if (pathMatch) return pathMatch[1];
    const hash = window.location.hash;
    if (hash.startsWith('#post-')) return hash.replace('#post-', '');
    if (hash.startsWith('#post/')) return hash.replace('#post/', '');
    try {
      const saved = sessionStorage.getItem('open_post_id');
      if (saved) {
        sessionStorage.removeItem('open_post_id');
        return saved;
      }
    } catch {}
    return null;
  });

  useEffect(() => {
    const handleUrlRouting = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const postParam = urlParams.get('post');
      const hash = window.location.hash;
      const pathname = window.location.pathname;
      const pathMatch = pathname.match(/^\/(?:posts|post|news)\/([a-zA-Z0-9_\-]+)/);

      let targetPost: string | null = null;
      if (postParam) {
        targetPost = postParam;
      } else if (pathMatch) {
        targetPost = pathMatch[1];
      } else if (hash.startsWith('#post-')) {
        targetPost = hash.replace('#post-', '');
      } else if (hash.startsWith('#post/')) {
        targetPost = hash.replace('#post/', '');
      }

      if (targetPost) {
        setInitialPostId(targetPost);
        setIsPostsViewOpen(true);
      } else if (hash === '#posts' || pathname === '/posts' || pathname === '/news') {
        setIsPostsViewOpen(true);
        setInitialPostId(null);
      } else if (hash === '' && !postParam && !pathMatch && (pathname === '/' || pathname === '') && isPostsViewOpen) {
        setIsPostsViewOpen(false);
        setInitialPostId(null);
      }
    };

    handleUrlRouting();
    window.addEventListener('hashchange', handleUrlRouting);
    window.addEventListener('popstate', handleUrlRouting);
    return () => {
      window.removeEventListener('hashchange', handleUrlRouting);
      window.removeEventListener('popstate', handleUrlRouting);
    };
  }, [isPostsViewOpen]);

  const handleOpenPosts = () => {
    window.location.hash = 'posts';
    setInitialPostId(null);
    setIsPostsViewOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClosePosts = () => {
    window.history.pushState(null, '', window.location.pathname);
    setIsPostsViewOpen(false);
    setInitialPostId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Global keyboard shortcut to open Admin panel: Ctrl+Shift+A or Cmd+Shift+A
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setIsAdminOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 3800);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync state changes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
    document.title =
      language === 'NE'
        ? 'राजाबाबु मेहता | HamroLms का संस्थापक, एआई वेबसाइट डेभलपर'
        : 'Rajababu Mehta | Founder of HamroLms & AI Website Developer';
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SYSTEM_SETTINGS, JSON.stringify(systemSettings));
    } catch (e) {
      console.error('Failed to save system settings', e);
    }
  }, [systemSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_MOMENTS, JSON.stringify(moments));
    } catch (e) {
      console.error('Failed to save moments', e);
    }
  }, [moments]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COMMENTS_MAP, JSON.stringify(commentsMap));
    } catch (e) {
      console.error('Failed to save comments', e);
    }
  }, [commentsMap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_LIKED_MOMENTS, JSON.stringify(userLikedMoments));
    } catch (e) {
      console.error('Failed to save user liked moments', e);
    }
  }, [userLikedMoments]);

  // Realtime Firestore System Settings (About info, stats, etc.)
  useEffect(() => {
    const unsubscribeSettings = subscribeToSystemSettings((remoteSettings) => {
      if (remoteSettings) {
        setSystemSettings((prev) => {
          const merged = sanitizeSettings({
            ...prev,
            ...remoteSettings,
          });
          return merged;
        });
      }
    });
    return () => unsubscribeSettings();
  }, []);

  // Realtime Firestore Images Subscriber
  useEffect(() => {
    const unsubscribeImages = subscribeToClipzoneImages((fbImages) => {
      if (fbImages && fbImages.length > 0) {
        const deletedIdsStr = localStorage.getItem(STORAGE_KEYS.DELETED_MOMENT_IDS);
        const deletedIds: string[] = deletedIdsStr ? JSON.parse(deletedIdsStr) : [];

        const convertedMoments = fbImages
          .filter((img) => !deletedIds.includes(img.id))
          .map(clipzoneImageToMoment);

        setMoments((prev) => {
          const fbIdSet = new Set(convertedMoments.map((m) => m.id));
          const existingNonFb = prev.filter((m) => !fbIdSet.has(m.id) && !deletedIds.includes(m.id));
          return [...convertedMoments, ...existingNonFb];
        });
      }
    });

    return () => unsubscribeImages();
  }, []);

  // Prefetch Posts immediately on initial load so opening Posts tab is instant for first-time users
  useEffect(() => {
    let isMounted = true;
    let snapshotResolved = false;

    fetch('/api/posts')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted || snapshotResolved) return;
        if (data && Array.isArray(data.posts)) {
          setPrefetchedPosts(data.posts);
          setHasResolvedPosts(true);
          try {
            localStorage.setItem(LOCAL_POSTS_CACHE_KEY, JSON.stringify(toLightweightCachePosts(data.posts)));
          } catch {}
        }
      })
      .catch(() => {});

    const unsubPosts = subscribeToFeedPosts(
      (loadedPosts) => {
        snapshotResolved = true;
        if (!isMounted) return;
        setPrefetchedPosts(loadedPosts);
        setHasResolvedPosts(true);
        try {
          localStorage.setItem(LOCAL_POSTS_CACHE_KEY, JSON.stringify(toLightweightCachePosts(loadedPosts)));
        } catch {}
      },
      () => {
        if (isMounted) setHasResolvedPosts(true);
      }
    );

    return () => {
      isMounted = false;
      unsubPosts();
    };
  }, []);

  // Handlers
  const handleToggleLanguage = () => {
    const nextLang = language === 'EN' ? 'NE' : 'EN';
    setLanguage(nextLang);
  };

  const handleLikeMoment = (id: string) => {
    const isAlreadyLiked = userLikedMoments.includes(id);

    if (isAlreadyLiked) {
      // Unlike
      setUserLikedMoments((prev) => prev.filter((item) => item !== id));
      setMoments((prev) =>
        prev.map((m) => (m.id === id ? { ...m, likes: Math.max(0, m.likes - 1) } : m))
      );
      showToast(language === 'NE' ? 'प्रतिक्रिया हटाइयो' : 'Like removed', 'info');
    } else {
      // Like
      setUserLikedMoments((prev) => [...prev, id]);
      setMoments((prev) =>
        prev.map((m) => (m.id === id ? { ...m, likes: m.likes + 1 } : m))
      );
      showToast(language === 'NE' ? 'तपाईँको प्रतिक्रिया सुरक्षित भयो! ❤️' : 'Thanks for your like! ❤️', 'success');
    }
  };

  const handleAutoBoostAllLikes = () => {
    const minRange = systemSettings.autoLikes?.defaultBoostRangeMin || 150;
    const maxRange = systemSettings.autoLikes?.defaultBoostRangeMax || 450;

    setMoments((prev) =>
      prev.map((m) => {
        const boost = Math.floor(Math.random() * (maxRange - minRange + 1)) + minRange;
        return {
          ...m,
          likes: m.likes + boost,
        };
      })
    );

    showToast(
      language === 'NE'
        ? '⚡ सबै ग्यालरी तस्बिरहरूमा स्वतः लाइक्स वृद्धि गरियो!'
        : '⚡ Auto-boost applied! Photo engagement updated across gallery.',
      'success'
    );
  };

  const handleAddComment = (momentId: string, author: string, text: string) => {
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      momentId,
      author,
      text,
      createdAt: new Date().toISOString(),
    };

    setCommentsMap((prev) => {
      const currentList = prev[momentId] || [];
      return {
        ...prev,
        [momentId]: [newComment, ...currentList],
      };
    });
  };

  const handleDeleteMoment = (id: string) => {
    try {
      const deletedIdsStr = localStorage.getItem(STORAGE_KEYS.DELETED_MOMENT_IDS);
      const deletedIds: string[] = deletedIdsStr ? JSON.parse(deletedIdsStr) : [];
      if (!deletedIds.includes(id)) {
        deletedIds.push(id);
        localStorage.setItem(STORAGE_KEYS.DELETED_MOMENT_IDS, JSON.stringify(deletedIds));
      }
      setMoments((prev) => prev.filter((m) => m.id !== id));
      showToast(language === 'NE' ? 'पोस्ट हटाइयो' : 'Post removed', 'info');
    } catch (e) {
      console.error('Delete post error:', e);
    }
  };

  const handleEditMoment = (_moment: Moment) => {
    setIsAdminOpen(true);
  };

  const totalMoments = moments.length;
  const totalLikes = moments.reduce((acc, m) => acc + (m.likes || 0), 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0a0b0e] text-[#f6f3f2] flex flex-col selection:bg-[#e4342f] selection:text-white relative overflow-x-hidden">
        {/* Scroll Reading Progress Bar */}
        <ScrollProgressBar />

        {/* Toast Notification Container */}
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Sticky Navigation Bar */}
      {!isPostsViewOpen && (
        <Navbar
          language={language}
          profile={systemSettings.profile}
          onOpenPosts={handleOpenPosts}
        />
      )}

      {isPostsViewOpen ? (
        /* Dedicated News & Article Feed View (Direct Share & NewsArticle SEO) */
        <PostsFeedView
          language={language}
          onBackToHome={handleClosePosts}
          onShowToast={(msg, type) => showToast(msg, type === 'error' ? 'error' : 'success')}
          initialPostId={initialPostId}
          initialPosts={prefetchedPosts}
          hasResolvedPosts={hasResolvedPosts}
        />
      ) : (
        <>
          {/* Main Page Content */}
          <main className="flex-1">
            {/* Hero Section */}
            <Header
              language={language}
              profile={systemSettings.profile}
            />

            {/* About Section */}
            <AboutSection
              language={language}
              about={systemSettings.about}
            />

            {/* Experience & Competencies Section */}
            <ExperienceSection
              language={language}
              experience={systemSettings.experience}
            />

            {/* Web Deliverables & Technical Standards Section */}
            <DeliverablesSection
              language={language}
              contact={systemSettings.contact}
            />

            {/* FAQ & Process Section */}
            <FaqSection
              language={language}
              contact={systemSettings.contact}
            />

            {/* Contact & Inquiry Section */}
            <ContactSection
              language={language}
              contact={systemSettings.contact}
              onShowToast={showToast}
              onAdminSecretLogin={handleOpenAdmin}
            />
          </main>

          {/* Footer */}
          <Footer
            language={language}
            profile={systemSettings.profile}
          />
        </>
      )}

      {/* Firebase Admin & Media Upload Portal */}
      <AdminModal
        isOpen={isAdminOpen}
        onClose={handleCloseAdmin}
        language={language}
        systemSettings={systemSettings}
        onShowToast={showToast}
        onOpenPosts={handleOpenPosts}
      />

      {/* Floating Circle WhatsApp Button in Bottom Right (Hidden in Post section) */}
      {!isPostsViewOpen && (
        <WhatsAppFloatingButton
          language={language}
          whatsappNumber={systemSettings.contact.whatsappNumber}
        />
      )}

        {/* PWA Offline Connectivity Indicator */}
        <OfflineIndicator />
      </div>
    </MotionConfig>
  );
}
