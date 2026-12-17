import React, { useEffect, useState } from 'react';
import { View, StyleProp, ImageStyle } from 'react-native';
import { Image as ExpoImage, ImageContentFit, ImageProps as ExpoImageProps } from 'expo-image';
import { getReferrer } from '../lib/referrer';

/**
 * RefererImage — thin wrapper around expo-image that attaches the Referer
 * header required by the manga image CDN. It waits for the referrer once per
 * session (cached in lib/referrer.ts) and renders a same-sized placeholder
 * until then so layouts never jump.
 */
export interface RefererImageProps extends Omit<ExpoImageProps, 'source' | 'style'> {
  source: any;
  style?: StyleProp<ImageStyle>;
  /** React Native style resize mode (kept for drop-in compatibility). */
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
}

export default function RefererImage(props: RefererImageProps) {
  const { resizeMode, style, source, ...rest } = props;
  const [referrer, setReferrer] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    getReferrer().then((ref) => {
      if (mounted) setReferrer(ref);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const hasUri = !!source?.uri;

  if (referrer === null && hasUri) {
    return <View style={style as any} />;
  }

  let finalSource = source;
  if (hasUri) {
    finalSource = {
      ...source,
      headers: {
        ...(source.headers || {}),
        ...(referrer ? { Referer: referrer } : {}),
      },
    };
  }

  let contentFit: ImageContentFit = 'cover';
  if (resizeMode === 'contain') contentFit = 'contain';
  else if (resizeMode === 'stretch') contentFit = 'fill';
  else if (resizeMode === 'center') contentFit = 'none';

  return (
    <ExpoImage
      {...rest}
      source={finalSource}
      style={style as any}
      contentFit={contentFit}
      transition={200}
    />
  );
}
