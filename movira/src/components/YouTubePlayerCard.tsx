import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { getDanceImage } from '../constants/imageRegistry';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { YouTubeVideo } from '../types/dance';
import { Badge } from './Badge';

interface YouTubePlayerCardProps {
  video: YouTubeVideo;
  fallbackImageKey?: string;
  onTryNextVideo?: () => void;
  hasNextVideo?: boolean;
}

const APP_ORIGIN = 'https://com.movira.folkdance';
const ANDROID_CHROME_UA =
  'Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';

/**
 * Uses the Official YouTube IFrame Player API with valid Android app Referer/origin
 * to prevent YouTube Error 152-4 / 153 and capture real-time playback errors.
 */
function buildYouTubeIframeApiHtml(videoId: string): string {
  const safeId = JSON.stringify(videoId);
  const safeOrigin = JSON.stringify(APP_ORIGIN);
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="referrer" content="strict-origin-when-cross-origin" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; background-color: #120F0E; overflow: hidden; }
    #player { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="player"></div>
  <script>
    var notified = false;
    function postToApp(payload) {
      try {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        }
      } catch (e) {}
    }

    var bootTimer = setTimeout(function() {
      if (!notified) {
        postToApp({ type: 'error', code: 'timeout' });
      }
    }, 10000);

    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = function() {
      clearTimeout(bootTimer);
      postToApp({ type: 'error', code: 'network' });
    };
    var firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    var player;
    function onYouTubeIframeAPIReady() {
      try {
        player = new YT.Player('player', {
          width: '100%',
          height: '100%',
          videoId: ${safeId},
          host: 'https://www.youtube-nocookie.com',
          playerVars: {
            autoplay: 1,
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            fs: 1,
            enablejsapi: 1,
            origin: ${safeOrigin},
            widget_referrer: ${safeOrigin}
          },
          events: {
            onReady: function(event) {
              notified = true;
              clearTimeout(bootTimer);
              postToApp({ type: 'ready' });
              try { event.target.playVideo(); } catch (e) {}
            },
            onStateChange: function(event) {
              notified = true;
              clearTimeout(bootTimer);
              postToApp({ type: 'state', state: event.data });
            },
            onError: function(event) {
              notified = true;
              clearTimeout(bootTimer);
              postToApp({ type: 'error', code: event.data });
            }
          }
        });
      } catch (err) {
        clearTimeout(bootTimer);
        postToApp({ type: 'error', code: 'init_failed' });
      }
    }
  </script>
</body>
</html>`;
}

/**
 * Injected into direct-embed fallback mode to detect silent YouTube error overlays (e.g. 152-4 / 150)
 * inside the iframe document and notify React Native cleanly.
 */
const DIRECT_EMBED_ERROR_DETECTOR_JS = `
  (function() {
    var checks = 0;
    var iv = setInterval(function() {
      checks++;
      var errEl = document.querySelector('.ytp-error, .ytp-error-content-wrap');
      var txt = (document.body && document.body.innerText) || '';
      if (errEl || /video is unavailable|error code:\\s*15[023]|playback on other websites/i.test(txt)) {
        clearInterval(iv);
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', code: 152 }));
        }
      }
      if (checks > 12) clearInterval(iv);
    }, 600);
  })();
  true;
