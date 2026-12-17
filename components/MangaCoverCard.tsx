/**
 * MangaCoverCard — the cover card used in grids and horizontal rails.
 *
 * Variants:
 *   'poster'  → big cover, title + meta underneath (grid)
 *   'rail'    → cover only with title underneath (horizontal rail)
 *   'ranked'  → poster with a large outlined rank number on the cover
 */
import React, { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Image from './RefererImage';
import Colors, { Radii } from '../constants/Colors';
import { getThumbnailUrl } from '../lib/referrer';
import { displayTitle } from '../lib/manga';
import { MangaItem } from '../types/manga';

interface MangaCoverCardProps {
  item: MangaItem;
  width: number;
  onPress: () => void;
  onToggleSave?: () => void;
  saved?: boolean;
  rank?: number;
  variant?: 'poster' | 'rail' | 'ranked' | 'wide';
  /** 0–1 reading progress, renders a thin bar under the cover. */
  progress?: number;
  progressLabel?: string;
  meta?: string;
}

function MangaCoverCard({
  item,
  width,
  onPress,
  onToggleSave,
  saved = false,
  rank,
  variant = 'poster',
  progress,
  progressLabel,
  meta,
}: MangaCoverCardProps) {
  const coverHeight =
    variant === 'rail' ? width * 1.4 : variant === 'wide' ? width * 0.72 : width * 1.46;
  const title = displayTitle(item);

  return (
    <TouchableOpacity activeOpacity={0.86} onPress={onPress} style={{ width }}>
      <View style={[styles.coverWrap, { height: coverHeight }]}>
        {item.thumbnail ? (
          <Image
            source={{ uri: getThumbnailUrl(item.thumbnail) }}
            style={styles.cover}
            resizeMode="cover"
            cachePolicy="memory-disk"
            recyclingKey={item.id}
          />
        ) : (
          <View style={[styles.cover, styles.coverFallback]}>
            <MaterialCommunityIcons name="book-open-page-variant-outline" size={28} color={Colors.textDim} />
          </View>
        )}

        {/* bottom shade keeps the rank / progress readable on bright art */}
        <View style={styles.coverShade} pointerEvents="none" />

        {rank != null && (
          <Text style={styles.rank}>{rank}</Text>
        )}

        {onToggleSave && (
          <TouchableOpacity
            style={[styles.saveButton, saved && styles.saveButtonActive]}
            onPress={(event) => {
              event.stopPropagation();
              onToggleSave();
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialCommunityIcons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={15}
              color={saved ? Colors.bg : Colors.text}
            />
          </TouchableOpacity>
        )}

        {typeof item.score === 'number' && item.score > 0 && variant !== 'rail' && (
          <View style={styles.scorePill} pointerEvents="none">
            <MaterialCommunityIcons name="star" size={10} color={Colors.gold} />
            <Text style={styles.scoreText}>{item.score.toFixed(1)}</Text>
          </View>
        )}

        {progress != null && (
          <View style={styles.progressTrack} pointerEvents="none">
            <View style={[styles.progressFill, { width: `${Math.min(Math.max(progress, 0), 1) * 100}%` }]} />
          </View>
        )}
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>

      {(meta || progressLabel) && (
        <Text style={styles.meta} numberOfLines={1}>
          {progressLabel || meta}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  coverWrap: {
    borderRadius: Radii.md,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  coverFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '45%',
    backgroundColor: 'rgba(8,10,15,0.28)',
  },
  rank: {
    position: 'absolute',
    left: 6,
    bottom: -6,
    fontSize: 54,
    fontWeight: '800',
    color: 'rgba(245,247,252,0.85)',
    letterSpacing: -2,
    textShadowColor: 'rgba(0,0,0,0.55)',
    textShadowRadius: 8,
  },
  saveButton: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8,10,15,0.55)',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  saveButtonActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  scorePill: {
    position: 'absolute',
    left: 7,
    top: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(8,10,15,0.62)',
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  scoreText: {
    color: Colors.text,
    fontSize: 10,
    fontWeight: '700',
  },
  progressTrack: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.accent,
  },
  title: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
    lineHeight: 17,
  },
  meta: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
});

export default memo(MangaCoverCard);
