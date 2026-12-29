import { useLayoutEffect, useRef } from 'react';

// Minecraft Java 1.21.1 sound paths and playback pitches, open then close.
const turn = ['item/book/open_flip3', .85];
const menu = [['random/click_stereo', 1], ['random/click_stereo', .85]];
const sounds = {
  'via-romana': [['item/book/open_flip1', 1], turn],
  'travellers-handbook': [['item/book/open_flip2', 1], turn],
  'enchanting-altar': [['item/book/open_flip3', 1], turn],
  'timber-frames': [['block/bamboo/place3', .8], ['block/bamboo/step2', .5]],
  'rock-n-stone': [['tile/piston/out', 1.15], ['step/stone3', .75]],
  'ender-sender': [['block/enderchest/open', 1.2], ['block/enderchest/close', .8]],
  roxy: [['item/spyglass/use', 1.15], ['item/spyglass/stop', .9]],
};

function play(path, pitch) {
  const clip = new Audio('/assets/sounds/' + path + '.mp3');
  clip.preservesPitch = false;
  clip.playbackRate = pitch;
  clip.play().catch(() => {}); // Audio may be blocked or interrupted by nav
  return clip;
}

export default function useDialogSound(current, muted) {
  const previous = useRef(current);
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = current;
    if (muted || from === current) return;

    const pair = sounds[current || from] ?? menu;
    const clip = play(...pair[current ? 0 : 1]);
    const iron = current === 'enchanting-altar' && play('item/armor/equip_iron1', 1);
    return () => {
      clip.pause();
      if (iron) iron.pause();
    };
  }, [current, muted]);
}
