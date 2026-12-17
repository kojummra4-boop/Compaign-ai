/**
 * MANGA DETAILS — Liquid Glass redesign.
 *
 * Keeps the real data flow: mangaApi.fetchMangaDetails(id) →
 * chapters.sub (reversed to ascending for reading order).
 * Bookmark → ReadlistContext (local), chapters → /manga-reader.
 * "Download" is a UI placeholder in Phase 1 (no manga download engine yet).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import AmbientGlow from '../../components/AmbientGlow';
import Chip from '../../components/Chip';
import GlassIconButton from '../../components/GlassIconButton';
import GlassPanel from '../../components/GlassPanel';
import Image from '../../components/RefererImage';
import KaizenLogo from '../../components/KaizenLogo';
import { showCustomAlert } from '../../components/CustomAlert';
import Colors from '../../constants/Colors';
import { styles } from '../../styles/details.styles';
import { mangaApi } from '../../lib/api';
import { MangaDetails } from '../../types/manga';
import { useReadlist } from '../../contexts/ReadlistContext';
import { useReadHistory } from '../../contexts/ReadHistoryContext';
import { getThumbnailUrl } from '../../lib/referrer';

const CHAPTERS_PER_PAGE = 50;

export default function MangaDetailsPage() {
  const params = useLocalSearchParams<{
    id?: string;
    title?: string;
    source?: string;
    query?: string;
    genres?: string;
    genre?: string;
  }>();

  const mangaId = typeof params.id === 'string' ? params.id : undefined;
  const initialTitle = typeof params.title === 'string' ? params.title : 'Manga';
  const source = typeof params.source === 'string' ? params.source : undefined;
  const searchQueryParam = typeof params.query === 'string' ? params.query : undefined;
  const searchGenresParam = typeof params.genres === 'string' ? params.genres : undefined;

  const [details, setDetails] = useState<MangaDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedDescription, setExpandedDescription] = useState(false);
  const [selectedRange, setSelectedRange] = useState(0);
  const [sortDescending, setSortDescending] = useState(false);
  const [chapterQuery, setChapterQuery] = useState('');

  const { isInReadlist, toggleReadlist } = useReadlist();
  const { getChaptersForManga, getLastReadChapter } = useReadHistory();

  const loadDetails = useCallback(async () => {
    if (!mangaId) {
      setError('Missing manga identifier.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await mangaApi.fetchMangaDetails(mangaId);
      if (!response) {
        setError('Unable to find details for this manga.');
        return;
      }
      setDetails(response);
    } catch (err) {
      console.error('Error fetching manga details:', err);
      setError('Failed to load manga details. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [mangaId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const displayTitle = details?.englishName || details?.title || initialTitle;

  // API returns chapters descending — reverse so Chapter 1 comes first.
  const translatedChapters = useMemo(() => {
    const chapters = details?.chapters?.sub;
    return Array.isArray(chapters) ? [...chapters].reverse() : [];
  }, [details]);

  const readChapters = useMemo(
    () => (mangaId ? getChaptersForManga(mangaId) : []),
    [mangaId, getChaptersForManga],
  );
  const readChapterSet = useMemo(
    () => new Set(readChapters.map((c) => String(c.chapter))),
    [readChapters],
  );
  const lastRead = useMemo(
    () => (mangaId ? getLastReadChapter(mangaId) : null),
    [mangaId, getLastReadChapter],
  );

  // ── Chapter search ────────────────────────────────────────────────────
  const filteredChapters = useMemo(() => {
    const needle = chapterQuery.trim().toLowerCase();
    if (!needle) return translatedChapters;
    return translatedChapters.filter((chapter) => {
      const value = String(chapter).toLowerCase();
      return value.includes(needle) || `chapter ${value}`.includes(needle);
    });
  }, [translatedChapters, chapterQuery]);

  // Reset to first range whenever the search changes
  useEffect(() => {
    setSelectedRange(0);
  }, [chapterQuery]);

  // ── Chapter pagination (50 per range) ─────────────────────────────────
  const chapterRanges = useMemo(() => {
    const ranges: { start: number; end: number; label: string }[] = [];
    const total = filteredChapters.length;
    for (let i = 0; i < total; i += CHAPTERS_PER_PAGE) {
      const start = i + 1;
      const end = Math.min(i + CHAPTERS_PER_PAGE, total);
      const first = filteredChapters[i];
      const last = filteredChapters[end - 1];
      ranges.push({
        start,
        end,
        label: start === end ? `Ch. ${first}` : `Ch. ${first}–${last}`,
      });
    }
    return ranges;
  }, [filteredChapters]);

  const paginatedChapters = useMemo(() => {
    const range = chapterRanges[selectedRange] || chapterRanges[0];
    if (!range) return [];
    const slice = filteredChapters.slice(range.start - 1, range.end);
    return sortDescending ? [...slice].reverse() : slice;
  }, [chapterRanges, selectedRange, filteredChapters, sortDescending]);

  // ── Navigation ────────────────────────────────────────────────────────
  const handleGoBack = useCallback(() => {
    if (source === 'search') {
      router.replace({
        pathname: '/searchResults',
        params: {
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
  }, [router, source, searchQueryParam, searchGenresParam]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handleGoBack();
        return true;
      });
      return () => subscription.remove();
    }, [handleGoBack]),
  );

  const openChapter = useCallback(
    (chapter: string) => {
      if (!mangaId) return;
      router.push({
        pathname: '/manga-reader',
        params: {
          mangaId,
          chapter,
          title: displayTitle,
          thumbnail: details?.thumbnail || '',
          returnTo: 'manga-details',
          source: source || 'explore',
          ...(searchQueryParam ? { query: searchQueryParam } : {}),
          ...(searchGenresParam ? { genres: searchGenresParam } : {}),
        },
      });
    },
    [mangaId, router, displayTitle, details, source, searchQueryParam, searchGenresParam],
  );

  const handleStartReading = useCallback(() => {
    if (translatedChapters.length === 0) {
      showCustomAlert('No chapters yet', 'This manga has no translated chapters available right now.');
      return;
    }
    const resumeChapter =
      lastRead && translatedChapters.includes(String(lastRead.chapter))
        ? String(lastRead.chapter)
        : translatedChapters[0];
    openChapter(resumeChapter);
  }, [translatedChapters, lastRead, openChapter]);

  const handleToggleReadlist = useCallback(() => {
    if (!mangaId) return;
    toggleReadlist({
      id: mangaId,
      title: displayTitle,
      thumbnail: typeof details?.thumbnail === 'string' ? details.thumbnail : undefined,
    });
  }, [mangaId, toggleReadlist, displayTitle, details]);

  const handleDownloadPress = useCallback(() => {
    showCustomAlert(
      'Offline downloads are coming soon',
      'Offline chapter downloads are not part of this update yet. Pages you read online are cached automatically to speed up re-reading.',
    );
  }, []);

  const openGenre = useCallback((genre: string) => {
    router.push({ pathname: '/searchResults', params: { genres: genre } });
  }, []);

  // ── Loading / Error states ────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <AmbientGlow variant="center" />
        <StatusBar style="light" />
        <KaizenLogo size="md" />
        <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 26 }} />
        <Text style={styles.centeredMessage}>Loading manga details…</Text>
      </SafeAreaView>
    );
  }

  if (error || !details) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <AmbientGlow variant="center" />
        <StatusBar style="light" />
        <GlassPanel style={{ width: 64, height: 64, alignItems: 'center', justifyContent: 'center' }} radius={32}>
          <MaterialCommunityIcons name="alert-circle-outline" size={30} color={Colors.danger} />
        </GlassPanel>
        <Text style={styles.centeredTitle}>Couldn't load this manga</Text>
        <Text style={styles.centeredMessage}>{error || 'Manga details are unavailable right now.'}</Text>
        <View style={styles.centeredActions}>
          <TouchableOpacity style={styles.secondaryButton} onPress={handleGoBack} activeOpacity={0.8}>
            <Text style={styles.secondaryButtonText}>Go Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryButton} onPress={loadDetails} activeOpacity={0.85}>
            <Text style={styles.primaryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const inReadlist = mangaId ? isInReadlist(mangaId) : false;
  const description = details.description?.replace(/\s+/g, ' ').trim() || '';
  const hasLongDescription = description.length > 220;
  const genres = Array.isArray(details.genres) ? details.genres.filter(Boolean) : [];
  const chapterTotal = translatedChapters.length;
  const subCount = typeof details.subCount === 'number' && details.subCount > 0 ? details.subCount : chapterTotal;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Hero backdrop ─────────────────────────────────────────── */}
        <View style={styles.hero}>
          {details.thumbnail ? (
            <Image
              source={{ uri: getThumbnailUrl(details.thumbnail) }}
              style={styles.heroImage}
              resizeMode="cover"
              cachePolicy="memory-disk"
            />
          ) : null}
          <LinearGradient
            colors={['rgba(8,10,15,0.35)', 'rgba(8,10,15,0.55)', Colors.bg]}
            locations={[0, 0.55, 1]}
            style={styles.heroShade}
            pointerEvents="none"
          />
          <View style={styles.heroTopBar}>
            <GlassIconButton icon="arrow-left" onPress={handleGoBack} />
            <View style={styles.heroTopActions}>
              <GlassIconButton icon="refresh" onPress={loadDetails} />
            </View>
          </View>
        </View>

        {/* ── Cover + title ─────────────────────────────────────────── */}
        <View style={styles.identityRow}>
          <View style={styles.poster}>
            {details.thumbnail ? (
              <Image
                source={{ uri: getThumbnailUrl(details.thumbnail) }}
                style={styles.posterImage}
                resizeMode="cover"
                cachePolicy="memory-disk"
              />
            ) : (
              <View style={[styles.posterImage, { alignItems: 'center', justifyContent: 'center' }]}>
                <MaterialCommunityIcons name="book-open-page-variant-outline" size={34} color={Colors.textDim} />
              </View>
            )}
          </View>

          <View style={styles.identityInfo}>
            <Text style={styles.title} numberOfLines={2}>
              {displayTitle}
            </Text>
            {details.title && details.englishName && details.title !== details.englishName ? (
              <Text style={styles.nativeTitle} numberOfLines={1}>
                {details.title}
              </Text>
            ) : null}

            <View style={styles.metaRow}>
              {typeof details.score === 'number' && details.score > 0 && (
                <View style={[styles.metaBadge, styles.scoreBadge]}>
                  <MaterialCommunityIcons name="star" size={12} color={Colors.gold} />
                  <Text style={styles.scoreBadgeText}>{details.score.toFixed(2)}</Text>
                </View>
              )}
              {details.status ? (
                <View style={styles.metaBadge}>
                  <MaterialCommunityIcons name="circle-slice-8" size={9} color={Colors.accent} />
                  <Text style={styles.metaBadgeText}>{details.status}</Text>
                </View>
              ) : null}
              {details.countryOfOrigin ? (
                <View style={styles.metaBadge}>
                  <MaterialCommunityIcons name="earth" size={11} color={Colors.textMuted} />
                  <Text style={styles.metaBadgeText}>{details.countryOfOrigin}</Text>
                </View>
              ) : null}
              {subCount > 0 ? (
                <View style={styles.metaBadge}>
                  <MaterialCommunityIcons name="book-open-variant" size={11} color={Colors.textMuted} />
                  <Text style={styles.metaBadgeText}>{subCount} ch.</Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        {/* ── Primary actions ───────────────────────────────────────── */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.readButton} activeOpacity={0.86} onPress={handleStartReading}>
            <MaterialCommunityIcons
              name={lastRead ? 'book-open-page-variant' : 'book-open-variant'}
              size={18}
              color={Colors.bg}
            />
            <Text style={styles.readButtonText} numberOfLines={1}>
              {lastRead ? `CONTINUE · CH. ${lastRead.chapter}` : 'START READING'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, inReadlist && styles.actionButtonActive]}
            activeOpacity={0.8}
            onPress={handleToggleReadlist}
            accessibilityLabel={inReadlist ? 'Remove bookmark' : 'Add bookmark'}
          >
            <MaterialCommunityIcons
              name={inReadlist ? 'bookmark' : 'bookmark-outline'}
              size={21}
              color={inReadlist ? Colors.bg : Colors.text}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            activeOpacity={0.8}
            onPress={handleDownloadPress}
            accessibilityLabel="Download chapter"
          >
            <MaterialCommunityIcons name="download-outline" size={21} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* ── Genres ────────────────────────────────────────────────── */}
        {genres.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Genres</Text>
            <View style={styles.genreWrap}>
              {genres.slice(0, 18).map((genre) => (
                <Chip key={genre} label={genre} compact onPress={() => openGenre(genre)} />
              ))}
            </View>
          </View>
        )}

        {/* ── Synopsis ──────────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Synopsis</Text>
          <GlassPanel style={styles.synopsisPanel} intensity="soft">
            <Text
              style={styles.synopsisText}
              numberOfLines={!expandedDescription && hasLongDescription ? 4 : undefined}
            >
              {description || 'No description available for this manga yet.'}
            </Text>
            {hasLongDescription && (
              <TouchableOpacity
                style={styles.expandButton}
                onPress={() => setExpandedDescription((prev) => !prev)}
                activeOpacity={0.75}
              >
                <Text style={styles.expandButtonText}>
                  {expandedDescription ? 'Show Less' : 'Read More'}
                </Text>
                <MaterialCommunityIcons
                  name={expandedDescription ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={Colors.accent}
                />
              </TouchableOpacity>
            )}
          </GlassPanel>
        </View>

        {/* ── Chapters ──────────────────────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeadingRow}>
            <Text style={[styles.sectionTitle, styles.sectionTitleTight]}>
              Chapters{chapterTotal > 0 ? ` (${chapterTotal})` : ''}
            </Text>
            {chapterTotal > 0 && (
              <Chip
                label={sortDescending ? 'Newest first' : 'Oldest first'}
                icon={sortDescending ? 'sort-descending' : 'sort-ascending'}
                compact
                onPress={() => setSortDescending((prev) => !prev)}
              />
            )}
          </View>

          {chapterTotal === 0 ? (
            <GlassPanel style={styles.noChaptersPanel} intensity="soft">
              <MaterialCommunityIcons name="book-clock-outline" size={26} color={Colors.textDim} />
              <Text style={[styles.noChaptersText, { marginTop: 10 }]}>
                No translated chapters are available yet. Check back soon.
              </Text>
            </GlassPanel>
          ) : (
            <>
              {chapterTotal > 10 && (
                <View style={styles.chapterToolsRow}>
                  <View style={styles.chapterSearch}>
                    <MaterialCommunityIcons name="magnify" size={17} color={Colors.textMuted} />
                    <TextInput
                      style={styles.chapterSearchInput}
                      placeholder="Find chapter number…"
                      placeholderTextColor={Colors.textDim}
                      value={chapterQuery}
                      onChangeText={setChapterQuery}
                      keyboardType="numbers-and-punctuation"
                      returnKeyType="search"
                      autoCorrect={false}
                    />
                    {chapterQuery.length > 0 && (
                      <TouchableOpacity onPress={() => setChapterQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <MaterialCommunityIcons name="close-circle" size={16} color={Colors.textDim} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}

              {chapterRanges.length > 1 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.rangeRail}
                  contentContainerStyle={styles.rangeRailContent}
                >
                  {chapterRanges.map((range, index) => (
                    <Chip
                      key={`range-${index}`}
                      label={range.label}
                      compact
                      selected={selectedRange === index}
                      onPress={() => setSelectedRange(index)}
                    />
                  ))}
                </ScrollView>
              )}

              <GlassPanel style={styles.chapterPanel} intensity="soft">
                {paginatedChapters.length === 0 ? (
                  <Text style={styles.chapterEmpty}>
                    No chapters match “{chapterQuery.trim()}”.
                  </Text>
                ) : (
                  paginatedChapters.map((chapter, index) => {
                    const chapterKey = String(chapter);
                    const isCurrent = lastRead?.chapter === chapterKey;
                    const isRead = readChapterSet.has(chapterKey);
                    return (
                      <React.Fragment key={`chapter-${chapterKey}`}>
                        <TouchableOpacity
                          style={styles.chapterRow}
                          activeOpacity={0.7}
                          onPress={() => openChapter(chapterKey)}
                        >
                          <View style={[styles.chapterNumberBox, isCurrent && styles.chapterNumberBoxCurrent]}>
                            <Text style={[styles.chapterNumber, isCurrent && styles.chapterNumberCurrent]}>
                              {chapterKey}
                            </Text>
                          </View>
                          <View style={styles.chapterInfo}>
                            <Text style={styles.chapterTitle}>Chapter {chapterKey}</Text>
                            <Text style={[styles.chapterSub, isCurrent && styles.chapterSubCurrent]}>
                              {isCurrent
                                ? lastRead?.page && lastRead?.totalPages
                                  ? `Reading · page ${lastRead.page} of ${lastRead.totalPages}`
                                  : 'Currently reading'
                                : isRead
                                  ? 'Read'
                                  : 'Tap to read'}
                            </Text>
                          </View>
                          <MaterialCommunityIcons
                            name={isCurrent ? 'play-circle' : isRead ? 'check-circle' : 'chevron-right'}
                            size={20}
                            color={isCurrent ? Colors.accent : isRead ? Colors.success : Colors.textDim}
                          />
                        </TouchableOpacity>
                        {index < paginatedChapters.length - 1 && <View style={styles.chapterDivider} />}
                      </React.Fragment>
                    );
                  })
                )}
              </GlassPanel>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
