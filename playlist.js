export function createPlaylist(audio, tracks, onChange) {
  let index = 0;
  let wanted = false;
  let version = 0;
  audio.preload = 'none';
  audio.volume = 0.55;
  audio.loop = false;
  const notify = (error = false) => onChange({ playing: wanted, title: tracks[index].title, error });
  function stop(error = false) {
    wanted = false;
    version++;
    audio.pause();
    notify(error);
  }
  async function play() {
    wanted = true;
    const request = ++version;
    notify();
    try {
      if (audio.getAttribute('src') !== tracks[index].src) audio.src = tracks[index].src;
      await audio.play();
      // A rejected older play request must not overwrite a newer pause or play.
      if (request !== version && !wanted) audio.pause();
    } catch {
      if (request === version) stop(true);
    }
  }
  audio.addEventListener('ended', () => {
    if (!wanted) return;
    index = (index + 1) % tracks.length;
    void play();
  });
  audio.addEventListener('error', () => { if (wanted) stop(true); });
  return { toggle: () => wanted ? stop() : play(), stop };
}
