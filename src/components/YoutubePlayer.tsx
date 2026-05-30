/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';

interface YoutubePlayerProps {
  videoId: string;
  onPlayingStateChange: (isPlaying: boolean) => void;
  onPlayerReady: (duration: number) => void;
  autoplay?: boolean;
}

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: any;
  }
}

let apiLoaded = false;
const callbacks: (() => void)[] = [];

function loadYoutubeAPI(callback: () => void) {
  if (window.YT && window.YT.Player) {
    callback();
    return;
  }

  callbacks.push(callback);

  if (apiLoaded) return;
  apiLoaded = true;

  // Insert tag
  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  const firstScriptTag = document.getElementsByTagName('script')[0];
  firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

  window.onYouTubeIframeAPIReady = () => {
    callbacks.forEach((cb) => cb());
  };
}

export default function YoutubePlayer({ 
  videoId, 
  onPlayingStateChange, 
  onPlayerReady,
  autoplay = true 
}: YoutubePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const playerId = useRef(`yt-player-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    let active = true;

    loadYoutubeAPI(() => {
      if (!active) return;

      try {
        if (playerRef.current) {
          playerRef.current.destroy();
          playerRef.current = null;
        }

        playerRef.current = new window.YT.Player(playerId.current, {
          height: '100%',
          width: '100%',
          videoId: videoId,
          playerVars: {
            autoplay: autoplay ? 1 : 0,
            controls: 1,
            rel: 0,
            modestbranding: 1,
            origin: window.location.origin
          },
          events: {
            onReady: (event: any) => {
              if (!active) return;
              const duration = event.target.getDuration();
              onPlayerReady(duration);
            },
            onStateChange: (event: any) => {
              if (!active) return;
              // YT.PlayerState.PLAYING corresponds to State 1
              // YT.PlayerState.PAUSED corresponds to State 2
              // YT.PlayerState.BUFFERING corresponds to State 3
              const state = event.data;
              const playing = state === 1;
              onPlayingStateChange(playing);
            },
            onError: (event: any) => {
              if (!active) return;
              console.error("Youtube Player State Error: ", event.data);
              setErrorMsg("Unable to load embedded video. Insufficient permissions or unplayable format.");
              onPlayingStateChange(false);
            }
          }
        });
      } catch (err) {
        console.error("Youtube Player Init Error: ", err);
        setErrorMsg("Failed to initialize player.");
      }
    });

    return () => {
      active = false;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, [videoId]);

  return (
    <div className="relative w-full h-full bg-slate-950 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-800">
      {errorMsg ? (
        <div className="p-4 text-center text-red-400 font-mono text-sm max-w-sm">
          <p className="mb-2">⚠️ Error</p>
          <p>{errorMsg}</p>
        </div>
      ) : (
        <div id={playerId.current} className="w-full h-full absolute inset-0 rounded-2xl"></div>
      )}
    </div>
  );
}
