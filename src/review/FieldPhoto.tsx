import { useRef } from 'react';
import { archivePage } from './roadTrip';

const frames: Record<number, [string, string, string]> = {
  3: ['yubeng', '01.12 · 雨崩，神瀑线', '01.12 · Yubeng, Sacred Waterfall'],
  5: ['kailas', '04.25 · 凯乐石100 35km', '04.25 · KAILAS 100 35km'],
  [archivePage]: [
    'maclehose',
    '02.22 · 香港，麦理浩径',
    '02.22 · Hong Kong, MacLehose Trail',
  ],
};
export function fieldPhoto(page: number, zh: boolean) {
  const frame = frames[page];
  if (!frame) return;

  return {
    src: import.meta.env.BASE_URL + 'review/' + frame[0] + '.webp',
    label: frame[zh ? 1 : 2],
    place: frame[0],
  };
}

export function FieldPhoto({
  photo,
  zh,
}: {
  photo: NonNullable<ReturnType<typeof fieldPhoto>>;
  zh: boolean;
}) {
  const view = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="yr-photo-open"
        onClick={() => view.current?.showModal()}
        aria-label={(zh ? '查看照片 ' : 'View photo ') + photo.label}
      >
        <span>{photo.label} ⤢</span>
      </button>
      <dialog
        ref={view}
        className="yr-lightbox yr-full-photo"
        aria-label={photo.label}
        onClick={() => view.current?.close()}
      >
        <img className="yr-print" src={photo.src} alt={photo.label} />
        <div>
          <span>{photo.label}</span>
          <button aria-label={zh ? '关闭照片' : 'Close photo'}>×</button>
        </div>
      </dialog>
    </>
  );
}
