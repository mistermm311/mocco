'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  SkipForward,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatTimecode } from '@/lib/utils';

export interface HlsPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  initialPosition?: number;
  introStart?: number | null;
  introEnd?: number | null;
  onProgress?: (positionSec: number, durationSec: number) => void;
  onEnded?: () => void;
  onNextEpisode?: () => void;
}

export function HlsPlayer({
  src,
  poster,
  title,
  initialPosition,
  introStart,
  introEnd,
  onProgress,
  onEnded,
  onNextEpisode,
}: HlsPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [levels, setLevels] = useState<{ height: number; index: number }[]>([]);
  const [currentLevel, setCurrentLevel] = useState<number>(-1);
  const [audioTracks, setAudioTracks] = useState<{ name: string; id: number }[]>([]);
  const [currentAudio, setCurrentAudio] = useState<number>(-1);
  const [subtitleTracks, setSubtitleTracks] = useState<{ name: string; id: number }[]>([]);
  const [currentSubtitle, setCurrentSubtitle] = useState<number>(-1);
  const [speed, setSpeed] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const lastReportRef = useRef(0);

  const isHlsSupported = typeof window !== 'undefined' && Hls.isSupported();

  // ─── attach hls ─────────────────────────────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isHlsSupported && !src.includes('.mp4')) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: false });
      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setLevels(
          hls.levels.map((l, i) => ({ height: l.height, index: i })).sort((a, b) => b.height - a.height),
        );
        setAudioTracks(hls.audioTracks.map((a, i) => ({ name: a.name ?? a.lang ?? `Audio ${i}`, id: i })));
        setSubtitleTracks(
          hls.subtitleTracks.map((s, i) => ({ name: s.name ?? s.lang ?? `Subtitle ${i}`, id: i })),
        );
      });
      hls.on(Hls.Events.LEVEL_SWITCHED, (_e, data) => setCurrentLevel(data.level));
      hls.on(Hls.Events.AUDIO_TRACK_SWITCHED, (_e, data) => setCurrentAudio(data.id));
      hls.on(Hls.Events.SUBTITLE_TRACK_SWITCH, (_e, data) => setCurrentSubtitle(data.id));
      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    }
    if (video.canPlayType('application/vnd.apple.mpegurl') || src.includes('.mp4')) {
      video.src = src;
    }
    return undefined;
  }, [src, isHlsSupported]);

  // ─── seek to initial position ────────────────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !initialPosition) return;
    const onLoaded = () => {
      if (video.duration && initialPosition < video.duration - 5) {
        video.currentTime = initialPosition;
      }
    };
    video.addEventListener('loadedmetadata', onLoaded, { once: true });
    return () => video.removeEventListener('loadedmetadata', onLoaded);
  }, [initialPosition]);

  // ─── time/play events ───────────────────────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTime = () => {
      setPosition(video.currentTime);
      const now = Date.now();
      if (now - lastReportRef.current > 5000 && video.duration) {
        lastReportRef.current = now;
        onProgress?.(video.currentTime, video.duration);
      }
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onLoaded = () => setDuration(video.duration);
    const onEndedEvt = () => onEnded?.();
    video.addEventListener('timeupdate', onTime);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('loadedmetadata', onLoaded);
    video.addEventListener('ended', onEndedEvt);
    return () => {
      video.removeEventListener('timeupdate', onTime);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('loadedmetadata', onLoaded);
      video.removeEventListener('ended', onEndedEvt);
    };
  }, [onProgress, onEnded]);

  // ─── fullscreen ─────────────────────────────────────────────────────────
  useEffect(() => {
    const onFs = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // ─── auto-hide controls ─────────────────────────────────────────────────
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const reset = () => {
      setShowControls(true);
      clearTimeout(t);
      t = setTimeout(() => playing && setShowControls(false), 3000);
    };
    const c = containerRef.current;
    c?.addEventListener('mousemove', reset);
    return () => {
      clearTimeout(t);
      c?.removeEventListener('mousemove', reset);
    };
  }, [playing]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play(); else v.pause();
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const c = containerRef.current;
    if (!c) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else c.requestFullscreen();
  }, []);

  // ─── keyboard ───────────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const v = videoRef.current;
      if (!v) return;
      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          if (v.paused) v.play(); else v.pause();
          break;
        case 'ArrowRight':
          v.currentTime = Math.min((v.duration || 0), v.currentTime + 10);
          break;
        case 'ArrowLeft':
          v.currentTime = Math.max(0, v.currentTime - 10);
          break;
        case 'm':
          v.muted = !v.muted;
          setMuted(v.muted);
          break;
        case 'f':
          toggleFullscreen();
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleFullscreen]);

  function seekTo(v: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = v;
    setPosition(v);
  }

  function setQuality(level: number) {
    if (hlsRef.current) hlsRef.current.currentLevel = level;
    setCurrentLevel(level);
  }

  function setAudio(id: number) {
    if (hlsRef.current) hlsRef.current.audioTrack = id;
    setCurrentAudio(id);
  }

  function setSubtitle(id: number) {
    if (hlsRef.current) hlsRef.current.subtitleTrack = id;
    setCurrentSubtitle(id);
  }

  function setPlaybackRate(rate: number) {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = rate;
    setSpeed(rate);
  }

  const showSkipIntro =
    introStart !== null &&
    introEnd !== null &&
    introStart !== undefined &&
    introEnd !== undefined &&
    position >= introStart &&
    position < introEnd;

  return (
    <div
      ref={containerRef}
      className={cn(
        'group relative w-full overflow-hidden bg-black',
        fullscreen ? 'h-screen' : 'aspect-video',
      )}
      onClick={(e) => {
        if (e.target === e.currentTarget) togglePlay();
      }}
    >
      <video
        ref={videoRef}
        poster={poster}
        playsInline
        className="h-full w-full object-contain"
        onClick={togglePlay}
        onVolumeChange={() => {
          const v = videoRef.current;
          if (v) setVolume(v.volume);
        }}
      />

      {showSkipIntro && (
        <button
          type="button"
          onClick={() => seekTo(introEnd!)}
          className="absolute bottom-24 right-6 inline-flex items-center gap-2 rounded-md bg-silver-50 px-4 py-2 text-sm font-medium text-ink-950 shadow-lg hover:bg-silver-100"
        >
          <SkipForward size={14} /> Skip intro
        </button>
      )}

      <div
        className={cn(
          'pointer-events-none absolute inset-0 flex flex-col justify-between transition-opacity',
          showControls ? 'opacity-100' : 'opacity-0',
        )}
      >
        <div className="pointer-events-auto bg-gradient-to-b from-black/70 to-transparent px-6 py-4">
          <div className="text-sm font-medium text-silver-50">{title}</div>
        </div>

        <div className="pointer-events-auto bg-gradient-to-t from-black/85 via-black/40 to-transparent px-6 py-4">
          {/* progress */}
          <div className="mb-3 flex items-center gap-3 text-xs text-silver-200">
            <span>{formatTimecode(position)}</span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={position}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="h-1 flex-1 cursor-pointer appearance-none bg-ink-500 accent-silver-50"
              style={{
                background: `linear-gradient(to right, #f7f7f8 ${(position / (duration || 1)) * 100}%, #26262d ${(position / (duration || 1)) * 100}%)`,
              }}
            />
            <span>{formatTimecode(duration)}</span>
          </div>

          <div className="flex items-center gap-3">
            <button type="button" onClick={togglePlay} className="rounded-md p-2 text-silver-50 hover:bg-white/10">
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button
              type="button"
              onClick={() => seekTo(Math.max(0, position - 10))}
              className="rounded-md p-2 text-silver-50 hover:bg-white/10"
              aria-label="Back 10s"
            >
              <RotateCcw size={18} />
            </button>
            <button
              type="button"
              onClick={() => seekTo(Math.min(duration, position + 10))}
              className="rounded-md p-2 text-silver-50 hover:bg-white/10"
              aria-label="Forward 10s"
            >
              <RotateCw size={18} />
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="rounded-md p-2 text-silver-50 hover:bg-white/10"
            >
              {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => {
                const v = videoRef.current;
                if (!v) return;
                v.volume = Number(e.target.value);
                v.muted = v.volume === 0;
                setVolume(v.volume);
                setMuted(v.muted);
              }}
              className="h-1 w-20 cursor-pointer accent-silver-50"
            />
            <div className="ml-auto flex items-center gap-1">
              {onNextEpisode && (
                <button
                  type="button"
                  onClick={onNextEpisode}
                  className="rounded-md px-3 py-1.5 text-xs font-medium text-silver-50 hover:bg-white/10"
                >
                  Next episode
                </button>
              )}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowSettings((v) => !v)}
                  className="rounded-md p-2 text-silver-50 hover:bg-white/10"
                >
                  <Settings size={18} />
                </button>
                {showSettings && (
                  <div className="absolute bottom-12 right-0 w-64 rounded-md border border-ink-500 bg-ink-900/95 p-3 text-xs text-silver-100 shadow-2xl">
                    <SettingsSection
                      label="Speed"
                      options={[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => ({
                        label: `${s}×`,
                        value: s,
                      }))}
                      current={speed}
                      onChange={(v) => setPlaybackRate(Number(v))}
                    />
                    {levels.length > 0 && (
                      <SettingsSection
                        label="Quality"
                        options={[{ label: 'Auto', value: -1 }, ...levels.map((l) => ({ label: `${l.height}p`, value: l.index }))]}
                        current={currentLevel}
                        onChange={(v) => setQuality(Number(v))}
                      />
                    )}
                    {audioTracks.length > 1 && (
                      <SettingsSection
                        label="Audio"
                        options={audioTracks.map((a) => ({ label: a.name, value: a.id }))}
                        current={currentAudio}
                        onChange={(v) => setAudio(Number(v))}
                      />
                    )}
                    {subtitleTracks.length > 0 && (
                      <SettingsSection
                        label="Subtitles"
                        options={[{ label: 'Off', value: -1 }, ...subtitleTracks.map((s) => ({ label: s.name, value: s.id }))]}
                        current={currentSubtitle}
                        onChange={(v) => setSubtitle(Number(v))}
                      />
                    )}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="rounded-md p-2 text-silver-50 hover:bg-white/10"
              >
                {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsSection({
  label,
  options,
  current,
  onChange,
}: {
  label: string;
  options: { label: string; value: string | number }[];
  current: string | number;
  onChange: (v: string | number) => void;
}) {
  return (
    <div className="mb-2 last:mb-0">
      <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-silver-400">
        {label}
      </div>
      <div className="flex flex-wrap gap-1">
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              'rounded-sm px-2 py-1 text-[11px] transition',
              current === o.value
                ? 'bg-silver-50 text-ink-950'
                : 'bg-ink-700 text-silver-100 hover:bg-ink-600',
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
