export default async function loadImage(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}
