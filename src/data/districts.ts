export type EmblemKey =
  | 'eagle'
  | 'rhino'
  | 'deer'
  | 'porcupine'
  | 'peacock'
  | 'orangutan'
  | 'anoa'
  | 'komodo'
  | 'paradise'
  | 'elephant'
  | 'bear'
  | 'tiger';

export interface District {
  id: string;
  roman: string;
  name: string;
  region: string;
  mascot: string;
  emblem: EmblemKey;
  color: string;
  slogan: string;
}

export const DISTRICTS: District[] = [
  { id: 'd1', roman: 'I', name: 'Distrik I', region: 'Elang Nusantara', mascot: 'Elang', emblem: 'eagle', color: '#1b4f82', slogan: 'Tajam Mengamati, Cepat Bertindak' },
  { id: 'd2', roman: 'II', name: 'Distrik II', region: 'Badak Bercula', mascot: 'Badak', emblem: 'rhino', color: '#4d5d6c', slogan: 'Kokoh Pertahanan, Teguh Prinsip' },
  { id: 'd3', roman: 'III', name: 'Distrik III', region: 'Rusa Sambar', mascot: 'Rusa', emblem: 'deer', color: '#2b6b4e', slogan: 'Lincah Berstrategi, Cermat Memilah' },
  { id: 'd4', roman: 'IV', name: 'Distrik IV', region: 'Landak Jawa', mascot: 'Landak', emblem: 'porcupine', color: '#8a1e24', slogan: 'Waspada Celah, Tangguh Melindungi' },
  { id: 'd5', roman: 'V', name: 'Distrik V', region: 'Merak Hijau', mascot: 'Merak', emblem: 'peacock', color: '#176c6e', slogan: 'Cerdas Beretika, Cemerlang Berkarya' },
  { id: 'd6', roman: 'VI', name: 'Distrik VI', region: 'Rimba Borneo', mascot: 'Orangutan', emblem: 'orangutan', color: '#9c5419', slogan: 'Bijak Berbagi, Kuat Berkolaborasi' },
  { id: 'd7', roman: 'VII', name: 'Distrik VII', region: 'Anoa Sulawesi', mascot: 'Anoa', emblem: 'anoa', color: '#513775', slogan: 'Berani Berinovasi, Aman Berkreasi' },
  { id: 'd8', roman: 'VIII', name: 'Distrik VIII', region: 'Komodo Timur', mascot: 'Komodo', emblem: 'komodo', color: '#6b4721', slogan: 'Fokus Mendalam, Tepat Sasaran' },
  { id: 'd9', roman: 'IX', name: 'Distrik IX', region: 'Cenderawasih', mascot: 'Cenderawasih', emblem: 'paradise', color: '#b07b1a', slogan: 'Jujur di Dunia Maya, Bersinar Nyata' },
  { id: 'd10', roman: 'X', name: 'Distrik X', region: 'Gajah Sriwijaya', mascot: 'Gajah', emblem: 'elephant', color: '#3b4e70', slogan: 'Ingat Prosedur, Jaga Kepercayaan' },
  { id: 'd11', roman: 'XI', name: 'Distrik XI', region: 'Beruang Madu', mascot: 'Beruang', emblem: 'bear', color: '#783424', slogan: 'Tenang Analisis, Tegas Verifikasi' },
  { id: 'd12', roman: 'XII', name: 'Distrik XII', region: 'Harimau Sumatra', mascot: 'Harimau', emblem: 'tiger', color: '#7d191e', slogan: 'Sigap Respons, Juara Bermartabat' },
];

export function getDistrictById(id: string): District {
  return DISTRICTS.find((d) => d.id === id) ?? DISTRICTS[0];
}

export function getDistrictDisplayLabel(
  districtId: string,
  aliases: Record<string, string> = {}
): string {
  const custom = aliases[districtId]?.trim();
  if (custom) return custom;
  return getDistrictById(districtId).region;
}
