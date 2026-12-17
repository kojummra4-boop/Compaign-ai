/**
 * SETTINGS — local-only preferences, storage and app info.
 *
 * No login, no account, no cloud. Everything on this screen either updates
 * AsyncStorage on the device or manages local caches.
 */
import React, { useCallback, useEffect, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';

import AmbientGlow from '../../components/AmbientGlow';
import Chip from '../../components/Chip';
import GlassPanel from '../../components/GlassPanel';
import SettingsRow from '../../components/SettingsRow';
import {
  showConfirmAlert,
  showSuccessAlert,
  showCustomAlert,
} from '../../components/CustomAlert';
import Colors from '../../constants/Colors';
import { styles } from '../../styles/settings.styles';
import { useReadingPrefs, ReaderBackground, ReaderFit, ReaderMode } from '../../contexts/ReadingPrefsContext';
import { useReadlist } from '../../contexts/ReadlistContext';
import { useReadHistory } from '../../contexts/ReadHistoryContext';
import { useDownloads } from '../../contexts/DownloadsContext';
import { clearAllImageCache, getCacheInfo } from '../../lib/imageCacheService';

const APP_VERSION = '3.2.1';

const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};

export default function SettingsScreen() {
  const { prefs, setPref, resetPrefs } = useReadingPrefs();
  const { readlist, clearReadlist } = useReadlist();
  const { history, clearHistory } = useReadHistory();
  const { downloads } = useDownloads();

  const [cacheSize, setCacheSize] = useState(0);
  const [cacheFiles, setCacheFiles] = useState(0);
  const [cacheLoading, setCacheLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCacheInfo = useCallback(async () => {
    try {
      const info = await getCacheInfo();
      setCacheSize(info.exists ? info.size : 0);
      setCacheFiles(info.exists ? info.fileCount : 0);
    } catch (err) {
      console.warn('[Settings] Could not read cache info:', err);
    } finally {
      setCacheLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCacheInfo();
  }, [loadCacheInfo]);

  useFocusEffect(
    useCallback(() => {
      loadCacheInfo();
    }, [loadCacheInfo]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadCacheInfo();
    setRefreshing(false);
  }, [loadCacheInfo]);

  // ── Actions ───────────────────────────────────────────────────────────
  const handleClearCache = useCallback(() => {
    if (cacheSize === 0) {
      showCustomAlert('Nothing to clear', 'There are no cached manga images on this device right now.');
      return;
    }
    showConfirmAlert(
      'Clear image cache?',
      'Cached manga pages and covers will be removed. Bookmarks and reading history are kept.',
      async () => {
        try {
          await clearAllImageCache();
          await loadCacheInfo();
          showSuccessAlert('Cache cleared', 'Cached manga images were removed.');
        } catch (err) {
          console.warn('[Settings] Clear cache failed:', err);
        }
      },
    );
  }, [cacheSize, loadCacheInfo]);

  const handleClearBookmarks = useCallback(() => {
    if (readlist.length === 0) {
      showCustomAlert('No bookmarks', 'You have no saved bookmarks to clear.');
      return;
    }
    showConfirmAlert(
      'Clear all bookmarks?',
      `${readlist.length} saved manga will be removed from your library. This cannot be undone.`,
      async () => {
        await clearReadlist();
        showSuccessAlert('Bookmarks cleared', 'Your bookmark list is now empty.');
      },
    );
  }, [readlist.length, clearReadlist]);

  const handleClearHistory = useCallback(() => {
    if (history.length === 0) {
      showCustomAlert('No history', 'Your reading history is already empty.');
      return;
    }
    showConfirmAlert(
      'Clear reading history?',
      `${history.length} chapter record${history.length === 1 ? '' : 's'} will be removed. Your bookmarks stay untouched.`,
      async () => {
        await clearHistory();
        showSuccessAlert('History cleared', 'Your reading history is now empty.');
      },
    );
  }, [history.length, clearHistory]);

  const handleResetPrefs = useCallback(() => {
    showConfirmAlert(
      'Reset reader preferences?',
      'Reading mode goes back to Vertical Scroll, ink canvas, contain fit and the progress bar shown.',
      () => {
        resetPrefs();
        showSuccessAlert('Preferences reset', 'Reader settings are back to their defaults.');
      },
    );
  }, [resetPrefs]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AmbientGlow />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent}
            colors={[Colors.accent]}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>PREFERENCES</Text>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Reading, storage and app info — all local</Text>
        </View>

        {/* ── Reading ─────────────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>READING</Text>
          <GlassPanel style={styles.group} intensity="soft">
            <View style={styles.prefBlock}>
              <Text style={styles.prefTitle}>Reading mode</Text>
              <Text style={styles.prefSubtitle}>How pages flow in the reader</Text>
              <View style={styles.prefChips}>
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
            </View>

            <View style={styles.divider} />

            <View style={styles.prefBlock}>
              <Text style={styles.prefTitle}>Canvas colour</Text>
              <Text style={styles.prefSubtitle}>Background behind manga pages</Text>
              <View style={styles.prefChips}>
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
            </View>

            <View style={styles.divider} />

            <View style={styles.prefBlock}>
              <Text style={styles.prefTitle}>Page fit</Text>
              <Text style={styles.prefSubtitle}>How a page sits on screen</Text>
              <View style={styles.prefChips}>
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
                    compact
                    selected={prefs.fit === option.id}
                    onPress={() => setPref('fit', option.id)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.divider} />

            <SettingsRow
              icon="progress-check"
              title="Reading progress bar"
              subtitle="Show the page counter and thin bar in the reader"
              switchValue={prefs.showProgress}
              onSwitchChange={(value) => setPref('showProgress', value)}
            />
          </GlassPanel>
        </View>

        {/* ── Storage ─────────────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>STORAGE</Text>
          <GlassPanel style={styles.group} intensity="soft">
            <SettingsRow
              icon="cached"
              title="Image cache"
              subtitle={
                cacheLoading
                  ? 'Calculating…'
                  : `${cacheFiles} cached file${cacheFiles === 1 ? '' : 's'} · auto-cleans above 300 MB`
              }
              value={cacheLoading ? '…' : formatBytes(cacheSize)}
              onPress={loadCacheInfo}
              showChevron={false}
            />
            <View style={styles.divider} />
            <SettingsRow
              icon="broom"
              title="Clear image cache"
              subtitle="Frees space used by cached manga pages"
              onPress={handleClearCache}
              showChevron={false}
            />
            <View style={styles.divider} />
            <SettingsRow
              icon="download-outline"
              title="Saved chapters"
              subtitle="Offline downloads are planned for the next phase"
              value={`${downloads.length}`}
              onPress={() => router.push('/(tabs)/downloads')}
            />
          </GlassPanel>
        </View>

        {/* ── Library data ────────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>LIBRARY DATA</Text>
          <GlassPanel style={styles.group} intensity="soft">
            <SettingsRow
              icon="bookmark-remove-outline"
              title="Clear bookmarks"
              subtitle="Removes every saved manga from this device"
              value={`${readlist.length}`}
              onPress={handleClearBookmarks}
            />
            <View style={styles.divider} />
            <SettingsRow
              icon="history"
              title="Clear reading history"
              subtitle="Removes Continue Reading and chapter progress"
              value={`${history.length}`}
              onPress={handleClearHistory}
            />
            <View style={styles.divider} />
            <SettingsRow
              icon="tune-variant"
              title="Reset reader preferences"
              subtitle="Back to default reader mode, canvas and fit"
              onPress={handleResetPrefs}
            />
          </GlassPanel>
        </View>

        {/* ── About ───────────────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ABOUT</Text>
          <GlassPanel style={styles.group} intensity="soft">
            <SettingsRow
              icon="information-outline"
              title="KAIZEN · Manga Edition"
              subtitle={`Version ${APP_VERSION}`}
              value="Local-first"
              showChevron={false}
            />
            <View style={styles.divider} />
            <SettingsRow
              icon="shield-lock-outline"
              title="Private by design"
              subtitle="Bookmarks, history and preferences stay on this device. No account, no tracking."
              showChevron={false}
            />
            <View style={styles.divider} />
            <SettingsRow
              icon="cloud-outline"
              title="Online catalogue"
              subtitle="Manga titles, covers and chapters come from public manga APIs and need an internet connection."
              showChevron={false}
            />
          </GlassPanel>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>KAIZEN · MANGA READER</Text>
          <Text style={styles.footerSub}>No account · No login · Your data stays on your phone</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
