/**
 * MANGA READER — distraction-free Liquid Glass redesign.
 *
 * The image pipeline is unchanged from the original reader:
 *  - mangaApi.fetchMangaChapter(mangaId, chapter) → pages[]
 *  - expo-image loads each page with the `Referer` header
 *  - aspect ratios are learned on first load so pages never jump
 *  - reading progress is saved to local ReadHistory (debounced + on exit)
 *
 * New in the UI layer:
 *  - minimal top bar: back, title, chapter, settings
 *  - progress bar + page counter
 *  - floating previous / next chapter pills
 *  - settings sheet: background, fit, progress bar, vertical vs paged mode
 *  - pinch / double-tap / pan zoom kept for the vertical mode
 */
import React, { useEffect, useState, memo, useMemo, useCallback, useRef } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Dimensions,
  FlatList,
  ListRenderItem,
  Modal,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
  View,
  ViewToken,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  GestureHandlerRootView,
  PinchGestureHandler,
  PinchGestureHandlerGestureEvent,
  TapGestureHandler,
  TapGestureHandlerGestureEvent,
  PanGestureHandler,
  PanGestureHandlerGestureEvent,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';

import Colors from '../constants/Colors';
import { READER_PAGE_WIDTH, styles } from '../styles/manga-reader.styles';
import { mangaApi } from '../lib/api';
import { MangaChapter } from '../types/manga';
import { useReadHistory } from '../contexts/ReadHistoryContext';
import { useReadingPrefs, ReaderBackground, ReaderFit, ReaderMode } from '../contexts/ReadingPrefsContext';
import { smartCacheCleanup } from '../lib/imageCacheService';
import { getReferrer } from '../lib/referrer';
import Chip from '../components/Chip';
import GlassPanel from '../components/GlassPanel';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PageData {
  url: string;
  index: number;
}

const PURE_BLACK = '#000000';

// ── Page renderers ─────────────────────────────────────────────────────

interface PageImageProps {
  uri: string;
  index: number;
  aspectRatio: number;
  referer: string;
  onImageLoad?: (index: number, width: number, height: number) => void;
  /** Canvas fit: 'width' fills the screen width, 'contain' keeps the whole page in view. */
  fit?: 'contain' | 'width';
  /** Visible height of the reading area (used by 'contain' fit). */
  viewportHeight?: number;
}

/** Vertical-mode page: keeps the page's aspect ratio and supports zoom. */
const VerticalPage = memo(
  function VerticalPage({
    uri,
    index,
    aspectRatio,
    referer,
    onImageLoad,
    fit = 'width',
    viewportHeight = SCREEN_HEIGHT,
  }: PageImageProps) {
    // 'contain' shrinks long pages so the full page fits inside the viewport;
    // normal pages are already shorter than the screen and stay full width.
    const pageWidth =
      fit === 'contain'
        ? Math.min(SCREEN_WIDTH, Math.max(140, viewportHeight * aspectRatio))
        : SCREEN_WIDTH;

    return (
      <View style={styles.pageContainer}>
        <Image
          source={{ uri, headers: { Referer: referer || '' } }}
          style={[styles.pageImage, { aspectRatio, width: pageWidth }]}
          contentFit="contain"
          cachePolicy="memory-disk"
          transition={0}
          recyclingKey={`page-${index}`}
          priority="high"
          onLoad={(event) => {
            const { width, height } = event.source;
            if (width && height) onImageLoad?.(index, width, height);
          }}
        />
      </View>
    );
  },
  (prev, next) =>
    prev.uri === next.uri &&
    prev.index === next.index &&
    prev.referer === next.referer &&
    prev.fit === next.fit &&
    Math.abs(prev.aspectRatio - next.aspectRatio) < 0.01 &&
    Math.abs((prev.viewportHeight ?? 0) - (next.viewportHeight ?? 0)) < 1,
);

