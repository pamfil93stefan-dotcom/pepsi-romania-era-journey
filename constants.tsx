
import { EraConfig } from './types';

export const ERAS: EraConfig[] = [
  {
    year: '1950',
    imageUrl: 'input_file_3.png', // Modelul "Genuine" cu triunghiuri albe și roșii
    label: 'Anii \'50: Eleganță și Tradiție',
    description: 'Logo-ul "Genuine Pepsi-Cola" cu design geometric clasic și culori vibrante.'
  },
  {
    year: '1960',
    imageUrl: 'input_file_2.png', // Modelul cu capac de sticlă și dungi oblice bleu
    label: 'Anii \'60: Era Modernă',
    description: 'Simbolul iconic al capacului de sticlă pe fundalul cu dungi moderne ale anilor \'60.'
  },
  {
    year: '1970',
    imageUrl: 'input_file_4.png', // Modelul cu logo-ul în cerc pe fundal albastru intens
    label: 'Anii \'70: Generația Pepsi',
    description: 'Designul clasic care a marcat expansiunea brandului în România.'
  },
  {
    year: '1990',
    imageUrl: 'input_file_1.png', // Modelul vertical pe fundal alb curat
    label: 'Anii \'90: Alegerea Noii Generații',
    description: 'Minimalismul și energia debordantă a primului deceniu de libertate.'
  },
  {
    year: '2000',
    imageUrl: 'input_file_0.png', // Modelul "Ice/Wave" cu fundal texturat albastru
    label: 'Anii 2000: Mileniul Albastru',
    description: 'Designul digital și răcoritor care a definit începutul noului mileniu.'
  }
];

export const CAN_IMAGES = ERAS.map(e => e.imageUrl);
