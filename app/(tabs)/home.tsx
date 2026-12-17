/**
 * HOME — premium manga discovery
 *
 * Sections: Featured hero → Continue Reading → Trending Now →
 * Recommended For You → Fresh Picks.
 *
 * All data comes from the existing manga API (popular catalogue) plus the
 * local readlist / reading history. Nothing is hard-coded.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import Image from '../../components/RefererImage';
import AmbientGlow from '../../components/AmbientGlow';
import GlassIconButton from '../../components/GlassIconButton';
import GlassPanel from '../../components/GlassPanel';
import KaizenLogo from '../../components/KaizenLogo';
import MangaCoverCard from '../../components/MangaCoverCard';
import SectionHeader from '../../components/SectionHeader';
import EmptyState from '../../components/EmptyState';
import Colors from '../../constants/Colors';
import { HERO_WIDTH, RAIL_CARD_WIDTH, WIDE_CARD_WIDTH, styles } from '../../styles/home.styles';
import { mangaApi } from '../../lib/api';
import {
  chapterCountLabel,
  displayTitle,
  normalizeManga,
  sortByLatest,
  sortByScore,
  truncate,
  uniqueById,
} from '../../lib/manga';
import { getThumbnailUrl } from '../../lib/referrer';
import { MangaItem } from '../../types/manga';
import { useReadlist } from '../../contexts/ReadlistContext';
import { useReadHistory, ReadHistoryItem } from '../../contexts/ReadHistoryContext';

const HERO_GAP = 12;
const AUTO_ADVANCE_MS = 6500;

export default function HomeScreen() {
  const [catalogue, setCatalogue] = useState<MangaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeHero, setActiveHero] = useState(0);

  const heroRef = useRef<FlatList<MangaItem>>(null);
  const heroIndexRef = useRef(0);

  const { isInReadlist, toggleReadlist } = useReadlist();
  const { history } = useReadHistory();

  const loadCatalogue = useCallback(async (force = false) => {
    try {
      setError(null);
      const popular = await mangaApi.fetchPopularManga(undefined, force);
      setCatalogue(uniqueById((popular || []).map(normalizeManga)));
    } catch (err) {
      console.error('Error loading manga catalogue:', err);
      setError('Could not reach the manga service. Check your connection and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCatalogue();
  }, [loadCatalogue]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadCatalogue(true);
  }, [loadCatalogue]);

  // ── Derived sections (all from the real catalogue) ────────────────────
  const featured = useMemo(() => catalogue.slice(0, 5), [catalogue]);
  const trending = useMemo(() => catalogue.slice(5, 15), [catalogue]);
  const topRated = useMemo(() => sortByScore(catalogue).slice(0, 10), [catalogue]);
  const recommended = useMemo(() => sortByScore(catalogue).slice(5, 9), [catalogue]);
  const freshPicks = useMemo(() => sortByLatest(catalogue).slice(0, 5), [catalogue]);

  const continueItems = useMemo(() => {
    const latestById = new Map<string, ReadHistoryItem>();
    history.forEach((entry) => {
      const existing = latestById.get(entry.id);
      if (!existing || entry.readAt > existing.readAt) {
        latestById.set(entry.id, entry);
      }
    });
    return Array.from(latestById.values())
      .sort((a, b) => b.readAt - a.readAt)
      .slice(0, 8);
  }, [history]);

  // ── Hero auto-advance ─────────────────────────────────────────────────
  useEffect(() => {
    if (featured.length < 2) return;
    const timer = setInterval(() => {
      const next = (heroIndexRef.current + 1) % featured.length;
      heroIndexRef.current = next;
      setActiveHero(next);
      heroRef.current?.scrollToOffset({ offset: next * (HERO_WIDTH + HERO_GAP), animated: true });
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [featured.length]);

  const onHeroScrollEnd = useCallback(
    (event: { nativeEvent: { contentOffset: { x: number } } }) => {
      const index = Math.round(event.nativeEvent.contentOffset.x / (HERO_WIDTH + HERO_GAP));
      const clamped = Math.max(0, Math.min(index, featured.length - 1));
      heroIndexRef.current = clamped;
      setActiveHero(clamped);
    },
    [featured.length],
  );

  // ── Navigation ────────────────────────────────────────────────────────
  const openDetails = useCallback((item: MangaItem) => {
    router.push({
      pathname: '/(tabs)/manga-details',
      params: { id: item.id, title: displayTitle(item), source: 'home' },
    });
  }, []);

  const openHistoryItem = useCallback((item: ReadHistoryItem) => {
    router.push({
      pathname: '/manga-reader',
      params: {
        mangaId: item.id,
        chapter: item.chapter,
        title: item.title,
        thumbnail: item.thumbnailUrl || '',
        returnTo: 'home',
        source: 'home',
      },
    });
  }, []);

  const toggleSave = useCallback(
    (item: MangaItem) => {
      toggleReadlist({ id: item.id, title: displayTitle(item), thumbnail: item.thumbnail });
    },
    [toggleReadlist],
  );

  // ── Renderers ─────────────────────────────────────────────────────────
  const renderHero = useCallback(
    ({ item }: { item: MangaItem }) => {
      const title = displayTitle(item);
      const saved = isInReadlist(item.id);
      const blurb = item.summary ? truncate(item.summary.replace(/\s+/g, ' '), 130) : '';

      return (
        <TouchableOpacity
          activeOpacity={0.92}
          style={styles.heroCard}
          onPress={() => openDetails(item)}
        >
          {item.thumbnail ? (
            <Image
              source={{ uri: getThumbnailUrl(item.thumbnail) }}
              style={styles.heroImage}
              resizeMode="cover"
              cachePolicy="memory-disk"
            />
          ) : (
            <View style={[styles.heroImage, styles.heroFallback]}>
              <MaterialCommunityIcons name="book-open-page-variant-outline" size={44} color={Colors.textDim} />
            </View>
          )}

          <LinearGradient
            colors={Colors.gradientHero}
            locations={[0, 0.45, 1]}
            style={styles.heroShade}
            pointerEvents="none"
          />

          <View style={styles.heroContent}>
            <View style={styles.featuredBadge}>
              <MaterialCommunityIcons name="star-four-points" size={11} color={Colors.accent} />
              <Text style={styles.featuredBadgeText}>FEATURED MANGA</Text>
            </View>

            <Text style={styles.heroTitle} numberOfLines={2}>
              {title}
            </Text>

            {blurb ? (
              <Text style={styles.heroSummary} numberOfLines={2}>
                {blurb}
              </Text>
            ) : null}

            <View style={styles.heroActions}>
              <TouchableOpacity
                style={styles.readNowButton}
                activeOpacity={0.86}
                onPress={() => openDetails(item)}
              >
                <MaterialCommunityIcons name="book-open-variant" size={16} color={Colors.bg} />
                <Text style={styles.readNowText}>READ NOW</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.heroSaveButton, saved && styles.heroSaveButtonActive]}
                activeOpacity={0.8}
                onPress={(event) => {
                  event.stopPropagation();
                  toggleSave(item);
                }}
              >
                <MaterialCommunityIcons
                  name={saved ? 'bookmark' : 'bookmark-outline'}
                  size={19}
                  color={saved ? Colors.bg : Colors.text}
                />
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      );
    },
    [isInReadlist, openDetails, toggleSave],
  );

  const renderContinueCard = useCallback(
    (item: ReadHistoryItem) => {
      const progress =
        item.totalPages && item.totalPages > 0
          ? Math.min((item.page ?? 1) / item.totalPages, 1)
          : 0;

      return (
        <TouchableOpacity
          key={`${item.id}-${item.chapter}`}
          style={styles.continueCard}
          activeOpacity={0.86}
          onPress={() => openHistoryItem(item)}
        >
          <View style={styles.continueCover}>
            {item.thumbnailUrl ? (
              <Image
                source={{ uri: getThumbnailUrl(item.thumbnailUrl) }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
                cachePolicy="memory-disk"
              />
            ) : (
              <MaterialCommunityIcons name="book-open-page-variant-outline" size={28} color={Colors.textDim} />
            )}
            <View style={styles.progressTrackSmall}>
              <View style={[styles.progressFillSmall, { width: `${progress * 100}%` }]} />
            </View>
          </View>
          <Text style={styles.continueTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={styles.continueMetaRow}>
            <Text style={styles.continueMeta} numberOfLines={1}>
              Ch. {item.chapter}
            </Text>
            {item.totalPages ? (
              <Text style={styles.continuePercent}>{Math.round(progress * 100)}%</Text>
            ) : null}
          </View>
        </TouchableOpacity>
      );
    },
    [openHistoryItem],
  );

  // ── Loading skeleton ──────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AmbientGlow />
        <View style={styles.header}>
          <KaizenLogo size="md" />
        </View>
        <View style={styles.skeletonHero}>
          <ActivityIndicator style={{ marginTop: 190 }} color={Colors.accent} />
        </View>
        <View style={[styles.section, { flexDirection: 'row', gap: 12, paddingHorizontal: 20 }]}>
          {[0, 1, 2].map((key) => (
            <View key={key} style={styles.skeletonCard} />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AmbientGlow />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} colors={[Colors.accent]} />
        }
      >
        {/* Top bar */}
        <View style={styles.header}>
          <KaizenLogo size="md" />
          <View style={styles.headerActions}>
            <GlassIconButton icon="magnify" onPress={() => router.push('/(tabs)/explore')} />
            <GlassIconButton icon="account-circle-outline" onPress={() => router.push('/(tabs)/settings')} />
          </View>
        </View>

        {error && catalogue.length === 0 ? (
          <View style={styles.errorPanel}>
            <EmptyState
              icon="wifi-alert"
              title="Can't load manga right now"
              message={error}
              actionLabel="Try again"
              onAction={() => {
                setLoading(true);
                loadCatalogue(true);
              }}
            />
          </View>
        ) : (
          <>
            {/* ── Featured hero carousel ─────────────────────────────── */}
            {featured.length > 0 && (
              <View style={styles.heroList}>
                <FlatList
                  ref={heroRef}
                  data={featured}
                  horizontal
                  keyExtractor={(item) => `hero-${item.id}`}
                  renderItem={renderHero}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.heroRail}
                  snapToInterval={HERO_WIDTH + HERO_GAP}
                  decelerationRate="fast"
                  onMomentumScrollEnd={onHeroScrollEnd}
                  getItemLayout={(_, index) => ({
                    length: HERO_WIDTH + HERO_GAP,
                    offset: (HERO_WIDTH + HERO_GAP) * index,
                    index,
                  })}
                  initialNumToRender={2}
                  windowSize={3}
                  maxToRenderPerBatch={2}
                />
                {featured.length > 1 && (
                  <View style={styles.dots}>
                    {featured.map((item, index) => (
                      <View
                        key={`dot-${item.id}`}
                        style={[styles.dot, index === activeHero && styles.dotActive]}
                      />
                    ))}
                  </View>
                )}
              </View>
            )}

            {/* ── Continue Reading ───────────────────────────────────── */}
            {continueItems.length > 0 && (
              <View style={styles.sectionFlush}>
                <SectionHeader
                  title="Continue Reading"
                  onAction={() => router.push('/(tabs)/library')}
                  style={styles.sectionHeaderPadded}
                />
                <FlatList
                  data={continueItems}
                  horizontal
                  keyExtractor={(item) => `continue-${item.id}-${item.chapter}`}
                  renderItem={({ item }) => renderContinueCard(item)}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.railContent}
                  initialNumToRender={3}
                  windowSize={3}
                />
              </View>
            )}

            {/* ── Trending Now ───────────────────────────────────────── */}
            {trending.length > 0 && (
              <View style={styles.sectionFlush}>
                <SectionHeader
                  title="Trending Now"
                  onAction={() => router.push('/(tabs)/explore')}
                  style={styles.sectionHeaderPadded}
                />
                <FlatList
                  data={trending}
                  horizontal
                  keyExtractor={(item) => `trending-${item.id}`}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.railContent}
                  initialNumToRender={4}
                  windowSize={3}
                  renderItem={({ item, index }) => (
                    <MangaCoverCard
                      item={item}
                      width={RAIL_CARD_WIDTH}
                      rank={index < 3 ? index + 1 : undefined}
                      variant="rail"
                      saved={isInReadlist(item.id)}
                      onToggleSave={() => toggleSave(item)}
                      onPress={() => openDetails(item)}
                    />
                  )}
                />
              </View>
            )}

            {/* ── Recommended For You ────────────────────────────────── */}
            {recommended.length > 0 && (
              <View style={styles.sectionFlush}>
                <SectionHeader
                  title="Recommended For You"
                  onAction={() => router.push('/(tabs)/explore')}
                  style={styles.sectionHeaderPadded}
                />
                <View style={styles.wideGrid}>
                  {recommended.map((item) => (
                    <MangaCoverCard
                      key={`rec-${item.id}`}
                      item={item}
                      width={WIDE_CARD_WIDTH}
                      variant="wide"
                      meta={chapterCountLabel(item) || item.status || 'Manga'}
                      saved={isInReadlist(item.id)}
                      onToggleSave={() => toggleSave(item)}
                      onPress={() => openDetails(item)}
                    />
                  ))}
                </View>
              </View>
            )}

            {/* ── Top Rated ──────────────────────────────────────────── */}
            {topRated.length > 0 && (
              <View style={styles.sectionFlush}>
                <SectionHeader
                  title="Top Rated"
                  actionLabel="See All"
                  onAction={() => router.push({ pathname: '/(tabs)/explore', params: { sort: 'top' } })}
                  style={styles.sectionHeaderPadded}
                />
                <FlatList
                  data={topRated}
                  horizontal
                  keyExtractor={(item) => `top-${item.id}`}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.railContent}
                  initialNumToRender={4}
                  windowSize={3}
                  renderItem={({ item }) => (
                    <MangaCoverCard
                      item={item}
                      width={RAIL_CARD_WIDTH}
                      variant="rail"
                      meta={item.score ? `★ ${item.score.toFixed(1)}` : 'Manga'}
                      saved={isInReadlist(item.id)}
                      onToggleSave={() => toggleSave(item)}
                      onPress={() => openDetails(item)}
                    />
                  )}
                />
              </View>
            )}

            {/* ── Recently Updated (catalogue rows) ──────────────────── */}
            {freshPicks.length > 0 && (
              <View style={styles.section}>
                <SectionHeader
                  title="Recently Updated"
                  onAction={() => router.push({ pathname: '/(tabs)/explore', params: { sort: 'latest' } })}
                />
                {freshPicks.map((item) => (
                  <TouchableOpacity key={`fresh-${item.id}`} activeOpacity={0.85} onPress={() => openDetails(item)}>
                    <GlassPanel style={styles.listRow} intensity="soft">
                      {item.thumbnail ? (
                        <Image
                          source={{ uri: getThumbnailUrl(item.thumbnail) }}
                          style={styles.listRowCover}
                          resizeMode="cover"
                          cachePolicy="memory-disk"
                          recyclingKey={item.id}
                        />
                      ) : (
                        <View style={[styles.listRowCover, { alignItems: 'center', justifyContent: 'center' }]}>
                          <MaterialCommunityIcons name="book-outline" size={18} color={Colors.textDim} />
                        </View>
                      )}
                      <View style={styles.listRowInfo}>
                        <Text style={styles.listRowTitle} numberOfLines={1}>
                          {displayTitle(item)}
                        </Text>
                        <Text style={styles.listRowMeta} numberOfLines={1}>
                          {[chapterCountLabel(item), item.status].filter(Boolean).join('  •  ') || 'Manga'}
                        </Text>
                      </View>
                      <View style={styles.listRowDot} />
                      <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.textDim} />
                    </GlassPanel>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
