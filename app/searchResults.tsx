/**
 * SEARCH RESULTS — manga-only.
 *
 * Reached from Explore (query and/or genre) or anywhere that pushes
 * `/searchResults?query=...&genres=Action&sort=popular`.
 * The query can be edited right here and re-submitted.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import AmbientGlow from '../components/AmbientGlow';
import Chip from '../components/Chip';
import EmptyState from '../components/EmptyState';
import GlassIconButton from '../components/GlassIconButton';
import MangaCoverCard from '../components/MangaCoverCard';
import Colors from '../constants/Colors';
import { SEARCH_GRID_CARD_WIDTH, styles } from '../styles/searchResults.styles';
import { mangaApi } from '../lib/api';
import {
  applySort,
  displayTitle,
  MangaSort,
  normalizeManga,
  SORT_OPTIONS,
  uniqueById,
} from '../lib/manga';
import { useReadlist } from '../contexts/ReadlistContext';
import { MangaItem } from '../types/manga';

export default function SearchResultsScreen() {
  const params = useLocalSearchParams<{ query?: string; genres?: string; sort?: string }>();

  const initialQuery = typeof params.query === 'string' ? params.query : '';
  const initialGenres = useMemo(
    () =>
      typeof params.genres === 'string' && params.genres.trim().length > 0
        ? params.genres
            .split(',')
            .map((value) => value.trim())
            .filter(Boolean)
        : [],
    [params.genres],
  );

  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [sort, setSort] = useState<MangaSort>(
    params.sort === 'rating' || params.sort === 'latest' || params.sort === 'chapters' || params.sort === 'az' || params.sort === 'popular'
      ? (params.sort as MangaSort)
      : 'popular',
  );

  const [results, setResults] = useState<MangaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestRef = useRef(0);
  const { isInReadlist, toggleReadlist } = useReadlist();

  const loadResults = useCallback(async (text: string, genres: string[]) => {
    const requestId = ++requestRef.current;
    setLoading(true);
    setError(null);

    try {
      let raw: MangaItem[];
      const trimmed = text.trim();

      if (trimmed && genres.length > 0) {
        raw = await mangaApi.searchMangaByQueryAndFilters(trimmed, genres);
      } else if (genres.length > 0) {
        raw = await mangaApi.searchMangaByFilters(genres);
      } else if (trimmed) {
        raw = await mangaApi.searchMangaByQuery(trimmed);
      } else {
        raw = await mangaApi.fetchPopularManga();
      }

      if (requestRef.current !== requestId) return;
      setResults(uniqueById((raw || []).map(normalizeManga)));
    } catch (err) {
      if (requestRef.current !== requestId) return;
      console.error('Search error:', err);
      setResults([]);
      setError('Search failed. Check your connection and try again.');
    } finally {
      if (requestRef.current === requestId) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResults(submittedQuery, initialGenres);
  }, [loadResults, submittedQuery, initialGenres]);

  const sorted = useMemo(() => applySort(results, sort), [results, sort]);

  const handleSubmit = useCallback(() => {
    const next = query.trim();
    if (next === submittedQuery.trim()) {
      loadResults(submittedQuery, initialGenres);
    } else {
      setSubmittedQuery(next);
    }
  }, [query, submittedQuery, initialGenres, loadResults]);

  const handleReset = useCallback(() => {
    setQuery('');
    setSubmittedQuery('');
    setSort('popular');
  }, []);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/explore');
  }, []);

  const openDetails = useCallback(
    (item: MangaItem) => {
      router.push({
        pathname: '/(tabs)/manga-details',
        params: {
          id: item.id,
          title: displayTitle(item),
          source: 'search',
          ...(submittedQuery.trim() ? { query: submittedQuery.trim() } : {}),
          ...(initialGenres.length > 0 ? { genres: initialGenres.join(',') } : {}),
        },
      });
    },
    [submittedQuery, initialGenres],
  );

  const toggleSave = useCallback(
    (item: MangaItem) => {
      toggleReadlist({ id: item.id, title: displayTitle(item), thumbnail: item.thumbnail });
    },
    [toggleReadlist],
  );

  const hasFilters = submittedQuery.trim().length > 0 || initialGenres.length > 0;

  const heading = submittedQuery.trim()
    ? `Results for “${submittedQuery.trim()}”`
    : initialGenres.length > 0
      ? initialGenres.join(' · ')
      : 'Popular Manga';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AmbientGlow />
      <FlatList
        data={sorted}
        keyExtractor={(item) => `result-${item.id}`}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews
        ListHeaderComponent={
          <View>
            <View style={styles.topBar}>
              <GlassIconButton icon="arrow-left" onPress={handleBack} />
              <View style={styles.titleWrap}>
                <Text style={styles.pageTitle}>Search</Text>
                <Text style={styles.pageSubtitle}>Manga catalogue</Text>
              </View>
            </View>

            <View style={styles.searchBar}>
              <MaterialCommunityIcons name="magnify" size={19} color={Colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by title or keyword…"
                placeholderTextColor={Colors.textDim}
                value={query}
                onChangeText={setQuery}
                returnKeyType="search"
                onSubmitEditing={handleSubmit}
                autoCorrect={false}
                autoCapitalize="none"
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ marginRight: 8 }}>
                  <MaterialCommunityIcons name="close-circle" size={18} color={Colors.textDim} />
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.searchButton} onPress={handleSubmit} activeOpacity={0.85}>
                <MaterialCommunityIcons name="arrow-right" size={18} color={Colors.bg} />
              </TouchableOpacity>
            </View>

            {hasFilters && (
              <View style={styles.filterRow}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterChips} contentContainerStyle={styles.filterChipsContent}>
                  {submittedQuery.trim().length > 0 && (
                    <Chip label={submittedQuery.trim()} icon="magnify" compact selected tone="solid" />
                  )}
                  {initialGenres.map((genre) => (
                    <Chip key={genre} label={genre} icon="tag-outline" compact tone="glass" />
                  ))}
                </ScrollView>
                <TouchableOpacity style={styles.resetButton} onPress={handleReset} activeOpacity={0.8}>
                  <MaterialCommunityIcons name="close-circle-outline" size={13} color={Colors.danger} />
                  <Text style={styles.resetText}>Reset</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={styles.sortLabel}>SORT BY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortRow} contentContainerStyle={styles.sortRowContent}>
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

            <View style={styles.gridHeader}>
              <Text style={styles.gridTitle} numberOfLines={1}>{heading}</Text>
              {!loading && !error && (
                <Text style={styles.gridCount}>
                  {sorted.length} title{sorted.length === 1 ? '' : 's'}
                </Text>
              )}
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="large" color={Colors.accent} />
              <Text style={styles.loaderText}>Searching the catalogue…</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyWrap}>
              <EmptyState
                icon="wifi-alert"
                title="Couldn't search right now"
                message={error}
                actionLabel="Try again"
                onAction={() => loadResults(submittedQuery, initialGenres)}
              />
            </View>
          ) : (
            <View style={styles.emptyWrap}>
              <EmptyState
                icon="book-search-outline"
                title="No results found"
                message={
                  submittedQuery.trim()
                    ? `Nothing matched “${submittedQuery.trim()}”. Try a shorter title or remove a genre.`
                    : 'Nothing matched these filters. Try removing one.'
                }
                actionLabel="Clear search"
                onAction={handleReset}
              />
            </View>
          )
        }
        renderItem={({ item }) => (
          <MangaCoverCard
            item={item}
            width={SEARCH_GRID_CARD_WIDTH}
            variant="poster"
            meta={item.score ? `★ ${item.score.toFixed(1)}` : item.status || 'Manga'}
            saved={isInReadlist(item.id)}
            onToggleSave={() => toggleSave(item)}
            onPress={() => openDetails(item)}
          />
        )}
      />
    </SafeAreaView>
  );
}
