/**
 * DOWNLOADS — offline chapters manager.
 *
 * Honest Phase 1 state: there is no manga chapter downloader in this build
 * yet, so:
 *  - the saved-chapters list is driven by the real DownloadsContext (empty)
 *  - the storage card shows the REAL app image cache size (see/clear it)
 *  - the empty state tells the user offline downloads are not available yet
 * Nothing here fakes a download or a progress bar.
 */
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import AmbientGlow from '../../components/AmbientGlow';
import EmptyState from '../../components/EmptyState';
import GlassPanel from '../../components/GlassPanel';
import Image from '../../components/RefererImage';
import { showConfirmAlert, showSuccessAlert } from '../../components/CustomAlert';
import Colors from '../../constants/Colors';
import { styles } from '../../styles/downloads.styles';
import { useDownloads } from '../../contexts/DownloadsContext';
import {
  clearAllImageCache,
  getCacheInfo,
} from '../../lib/imageCacheService';
import { getThumbnailUrl } from '../../lib/referrer';

/** Soft reference ceiling used for the storage bar (matches image cache cap). */
const STORAGE_REFERENCE_BYTES = 300 * 1024 * 1024;

const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};

export default function DownloadsScreen() {
  const { downloads, isLoading, totalSizeBytes, removeDownload } = useDownloads();

  const [cacheSize, setCacheSize] = useState(0);
  const [cacheFiles, setCacheFiles] = useState(0);
  const [cacheLoading, setCacheLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadCacheInfo = useCallback(async () => {
    try {
      const info = await getCacheInfo();
      setCacheSize(info.exists ? info.size : 0);
      setCacheFiles(info.exists ? info.fileCount : 0);
    } catch (err) {
      console.warn('[Downloads] Could not read cache info:', err);
    } finally {
      setCacheLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCacheInfo();
  }, [loadCacheInfo]);

  // Refresh whenever the tab regains focus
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

  const handleClearCache = useCallback(() => {
    showConfirmAlert(
      'Clear image cache?',
      'This removes cached manga pages and cover images. Bookmarks and reading history are not affected. Pages will download again the next time you open them.',
      async () => {
        setClearing(true);
        try {
          await clearAllImageCache();
          await loadCacheInfo();
          showSuccessAlert('Cache cleared', 'Cached manga images were removed from this device.');
        } catch (err) {
          console.warn('[Downloads] Clear cache failed:', err);
        } finally {
          setClearing(false);
        }
      },
    );
  }, [loadCacheInfo]);

  const handleDeleteChapter = useCallback(
    (id: string, title: string, chapter: string) => {
      showConfirmAlert(
        'Delete saved chapter?',
        `${title} · Chapter ${chapter} will be removed from this device.`,
        () => {
          void removeDownload(id);
        },
      );
    },
    [removeDownload],
  );

  const totalUsed = cacheSize + totalSizeBytes;
  const barPercent = Math.min(100, Math.round((totalUsed / STORAGE_REFERENCE_BYTES) * 100));
  const savedSizeLabel = formatBytes(totalSizeBytes);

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
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>OFFLINE</Text>
          <Text style={styles.title}>Downloads</Text>
          <Text style={styles.subtitle}>Saved chapters and device storage</Text>
        </View>

        {/* Storage card */}
        <GlassPanel style={styles.storageCard}>
          <View style={styles.storageTop}>
            <View style={styles.storageIcon}>
              <MaterialCommunityIcons name="harddisk" size={20} color={Colors.accent} />
            </View>
            <View style={styles.storageText}>
              <Text style={styles.storageLabel}>KAIZEN STORAGE</Text>
              {cacheLoading ? (
                <ActivityIndicator size="small" color={Colors.accent} style={{ alignSelf: 'flex-start', marginTop: 6 }} />
              ) : (
                <Text style={styles.storageValue}>{formatBytes(totalUsed)}</Text>
              )}
              <Text style={styles.storageMeta}>
                Image cache {formatBytes(cacheSize)}
                {cacheFiles > 0 ? ` · ${cacheFiles} file${cacheFiles === 1 ? '' : 's'}` : ''} · Saved chapters {savedSizeLabel}
              </Text>
            </View>
          </View>

          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${Math.max(barPercent, totalUsed > 0 ? 3 : 0)}%` }]} />
          </View>
          <View style={styles.barLegend}>
            <Text style={styles.barLegendText}>{cacheLoading ? 'Calculating…' : `${barPercent}% of 300 MB guide`}</Text>
            <Text style={styles.barLegendText}>Auto-cleanup keeps cache under 300 MB</Text>
          </View>

          <View style={styles.storageActions}>
            <TouchableOpacity
              style={styles.storageAction}
              activeOpacity={0.8}
              onPress={loadCacheInfo}
              disabled={clearing}
            >
              <MaterialCommunityIcons name="refresh" size={15} color={Colors.text} />
              <Text style={styles.storageActionText}>Recalculate</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.storageAction}
              activeOpacity={0.8}
              onPress={handleClearCache}
              disabled={clearing || cacheSize === 0}
            >
              {clearing ? (
                <ActivityIndicator size="small" color={Colors.danger} />
              ) : (
                <MaterialCommunityIcons
                  name="broom"
                  size={15}
                  color={cacheSize === 0 ? Colors.textDim : Colors.danger}
                />
              )}
              <Text
                style={[
                  styles.storageActionText,
                  cacheSize > 0 && styles.storageActionDangerText,
                  cacheSize === 0 && { color: Colors.textDim },
                ]}
              >
                Clear image cache
              </Text>
            </TouchableOpacity>
          </View>
        </GlassPanel>

        {/* Saved chapters */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Saved Chapters</Text>
            <Text style={styles.sectionCount}>
              {downloads.length} chapter{downloads.length === 1 ? '' : 's'} · {savedSizeLabel}
            </Text>
          </View>

          {isLoading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator color={Colors.accent} />
            </View>
          ) : downloads.length === 0 ? (
            <View style={styles.emptyWrap}>
              <EmptyState
                icon="download-off-outline"
                title="No downloaded chapters yet"
                message="Offline chapter downloads aren't available in this update. Pages you read are cached automatically, and you can manage that cache above."
                actionLabel="Browse manga"
                onAction={() => router.push('/(tabs)/explore')}
              />

              <GlassPanel style={styles.howItWorks} intensity="soft">
                <Text style={styles.howTitle}>What's live right now</Text>

                <View style={styles.howRow}>
                  <View style={styles.howIcon}>
                    <MaterialCommunityIcons name="check" size={15} color={Colors.accent} />
                  </View>
                  <Text style={styles.howText}>
                    Image caching works today — recently read pages load faster and stay under a 300 MB cap.
                  </Text>
                </View>

                <View style={styles.howRow}>
                  <View style={styles.howIcon}>
                    <MaterialCommunityIcons name="check" size={15} color={Colors.accent} />
                  </View>
                  <Text style={styles.howText}>
                    Bookmarks, reading history and reader preferences are saved on this device and work offline.
                  </Text>
                </View>

                <View style={[styles.howRow, { marginBottom: 0 }]}>
                  <View style={[styles.howIcon, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
                    <MaterialCommunityIcons name="clock-outline" size={15} color={Colors.textMuted} />
                  </View>
                  <Text style={styles.howText}>
                    Chapter-by-chapter offline downloads are planned for the next phase. The Download button on a manga page will unlock when that ships.
                  </Text>
                </View>
              </GlassPanel>
            </View>
          ) : (
            downloads.map((item) => (
              <GlassPanel key={item.id} style={styles.chapterRow} intensity="soft">
                {item.thumbnailUrl ? (
                  <Image
                    source={{ uri: getThumbnailUrl(item.thumbnailUrl) }}
                    style={styles.chapterCover}
                    resizeMode="cover"
                    cachePolicy="memory-disk"
                  />
                ) : (
                  <View style={[styles.chapterCover, { alignItems: 'center', justifyContent: 'center' }]}>
                    <MaterialCommunityIcons name="book-outline" size={18} color={Colors.textDim} />
                  </View>
                )}

                <View style={styles.chapterInfo}>
                  <Text style={styles.chapterName} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.chapterMeta}>
                    Chapter {item.chapter} · {item.pageCount} pages · {formatBytes(item.sizeBytes)}
                  </Text>
                  <View style={styles.chapterBadgeRow}>
                    <View style={styles.chapterBadge}>
                      <MaterialCommunityIcons name="check-circle" size={11} color={Colors.success} />
                      <Text style={styles.chapterBadgeText}>Available offline</Text>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.deleteButton}
                  activeOpacity={0.8}
                  onPress={() => handleDeleteChapter(item.id, item.title, item.chapter)}
                  accessibilityLabel={`Delete chapter ${item.chapter} of ${item.title}`}
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={Colors.danger} />
                </TouchableOpacity>
              </GlassPanel>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