`;

function isAllowedEmbedNavigation(url: string): boolean {
  if (!url) return false;
  if (url === 'about:blank') return true;
  if (url.startsWith(APP_ORIGIN)) return true;
  return (
    url.startsWith('https://www.youtube.com/embed/') ||
    url.startsWith('https://www.youtube-nocookie.com/embed/') ||
    url.startsWith('https://www.youtube.com/iframe_api') ||
    url.startsWith('https://s.ytimg.com/') ||
    url.startsWith('https://i.ytimg.com/') ||
    url.includes('.googlevideo.com/') ||
    url.startsWith('https://accounts.google.com/') ||
    url.startsWith('https://www.gstatic.com/')
  );
}

function getFriendlyErrorText(code: string | number | null): string {
  if (code === 'network' || code === 'timeout') {
    return 'Unable to reach YouTube right now. Check your internet connection or watch directly in YouTube.';
  }
  if (code === 100) {
    return 'This video was removed or made private on YouTube.';
  }
  if (code === 101 || code === 150 || code === 152 || code === 153) {
    return 'The creator restricted in-app playback for this video. You can watch it directly on YouTube or skip to the next tutorial.';
  }
  return 'Embedded playback is unavailable for this video right now.';
}

export function YouTubePlayerCard({
  video,
  fallbackImageKey = 'bhangra',
  onTryNextVideo,
  hasNextVideo = false,
}: YouTubePlayerCardProps) {
  const { colors } = useAppState();
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadingPlayer, setLoadingPlayer] = useState(false);
  const [errorCode, setErrorCode] = useState<string | number | null>(null);
  const [playerMode, setPlayerMode] = useState<'iframe-api' | 'direct-embed'>('iframe-api');
  const [thumbFailed, setThumbFailed] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  // Reset player & thumbnail state cleanly whenever the selected video changes
  useEffect(() => {
    setIsPlaying(false);
    setLoadingPlayer(false);
    setErrorCode(null);
    setPlayerMode('iframe-api');
    setThumbFailed(false);
  }, [video.videoId]);

  const iframeApiSource = useMemo(
    () => ({
      html: buildYouTubeIframeApiHtml(video.videoId),
      baseUrl: APP_ORIGIN,
    }),
    [video.videoId]
  );

  const directEmbedSource = useMemo(
    () => ({
      uri: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
        video.videoId
      )}?autoplay=1&playsinline=1&rel=0&modestbranding=1&fs=1&enablejsapi=1&origin=${encodeURIComponent(
        APP_ORIGIN
      )}`,
      headers: {
        Referer: `${APP_ORIGIN}/`,
      },
    }),
    [video.videoId]
  );

  const openInYouTube = async () => {
    try {
      await Linking.openURL(video.watchUrl);
    } catch {
      // Ignore if no handler available
    }
  };

  const startPlayback = () => {
    setErrorCode(null);
    setPlayerMode('iframe-api');
    setLoadingPlayer(true);
    setIsPlaying(true);
  };

  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data);
      if (payload.type === 'ready' || payload.type === 'state') {
        setLoadingPlayer(false);
        setErrorCode(null);
      } else if (payload.type === 'error') {
        const code = payload.code;
        // Automatically attempt direct-Referer embed once if IFrame API hits 152/153
        if (playerMode === 'iframe-api' && (code === 152 || code === 153)) {
          setPlayerMode('direct-embed');
          setLoadingPlayer(true);
          return;
        }
        setLoadingPlayer(false);
        setErrorCode(code ?? 'unavailable');
      }
    } catch {
      // Ignore non-JSON messages
    }
  };

  const renderWebView = () => (
    <View style={styles.webViewWrap}>
      <WebView
        key={`${video.videoId}-${playerMode}-${fullscreenOpen ? 'fs' : 'inline'}`}
        source={playerMode === 'iframe-api' ? iframeApiSource : directEmbedSource}
        style={styles.webView}
        userAgent={ANDROID_CHROME_UA}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        allowsFullscreenVideo
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        mixedContentMode="compatibility"
        setSupportMultipleWindows={false}
        injectedJavaScript={
          playerMode === 'direct-embed' ? DIRECT_EMBED_ERROR_DETECTOR_JS : undefined
        }
        onMessage={handleWebViewMessage}
        onShouldStartLoadWithRequest={(request) => {
          const url = request.url || '';
          if (isAllowedEmbedNavigation(url)) return true;
          if (url.includes('youtube.com/watch') || url.includes('youtu.be/')) {
            openInYouTube();
          }
          return false;
        }}
        onLoadStart={() => {
          setLoadingPlayer(true);
          setErrorCode(null);
        }}
        onLoadEnd={() => {
          if (playerMode === 'direct-embed') {
            setLoadingPlayer(false);
          }
        }}
        onError={() => {
          setLoadingPlayer(false);
          setErrorCode('network');
        }}
        onHttpError={() => {
          setLoadingPlayer(false);
          setErrorCode('network');
        }}
      />

      {loadingPlayer && errorCode === null ? (
        <View style={[styles.statusOverlay, { backgroundColor: colors.overlay }]}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={[styles.statusText, { color: colors.white }]}>
            Loading YouTube tutorial...
          </Text>
        </View>
      ) : null}

      {errorCode !== null ? (
        <View style={[styles.statusOverlay, { backgroundColor: 'rgba(18, 15, 14, 0.94)' }]}>
          <Ionicons name="logo-youtube" size={34} color="#FF4444" />
          <Text style={[styles.errorHeading, { color: colors.white }]}>
            In-App Playback Restricted
          </Text>
          <Text style={[styles.statusText, { color: colors.white }]}>
            {getFriendlyErrorText(errorCode)}
          </Text>
          <View style={styles.errorActions}>
            <Pressable
              onPress={openInYouTube}
              style={[styles.overlayBtn, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="open-outline" size={14} color={colors.white} />
              <Text style={[styles.overlayBtnText, { color: colors.white }]}>
                Watch on YouTube
              </Text>
            </Pressable>
            {hasNextVideo && onTryNextVideo ? (
              <Pressable
                onPress={onTryNextVideo}
                style={[styles.overlayBtn, { backgroundColor: colors.surface }]}
              >
                <Text style={[styles.overlayBtnText, { color: colors.textPrimary }]}>
                  Next Video →
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={startPlayback}
                style={[styles.overlayBtn, { backgroundColor: colors.surface }]}
              >
                <Text style={[styles.overlayBtnText, { color: colors.textPrimary }]}>
                  Retry
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      ) : null}
    </View>
  );

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.stage}>
        {isPlaying && !fullscreenOpen ? (
          <>
            {renderWebView()}
            <View style={styles.floatingControls}>
              <Pressable
                onPress={() => setFullscreenOpen(true)}
                style={[styles.ctrlPill, { backgroundColor: colors.overlay }]}
                accessibilityLabel="Fullscreen video"
              >
                <Ionicons name="expand-outline" size={16} color={colors.white} />
              </Pressable>
              <Pressable
                onPress={() => setIsPlaying(false)}
                style={[styles.ctrlPill, { backgroundColor: colors.overlay }]}
                accessibilityLabel="Stop inline player"
              >
                <Ionicons name="close" size={16} color={colors.white} />
              </Pressable>
            </View>
          </>
        ) : (
          <Pressable onPress={startPlayback} style={styles.posterWrap}>
            <Image
              source={
                thumbFailed
                  ? getDanceImage(fallbackImageKey)
                  : { uri: video.thumbnailUrl }
              }
              onError={() => setThumbFailed(true)}
              style={styles.poster}
              resizeMode="cover"
            />
            <View style={[styles.posterScrim, { backgroundColor: 'rgba(18, 15, 14, 0.36)' }]}>
              <View style={[styles.playCircle, { backgroundColor: colors.primary }]}>
                <Ionicons name="play" size={26} color={colors.white} />
              </View>
              <Text style={[styles.tapHint, { color: colors.white }]}>
                Tap to Play Tutorial
              </Text>
            </View>
            <View style={styles.topTags}>
              <Badge
                label={video.category}
                backgroundColor={colors.secondary}
                textColor={colors.white}
              />
              {video.durationText ? (
                <View style={[styles.durationPill, { backgroundColor: colors.overlay }]}>
                  <Text style={[styles.durationText, { color: colors.white }]}>
                    {video.durationText}
                  </Text>
                </View>
              ) : null}
            </View>
          </Pressable>
        )}
      </View>

      <View style={styles.metaFooter}>
        <View style={styles.metaTextCol}>
          <Text style={[styles.videoTitle, { color: colors.textPrimary }]} numberOfLines={2}>
            {video.title}
          </Text>
          <View style={styles.channelRow}>
            <Ionicons name="logo-youtube" size={15} color="#FF0000" />
            <Text style={[styles.channelName, { color: colors.textSecondary }]} numberOfLines={1}>
              {video.channelName}
            </Text>
          </View>
        </View>

        <View style={styles.actionBar}>
          <Pressable
            onPress={() => {
              setErrorCode(null);
              setIsPlaying(true);
              setFullscreenOpen(true);
            }}
            style={[
              styles.actionChip,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Ionicons name="expand-outline" size={15} color={colors.textPrimary} />
            <Text style={[styles.actionText, { color: colors.textPrimary }]}>
              Fullscreen
            </Text>
          </Pressable>

          <Pressable
            onPress={openInYouTube}
            style={[
              styles.actionChip,
              { backgroundColor: colors.primaryLight, borderColor: colors.primary },
            ]}
          >
            <Ionicons name="open-outline" size={15} color={colors.primary} />
            <Text style={[styles.actionText, { color: colors.primary }]}>
              Watch on YouTube
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Dedicated Fullscreen Modal Player */}
      <Modal
        visible={fullscreenOpen}
        animationType="slide"
        onRequestClose={() => setFullscreenOpen(false)}
      >
        <View style={styles.fullscreenContainer}>
          <View style={styles.fullscreenTopBar}>
            <Text style={styles.fullscreenTitle} numberOfLines={1}>
              {video.title}
            </Text>
            <View style={styles.fullscreenBtns}>
              <Pressable
                onPress={openInYouTube}
                style={styles.fsBtn}
                accessibilityLabel="Watch on YouTube"
              >
                <Ionicons name="logo-youtube" size={20} color="#FF4444" />
              </Pressable>
              <Pressable
                onPress={() => setFullscreenOpen(false)}
                style={styles.fsBtn}
                accessibilityLabel="Exit Fullscreen"
              >
                <Ionicons name="close" size={22} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
          <View style={styles.fullscreenPlayer}>{renderWebView()}</View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  stage: {
    height: 220,
    backgroundColor: '#120F0E',
    position: 'relative',
  },
  webViewWrap: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#120F0E',
  },
  webView: {
    flex: 1,
    backgroundColor: '#120F0E',
  },
  floatingControls: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    flexDirection: 'row',
    gap: SPACING.xs + 2,
  },
  ctrlPill: {
    width: 34,
    height: 34,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterWrap: {
    flex: 1,
    position: 'relative',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  posterScrim: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  playCircle: {
    width: 58,
    height: 58,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tapHint: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  topTags: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    right: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  durationPill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADII.sm,
  },
  durationText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  statusOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    gap: SPACING.xs + 2,
  },
  errorHeading: {
    ...TYPOGRAPHY.h3,
    textAlign: 'center',
  },
  statusText: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
  },
  errorActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginTop: 4,
  },
  overlayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 4,
    borderRadius: RADII.md,
  },
  overlayBtnText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  metaFooter: {
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  metaTextCol: {
    gap: 4,
  },
  videoTitle: {
    ...TYPOGRAPHY.h3,
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  channelName: {
    ...TYPOGRAPHY.caption,
    flex: 1,
  },
  actionBar: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingVertical: SPACING.xs + 4,
  },
  actionText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  fullscreenContainer: {
    flex: 1,
    backgroundColor: '#0C0A09',
  },
  fullscreenTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.sm,
    backgroundColor: '#161311',
  },
  fullscreenTitle: {
    ...TYPOGRAPHY.h3,
    color: '#FFFFFF',
    flex: 1,
    marginRight: SPACING.sm,
  },
  fullscreenBtns: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  fsBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullscreenPlayer: {
    flex: 1,
  },
});
