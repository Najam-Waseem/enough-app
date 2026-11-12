import { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useTheme } from '@/hooks/useTheme';
import { afterStep, useToday } from '@/hooks/useToday';
import { lengthFits, type StoredVideo } from '@/core/video';
import { fixVideo, markWatched, recordBlocked, recordLength, videoCandidatesNow, videoFor } from '@/data/repos/videos';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, space, type } from '@/ui/tokens';

// The page address the player sees. YouTube refused to play when the page claimed to be youtube.com (error 152);
// the app's own package name works (checked on the Pixel 7, 12 Nov 2026).
const ORIGIN = 'https://com.najam.enough';
const MAX_TRIES = 10;

// YouTube's own IFrame player. It reports the length when ready, before anything plays. rel=0 keeps end-of-video
// suggestions to the same channel; autoplay is off.
const playerHtml = (id: string) => `<!doctype html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;background:#000}#p{position:absolute;inset:0}</style>
</head><body><div id="p"></div><script src="https://www.youtube.com/iframe_api"></script><script>
function send(m){window.ReactNativeWebView.postMessage(JSON.stringify(m))}
function onYouTubeIframeAPIReady(){new YT.Player('p',{width:'100%',height:'100%',videoId:${JSON.stringify(id)},
playerVars:{rel:0,playsinline:1,autoplay:0,origin:${JSON.stringify(ORIGIN)}},
events:{onReady:function(e){send({type:'ready',seconds:e.target.getDuration()})},onError:function(e){send({type:'error',code:e.data})}}})}
</script></body></html>`;

type Shown = StoredVideo & { channel: string };

// One video a day. If none is fixed yet, candidates load one at a time until the player finds one of the right length.
export default function Watch() {
  const { c } = useTheme();
  const today = useToday();
  const [video, setVideo] = useState<Shown | null>(null);
  const [queue, setQueue] = useState<Shown[]>([]);
  const [fixed, setFixed] = useState(false);
  const [state, setState] = useState<'loading' | 'checking' | 'ready' | 'none'>('loading');
  const date = today?.plan.date;

  useEffect(() => {
    if (!date) return;
    (async () => {
      const f = await videoFor(date);
      if (f) {
        setVideo(f);
        setFixed(true);
        return setState('ready');
      }
      const list = (await videoCandidatesNow()).slice(0, MAX_TRIES);
      if (list.length === 0) return setState('none');
      setVideo(list[0]);
      setQueue(list.slice(1));
      setState('checking');
    })().catch(() => setState('none'));
  }, [date]);

  const next = () => {
    if (queue.length === 0) return setState('none');
    setVideo(queue[0]);
    setQueue(queue.slice(1));
  };

  const onMessage = (e: WebViewMessageEvent) => {
    if (!video || !date || fixed) return;
    const m = JSON.parse(e.nativeEvent.data) as { type: string; seconds?: number };
    (async () => {
      if (m.type === 'ready') {
        if (!m.seconds) return next(); // a live stream reports no length
        await recordLength(video.id, m.seconds);
        if (!lengthFits(m.seconds)) return next();
        await fixVideo(date, video.id);
        setVideo({ ...video, seconds: m.seconds });
        setFixed(true);
        setState('ready');
      } else if (m.type === 'error') {
        await recordBlocked(video.id);
        next();
      }
    })().catch(console.error);
  };

  const finish = async () => {
    if (!today || !date) return;
    await markWatched(date);
    afterStep(today, 'watch');
  };

  if (state === 'loading' || !today) return <Screen />;
  if (state === 'none' || !video)
    return (
      <Screen title="Watch" bottom>
        <Body>No video fits today. It looks for one 15 to 20 minutes long from the last month, and none is left that you haven't seen.</Body>
        <Button label="Back" variant="text" onPress={() => router.back()} />
      </Screen>
    );

  return (
    <Screen title="Watch" bottom>
      <View style={[styles.player, { backgroundColor: c.surface }]}>
        <WebView
          key={video.id}
          source={{ html: playerHtml(video.id), baseUrl: ORIGIN }}
          onMessage={onMessage}
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction
        />
      </View>
      {state === 'checking' ? (
        <Body>Finding today's video.</Body>
      ) : (
        <>
          <Text style={[styles.title, { color: c.text }]}>{video.title}</Text>
          <Text style={[styles.meta, { color: c.text2 }]}>
            {video.channel}, {Math.round((video.seconds ?? 0) / 60)} min
          </Text>
          <Body>One video a day. When it ends, that's enough for today.</Body>
        </>
      )}
      <View style={styles.flex} />
      {state === 'ready' && <Button label="Done" onPress={() => void finish().catch(console.error)} />}
      <Button label="Open in YouTube" variant="text" onPress={() => void Linking.openURL(`https://www.youtube.com/watch?v=${video.id}`)} />
      <Button label="Back" variant="text" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  player: { aspectRatio: 16 / 9, width: '100%', overflow: 'hidden', marginTop: space.md },
  title: { fontFamily: fonts.serif, fontSize: type.readerBody.size, lineHeight: type.readerBody.line },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  flex: { flex: 1 },
});
