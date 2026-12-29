import text from './lang/en_us.json';
import travellersHandbookIcon from './icons/travellers-handbook.png';
import viaRomanaIcon from './icons/via-romana.png';
import roxyIcon from './icons/roxy.png';
import timberFramesIcon from './icons/timber-frames.png';
import rockNStoneIcon from './icons/rock-n-stone.png';
import enchantingAltarIcon from './icons/enchanting-altar.png';
import enderSenderIcon from './icons/ender-sender.png';

// Paths and marker anchors share the original 2000 × 1125 scene coordinates.
const definitions = [
  {
    slug: 'via-romana', icon: viaRomanaIcon, theme: 'parchment',
    paper: '/assets/scene/background_map.png', marker: '/assets/scene/charting_map.png', pin: [410, 676],
    path: 'M-45 806 C116 776 212 753 266 681 S370 626 436 588 S566 545 696 544 Q805 535 811 590 Q819 635 700 638 C566 640 545 707 510 785 Q498 837 424 841 C286 850 114 938 -45 985 Z',
  },
  {
    slug: 'roxy', icon: roxyIcon, theme: 'panel',
    marker: '/assets/scene/spyglass.png', pin: [1190, 238],
    path: 'M925 137 Q947 84 1055 60 C1115 39 1167 129 1280 140 S1488 152 1588 240 C1650 308 1483 288 1375 306 S1162 353 1090 250 S877 213 925 137 Z',
  },
  {
    slug: 'timber-frames', icon: timberFramesIcon, theme: 'blocks',
    marker: '/assets/scene/broadknife.png', pin: [1290, 558],
    path: 'M1097 663 C1104 562 1205 563 1299 566 S1416 554 1467 645 C1501 715 1400 753 1297 759 S1090 741 1097 663 Z',
  },
  {
    slug: 'rock-n-stone', icon: rockNStoneIcon, theme: 'blocks',
    marker: '/assets/scene/core_drill.png', pin: [1590, 710],
    path: 'M1492 778 a100 76 0 1 0 200 0 a100 76 0 1 0 -200 0',
  },
  {
    slug: 'enchanting-altar', icon: enchantingAltarIcon, theme: 'altar',
    unpublished: true,
    marker: '/assets/scene/enchanted_book.png', pin: [945, 710],
    path: 'M630 879 C631 758 817 718 937 718 C1146 718 1233 806 1233 889 C1233 994 1103 1067 958 1055 C796 1041 630 991 630 879 Z',
  },
  {
    slug: 'ender-sender', icon: enderSenderIcon, theme: 'blocks',
    marker: '/assets/scene/ender_eye.png', pin: [1610, 929],
    path: 'M1476 1011 C1476 939 1551 901 1647 937 S1757 1030 1729 1081 C1704 1125 1627 1132 1560 1099 Q1476 1063 1476 1011 Z',
  },
  {
    slug: 'travellers-handbook', icon: travellersHandbookIcon, theme: 'journal',
    marker: '/assets/scene/th_book_item_1x.png',
    paper: '/assets/scene/journal_background.png',
  },
];

export const mods = definitions.map(mod => ({ ...mod, ...text.mods[mod.slug] }));
export const regions = mods.filter(mod => mod.path);
export const handbook = mods.find(mod => mod.theme === 'journal');
