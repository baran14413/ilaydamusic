import { Model } from './Model.js';
import { loadAll } from './store.js';
const t = l => [l, 'text'], area = l => [l, 'area'], image = l => [l, 'image'], url = l => [l, 'url'];
const date = ['Yayın tarihi', 'date'], check = ['Ana sayfada öne çıkar', 'check'], audio = ['Ses dosyası', 'audio'];
export const models = {
  releases: new Model('Albümler', { title: t('Ad'), type: ['Tür', 'type'], cover: image('Kapak'), date, body: area('Açıklama') }),
  tracks: new Model('Şarkılar', { title: t('Ad'), releaseId: ['Albüm', 'release'], audio, duration: t('Süre'), date, body: area('Açıklama'), featured: check }),
  podcasts: new Model('Podcast', { title: t('Başlık'), number: ['Bölüm no', 'number'], cover: image('Kapak'), audio, duration: t('Süre'), date, body: area('Açıklama') }),
  posts: new Model('Yazılar', { title: t('Başlık'), category: t('Kategori'), cover: image('Kapak'), date, body: area('İçerik'), featured: check }),
  settings: new Model('Site ve biyografi', { name: t('Sanatçı adı'), bio: area('Kısa biyografi'), hero: image('Tanıtım görseli'), photo: image('Fotoğraf 1'), photo2: image('Fotoğraf 2'),
    story: area('Biyografi'), career: area('Müzik kariyeri'), approach: area('Sanatsal yaklaşım'), process: area('Üretim süreci'), note: area('Kişisel not'),
    instagram: url('Instagram'), youtube: url('YouTube'), spotify: url('Spotify'), soundcloud: url('SoundCloud'), apple: url('Apple Music'), other: url('Diğer') })
};

for (const [key, model] of Object.entries(models)) model.key = key;
export async function init() {
  for (const { id, collection, data } of await loadAll()) models[collection]?.rows.push({ ...data, id });
  if (!models.settings.rows.length) await models.settings.save({ name: 'Sanatçı Adı', bio: 'Yönetim panelinden kendi biyografinizi yazın.' });
}
