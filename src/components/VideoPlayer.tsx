/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Video, Comment, User } from '../types';
import { Play, Pause, RotateCcw, Award, Heart, Share2, MessageCircle, AlertTriangle, Sparkles, Send, Eye, Clock } from 'lucide-react';

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: any;
  }
}

function getYoutubeId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

interface VideoPlayerProps {
  video: Video;
  currentUser: User | null;
  onRewardClaimed: (videoId: string, amount: number, rewardType?: 'watch_reward' | 'share_bonus' | 'like_bonus') => void;
  allComments: Comment[];
  onAddComment: (videoId: string, text: string) => void;
  onLikeVideo: (videoId: string) => void;
  onToggleFavorite: (videoId: string) => void;
  onTriggerAntiFraudAlert: (type: 'skipped_video' | 'fast_watching', details: string) => void;
  onVideoEnd: (videoId: string) => void;
}

export function VideoPlayer({
  video,
  currentUser,
  onRewardClaimed,
  allComments,
  onAddComment,
  onLikeVideo,
  onToggleFavorite,
  onTriggerAntiFraudAlert,
  onVideoEnd
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const ytPlayerRef = useRef<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video.duration);
  const [rewardAwarded, setRewardAwarded] = useState(false);
  const [cheatDetected, setCheatDetected] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [hasShared, setHasShared] = useState(false);
  const [sharedBonusClaimed, setSharedBonusClaimed] = useState(false);

  // Keep track of largest continuous play point to inspect skip abuse
  const lastLoggedTimeRef = useRef(0);
  const highestContinuousTimeRef = useRef(0);

  const videoComments = allComments.filter(c => c.videoId === video.id);
  const userHasLiked = currentUser?.likedVideos?.includes(video.id) || false;
  const userHasFav = currentUser?.favoriteVideos?.includes(video.id) || false;

  // Calculate watching progress
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const watchThresholdPercent = 80;
  const isThresholdReached = progressPercent >= watchThresholdPercent;

  const isYoutube = video.videoUrl.includes('youtube.com') || video.videoUrl.includes('youtu.be');
  const youtubeId = isYoutube ? getYoutubeId(video.videoUrl) : null;

  // Reset states on video changes
  useEffect(() => {
    setRewardAwarded(false);
    setCheatDetected(false);
    setCurrentTime(0);
    setDuration(video.duration);
    setIsPlaying(false);
    setHasShared(false);
    setSharedBonusClaimed(false);
    lastLoggedTimeRef.current = 0;
    highestContinuousTimeRef.current = 0;
    ytPlayerRef.current = null;

    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [video.id]);

  // YouTube Script & Player controller
  useEffect(() => {
    if (!isYoutube || !youtubeId) return;

    let player: any = null;
    let intervalId: any = null;

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player) return;

      const container = document.getElementById(`yt-player-${video.id}`);
      if (!container) return;
      container.innerHTML = '';
      const placeholder = document.createElement('div');
      placeholder.id = `yt-player-element-${video.id}`;
      container.appendChild(placeholder);

      player = new window.YT.Player(`yt-player-element-${video.id}`, {
        height: '100%',
        width: '100%',
        videoId: youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          showinfo: 0,
          modestbranding: 1,
          fs: 1,
          playsinline: 1,
          enablejsapi: 1
        },
        events: {
          onReady: (event: any) => {
            const ytDuration = event.target.getDuration();
            if (ytDuration) {
              setDuration(ytDuration);
            }
          },
          onStateChange: (event: any) => {
            const state = event.data;
            if (state === 1) { // PLAYING
              setIsPlaying(true);
            } else if (state === 2) { // PAUSED
              setIsPlaying(false);
            } else if (state === 0) { // ENDED
              setIsPlaying(false);
              onVideoEnd(video.id);
            }
          }
        }
      });

      ytPlayerRef.current = player;

      intervalId = setInterval(() => {
        if (player && typeof player.getCurrentTime === 'function') {
          try {
            const playerState = player.getPlayerState();
            if (playerState === 1) { // only update when actually playing
              const current = player.getCurrentTime();
              setCurrentTime(current);

              const jump = current - lastLoggedTimeRef.current;
              if (jump > 3) {
                if (!cheatDetected) {
                  setCheatDetected(true);
                  onTriggerAntiFraudAlert(
                    'skipped_video',
                    `L'utilisateur a sauté en avant de ${Math.round(jump)} secondes sur la vidéo YouTube: "${video.title}"`
                  );
                }
              }

              if (!cheatDetected) {
                if (current > highestContinuousTimeRef.current) {
                  highestContinuousTimeRef.current = current;
                }
                lastLoggedTimeRef.current = current;
              }
            }
          } catch (e) {
            console.error(e);
          }
        }
      }, 500);
    };

    if (!window.YT) {
      const existingScript = document.getElementById('youtube-iframe-api-script');
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.id = 'youtube-iframe-api-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      }

      const checkYT = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(checkYT);
          initPlayer();
        }
      }, 100);

      return () => {
        clearInterval(checkYT);
        if (intervalId) clearInterval(intervalId);
        if (player && typeof player.destroy === 'function') {
          player.destroy();
        }
      };
    } else {
      initPlayer();
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (player && typeof player.destroy === 'function') {
        player.destroy();
      }
    };
  }, [video.id, isYoutube, youtubeId]);

  // Award payout precisely when reaching 80% watch milestone
  useEffect(() => {
    if (isThresholdReached && !rewardAwarded && !cheatDetected && currentUser) {
      setRewardAwarded(true);
      onRewardClaimed(video.id, video.rewardAmount, 'watch_reward');
    }
  }, [isThresholdReached, rewardAwarded, cheatDetected, currentUser, video.id, video.rewardAmount, onRewardClaimed]);

  const handlePlayPause = () => {
    if (isYoutube) {
      const ytPlayer = ytPlayerRef.current;
      if (ytPlayer && typeof ytPlayer.getPlayerState === 'function') {
        const state = ytPlayer.getPlayerState();
        if (state === 1) {
          ytPlayer.pauseVideo();
          setIsPlaying(false);
        } else {
          ytPlayer.playVideo();
          setIsPlaying(true);
        }
      } else {
        setIsPlaying(!isPlaying);
      }
      return;
    }

    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(e => console.log('Autoplay constraint:', e));
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    setCurrentTime(current);

    // Track for cheat detector: if seeking forward skips too much context
    const jump = current - lastLoggedTimeRef.current;
    if (jump > 3) {
      // User jumped forward! Prevent reward.
      if (!cheatDetected) {
        setCheatDetected(true);
        onTriggerAntiFraudAlert(
          'skipped_video',
          `L’utilisateur a sauté en avant de ${Math.round(jump)} secondes sur la vidéo: "${video.title}"`
        );
      }
    }

    if (!cheatDetected) {
      if (current > highestContinuousTimeRef.current) {
        highestContinuousTimeRef.current = current;
      }
      lastLoggedTimeRef.current = current;
    }
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    // Set duration to actual video duration if available, else keep the template catalog duration
    setDuration(videoRef.current.duration || video.duration);
  };

  const handleSeeking = () => {
    // Second check to ensure skip bypass attempts are flagged
    if (!videoRef.current) return;
    const target = videoRef.current.currentTime;
    if (target > highestContinuousTimeRef.current + 1.5) {
      if (!cheatDetected) {
        setCheatDetected(true);
        onTriggerAntiFraudAlert(
          'skipped_video',
          `Tentative de contournement par saut manuel de la barre de progression détectée sur la vidéo "${video.title}".`
        );
      }
    }
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !currentUser) return;
    onAddComment(video.id, newCommentText.trim());
    setNewCommentText('');
  };

  const handleShareClick = () => {
    setHasShared(true);
    // Mimic share bonus
    if (!sharedBonusClaimed && currentUser && !cheatDetected) {
      setSharedBonusClaimed(true);
      onRewardClaimed(video.id, 200, 'share_bonus'); // Extra share bonus of 200 FC
    }
    const shareUrl = `${window.location.origin}${window.location.pathname}?video=${video.id}`;
    const shareText = `Regarde cette vidéo sur CashYabien et gagne des FC ! 💰🎥\nLien : ${shareUrl}`;
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    
    try {
      navigator.clipboard.writeText(shareUrl);
    } catch (e) {
      console.warn('Clipboard clipboard write failed:', e);
    }
    
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleLikeClick = () => {
    if (!currentUser) return;
    onLikeVideo(video.id);
  };

  const triggerResetVideo = () => {
    if (isYoutube) {
      const ytPlayer = ytPlayerRef.current;
      if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
        ytPlayer.seekTo(0);
        if (typeof ytPlayer.playVideo === 'function') {
          ytPlayer.playVideo();
        }
      }
      setCurrentTime(0);
      setCheatDetected(false);
      setRewardAwarded(false);
      lastLoggedTimeRef.current = 0;
      highestContinuousTimeRef.current = 0;
      setIsPlaying(true);
      return;
    }

    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      setCurrentTime(0);
      setCheatDetected(false);
      setRewardAwarded(false);
      lastLoggedTimeRef.current = 0;
      highestContinuousTimeRef.current = 0;
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-brand-black text-gray-100 p-1 sm:p-4">
      {/* LEFT 2 COLS: Video Player & Metadata Details */}
      <div className="lg:col-span-2 space-y-4">
        {/* Core Screen Theater */}
        <div id="video-theater" className="relative aspect-video rounded-2xl overflow-hidden bg-black/95 border border-gray-800/80 shadow-2xl group">
          {isYoutube ? (
            <div id={`yt-player-${video.id}`} className="w-full h-full" />
          ) : (
            <video
              ref={videoRef}
              src={video.videoUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onSeeking={handleSeeking}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => onVideoEnd(video.id)}
              className="w-full h-full object-cover"
              playsInline
              autoPlay={isPlaying}
            />
          )}

          {/* Glowing Ambient Backdrop Shadow */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35 pointer-events-none" />

          {/* Top HUD Stats & Cheat Info */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-10">
            {cheatDetected ? (
              <div className="bg-red-900/90 text-red-100 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md border border-red-500/30 animate-pulse pointer-events-auto">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span>Gain désactivé ! Saut détecté.</span>
                <button
                  onClick={triggerResetVideo}
                  className="bg-red-950 hover:bg-red-900 text-white px-2 py-0.5 rounded ml-2 font-mono text-[10px]"
                >
                  Recommencer
                </button>
              </div>
            ) : rewardAwarded ? (
              <div className="bg-green-900/95 text-green-100 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md border border-green-500/30">
                <Award className="w-4 h-4 text-green-400" />
                <span>+ {video.rewardAmount} FC Récoltés (80%)</span>
              </div>
            ) : (
              <div className="bg-black/70 text-amber-400 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md border border-amber-500/20">
                <Clock className="w-3.5 h-3.5 text-amber-500 animate-spin-slow" />
                <span>Objectif : Reste {Math.max(0, Math.ceil(video.watchTimeRequired - currentTime))}s</span>
              </div>
            )}

            <span className="bg-gray-900/80 px-2 py-0.5 rounded text-[10px] font-mono border border-gray-800">
              {video.category}
            </span>
          </div>

          {/* Quick HUD Play Overlay (Visible when paused / hovering) */}
          {!isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none">
              <button
                onClick={handlePlayPause}
                style={{ contentVisibility: 'auto' }}
                className="p-5 bg-amber-500 rounded-full text-black shadow-2xl hover:scale-110 active:scale-95 transition-all pointer-events-auto cursor-pointer"
              >
                <Play className="w-8 h-8 fill-black text-black stroke-[3]" />
              </button>
            </div>
          )}

          {/* Bottom Custom Playback HUD Panel */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {/* Custom Progress Track */}
            <div className="relative w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
              {/* 80% Threshold Guide Marker */}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-amber-400 z-10"
                style={{ left: `${watchThresholdPercent}%` }}
                title="Déclenchement récompense (80%)"
              />
              <div
                className={`h-full transition-all ${cheatDetected ? 'bg-red-500' : 'bg-amber-500'}`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Controls Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={handlePlayPause}
                  className="text-white hover:text-amber-400 transition-all cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5 fill-white text-white" />
                  ) : (
                    <Play className="w-5 h-5 fill-white text-white" />
                  )}
                </button>
                <button
                  onClick={triggerResetVideo}
                  className="text-gray-400 hover:text-white transition-all cursor-pointer"
                  title="Recommencer la vidéo"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-gray-300">
                  {Math.round(currentTime)}s / {Math.round(duration)}s
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-[9px] font-mono bg-yellow-500/15 border border-yellow-500/30 text-yellow-400 font-bold px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0 animate-pulse">
                  <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-ping shrink-0" />
                  VUES RESTANTES : {video.remainingViews !== undefined ? String(video.remainingViews).padStart(2, '0') : String(video.maxViews || 300).padStart(2, '0')}
                </div>
                <div className="text-[10px] font-mono text-gray-450 uppercase tracking-widest truncate">
                  {cheatDetected ? 'Triche / Gains Désactivés' : `Gains : +${video.rewardAmount} FC`}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Video Title and Reward Showcase Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-lg font-bold text-white leading-snug">{video.title}</h1>
              <div className="flex items-center gap-4 text-xs text-gray-400 mt-2">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-gray-500" /> {video.viewsCount.toLocaleString()} vues
                </span>
                <span>• Créé le {new Date(video.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 shrink-0 text-center">
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 min-w-[100px]">
                <span className="text-[10px] font-mono text-amber-500 block uppercase font-bold tracking-wider">
                  GAINS DE BASE
                </span>
                <span className="text-lg font-mono font-black text-amber-400 block mt-0.5">
                  {video.rewardAmount} FC
                </span>
              </div>
              <div 
                className="bg-yellow-500/10 border border-yellow-500/25 rounded-xl px-2 py-1 text-[11px] font-mono font-bold text-yellow-400 flex items-center justify-center gap-1"
                title="Nombre maximal de visionnages restants avant retrait de la vidéo"
              >
                Vues restantes : {video.remainingViews !== undefined ? video.remainingViews : (video.maxViews || 300)}
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed font-sans">{video.description}</p>

          {/* Social Feedback Bar */}
          <div className="border-t border-gray-850 pt-4">
            <div className="flex flex-wrap items-center gap-2 w-full">
              <button
                onClick={handleLikeClick}
                disabled={!currentUser}
                className={`flex-grow sm:flex-grow-0 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  userHasLiked
                    ? 'bg-amber-500 text-black shadow-md'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-750'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${userHasLiked ? 'fill-black' : ''}`} />
                <span className="truncate">{userHasLiked ? 'Aimé (+50 FC)' : 'Aimer (+50 FC)'}</span>
              </button>

              <button
                onClick={handleShareClick}
                disabled={!currentUser}
                className={`flex-grow sm:flex-grow-0 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  hasShared
                    ? 'bg-green-600/20 text-green-400 border border-green-500/30'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-750'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="truncate">{hasShared ? 'Lien copié (+200 FC)' : 'Partager (+200 FC)'}</span>
              </button>

              <button
                onClick={() => onToggleFavorite(video.id)}
                disabled={!currentUser}
                className={`flex-grow sm:flex-grow-0 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  userHasFav
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-750'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="truncate">{userHasFav ? 'Favoris ✓' : 'En Favoris'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT 1 COL: Comments Compartment */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex flex-col h-[520px] justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-gray-850 pb-3 mb-4">
            <h2 className="text-sm font-bold tracking-wide text-white flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-amber-500" />
              <span>Commentaires ({videoComments.length})</span>
            </h2>
          </div>

          {/* Scrolling Feed Container */}
          <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
            {videoComments.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs">
                Aucun commentaire pour le moment. Soyez le premier à réagir !
              </div>
            ) : (
              videoComments.map((comment) => (
                <div key={comment.id} className="bg-black/30 p-3 rounded-xl border border-gray-850">
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="font-semibold text-gray-300">{comment.userName}</span>
                    <span className="text-gray-500 font-mono">
                      {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-gray-200 leading-normal">{comment.text}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Send Comment Bar */}
        <form onSubmit={handleSendComment} className="border-t border-gray-850 pt-4 flex items-center gap-2">
          {currentUser ? (
            <>
              <input
                type="text"
                placeholder="Ajouter un commentaire..."
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                className="flex-grow bg-black border border-gray-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500 transition-all text-white"
                maxLength={200}
              />
              <button
                type="submit"
                className="p-2 bg-amber-500 hover:bg-amber-600 rounded-xl text-black cursor-pointer active:scale-90 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <p className="text-xs text-gray-500 text-center w-full">
              Connectez-vous pour ajouter des commentaires.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
