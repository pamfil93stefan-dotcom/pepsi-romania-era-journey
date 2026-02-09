
export type Era = '1950' | '1960' | '1970' | '1990' | '2000';

export interface EraConfig {
  year: Era;
  imageUrl: string;
  label: string;
  description: string;
}

export type AppStep = 'SELECTION' | 'CAMERA' | 'PROCESSING' | 'RESULT';
