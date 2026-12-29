import { useEffect, useRef } from 'react';
import loadImage from '../loadImage';

const tile = 16;
const width = 7 * tile;
const brightness = [0.95, 1, 0.9, 0.8];

// TimberFrameModelGeometry.raster
function timberCell(x, y, height) {
  y = height - y - 0.5;
  x += 0.5;
  const distances = [
    y - (height - 1), y - 1, 1 - x, width - 1 - x,
    y + x - tile, y - x + width - tile,
    y - x - height + tile, y + x - width - height + tile,
  ];
  let shadow = false;
  for (let i = 0; i < distances.length; i++) {
    const radius = i < 4 ? 1 : 2;
    const scale = i < 4 ? 1 : Math.SQRT1_2;
    const distance = distances[i] * scale;
    if (Math.abs(distance) < radius) {
      return { material: 1, light: brightness[Math.floor(radius - distance)] };
    }
    if (Math.abs(distance + scale) < radius) shadow = true;
  }
  return { material: 0, light: shadow ? 0.9 : 1 };
}

async function texture(name) {
  const image = await loadImage('/assets/scene/' + name + '.webp');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = tile;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  return ctx.getImageData(0, 0, tile, tile).data;
}

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function rockCell(x, y, height) {
  const offset = bayer[x % 4 + 4 * (y % 4)] - 8;
  const depth = y + offset + Math.sin(x / 7) * 2 + Math.sin(x / 13) * 2;
  return { material: depth < 13 ? 0 : depth < height - 17 ? 1 : 2, light: 1 };
}

function raster(textures, cell, height) {
  const frame = new ImageData(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const { material, light } = cell(x, y, height);
      const pixels = textures[material];
      const source = 4 * ((y % tile) * tile + x % tile);
      const target = 4 * (y * width + x);
      const shade = 1 - light;
      frame.data[target] = pixels[source] * light;
      frame.data[target + 1] = pixels[source + 1] * (1 - shade * 1.25);
      frame.data[target + 2] = pixels[source + 2] * (1 - shade * 1.8);
      frame.data[target + 3] = 255;
    }
  }
  return frame;
}

function background(names, cell) {
  return Promise.all(names.map(texture)).then(textures => {
    let frame;
    return height => {
      if (frame?.height !== height) frame = raster(textures, cell, height);
      return frame;
    };
  }).catch(() => null);
}

const walls = {
  'timber-frames': () => background(['timber/plaster_white', 'timber/oak_timber'], timberCell),
  'rock-n-stone': () => background(['dirt', 'stone', 'deepslate'], rockCell),
  'ender-sender': () => background(['obsidian'], () => ({ material: 0, light: 1 })),
};
const cache = {};

export function prepareWall(slug) {
  return cache[slug] ??= walls[slug]();
}

export default function BlockBackground({ slug }) {
  const canvas = useRef(null);
  useEffect(() => {
    const layer = canvas.current;
    const wall = prepareWall(slug);
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (!contentRect.width || !contentRect.height) return;
      const height = Math.round(width * contentRect.height / contentRect.width);
      wall.then(draw => {
        if (!draw || !layer.isConnected) return;
        layer.height = height;
        layer.getContext('2d').putImageData(draw(height), 0, 0);
      });
    });
    observer.observe(layer);
    return () => observer.disconnect();
  }, [slug]);
  return <canvas className="wall" ref={canvas} width={width} aria-hidden="true" />;
}
