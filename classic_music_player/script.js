// Add your own audio files in the music/ folder and update the tracks below.
const tracks = [
  { title: "Midnight", artist: "Artist Name", album: "Album Name", src: "music/midnight.mp3", cover: "images/cover.svg" },
  { title: "Lost Again", artist: "Artist Name", album: "Album Name", src: "music/lost-again.mp3", cover: "images/cover.svg" },
  { title: "Slow Down", artist: "Artist Name", album: "Album Name", src: "music/slow-down.mp3", cover: "images/cover.svg" }
];

const audio = document.getElementById("audio");
const titleEl = document.getElementById("title");
const artistEl = document.getElementById("artist");
const albumEl = document.getElementById("album");
const coverEl = document.getElementById("cover");
const playlistEl = document.getElementById("playlist");
const playBtn = document.getElementById("play");
const seek = document.getElementById("seek");
const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");
const volume = document.getElementById("volume");
const volumeValue = document.getElementById("volume-value");
const muteBtn = document.getElementById("mute");
const shuffleBtn = document.getElementById("shuffle");
const repeatBtn = document.getElementById("repeat");
const trackNumberEl = document.getElementById("track-number");

let currentIndex = 0;
let isShuffle = false;
let repeatMode = 0; // 0 off, 1 repeat playlist, 2 repeat one
let lastVolume = Number(volume.value) / 100;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

function renderPlaylist() {
  playlistEl.innerHTML = "";
  tracks.forEach((track, index) => {
    const row = document.createElement("div");
    row.className = `track-row${index === currentIndex ? " current" : ""}`;
    row.setAttribute("role", "button");
    row.setAttribute("tabindex", "0");
    row.setAttribute("aria-label", `Play ${track.title}`);
    row.innerHTML = `
      <img class="mini-cover" src="${track.cover}" alt="">
      <div><p class="track-title">${track.title}</p><p class="track-artist">${track.artist}</p></div>
      <span class="track-duration" data-duration-index="${index}">--:--</span>
      <span class="track-action">${index === currentIndex && !audio.paused ? "♫" : "▶"}</span>`;
    row.addEventListener("click", () => loadTrack(index, true));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); loadTrack(index, true); }
    });
    playlistEl.appendChild(row);
  });
  document.getElementById("playlist-count").textContent = `${String(tracks.length).padStart(2, "0")} TRACKS`;
}

function updatePlaylistDurations() {
  tracks.forEach((track, index) => {
    const probe = new Audio();
    probe.preload = "metadata";
    probe.src = track.src;
    probe.addEventListener("loadedmetadata", () => {
      const durationEl = document.querySelector(`[data-duration-index="${index}"]`);
      if (durationEl) durationEl.textContent = formatTime(probe.duration);
    }, { once: true });
  });
}

function loadTrack(index, autoplay = false) {
  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];
  audio.src = track.src;
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  albumEl.textContent = track.album || "";
  coverEl.src = track.cover;
  coverEl.alt = `${track.title} album cover`;
  trackNumberEl.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(tracks.length).padStart(2, "0")}`;
  seek.value = 0;
  currentTimeEl.textContent = "0:00";
  durationEl.textContent = "0:00";
  renderPlaylist();
  if (autoplay) playAudio();
}

async function playAudio() {
  try {
    await audio.play();
  } catch (error) {
    console.warn("Playback couldn't start. Check the audio file path.", error);
  }
}

function togglePlay() {
  if (audio.paused) playAudio();
  else audio.pause();
}

function nextTrack(autoplay = true) {
  if (repeatMode === 2) {
    audio.currentTime = 0;
    if (autoplay) playAudio();
    return;
  }
  if (isShuffle && tracks.length > 1) {
    let next = currentIndex;
    while (next === currentIndex) next = Math.floor(Math.random() * tracks.length);
    loadTrack(next, autoplay);
  } else if (currentIndex < tracks.length - 1) {
    loadTrack(currentIndex + 1, autoplay);
  } else if (repeatMode === 1) {
    loadTrack(0, autoplay);
  } else {
    audio.pause();
    audio.currentTime = 0;
  }
}

function previousTrack() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  if (isShuffle && tracks.length > 1) {
    let prev = currentIndex;
    while (prev === currentIndex) prev = Math.floor(Math.random() * tracks.length);
    loadTrack(prev, true);
  } else {
    loadTrack(currentIndex === 0 ? tracks.length - 1 : currentIndex - 1, true);
  }
}

playBtn.addEventListener("click", togglePlay);
document.getElementById("next").addEventListener("click", () => nextTrack(true));
document.getElementById("previous").addEventListener("click", previousTrack);

audio.addEventListener("play", () => {
  playBtn.textContent = "Ⅱ";
  playBtn.setAttribute("aria-label", "Pause");
  playBtn.title = "Pause";
  renderPlaylist();
});
audio.addEventListener("pause", () => {
  playBtn.textContent = "▶";
  playBtn.setAttribute("aria-label", "Play");
  playBtn.title = "Play";
  renderPlaylist();
});
audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
  seek.max = 1000;
});
audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  seek.value = Math.round((audio.currentTime / audio.duration) * 1000);
  currentTimeEl.textContent = formatTime(audio.currentTime);
});
audio.addEventListener("ended", () => {
  if (repeatMode === 2) {
    audio.currentTime = 0;
    playAudio();
  } else {
    nextTrack(true);
  }
});
seek.addEventListener("input", () => {
  if (audio.duration) audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
});

volume.addEventListener("input", () => {
  audio.volume = Number(volume.value) / 100;
  volumeValue.textContent = `${volume.value}%`;
  if (audio.volume > 0) lastVolume = audio.volume;
  audio.muted = audio.volume === 0;
  muteBtn.textContent = audio.muted ? "×" : "♫";
});
muteBtn.addEventListener("click", () => {
  if (audio.muted || audio.volume === 0) {
    audio.muted = false;
    audio.volume = lastVolume || 0.75;
    volume.value = Math.round(audio.volume * 100);
  } else {
    lastVolume = audio.volume;
    audio.muted = true;
  }
  volumeValue.textContent = audio.muted ? "0%" : `${volume.value}%`;
  muteBtn.textContent = audio.muted ? "×" : "♫";
});

shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active", isShuffle);
  shuffleBtn.setAttribute("aria-pressed", String(isShuffle));
});
repeatBtn.addEventListener("click", () => {
  repeatMode = (repeatMode + 1) % 3;
  repeatBtn.classList.toggle("active", repeatMode !== 0);
  repeatBtn.textContent = repeatMode === 2 ? "↻¹" : "↻";
  repeatBtn.title = ["Repeat off", "Repeat playlist", "Repeat current track"][repeatMode];
  repeatBtn.setAttribute("aria-label", repeatBtn.title);
});

audio.volume = lastVolume;
loadTrack(0, false);
updatePlaylistDurations();
