/**
 * MY LIBRARY — local bookmarks, reading history and quick reading prefs.
 *
 * Everything shown here is stored on the device (ReadlistContext,
 * ReadHistoryContext, ReadingPrefsContext). No account is required.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  Text,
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
import Image from '../../components/RefererImage';
import MangaCoverCard from '../../components/MangaCoverCard';
import Colors from '../../constants/Colors';
import { LIBRARY_CARD_WIDTH, styles } from '../../styles/library.styles';
import { useReadlist, ReadlistItem } from '../../contexts/ReadlistContext';
import { useReadHistory, ReadHistoryItem } from '../../contexts/ReadHistoryContext';
import { useReadingPrefs, ReaderBackground, ReaderMode } from '../../contexts/ReadingPrefsContext';
import { getThumbnailUrl } from '../../lib/referrer';
import { MangaItem } from '../../types/manga';

type LibraryTab = 'bookmarks' | 'history';

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const groupForTimestamp = (timestamp: number): string => {
  const now = new Date();
  const date = new Date(timestamp);
  if (isSameDay(date, now)) return 'Today';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) return 'Yesterday';

  const diffDays = Math.floor((now.getTime() - timestamp) / (24 * 60 * 60 * 1000));
  if (diffDays < 7) return 'This Week';
  return 'Earlier';
};

const formatRelativeTime = (timestamp: number): string => {
  const diffMs = Date.now() - timestamp;
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
};

export default function LibraryScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<LibraryTab>(params.tab === 'history' ? 'history' : 'bookmarks');

  useEffect(() => {
    if (params.tab === 'history') setTab('history');
    else if (params.tab === 'bookmarks') setTab('bookmarks');
  }, [params.tab]);

  const {
    readlist,
    isLoading: bookmarksLoading,
    removeFromReadlist,
    toggleReadlist,
  } = useReadlist();
  const {
    history,
    isLoading: historyLoading,
    removeFromHistory,
  } = useReadHistory();
  const { prefs, setPref } = useReadingPrefs();

  // ── Derived data ──────────────────────────────────────────────────────
  const continueItems = useMemo(() => {
    const latestById = new Map<string, ReadHistoryItem>();
    history.forEach((entry) => {
      const existing = latestById.get(entry.id);
      if (!existing || entry.readAt > existing.readAt) latestById.set(entry.id, entry);
    });
    return Array.from(latestById.values()).sort((a, b) => b.readAt - a.readAt);
  }, [history]);

  const bookmarks = useMemo<MangaItem[]>(
    () =>
      readlist.map((entry: ReadlistItem) => ({
        id: entry.id,
        title: entry.title,
        englishName: entry.title,
        thumbnail: entry.thumbnailUrl || '',
      })),
    [readlist],
  );

  const startedCount = continueItems.length;

  // ── Navigation ────────────────────────────────────────────────────────
  const openDetails = useCallback((id: string, title: string) => {
    router.push({
      pathname: '/(tabs)/manga-details',
      params: { id, title, source: 'library' },
    });
  }, []);

  const openReader = useCallback((item: ReadHistoryItem) => {
    router.push({
      pathname: '/manga-reader',
      params: {
        mangaId: item.id,
        chapter: item.chapter,
        title: item.title,
        thumbnail: item.thumbnailUrl || '',
        returnTo: 'read-history',
        source: 'library',
      },
    });
  }, []);

  const handleDeleteHistory = useCallback(
    (item: ReadHistoryItem) => {
      void removeFromHistory(item.id, item.chapter);
    },
    [removeFromHistory],
  );

  // ── Shared pieces ─────────────────────────────────────────────────────
  const header = (
    <View>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR COLLECTION</Text>
        <Text style={styles.title}>My Library</Text>
        <Text style={styles.subtitle}>Bookmarks, history and reading setup</Text>
      </View>

      <View style={styles.statsRow}>
        <GlassPanel style={styles.statCard} intensity="soft">
          <Text style={styles.statValue}>{readlist.length}</Text>
          <Text style={styles.statLabel}>Bookmarks</Text>
        </GlassPanel>
        <GlassPanel style={styles.statCard} intensity="soft">
          <Text style={styles.statValue}>{history.length}</Text>
          <Text style={styles.statLabel}>Chapters read</Text>
        </GlassPanel>
        <GlassPanel style={styles.statCard} intensity="soft">
          <Text style={styles.statValue}>{startedCount}</Text>
          <Text style={styles.statLabel}>Manga started</Text>
        </GlassPanel>
      </View>

      <View style={styles.segmented}>
        <TouchableOpacity
          style={[styles.segment, tab === 'bookmarks' && styles.segmentActive]}
          activeOpacity={0.85}
          onPress={() => setTab('bookmarks')}
        >
          <MaterialCommunityIcons
            name={tab === 'bookmarks' ? 'bookmark' : 'bookmark-outline'}
            size={16}
            color={tab === 'bookmarks' ? Colors.bg : Colors.textMuted}
          />
          <Text style={[styles.segmentText, tab === 'bookmarks' && styles.segmentTextActive]}>
            Bookmarks
          </Text>
          <View style={[styles.segmentBadge, tab === 'bookmarks' && styles.segmentBadgeActive]}>
            <Text style={[styles.segmentBadgeText, tab === 'bookmarks' && styles.segmentBadgeTextActive]}>
              {readlist.length}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segment, tab === 'history' && styles.segmentActive]}
          activeOpacity={0.85}
          onPress={() => setTab('history')}
        >
          <MaterialCommunityIcons
            name={tab === 'history' ? 'history' : 'history'}
            size={16}
            color={tab === 'history' ? Colors.bg : Colors.textMuted}
          />
          <Text style={[styles.segmentText, tab === 'history' && styles.segmentTextActive]}>
            History
          </Text>
          <View style={[styles.segmentBadge, tab === 'history' && styles.segmentBadgeActive]}>
            <Text style={[styles.segmentBadgeText, tab === 'history' && styles.segmentBadgeTextActive]}>
              {history.length}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Quick reading preferences panel (shown at the bottom of both tabs)
  const prefsFooter = (
    <GlassPanel style={styles.prefsCard} intensity="soft">
      <View style={styles.prefsHeader}>
        <Text style={styles.prefsTitle}>Reading Preferences</Text>
        <TouchableOpacity
          style={styles.prefsLink}
          activeOpacity={0.75}
          onPress={() => router.push('/(tabs)/settings')}
        >
          <Text style={styles.prefsLinkText}>All settings</Text>
          <MaterialCommunityIcons name="chevron-right" size={16} color={Colors.accent} />
        </TouchableOpacity>
      </View>

      <Text style={styles.prefsLabel}>READER MODE</Text>
      <View style={styles.prefsRow}>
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
            compact
            selected={prefs.mode === option.id}
            onPress={() => setPref('mode', option.id)}
          />
        ))}
      </View>

      <Text style={styles.prefsLabel}>CANVAS</Text>
      <View style={styles.prefsRow}>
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
            compact
            selected={prefs.background === option.id}
            onPress={() => setPref('background', option.id)}
          />
        ))}
      </View>

      <Text style={styles.prefsLabel}>PROGRESS BAR</Text>
      <View style={styles.prefsRow}>
        <Chip
          label={prefs.showProgress ? 'Shown in reader' : 'Hidden in reader'}
          icon={prefs.showProgress ? 'eye-outline' : 'eye-off-outline'}
          compact
          selected={prefs.showProgress}
          onPress={() => setPref('showProgress', !prefs.showProgress)}
        />
      </View>
    </GlassPanel>
  );

  const resetAndExplore = () => router.push('/(tabs)/explore');

  // ── History tab ───────────────────────────────────────────────────────
  if (tab === 'history') {
    const historyHeader = (
      <View>
        {header}
        {continueItems.length > 0 && (
          <View style={styles.railSection}>
            <Text style={styles.railTitle}>Continue Reading</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.rail}
              contentContainerStyle={styles.railContent}
            >
              {continueItems.slice(0, 8).map((item) => {
                const progress =
                  item.totalPages && item.totalPages > 0
                    ? Math.min((item.page ?? 1) / item.totalPages, 1)
                    : 0;
                return (
                  <TouchableOpacity
                    key={`continue-${item.id}`}
                    style={styles.continueCard}
                    activeOpacity={0.86}
                    onPress={() => openReader(item)}
                  >
                    <View style={styles.continueCover}>
                      {item.thumbnailUrl ? (
                        <Image
                          source={{ uri: getThumbnailUrl(item.thumbnailUrl) }}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                          cachePolicy="memory-disk"
                        />
                      ) : (
                        <MaterialCommunityIcons name="book-open-page-variant-outline" size={26} color={Colors.textDim} />
                      )}
                      {progress > 0 && (
                        <View style={styles.progressTrackSmall}>
                          <View style={[styles.progressFillSmall, { width: `${progress * 100}%` }]} />
                        </View>
                      )}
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
              })}
            </ScrollView>
          </View>
        )}
      </View>
    );

    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AmbientGlow />
        <FlatList
          data={history}
          keyExtractor={(item) => `history-${item.id}-${item.chapter}`}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          windowSize={7}
          ListHeaderComponent={historyHeader}
          ListFooterComponent={history.length > 0 ? prefsFooter : null}
          ListEmptyComponent={
            historyLoading ? (
              <View style={styles.loaderWrap}>
                <ActivityIndicator color={Colors.accent} />
              </View>
            ) : (
              <View style={styles.emptyWrap}>
                <EmptyState
                  icon="history"
                  title="Nothing read yet"
                  message="Open any manga and its chapters will show up here so you can pick up right where you left off."
                  actionLabel="Start reading"
                  onAction={resetAndExplore}
                />
              </View>
            )
          }
          renderItem={({ item, index }) => {
            const group = groupForTimestamp(item.readAt);
            const prevGroup = index > 0 ? groupForTimestamp(history[index - 1].readAt) : null;
            const showGroupHeader = group !== prevGroup;
            const progress =
              item.totalPages && item.totalPages > 0
                ? Math.min((item.page ?? 1) / item.totalPages, 1)
                : 0;

            return (
              <View>
                {showGroupHeader && <Text style={styles.groupHeader}>{group.toUpperCase()}</Text>}
                <TouchableOpacity activeOpacity={0.85} onPress={() => openReader(item)}>
                  <GlassPanel style={styles.historyRow} intensity="soft">
                    <View style={styles.historyCover}>
                      {item.thumbnailUrl ? (
                        <Image
                          source={{ uri: getThumbnailUrl(item.thumbnailUrl) }}
                          style={{ width: '100%', height: '100%', borderRadius: 10 }}
                          resizeMode="cover"
                          cachePolicy="memory-disk"
                          recyclingKey={item.id}
                        />
                      ) : (
                        <MaterialCommunityIcons name="book-open-page-variant-outline" size={20} color={Colors.textDim} />
                      )}
                    </View>

                    <View style={styles.historyInfo}>
                      <Text style={styles.historyTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.historyMeta} numberOfLines={1}>
                        Chapter {item.chapter}
                        {item.totalPages ? ` · Page ${item.page ?? 1} of ${item.totalPages}` : ''}
                      </Text>
                      {progress > 0 && (
                        <View style={styles.historyProgressTrack}>
                          <View style={[styles.historyProgressFill, { width: `${progress * 100}%` }]} />
                        </View>
                      )}
                      <Text style={styles.historyTime}>{formatRelativeTime(item.readAt)}</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.deleteButton}
                      activeOpacity={0.8}
                      onPress={(event) => {
                        event.stopPropagation();
                        handleDeleteHistory(item);
                      }}
                      accessibilityLabel={`Remove ${item.title} chapter ${item.chapter} from history`}
                    >
                      <MaterialCommunityIcons name="close" size={16} color={Colors.danger} />
                    </TouchableOpacity>
                  </GlassPanel>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      </SafeAreaView>
    );
  }

  // ── Bookmarks tab ─────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AmbientGlow />
      <FlatList
        key="bookmarks-grid"
        data={bookmarks}
        keyExtractor={(item) => `bookmark-${item.id}`}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        ListHeaderComponent={
          <View>
            {header}
            {bookmarks.length > 0 && (
              <View style={styles.gridSectionHeader}>
                <Text style={styles.gridTitle}>Saved Manga</Text>
                <Text style={styles.gridCount}>
                  {bookmarks.length} title{bookmarks.length === 1 ? '' : 's'}
                </Text>
              </View>
            )}
          </View>
        }
        ListFooterComponent={bookmarks.length > 0 ? prefsFooter : null}
        ListEmptyComponent={
          bookmarksLoading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator color={Colors.accent} />
            </View>
          ) : (
            <View style={styles.emptyWrap}>
              <EmptyState
                icon="bookmark-outline"
                title="No bookmarks yet"
                message="Tap the bookmark icon on any manga cover or details page and it will be saved here on your device."
                actionLabel="Explore manga"
                onAction={resetAndExplore}
              />
            </View>
          )
        }
        renderItem={({ item }) => (
          <MangaCoverCard
            item={item}
            width={LIBRARY_CARD_WIDTH}
            variant="poster"
            meta="Bookmarked"
            saved
            onToggleSave={() =>
              void toggleReadlist({ id: item.id, title: item.title, thumbnail: item.thumbnail })
            }
            onPress={() => openDetails(item.id, item.title)}
          />
        )}
      />
    </SafeAreaView>
  );
}
