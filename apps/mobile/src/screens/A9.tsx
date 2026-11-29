/**
 * A9 - BOOK FOUND (J1-07). The code was right, and the server already holds a book for this number.
 *
 * D-4 IS BUILT, SO THE PROTOTYPE'S COPY IS GONE. J1-07 was drawn when this version "cannot bring it back to
 * this phone yet", with "Get help" as the main button. Now the main button restores. This screen states only
 * what the server stated (an entry count and the day of the last one - never a money figure) and what each
 * button will do, and it never says "restored" until the restore has finished and Today is showing.
 *
 * ONE RESTORE BUTTON FOR EVERY STATE. First try, resume after a dropped connection, and try again after a
 * failure are the same call (`restoreBook` keeps its place in the phone), so the label changes and nothing else
 * does. While it runs the button is disabled and the progress is drawn: the part being pulled (of the fixed
 * count of parts) and rows saved so far. There is NO percentage and no time estimate - the number of rows is
 * not known until the end, and a bar that moved by a guess would be a figure nobody measured.
 *
 * WAITING IS A STATE, NOT AN ERROR. A 429 carries the server's own seconds, shown exactly; with none given
 * the line says "a little while" rather than inventing a figure.
 *
 * "START A NEW BOOK" IS OUTLINED, AND CARRIES ITS CONSEQUENCE INSIDE IT, as the prototype has it: the server's
 * book is not deleted and its entries will not show here. It is never the loud button, and it is disabled
 * while a restore is running, so a tap cannot abandon a half-written restore.
 */
import { View, Text } from '@swafto/ui';
import { Shell, PrimaryButton, type LoadStatus } from '../components/Shell.tsx';
import { fill, dateLine } from '../components/DayParts.tsx';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';
import { strings, type RenderLanguage } from '../i18n/strings.ts';
import type { BookState } from '../app/session.tsx';

export interface BookFoundProps {
  readonly status?: LoadStatus;
  readonly language?: RenderLanguage;
  readonly display?: DisplayMode;
  readonly book?: BookState;
  readonly onRestore?: () => void;
  readonly onNewBook?: () => void;
  readonly onHelp?: () => void;
  readonly onRetry?: () => void;
}

const FOUND: BookState = { phase: 'found', shopName: null, facts: null, progress: null, retryAfterSeconds: null };

export function BookFound({
  status = 'ready',
  language = 'en',
  display = 'comfort',
  book = FOUND,
  onRestore = () => {},
  onNewBook = () => {},
  onHelp = () => {},
  onRetry = () => {},
}: BookFoundProps) {
  const t = tokens(display);
  const s = strings(language);
  const running = book.phase === 'restoring';
  const resumable = book.phase === 'interrupted' || book.phase === 'waiting' || book.phase === 'failed';

  const para = (testID: string, words: string, color: string = t.color.inkMuted, top: number = t.space.sm) => (
    <Text
      testID={testID}
      maxFontSizeMultiplier={t.maxFontScale}
      style={{
        paddingHorizontal: t.space.md,
        paddingTop: top,
        fontFamily: t.font.regular,
        fontSize: t.type.body,
        lineHeight: t.leading(t.type.body),
        color,
      }}
    >
      {words}
    </Text>
  );

  const facts =
    book.facts === null
      ? null
      : book.facts.last === null
        ? fill(s('a9.factsNoDay'), { n: book.facts.entries })
        : fill(s('a9.facts'), { n: book.facts.entries, day: dateLine(book.facts.last, s) });

  const note =
    book.phase === 'waiting'
      ? book.retryAfterSeconds === null
        ? s('a9.waitAWhile')
        : fill(s('a9.waitSeconds'), { n: book.retryAfterSeconds })
      : book.phase === 'interrupted'
        ? s('a9.interrupted')
        : book.phase === 'failed'
          ? s('a9.failed')
          : null;

  return (
    <Shell
      id="a9"
      s={s}
      display={display}
      status={status}
      titleKey="a9.bar"
      bar="band"
      onRetry={onRetry}
      footer={
        <View>
          <PrimaryButton
            testID="a9-restore"
            label={running ? s('a9.working') : resumable ? s('a9.resume') : s('a9.restore')}
            onPress={onRestore}
            disabled={running}
            display={display}
          />
          <PrimaryButton
            testID="a9-new"
            label={s('a9.new')}
            detail={s('a9.newWarn')}
            onPress={onNewBook}
            disabled={running}
            variant="secondary"
            display={display}
          />
          <PrimaryButton testID="a9-help" label={s('a9.help')} onPress={onHelp} variant="tonal" display={display} />
        </View>
      }
    >
      <Text
        testID="a9-heading"
        accessibilityRole="header"
        maxFontSizeMultiplier={t.maxFontScale}
        style={{
          paddingHorizontal: t.space.md,
          paddingTop: t.space.md,
          fontFamily: t.font.bold,
          fontSize: t.type.heading,
          lineHeight: t.leading(t.type.heading),
          color: t.color.ink,
        }}
      >
        {s('a9.title')}
      </Text>
      {book.shopName ? para('a9-shop', fill(s('a9.shop'), { shop: book.shopName }), t.color.ink) : null}
      {facts === null ? null : para('a9-facts', facts, t.color.ink)}
      {para('a9-body', s('a9.body'))}
      {book.progress !== null && (running || resumable) ? (
        <View testID="a9-progress" accessibilityLiveRegion="polite">
          {para(
            'a9-step',
            fill(s('a9.step'), { i: book.progress.kindIndex, n: book.progress.kindCount }),
            t.color.ink,
            t.space.md,
          )}
          {para('a9-saved', fill(s('a9.saved'), { n: book.progress.rowsRestored }))}
        </View>
      ) : null}
      {note === null ? null : para('a9-note', note, t.color.ink, t.space.md)}
    </Shell>
  );
}
