// Fotos reais dos mestres, só quando houver licença do fotógrafo e autorização do jogador (ver assets/players/LEIAME.md).
// Sem foto, o app mostra a caricatura. O crédito aparece embaixo da foto.
import type { ImageSourcePropType } from 'react-native';
import type { MentorId } from './mentors';

export const PHOTOS: Partial<Record<MentorId, { src: ImageSourcePropType; credit: string }>> = {
  // judit: { src: require('../../assets/players/judit.jpg'), credit: 'Foto: NOME / licença' },
  // kasparov: { src: require('../../assets/players/kasparov.jpg'), credit: 'Foto: NOME / licença' },
  // mequinho: { src: require('../../assets/players/mequinho.jpg'), credit: 'Foto: NOME / licença' },
  // magnus: { src: require('../../assets/players/magnus.jpg'), credit: 'Foto: NOME / licença' },
  // fischer: { src: require('../../assets/players/fischer.jpg'), credit: 'Foto: NOME / licença' },
};
