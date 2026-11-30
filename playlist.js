export function createPlaylist(audio, tracks, onChange) {
  let index = 0;
  let wanted = false;
  let version = 0;
  audio.preload = 'auto';
  audio.volume = 0.55;
  audio.loop = true;
  const notify = (error = false, blocked = false) => onChange({ playing: wanted && !audio.paused, requested: wanted, pending: wanted && audio.paused, title: tracks[index].title, error, blocked });
  function stop(error = false, blocked = false) {
    wanted = false;
    version++;
    audio.pause();
    notify(error, blocked);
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
      if (request === version) notify();
    } catch (error) {
      if (request === version) {
        const blocked = error?.name === 'NotAllowedError';
        stop(!blocked, blocked);
      }
    }
  }
  function select(nextIndex) {
    if (nextIndex === index) return;
    index = nextIndex;
    // A section change selects its song even if autoplay was blocked or music was paused.
    if (wanted) void play();
    else { audio.src = tracks[index].src; notify(); }
  }
  audio.addEventListener('error', () => { if (wanted) stop(true); });
  audio.addEventListener('playing', () => { if (wanted) notify(); });
  return { toggle: () => wanted ? stop() : play(), stop, play, select };
}
