/**
 * EXPLORE — search, genre filters and the full manga catalogue.
 *
 * Data sources (all real, no mock data):
 *  - Popular catalogue: mangaApi.fetchPopularManga()
 *  - Genre filter:      mangaApi.searchMangaByFilters([label])
 *  - Text search:       opens /searchResults with the query + optional genre
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import AmbientGlow from '../../components/AmbientGlow';
import Chip from '../../components/Chip';
import EmptyState from '../../components/EmptyState';
import GlassPanel from '../../components/GlassPanel';
import MangaCoverCard from '../../components/MangaCoverCard';
import Image from '../../components/RefererImage';
import Colors from '../../constants/Colors';
import {
  GRID_CARD_WIDTH,
  styles,
} from '../../styles/explore.styles';
import { mangaApi } from '../../lib/api';
import {
  applySort,
  chapterCountLabel,
  displayTitle,
  MANGA_GENRES,
  MangaSort,
  normalizeManga,
  resolveChapterCount,
  SORT_OPTIONS,
  uniqueById,
} from '../../lib/manga';
import { getThumbnailUrl } from '../../lib/referrer';
import { MangaItem } from '../../types/manga';
import { useReadlist } from '../../contexts/ReadlistContext';

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ sort?: string; genre?: string }>();

  const [catalogue, setCatalogue] = useState<MangaItem[]>([]);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const [activeGenreId, setActiveGenreId] = useState<string | null>(null);
  const [genreResults, setGenreResults] = useState<MangaItem[] | null>(null);
  const [genreLoading, setGenreLoading] = useState(false);
  const [genreError, setGenreError] = useState<string | null>(null);

  const [sort, setSort] = useState<MangaSort>('popular');

  const { isInReadlist, toggleReadlist } = useReadlist();
  const genreRequestRef = useRef(0);

  // Apply incoming params from Home shortcuts (e.g. "Top Rated" → sort=top)
  useEffect(() => {
    const incoming = params.sort;
    if (incoming === 'top') setSort('rating');
    else if (incoming === 'latest' || incoming === 'rating' || incoming === 'chapters' || incoming === 'az' || incoming === 'popular') {
      setSort(incoming as MangaSort);
    }
    const incomingGenre = params.genre;
    if (incomingGenre) {
      const match = MANGA_GENRES.find(
        (g) => g.id === incomingGenre || g.label.toLowerCase() === String(incomingGenre).toLowerCase(),
      );
      if (match) setActiveGenreId(match.id);
    }
  }, [params.sort, params.genre]);

  const loadCatalogue = useCallback(async (force = false) => {
    try {
      setError(null);
      const popular = await mangaApi.fetchPopularManga(undefined, force);
      setCatalogue(uniqueById((popular || []).map(normalizeManga)));
    } catch (err) {
      console.error('Error loading catalogue:', err);
      setError('Could not reach the manga service. Check your connection and try again.');
    } finally {
      setCatalogueLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCatalogue();
  }, [loadCatalogue]);

  const activeGenre = useMemo(
    () => MANGA_GENRES.find((g) => g.id === activeGenreId) || null,
    [activeGenreId],
  );

  // Fetch filtered list whenever the genre changes
  useEffect(() => {
    if (!activeGenre) {
      setGenreResults(null);
      setGenreError(null);
      setGenreLoading(false);
      return;
    }

    const requestId = ++genreRequestRef.current;
    setGenreLoading(true);
    setGenreError(null);

    mangaApi
      .searchMangaByFilters([activeGenre.label])
      .then((result) => {
        if (genreRequestRef.current !== requestId) return;
        setGenreResults(uniqueById((result || []).map(normalizeManga)));
      })
      .catch((err) => {
        if (genreRequestRef.current !== requestId) return;
        console.error('Error loading genre:', err);
        setGenreResults([]);
        setGenreError('Could not load this genre right now. Pull down to retry.');
      })
      .finally(() => {
        if (genreRequestRef.current === requestId) setGenreLoading(false);
      });
  }, [activeGenre]);

  // ── Derived data ──────────────────────────────────────────────────────
  const baseList = activeGenre ? genreResults ?? [] : catalogue;
  const displayList = useMemo(() => applySort(baseList, sort), [baseList, sort]);

  const suggestions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle.length < 1) return [];
    const pool = uniqueById([...catalogue, ...(genreResults ?? [])]);
    return pool
      .filter((item) => {
        const english = item.englishName?.toLowerCase() ?? '';
        const original = item.title?.toLowerCase() ?? '';
        return english.includes(needle) || original.includes(needle);
      })
      .sort((a, b) => {
        const aStarts = (a.englishName || a.title).toLowerCase().startsWith(needle) ? 0 : 1;
        const bStarts = (b.englishName || b.title).toLowerCase().startsWith(needle) ? 0 : 1;
        return aStarts - bStarts;
      })
      .slice(0, 6);
  }, [query, catalogue, genreResults]);

  const showSuggestions = searchFocused && query.trim().length > 0 && suggestions.length > 0;

  const loading = activeGenre ? genreLoading && genreResults === null : catalogueLoading;
  const activeError = activeGenre ? genreError : error;

  // ── Handlers ──────────────────────────────────────────────────────────
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if (activeGenre) {
      // Re-trigger the genre effect by clearing cached results
      setGenreResults(null);
      setGenreLoading(true);
      setGenreError(null);
      mangaApi
        .searchMangaByFilters([activeGenre.label])
        .then((result) => setGenreResults(uniqueById((result || []).map(normalizeManga))))
        .catch(() => setGenreError('Could not load this genre right now. Pull down to retry.'))
        .finally(() => {
          setGenreLoading(false);
          setRefreshing(false);
        });
    } else {
      loadCatalogue(true);
    }
  }, [activeGenre, loadCatalogue]);

  const openDetails = useCallback((item: MangaItem) => {
    router.push({
      pathname: '/(tabs)/manga-details',
      params: {
        id: item.id,
        title: displayTitle(item),
        source: 'explore',
        ...(activeGenre ? { genre: activeGenre.label } : {}),
      },
    });
  }, [activeGenre]);

  const submitSearch = useCallback(
    (text?: string) => {
      const value = (text ?? query).trim();
      if (!value) return;
      Keyboard.dismiss();
      setSearchFocused(false);
      router.push({
        pathname: '/searchResults',
        params: {
          query: value,
          sort,
          ...(activeGenre ? { genres: activeGenre.label } : {}),
        },
      });
    },
    [query, sort, activeGenre],
  );

  const clearFilters = useCallback(() => {
    setActiveGenreId(null);
    setSort('popular');
    setQuery('');
    setSearchFocused(false);
  }, []);

  const toggleSave = useCallback(
    (item: MangaItem) => {
      toggleReadlist({ id: item.id, title: displayTitle(item), thumbnail: item.thumbnail });
    },
    [toggleReadlist],
  );

  // ── List header ───────────────────────────────────────────────────────
  const listHeader = (
    <View>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>DISCOVER</Text>
          <Text style={styles.title}>Explore</Text>
          <Text style={styles.subtitle}>Find your next obsession</Text>
        </View>
      </View>

      {/* Search bar */}
      <View style={styles.searchWrap}>
        <GlassPanel style={styles.searchBar} radius={999} borderColor={searchFocused ? 'rgba(185,216,255,0.45)' : Colors.border}>
          <MaterialCommunityIcons name="magnify" size={20} color={searchFocused ? Colors.accent : Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search manga, genres…"
            placeholderTextColor={Colors.textDim}
            value={query}
            onChangeText={setQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => {
              // Delay so suggestion taps register before the panel hides
              setTimeout(() => setSearchFocused(false), 180);
            }}
            returnKeyType="search"
            onSubmitEditing={() => submitSearch()}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity style={styles.searchClear} onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialCommunityIcons name="close" size={14} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
          {query.trim().length > 0 && (
            <TouchableOpacity style={styles.searchSubmit} onPress={() => submitSearch()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialCommunityIcons name="arrow-right" size={18} color={Colors.bg} />
            </TouchableOpacity>
          )}
        </GlassPanel>

        {/* Search suggestions */}
        {showSuggestions && (
          <GlassPanel style={styles.suggestions} intensity="strong">
            {suggestions.map((item) => (
              <TouchableOpacity
                key={`suggestion-${item.id}`}
                style={styles.suggestionRow}
                activeOpacity={0.75}
                onPress={() => submitSearch(displayTitle(item))}
              >
                {item.thumbnail ? (
                  <Image source={{ uri: getThumbnailUrl(item.thumbnail) }} style={styles.suggestionCover} resizeMode="cover" cachePolicy="memory-disk" />
                ) : (
                  <View style={styles.suggestionCover} />
                )}
                <Text style={styles.suggestionTitle} numberOfLines={1}>
                  {displayTitle(item)}
                </Text>
                <MaterialCommunityIcons name="arrow-top-left" size={16} color={Colors.textDim} />
              </TouchableOpacity>
            ))}
          </GlassPanel>
        )}
      </View>

      {/* Genre filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.genreRail}
        contentContainerStyle={styles.genreRailContent}
        keyboardShouldPersistTaps="handled"
      >
        <Chip
          label="All"
          icon="view-grid-outline"
          selected={activeGenreId === null}
          onPress={() => setActiveGenreId(null)}
        />
        {MANGA_GENRES.map((genre) => (
          <Chip
            key={genre.id}
            label={genre.label}
            icon={genre.icon}
            selected={activeGenreId === genre.id}
            onPress={() => setActiveGenreId(activeGenreId === genre.id ? null : genre.id)}
          />
        ))}
      </ScrollView>

      {/* Results heading */}
      <View style={styles.resultsHeader}>
        <View>
          <Text style={styles.resultsTitle}>
            {activeGenre ? `${activeGenre.label} Manga` : 'Popular Manga'}
          </Text>
          {!loading && !activeError && (
            <Text style={styles.resultsCount}>
              {displayList.length} title{displayList.length === 1 ? '' : 's'} · sorted by{' '}
              {SORT_OPTIONS.find((option) => option.id === sort)?.label ?? 'Popular'}
            </Text>
          )}
        </View>
        {(activeGenreId !== null || sort !== 'popular') && (
          <TouchableOpacity style={styles.clearFilters} onPress={clearFilters} activeOpacity={0.8}>
            <MaterialCommunityIcons name="close-circle-outline" size={13} color={Colors.danger} />
            <Text style={styles.clearFiltersText}>Reset</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Sorting controls */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.sortRail}
        contentContainerStyle={styles.sortRailContent}
        keyboardShouldPersistTaps="handled"
      >
        {SORT_OPTIONS.map((option) => (
          <Chip
            key={option.id}
            label={option.label}
            icon={option.icon}
            compact
            tone={sort === option.id ? 'solid' : 'ghost'}
            selected={sort === option.id}
            onPress={() => setSort(option.id)}
          />
        ))}
      </ScrollView>
    </View>
  );

  const listEmpty = () => {
    if (loading) {
      return (
        <View style={{ paddingVertical: 40, alignItems: 'center' }}>
          <ActivityIndicator color={Colors.accent} />
        </View>
      );
    }
    if (activeError) {
      return (
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="wifi-alert"
            title="Something went wrong"
            message={activeError}
            actionLabel="Try again"
            onAction={onRefresh}
          />
        </View>
      );
    }
    return (
      <View style={styles.emptyWrap}>
        <EmptyState
          icon="book-search-outline"
          title="No manga found"
          message={
            activeGenre
              ? `Nothing in ${activeGenre.label} right now. Try another genre.`
              : 'Try a different genre or reset the filters.'
          }
          actionLabel="Reset filters"
          onAction={clearFilters}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AmbientGlow />
      <FlatList
        data={displayList}
        keyExtractor={(item) => `explore-${item.id}`}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent}
            colors={[Colors.accent]}
          />
        }
        renderItem={({ item }) => {
          const count = resolveChapterCount(item);
          const meta =
            chapterCountLabel(item) ||
            (item.score ? `★ ${item.score.toFixed(1)}` : item.status || 'Manga');
          return (
            <MangaCoverCard
              item={item}
              width={GRID_CARD_WIDTH}
              variant="poster"
              meta={count ? meta : item.score ? `★ ${item.score.toFixed(1)}` : item.status || 'Manga'}
              saved={isInReadlist(item.id)}
              onToggleSave={() => toggleSave(item)}
              onPress={() => openDetails(item)}
            />
          );
        }}
      />
    </SafeAreaView>
  );
}
