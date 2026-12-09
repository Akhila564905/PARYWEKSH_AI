import React, { useRef, useState, useEffect } from 'react';
import {
Video,
Play,
Pause,
Maximize,
Volume2,
ShieldCheck,
Camera,
RotateCcw
} from 'lucide-react';

export default function CCTVMonitoring() {
const videoRef = useRef(null);

const [isPlaying, setIsPlaying] = useState(false);
const [hasStarted, setHasStarted] = useState(false);
const [videoError, setVideoError] = useState(false);

useEffect(() => {
return () => {
if (videoRef.current) {
videoRef.current.pause();
}
};
}, []);

const startMonitoring = async () => {
const video = videoRef.current;


if (!video) return;

setVideoError(false);

try {
  if (video.ended) {
    video.currentTime = 0;
  }

  await video.play();

  setIsPlaying(true);
  setHasStarted(true);
} catch (error) {
  console.error('Unable to play CCTV footage:', error);
  setVideoError(true);
}


};

const togglePlayback = async () => {
const video = videoRef.current;


if (!video) return;

if (video.paused) {
  await startMonitoring();
} else {
  video.pause();
  setIsPlaying(false);
}


};

const stopMonitoring = () => {
const video = videoRef.current;


if (!video) return;

video.pause();
video.currentTime = 0;

setIsPlaying(false);
setHasStarted(false);


};

const handleFullscreen = async () => {
const video = videoRef.current;


if (!video) return;

try {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
  } else {
    await video.requestFullscreen();
  }
} catch (error) {
  console.error('Fullscreen error:', error);
}


};

const handleVideoEnded = () => {
setIsPlaying(false);
};

return ( <div className="min-h-screen text-white"> <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">


    {/* HEADER */}
    <div className="relative overflow-hidden rounded-3xl border border-slate-700/60 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/50 p-6 sm:p-8">

      <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            Municipal Surveillance
          </div>

          <h1 className="mt-5 text-3xl sm:text-4xl font-bold tracking-tight font-outfit">
            CCTV Monitoring
          </h1>

          <p className="mt-3 max-w-xl text-sm sm:text-base leading-7 text-slate-400">
            Monitor the camera feed from a single, centralized
            surveillance interface.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={togglePlayback}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4" />
                Pause Feed
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                {hasStarted ? 'Resume Feed' : 'Monitor CCTV'}
              </>
            )}
          </button>

          <button
            onClick={stopMonitoring}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>

        </div>
      </div>
    </div>

    {/* CAMERA INFORMATION */}
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10">
            <Camera className="h-5 w-5 text-cyan-400" />
          </div>

          <div>
            <p className="text-xs text-slate-400">Camera</p>
            <p className="mt-1 text-sm font-semibold text-white">
              Municipal CCTV
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
          </div>

          <div>
            <p className="text-xs text-slate-400">System Status</p>
            <p className="mt-1 text-sm font-semibold text-emerald-400">
              {videoError ? 'Video Unavailable' : 'Ready'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10">
            <Volume2 className="h-5 w-5 text-violet-400" />
          </div>

          <div>
            <p className="text-xs text-slate-400">Playback</p>
            <p className="mt-1 text-sm font-semibold text-white">
              {isPlaying ? 'In Progress' : 'Standby'}
            </p>
          </div>
        </div>
      </div>

    </div>

    {/* VIDEO PLAYER */}
    <div className="overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-950 shadow-2xl shadow-black/20">

      {/* PLAYER HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-5 py-4 sm:px-6">

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10">
            <Video className="h-5 w-5 text-red-400" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">
              Camera Feed
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Municipal Surveillance Unit
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-300">
          <span
            className={`h-2 w-2 rounded-full ${
              isPlaying
                ? 'bg-red-500 animate-pulse'
                : 'bg-slate-500'
            }`}
          />
          {isPlaying ? 'PLAYING' : 'STANDBY'}
        </div>

      </div>

      {/* VIDEO AREA */}
      <div className="relative aspect-video w-full overflow-hidden bg-black">

        <video
          ref={videoRef}
          src="/cctv_footage.mp4"
          controls
          playsInline
          preload="metadata"
          onPlay={() => {
            setIsPlaying(true);
            setHasStarted(true);
            setVideoError(false);
          }}
          onPause={() => setIsPlaying(false)}
          onEnded={handleVideoEnded}
          onError={() => setVideoError(true)}
          className="absolute inset-0 h-full w-full object-contain"
        />

        {!hasStarted && !videoError && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-slate-950/20 via-transparent to-slate-950/40">

            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/15 bg-white/5 shadow-2xl backdrop-blur-sm">
              <Video className="h-9 w-9 text-cyan-300" />
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-white">
              CCTV Surveillance
            </h3>

            <p className="mt-2 px-4 text-center text-sm text-slate-300">
              Select Monitor CCTV to start the feed.
            </p>

          </div>
        )}

        {videoError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 px-5 text-center">

            <Video className="mb-4 h-12 w-12 text-red-400" />

            <h3 className="text-lg font-semibold text-white">
              Unable to Load Camera Feed
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
              Check that cctv_footage.mp4 is available in the
              frontend public folder, then refresh this page.
            </p>

            <button
              onClick={startMonitoring}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
            >
              <RotateCcw className="h-4 w-4" />
              Try Again
            </button>

          </div>
        )}

      </div>

      {/* PLAYER FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 bg-slate-900/80 px-5 py-4 sm:px-6">

        <div>
          <p className="text-sm font-medium text-white">
            Surveillance Control
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Control playback using the video player.
          </p>
        </div>

        <div className="flex gap-2">

          <button
            onClick={stopMonitoring}
            title="Reset playback"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-300 transition hover:bg-slate-700 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            onClick={handleFullscreen}
            title="Full screen"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-300 transition hover:bg-slate-700 hover:text-white"
          >
            <Maximize className="h-4 w-4" />
          </button>

        </div>
      </div>

    </div>

    {/* BOTTOM INFORMATION */}
    <div className="flex items-start gap-4 rounded-2xl border border-cyan-500/15 bg-cyan-500/5 p-5">

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10">
        <ShieldCheck className="h-5 w-5 text-cyan-400" />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-white">
          Surveillance Console
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          View the camera feed, control playback, and switch to
          full-screen mode whenever required.
        </p>
      </div>

    </div>

  </div>
</div>


);
}
