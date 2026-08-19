export interface CharacterEntry {
  name: string;
  kana: string[];
  romaji: string[];
}

export const CHARACTERS: CharacterEntry[] = [
  { name: 'リュウ', kana: ['りゅう'], romaji: ['ryu'] },
  { name: 'ルーク', kana: ['るーく'], romaji: ['ruuku', 'luke'] },
  { name: 'ジェイミー', kana: ['じぇいみー'], romaji: ['jeimii', 'jamie', 'zyeimii'] },
  {
    name: '春麗',
    kana: ['ちゅんりー', 'ちゅんいー'],
    romaji: ['chunri', 'chunli', 'tyunri', 'tyunli'],
  },
  { name: 'ガイル', kana: ['がいる'], romaji: ['gairu', 'guile'] },
  { name: 'キンバリー', kana: ['きんばりー'], romaji: ['kinbarii', 'kimberly'] },
  { name: 'ジュリ', kana: ['じゅり'], romaji: ['juri', 'zyuri'] },
  { name: 'ケン', kana: ['けん'], romaji: ['ken'] },
  { name: 'ブランカ', kana: ['ぶらんか'], romaji: ['buranka', 'blanka'] },
  { name: 'ダルシム', kana: ['だるしむ'], romaji: ['darushimu', 'dhalsim', 'darusimu'] },
  { name: 'ホンダ', kana: ['ほんだ'], romaji: ['honda'] },
  {
    name: 'ディージェイ',
    kana: ['でぃーじぇい'],
    romaji: ['diijei', 'deejay', 'dj', 'diizyei'],
  },
  { name: 'マノン', kana: ['まのん'], romaji: ['manon'] },
  { name: 'マリーザ', kana: ['まりーざ'], romaji: ['mariiza', 'marisa', 'mariza'] },
  {
    name: 'JP',
    kana: ['じぇいぴー', 'じぇーぴー'],
    romaji: ['jp', 'jeipii', 'jeepii', 'zyeipii', 'zyeepii'],
  },
  { name: 'ザンギエフ', kana: ['ざんぎえふ'], romaji: ['zangiefu', 'zangief', 'zangiehu'] },
  { name: 'リリー', kana: ['りりー'], romaji: ['ririi', 'lily'] },
  { name: 'キャミィ', kana: ['きゃみぃ'], romaji: ['kyamii', 'cammy'] },
  { name: 'ラシード', kana: ['らしーど'], romaji: ['rashiido', 'rashid', 'rasiido'] },
  { name: 'AKI', kana: ['あき'], romaji: ['aki'] },
  { name: 'エド', kana: ['えど'], romaji: ['edo', 'ed'] },
  { name: '豪鬼', kana: ['ごうき'], romaji: ['gouki', 'akuma'] },
  { name: 'ベガ', kana: ['べが'], romaji: ['bega', 'vega', 'bison'] },
  { name: 'テリー', kana: ['てりー'], romaji: ['terii', 'terry'] },
  { name: '舞', kana: ['まい'], romaji: ['mai'] },
  { name: 'エレナ', kana: ['えれな'], romaji: ['erena', 'elena'] },
  { name: 'サガット', kana: ['さがっと'], romaji: ['sagatto', 'sagat'] },
  { name: 'ヴァイパー', kana: ['ゔぁいぱー', 'ばいぱー'], romaji: ['vaipaa', 'baipaa', 'viper', 'cviper'] },
  { name: 'アレックス', kana: ['あれっくす'], romaji: ['arekkusu', 'alex'] },
  { name: 'イングリッド', kana: ['いんぐりっど'], romaji: ['inguriddo', 'ingrid'] },
  { name: 'ヤスミン', kana: ['やすみん'], romaji: ['yasumin', 'yasmin', 'yasmine'] },
];

export const CHARACTER_NAMES = CHARACTERS.map((c) => c.name);

function toHiragana(input: string): string {
  return input.replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

export function searchCharacters(
  query: string,
  entries: CharacterEntry[] = CHARACTERS
): CharacterEntry[] {
  const trimmed = query.trim();
  if (!trimmed) return entries;

  const kanaQuery = toHiragana(trimmed).replace(/[^぀-ゟー]/g, '');
  const romajiQuery = trimmed.toLowerCase().replace(/[^a-z]/g, '');
  if (!kanaQuery && !romajiQuery) return [];

  return entries.filter((entry) => {
    const kanaHit = kanaQuery !== '' && entry.kana.some((k) => k.startsWith(kanaQuery));
    const romajiHit = romajiQuery !== '' && entry.romaji.some((r) => r.startsWith(romajiQuery));
    return kanaHit || romajiHit;
  });
}
