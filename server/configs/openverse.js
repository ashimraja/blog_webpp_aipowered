// Looks up a photo chosen in the admin photo picker (see PhotoPicker.jsx).
// Openverse needs no API key. Only photos free of copyright restrictions are accepted.
export const getPhoto = async (id) => {
  if (!/^[0-9a-f-]{36}$/i.test(String(id))) throw new Error("Invalid photo");

  const response = await fetch(`https://api.openverse.org/v1/images/${id}/`);
  if (response.status === 429) throw new Error("Openverse request limit reached. Try again later.");
  if (!response.ok) throw new Error(`Could not load the photo (${response.status})`);

  const photo = await response.json();
  if (!["cc0", "pdm"].includes(photo.license)) throw new Error("This photo is not free to reuse");

  const file = await fetch(photo.url);
  if (!file.ok || !file.headers.get("content-type")?.startsWith("image/")) {
    throw new Error("Could not download the photo. Try a different one.");
  }

  return {
    file: Buffer.from(await file.arrayBuffer()),
    fileName: `openverse-${photo.id}`,
    credit: { name: photo.creator || photo.source, url: photo.foreign_landing_url },
  };
};
