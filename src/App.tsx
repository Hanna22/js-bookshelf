import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sameArrangement, type Arrangement } from './domain/arrangement';
import { layOut } from './domain/layout';
import { findBooks } from './domain/search';
import { Controls } from './features/arrange/Controls';
import { Dragging } from './features/arrange/Dragging';
import { useArranging } from './features/arrange/useArranging';
import { Bookcase } from './features/bookcase/Bookcase';
import { shelfProps } from './features/bookcase/shelfProps';
import { useCaseSize } from './features/bookcase/useCaseSize';
import { ReadingView } from './features/reading/ReadingView';
import { useReading } from './features/reading/useReading';
import { Cabinet } from './features/room/Cabinet';
import { Room } from './features/room/Room';
import { useEvening } from './features/room/useEvening';
import { ShareSlip } from './features/share/ShareSlip';
import { shareLink, type ShareResult } from './features/share/share';
import { linkTo, useShelves } from './features/share/useShelves';
import { books, booksById, publishedArrangement, shapes } from './library';
import { useScrollToFound } from './features/search/useScrollToFound';

export function App() {
  const inside = useRef<HTMLDivElement>(null);
  const size = useCaseSize(inside);
  const unit = size?.unit ?? 1;
  const [evening, toggleLamp] = useEvening();
  const [query, setQuery] = useState('');
  const [arranging, setArranging] = useState(false);
  const [shareResult, setShareResult] = useState<ShareResult | null>(null);
  const reading = useReading();
  const { openBook } = reading;
  const shelves = useShelves();
  const { arrangement } = shelves;

  const layOutBooks = useCallback(
    (books: Arrangement) => size && layOut(books, shapes, shelfProps, size.plankWidth),
    [size],
  );
  const moving = useArranging({
    arrangement,
    layOut: layOutBooks,
    unit,
    inside,
    onChange: shelves.change,
  });
  const layout = useMemo(() => layOutBooks(moving.shown), [layOutBooks, moving.shown]);
  const found = useMemo(() => findBooks(books, query), [query]);
  useScrollToFound(found);

  useEffect(() => {
    if (!shareResult) return;
    const timer = setTimeout(() => setShareResult(null), shareResult === 'failed' ? 30_000 : 3500);
    return () => clearTimeout(timer);
  }, [shareResult]);

  const changeArranging = (next: boolean) => {
    if (!next) moving.putDown();
    setQuery('');
    setArranging(next);
  };

  const share = async () => {
    const result = await shareLink(linkTo(arrangement));
    setShareResult(result === 'copied' || result === 'failed' ? result : null);
  };

  const isFaceOut = (id: string) =>
    arrangement.flat().some((item) => item.id === id && item.faceOut);
  const opened = reading.open;
  const openedBook = opened && booksById.get(opened.id);
  const openedShape = opened && shapes.get(opened.id);
  const held = moving.move?.by === 'pointer' ? moving.move.id : null;

  return (
    <Room evening={evening} layout={layout}>
      <Cabinet
        insideRef={inside}
        controls={
          <Controls
            arranging={arranging}
            changed={!sameArrangement(arrangement, publishedArrangement)}
            query={query}
            matches={found?.size ?? null}
            onQueryChange={setQuery}
            onArrangingChange={changeArranging}
            onRestore={shelves.restorePublished}
            onShare={share}
          />
        }
      >
        {layout && (
          <Dragging
            handlers={moving.dragHandlers}
            held={held ? { id: held, faceOut: isFaceOut(held) } : null}
            unit={unit}
          >
            <Bookcase
              arrangement={arrangement}
              layout={layout}
              unit={unit}
              found={found}
              arranging={arranging}
              heldId={moving.move?.by === 'keyboard' ? moving.move.id : null}
              awayId={opened?.id ?? null}
              evening={evening}
              onLampClick={toggleLamp}
              onBookClick={arranging ? moving.turn : openBook}
              onKeyDown={arranging ? moving.onKeyDown : undefined}
            />
          </Dragging>
        )}
      </Cabinet>
      <div className="visually-hidden" aria-live="assertive" data-announcer>
        {moving.message}
      </div>
      <ShareSlip
        result={shareResult}
        link={linkTo(arrangement)}
        shared={shelves.shared}
        onLeaveShared={shelves.leaveShared}
      />
      {opened && openedBook && openedShape && (
        <ReadingView
          key={opened.id}
          book={openedBook}
          shape={openedShape}
          from={opened.from}
          faceOut={isFaceOut(opened.id)}
          closing={reading.closing}
          onCloseRequest={reading.requestClose}
          onClosed={reading.finishClosing}
        />
      )}
    </Room>
  );
}
