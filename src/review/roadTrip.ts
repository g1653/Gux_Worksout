import route from './sichuan.json';

export type Trip = typeof route;

export const trip: Trip = route;
export const archivePage = 15;

export const coverIndex = 1;
export const photoUrl = (i: number) =>
  import.meta.env.BASE_URL + 'review/west-' + (i + 1) + '.webp';