/** Paged-mode page: one full-screen image per swipe. */
const PagedPage = memo(
  function PagedPage({ uri, index, referer }: PageImageProps) {
    return (
      <View style={styles.pagedPage}>
        <Image
          source={{ uri, headers: { Referer: referer || '' } }}
          style={styles.pagedImage}
          contentFit="contain"
          cachePolicy="memory-disk"
          transition={0}
          recyclingKey={`paged-${index}`}
          priority="high"
        />
      </View>
    );
  },
  (prev, next) => prev.uri === next.uri && prev.index === next.index && prev.referer === next.referer,
);

// ── Main screen ────────────────────────────────────────────────────────

export default function MangaReaderPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    mangaId?: string;
    chapter?: string;
    title?: string;
    returnTo?: string;
    source?: string;
    query?: string;
    genres?: string;
    thumbnail?: string;
  }>();

  const mangaId = typeof params.mangaId === 'string' ? params.mangaId : undefined;
  const chapter = typeof params.chapter === 'string' ? params.chapter : undefined;
  const mangaTitle = typeof params.title === 'string' ? params.title : 'Manga';
  const thumbnailParam = typeof params.thumbnail === 'string' ? params.thumbnail : undefined;
  const returnTo = typeof params.returnTo === 'string' ? params.returnTo : undefined;
  const source = typeof params.source === 'string' ? params.source : undefined;
  const searchQueryParam = typeof params.query === 'string' ? params.query : undefined;
  const searchGenresParam = typeof params.genres === 'string' ? params.genres : undefined;

  const [chapterData, setChapterData] = useState<MangaChapter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageData, setPageData] = useState<PageData[]>([]);
  const [isZoomed, setIsZoomed] = useState(false);
  const [imageReferer, setImageReferer] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aspectTick, setAspectTick] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(SCREEN_HEIGHT);

  const aspectRatiosRef = useRef<{ [key: number]: number }>({});
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSentPageRef = useRef<number | null>(null);
  const pagedListRef = useRef<FlatList<PageData>>(null);

  const { addToHistory } = useReadHistory();
  const { prefs, setPref } = useReadingPrefs();
  const isPagedMode = prefs.mode === 'paged';
  const canvasColor = prefs.background === 'black' ? PURE_BLACK : Colors.bg;

  // ── System chrome: hide nav bar while reading ─────────────────────────
  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setVisibilityAsync('hidden').catch(() => undefined);
      NavigationBar.setBehaviorAsync('overlay-swipe').catch(() => undefined);
    }
    return () => {
      if (Platform.OS === 'android') {
        NavigationBar.setVisibilityAsync('visible').catch(() => undefined);
      }
    };
  }, []);

  // Fetch the Referer header once
  useEffect(() => {
    getReferrer().then((ref) => setImageReferer(ref));
  }, []);

  // ── Load chapter (same API as the original reader) ────────────────────
  const loadChapter = useCallback(async () => {
    if (!mangaId || !chapter) {
      setError('Missing manga ID or chapter number.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Background cache cleanup — never blocks the chapter load
      smartCacheCleanup().catch((err: any) =>
        console.warn('[MangaReader] Cache cleanup warning:', err),
      );

      const data = await mangaApi.fetchMangaChapter(mangaId, chapter);
      if (!data || !data.pages || data.pages.length === 0) {
        setError('No pages found for this chapter.');
        return;
      }

      setChapterData(data);
      setPageData(data.pages.map((url, index) => ({ url, index })));
      setCurrentPage(0);
      lastSentPageRef.current = null;

      // Default aspect ratio until real image dimensions arrive
      data.pages.forEach((_, index) => {
        if (!aspectRatiosRef.current[index]) {
          aspectRatiosRef.current[index] = 0.7;
        }
      });
    } catch (err) {
      console.error('Error fetching manga chapter:', err);
      setError('Failed to load chapter. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [mangaId, chapter]);

  useEffect(() => {
    loadChapter();
  }, [loadChapter]);

  // Learn real image aspect ratio on load
  const handleImageLoad = useCallback((index: number, width: number, height: number) => {
    const aspectRatio = width / height;
    if (aspectRatio > 0 && aspectRatio !== aspectRatiosRef.current[index]) {
      aspectRatiosRef.current[index] = aspectRatio;
      // Bump a state value so the FlatList re-renders with the corrected ratio
      setAspectTick((tick) => tick + 1);
    }
  }, []);

  // ── Navigation ────────────────────────────────────────────────────────
  const handleGoBack = useCallback(() => {
    if (returnTo === 'read-history') {
      router.replace({ pathname: '/(tabs)/library', params: { tab: 'history' } });
      return;
    }

    if (returnTo === 'manga-details' && mangaId) {
      router.replace({
        pathname: '/(tabs)/manga-details',
        params: {
          id: mangaId,
          title: mangaTitle,
          source: source || 'explore',
          ...(searchQueryParam ? { query: searchQueryParam } : {}),
          ...(searchGenresParam ? { genres: searchGenresParam } : {}),
        },
      });
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/home');
    }
  }, [returnTo, router, mangaId, mangaTitle, source, searchQueryParam, searchGenresParam]);

  // ── Progress persistence ──────────────────────────────────────────────
  const flushProgress = useCallback(
    (readAt?: number) => {
      if (!mangaId || !chapter) return;
      const totalPages = pageData.length || chapterData?.pages?.length || 0;
      if (totalPages <= 0) return;
      const progressPage = Math.min(totalPages, currentPage + 1);
      if (progressPage === lastSentPageRef.current) return;
      lastSentPageRef.current = progressPage;

      void addToHistory({
        id: mangaId,
        chapter,
        title: mangaTitle,
        thumbnailUrl: chapterData?.thumbnail || thumbnailParam,
        page: progressPage,
        totalPages,
        ...(readAt ? { readAt } : {}),
      });
    },
    [
      mangaId,
      chapter,
      mangaTitle,
      pageData.length,
      currentPage,
      addToHistory,
      chapterData?.thumbnail,
      thumbnailParam,
      chapterData?.pages?.length,
    ],
  );

  // Debounced progress logging
  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    const totalPages = pageData.length || chapterData?.pages?.length || 0;
    if (!mangaId || !chapter || totalPages <= 0) return undefined;
    const progressPage = Math.min(totalPages, currentPage + 1);
    if (progressPage === lastSentPageRef.current) return undefined;

    saveTimeoutRef.current = setTimeout(() => {
      flushProgress();
    }, 1200);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [mangaId, chapter, pageData.length, chapterData?.pages?.length, currentPage, flushProgress]);

  // Persist final progress + clean cache when leaving the reader
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      flushProgress(Date.now());
      smartCacheCleanup().catch((err) =>
        console.warn('[MangaReader] Cache cleanup warning:', err),
      );
    };
  }, [flushProgress]);

  // Hardware back follows the same path as the on-screen back button
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        handleGoBack();
        return true;
      });
      return () => sub.remove();
    }, [handleGoBack]),
  );

  // ── Chapter list (same ordering logic as the original reader) ─────────
  const chapterNumber = chapter ? parseFloat(chapter) : NaN;
  const currentChapterLabel = Number.isFinite(chapterNumber) ? chapter : chapter || '';

  const chapterList = useMemo(() => {
    const list: string[] = [];
    if (chapterData?.chapters?.sub?.length) list.push(...chapterData.chapters.sub);
    if (chapterData?.chapters?.raw?.length) {
      chapterData.chapters.raw.forEach((ch) => {
        if (!list.includes(ch)) list.push(ch);
      });
    }
    return list;
  }, [chapterData?.chapters]);

  const currentChapterIndex = useMemo(() => {
    if (!chapter || !chapterList.length) return -1;
    return chapterList.findIndex((ch) => ch === chapter);
  }, [chapter, chapterList]);

  // API lists chapters newest-first, so index + 1 is the previous chapter
  const prevChapterId =
    currentChapterIndex >= 0 && currentChapterIndex < chapterList.length - 1
      ? chapterList[currentChapterIndex + 1]
      : null;

  const nextChapterId =
    currentChapterIndex > 0 ? chapterList[currentChapterIndex - 1] : null;

  const navigateToChapter = useCallback(
    (targetChapter: string) => {
      flushProgress(Date.now());
      smartCacheCleanup().catch((err: any) =>
        console.warn('[MangaReader] Cache cleanup warning:', err),
      );
      router.replace({
        pathname: '/manga-reader',
        params: {
          mangaId,
          chapter: targetChapter,
          title: mangaTitle,
          returnTo,
          source,
          ...(searchQueryParam ? { query: searchQueryParam } : {}),
          ...(searchGenresParam ? { genres: searchGenresParam } : {}),
          ...(thumbnailParam ? { thumbnail: thumbnailParam } : {}),
        },
      });
    },
    [flushProgress, router, mangaId, mangaTitle, returnTo, source, searchQueryParam, searchGenresParam, thumbnailParam],
  );

  const handlePrevChapter = useCallback(() => {
    if (prevChapterId) navigateToChapter(prevChapterId);
  }, [prevChapterId, navigateToChapter]);

  const handleNextChapter = useCallback(() => {
    if (nextChapterId) navigateToChapter(nextChapterId);
  }, [nextChapterId, navigateToChapter]);

  // ── Zoom / pan gestures (vertical mode) ───────────────────────────────
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);
  const doubleTapRef = useRef(null);

  const updateZoomState = useCallback((zoomed: boolean) => {
    setIsZoomed(zoomed);
  }, []);

  const resetZoom = useCallback(() => {
    scale.value = withTiming(1, { duration: 200 });
    translateX.value = withTiming(0, { duration: 200 });
    translateY.value = withTiming(0, { duration: 200 });
    savedScale.value = 1;
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
    setIsZoomed(false);
  }, [scale, translateX, translateY, savedScale, savedTranslateX, savedTranslateY]);

  // Switching between scroll and paged mode should not inherit zoom
  useEffect(() => {
    resetZoom();
  }, [isPagedMode, chapter, resetZoom]);

  const onDoubleTap = useAnimatedGestureHandler<TapGestureHandlerGestureEvent>({
    onEnd: () => {
      if (scale.value > 1) {
        scale.value = withTiming(1, { duration: 250 });
        translateX.value = withTiming(0, { duration: 250 });
        translateY.value = withTiming(0, { duration: 250 });
        savedScale.value = 1;
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
        runOnJS(updateZoomState)(false);
      } else {
        scale.value = withTiming(2, { duration: 250 });
        savedScale.value = 2;
        runOnJS(updateZoomState)(true);
      }
    },
  });

  const pinchGesture = useAnimatedGestureHandler<PinchGestureHandlerGestureEvent>({
    onStart: () => {
      savedScale.value = scale.value;
    },
    onActive: (event) => {
      const newScale = savedScale.value * event.scale;
      scale.value = Math.min(Math.max(newScale, 0.5), 4);
    },
    onEnd: () => {
      if (scale.value < 1) {
        scale.value = withSpring(1, { damping: 15, stiffness: 150 });
        translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
        translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
        savedScale.value = 1;
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
        runOnJS(updateZoomState)(false);
      } else if (scale.value > 4) {
        scale.value = withSpring(4, { damping: 15, stiffness: 150 });
        savedScale.value = 4;
        runOnJS(updateZoomState)(true);
      } else {
        savedScale.value = scale.value;
        runOnJS(updateZoomState)(scale.value > 1);
      }
    },
  });

  const panGesture = useAnimatedGestureHandler<PanGestureHandlerGestureEvent>({
    onStart: () => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    },
    onActive: (event) => {
      if (scale.value > 1) {
        const maxTranslateX = (SCREEN_WIDTH * (scale.value - 1)) / 2;
        const maxTranslateY = (SCREEN_WIDTH * (scale.value - 1)) / 2;
        const newTranslateX = savedTranslateX.value + event.translationX;
        const newTranslateY = savedTranslateY.value + event.translationY;
        translateX.value = Math.min(Math.max(newTranslateX, -maxTranslateX), maxTranslateX);
        translateY.value = Math.min(Math.max(newTranslateY, -maxTranslateY), maxTranslateY);
      }
    },
    onEnd: () => {
      if (scale.value <= 1) {
        translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
        translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      } else {
        savedTranslateX.value = translateX.value;
        savedTranslateY.value = translateY.value;
      }
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  // ── Page tracking ─────────────────────────────────────────────────────
  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentPage(viewableItems[0].index);
      }
    },
  ).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  const handlePagedScrollEnd = useCallback(
    (event: { nativeEvent: { contentOffset: { x: number } } }) => {
      const index = Math.round(event.nativeEvent.contentOffset.x / READER_PAGE_WIDTH);
      const clamped = Math.max(0, Math.min(index, Math.max(pageData.length - 1, 0)));
      setCurrentPage(clamped);
    },
    [pageData.length],
  );

  // ── Render items ──────────────────────────────────────────────────────
  const renderVerticalPage: ListRenderItem<PageData> = useCallback(
    ({ item }) => (
      <VerticalPage
        uri={item.url}
        index={item.index}
        aspectRatio={aspectRatiosRef.current[item.index] || 0.7}
        referer={imageReferer}
        onImageLoad={handleImageLoad}
        fit={prefs.fit}
        viewportHeight={viewportHeight}
      />
    ),
    [imageReferer, handleImageLoad, prefs.fit, viewportHeight],
  );

  const renderPagedPage: ListRenderItem<PageData> = useCallback(
    ({ item }) => (
      <PagedPage
        uri={item.url}
        index={item.index}
        aspectRatio={aspectRatiosRef.current[item.index] || 0.7}
        referer={imageReferer}
        onImageLoad={handleImageLoad}
      />
    ),
    [imageReferer, handleImageLoad],
  );

  // ── Loading / error screens ───────────────────────────────────────────
  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: canvasColor }]}>
        <StatusBar style="light" hidden />
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.loadingText}>
          Loading {mangaTitle} · Chapter {currentChapterLabel}…
        </Text>
      </View>
    );
  }

  if (error || !chapterData) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: canvasColor }]}>
        <StatusBar style="light" hidden />
        <GlassPanel style={{ width: 64, height: 64, alignItems: 'center', justifyContent: 'center' }} radius={32} intensity="soft">
          <MaterialCommunityIcons name="alert-circle-outline" size={30} color={Colors.danger} />
        </GlassPanel>
        <Text style={styles.errorText}>{error || 'Could not load this chapter.'}</Text>
        <View style={styles.errorActions}>
          <TouchableOpacity style={styles.errorButtonSecondary} onPress={handleGoBack} activeOpacity={0.8}>
            <Text style={styles.errorButtonSecondaryText}>Go Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.errorButtonPrimary} onPress={loadChapter} activeOpacity={0.85}>
            <Text style={styles.errorButtonPrimaryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const totalPages = pageData.length;
  const progress = totalPages > 0 ? (Math.min(currentPage + 1, totalPages)) / totalPages : 0;
  const bottomOffset = Math.max(insets.bottom, 12) + 12;

  const verticalList = (
    <FlatList
      key={`vertical-${chapter ?? ''}`}
      data={pageData}
      extraData={aspectTick}
      renderItem={renderVerticalPage}
      keyExtractor={(item) => `page-${item.index}`}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContainer}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={viewabilityConfig}
      initialNumToRender={3}
      maxToRenderPerBatch={2}
      windowSize={7}
      updateCellsBatchingPeriod={100}
      scrollEnabled={!isZoomed}
    />
  );

  const pagedList = (
    <FlatList
      key={`paged-${chapter ?? ''}`}
      ref={pagedListRef}
      data={pageData}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      renderItem={renderPagedPage}
      keyExtractor={(item) => `paged-page-${item.index}`}
      initialScrollIndex={currentPage > 0 && currentPage < pageData.length ? currentPage : 0}
      getItemLayout={(_, index) => ({
        length: READER_PAGE_WIDTH,
        offset: READER_PAGE_WIDTH * index,
        index,
      })}
      onMomentumScrollEnd={handlePagedScrollEnd}
      initialNumToRender={1}
      maxToRenderPerBatch={2}
      windowSize={3}
      removeClippedSubviews
    />
  );

  const verticalReader = (
    <TapGestureHandler ref={doubleTapRef} onGestureEvent={onDoubleTap} numberOfTaps={2}>
      <Animated.View style={{ flex: 1 }}>
        <PanGestureHandler onGestureEvent={panGesture} enabled={isZoomed} minPointers={1} maxPointers={1}>
          <Animated.View style={{ flex: 1 }}>
            <PinchGestureHandler onGestureEvent={pinchGesture}>
              <Animated.View style={[{ flex: 1 }, animatedStyle]}>{verticalList}</Animated.View>
            </PinchGestureHandler>
          </Animated.View>
        </PanGestureHandler>
      </Animated.View>
    </TapGestureHandler>
  );

  return (
    <GestureHandlerRootView style={[styles.container, { backgroundColor: canvasColor }]}>
      <StatusBar style="light" hidden />

      {/* ── Minimal top controls ─────────────────────────────────────── */}
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <View style={styles.topBarRow}>
          <TouchableOpacity style={styles.roundButton} onPress={handleGoBack} activeOpacity={0.8} accessibilityLabel="Back">
            <MaterialCommunityIcons name="arrow-left" size={21} color={Colors.text} />
          </TouchableOpacity>

          <View style={styles.chapterInfo}>
            <Text style={styles.mangaTitle} numberOfLines={1}>
              {mangaTitle}
            </Text>
            <Text style={styles.chapterTitle} numberOfLines={1}>
              Chapter {currentChapterLabel}
              {isPagedMode ? ' · Page mode' : ' · Scroll mode'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.roundButton}
            onPress={() => setSettingsOpen(true)}
            activeOpacity={0.8}
            accessibilityLabel="Reader settings"
          >
            <MaterialCommunityIcons name="tune-variant" size={20} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {prefs.showProgress && (
          <View style={styles.progressRow}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${Math.max(progress * 100, 2)}%` }]} />
            </View>
            <Text style={styles.progressLabel}>
              {Math.min(currentPage + 1, Math.max(totalPages, 1))} / {totalPages}
            </Text>
          </View>
        )}
      </View>

      {/* ── Pages ────────────────────────────────────────────────────── */}
      <View
        style={styles.readingArea}
        onLayout={(event) => {
          const nextHeight = event.nativeEvent.layout.height;
          if (nextHeight > 0 && Math.abs(nextHeight - viewportHeight) >= 1) {
            setViewportHeight(nextHeight);
          }
        }}
      >
        {isPagedMode ? pagedList : verticalReader}
      </View>

      {/* ── Previous / Next chapter pills ────────────────────────────── */}
      {(prevChapterId || nextChapterId) && (
        <View style={[styles.bottomBar, { bottom: bottomOffset }]} pointerEvents="box-none">
          <TouchableOpacity
            style={[styles.navPill, !prevChapterId && styles.navPillDisabled]}
            onPress={handlePrevChapter}
            disabled={!prevChapterId}
            activeOpacity={0.85}
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={22}
              color={prevChapterId ? Colors.text : Colors.textMuted}
            />
            <View style={styles.navTextWrap}>
              <Text style={styles.navCaption}>Previous</Text>
              <Text style={styles.navTitle} numberOfLines={1}>
                {prevChapterId ? `Chapter ${prevChapterId}` : 'Start of manga'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navPill, styles.navPillNext, !nextChapterId && styles.navPillDisabled]}
            onPress={handleNextChapter}
            disabled={!nextChapterId}
            activeOpacity={0.85}
          >
            <View style={[styles.navTextWrap, styles.navTextWrapRight]}>
              <Text style={styles.navCaption}>Next</Text>
              <Text
                style={[styles.navTitle, nextChapterId && styles.navTitleAccent]}
                numberOfLines={1}
              >
                {nextChapterId ? `Chapter ${nextChapterId}` : 'Latest chapter'}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={nextChapterId ? Colors.accent : Colors.textMuted}
            />
          </TouchableOpacity>
        </View>
      )}

      {/* ── Reader settings sheet ────────────────────────────────────── */}
      <Modal
        visible={settingsOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSettingsOpen(false)}
        statusBarTranslucent
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setSettingsOpen(false)}>
          <Pressable onPress={(event) => event.stopPropagation()}>
            <GlassPanel style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 16 }]} radius={26} intensity="strong">
              <View style={styles.sheetHandle} />
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>Reader settings</Text>
                <TouchableOpacity style={styles.sheetClose} onPress={() => setSettingsOpen(false)}>
                  <MaterialCommunityIcons name="close" size={18} color={Colors.text} />
                </TouchableOpacity>
              </View>

              <Text style={styles.settingLabel}>READING MODE</Text>
              <View style={styles.settingRow}>
                {(
                  [
                    { id: 'vertical', label: 'Vertical Scroll', icon: 'format-vertical-align-center' },
                    { id: 'paged', label: 'Page Mode', icon: 'book-open-page-variant-outline' },
                  ] as { id: ReaderMode; label: string; icon: string }[]
                ).map((option) => (
                  <Chip
                    key={option.id}
                    label={option.label}
                    icon={option.icon}
                    selected={prefs.mode === option.id}
                    onPress={() => setPref('mode', option.id)}
                  />
                ))}
              </View>

              <Text style={styles.settingLabel}>CANVAS</Text>
              <View style={styles.settingRow}>
                {(
                  [
                    { id: 'ink', label: 'Ink', icon: 'circle-opacity' },
                    { id: 'black', label: 'Pure Black', icon: 'circle' },
                  ] as { id: ReaderBackground; label: string; icon: string }[]
                ).map((option) => (
                  <Chip
                    key={option.id}
                    label={option.label}
                    icon={option.icon}
                    selected={prefs.background === option.id}
                    onPress={() => setPref('background', option.id)}
                  />
                ))}
              </View>

              <Text style={styles.settingLabel}>PAGE FIT</Text>
              <View style={styles.settingRow}>
                {(
                  [
                    { id: 'contain', label: 'Contain page', icon: 'fit-to-page-outline' },
                    { id: 'width', label: 'Fit width', icon: 'arrow-expand-horizontal' },
                  ] as { id: ReaderFit; label: string; icon: string }[]
                ).map((option) => (
                  <Chip
                    key={option.id}
                    label={option.label}
                    icon={option.icon}
                    selected={prefs.fit === option.id}
                    onPress={() => setPref('fit', option.id)}
                  />
                ))}
              </View>

              <Text style={styles.settingLabel}>PROGRESS BAR</Text>
              <View style={styles.settingRow}>
                <Chip
                  label={prefs.showProgress ? 'Shown' : 'Hidden'}
                  icon={prefs.showProgress ? 'eye-outline' : 'eye-off-outline'}
                  selected={prefs.showProgress}
                  onPress={() => setPref('showProgress', !prefs.showProgress)}
                />
              </View>

              <Text style={styles.sheetNote}>
                Zoom with two fingers or double-tap in Vertical Scroll mode. Page fit applies to
                Vertical Scroll mode; Page Mode always fits the whole page. Preferences are saved on
                this device only.
              </Text>
            </GlassPanel>
          </Pressable>
        </Pressable>
      </Modal>
    </GestureHandlerRootView>
  );
}
