/**
 * T16 - POST A CORRECTION (build map T16, HT-11, D1, D7).
 *
 * A CLOSED DAY IS FROZEN, AND THIS SCREEN SAYS SO BEFORE IT OFFERS ANYTHING.
 * Review scenario 15 asks to reopen a closed day; D7 refuses it, by trigger on
 * both engines, and this is the answer instead: a NEW entry, pointing at the one
 * it corrects, dated to the next open business day. The closed day's figures
 * never move.
 *
 * WHEN NO DAY IS OPEN YET - the closed day is still the current business day by
 * the shop's own start time - there is nowhere honest to write it, so the store
 * HOLDS it and appends it the moment the next day starts. The screen states that
 * in words, with the start time, before the tap; and after it, says which of the
 * two happened. "Saved" alone would let him think the closed day had changed.
 *
 * ADDITIVE ONLY. A correction adds what was missed (amounts are never negative,
 * `buildCorrection`); the copy says "adds", never "changes".
 *
 * CHECK BEFORE POSTING (NAV-20, N32, O-10). Add does not post: it shows what
 * posting will do - that the closed day stays closed, the day the correction is
 * posted on, and each figure it moves, before and after: the entry, its section
 * on that day, the book cash when that day is open, and the party's balance.
 * Every figure is `store.correctionPreview`, which builds the entry the post
 * would append and reads the engine over it; s4-store.spec compares it with
 * what the post then does. No cash line is drawn for a day not yet open - there
 * is no book for it to be before or after.
 *
 * THIS SCREEN WRITES NOTHING. Add leaves as `Session.checkCorrection`, and
 * "Post this correction" as `Session.commitCorrection`.
 */
import { View } from '@swafto/ui';
import { formatPaise, isEventSection, sum, type Entry, type Paise } from '@swafto/formula-engine';
import { Keypad, type KeypadKey } from '../components/Keypad.tsx';
import { Money } from '../components/Money.tsx';
import { Shell, Card, Row, PrimaryButton, type LoadStatus } from '../components/Shell.tsx';
import { Quiet, dateLine, fill } from '../components/DayParts.tsx';
import { entryLine } from '../components/EntryForm.tsx';
import { Note, partyName } from '../components/ReportParts.tsx';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';
import { strings, type RenderLanguage, type StringKey, type Strings } from '../i18n/strings.ts';
import { PARTY_KIND, type Store } from '../store/index.ts';
import type { CorrectionFlow } from '../app/session.tsx';

export interface CorrectDayProps {
  readonly store: Store;
  /** The session's `correction`. Null or absent is the list with no outcome yet. */
  readonly correction?: CorrectionFlow | null;
  readonly draftPaise?: Paise | null;
  readonly status?: LoadStatus;
  readonly language?: RenderLanguage;
  readonly display?: DisplayMode;
  readonly onRetry?: () => void;
  readonly onBack?: (() => void) | undefined;
  readonly onKey?: (key: KeypadKey) => void;
  readonly onChoose?: (entryId: string) => void;
  /** Add: check the typed amount and show the preview. */
  readonly onAdd?: () => void;
  /** "Post this correction", from the preview. */
  readonly onPost?: () => void;
  /** Back from the preview to the amount. */
  readonly onUncheck?: () => void;
}

const noop = () => {};

/** "Adds to: Cash sales of Wed 15 Jul" - the section and the day, never restated figures. */
const addsTo = (e: Entry, s: Strings): string =>
  fill(s('t16.addsTo'), { section: s(('section.' + e.section) as StringKey), date: dateLine(e.dayId, s) });

/**
 * One figure before and after: the label ends "· Before ₹X", the amount is the
 * after. It is one label string, not Row's `note`: that nested span ran 3-8px
 * past its container in check:layout (Hindi, Odia, scale 1.5 and 2).
 */
function BeforeAfter({
  testID,
  label,
  change,
  s,
  display,
}: {
  readonly testID: string;
  readonly label: string;
  readonly change: { readonly before: Paise; readonly after: Paise };
  readonly s: Strings;
  readonly display: DisplayMode;
}) {
  return (
    <Row
      testID={testID}
      label={label + ' · ' + fill(s('s4.check.before'), { x: formatPaise(change.before, { withSign: false }) })}
      amount={change.after}
      display={display}
    />
  );
}

/** NAV-20: what posting `amount` against `originalId` will do. Reads only. */
function CheckCard({
  store,
  originalId,
  amount,
  s,
  display,
}: {
  readonly store: Store;
  readonly originalId: string;
  readonly amount: Paise;
  readonly s: Strings;
  readonly display: DisplayMode;
}) {
  const p = store.correctionPreview(originalId, amount);
  const o = p.original;
  const x = formatPaise(amount, { withSign: false });
  // The entry as the book now reads it: the original and any correction already posted to it.
  const earlier = store.correctionsOf(o.dayId).filter((c) => c.refersToEntryId === o.id);
  const entryBefore = sum([o.amount, ...earlier.map((c) => c.amount)]);
  const party = p.party;
  return (
    <Card testID="t16-check" display={display}>
      <Note testID="t16-check-title" text={s('s4.check.title')} display={display} />
      <Note testID="t16-check-stays" text={fill(s('s4.check.stays'), { d: dateLine(o.dayId, s) })} display={display} />
      <Note
        testID="t16-check-posted"
        text={fill(s(p.held ? 's4.check.held' : 's4.check.postedOn'), { x, d: dateLine(p.postedOn, s) })}
        display={display}
      />
      <BeforeAfter
        testID="t16-check-entry"
        label={entryLine(o, s, (id) => partyName(store, id)) + ' · ' + fill(s('s4.check.entry'), { d: dateLine(o.dayId, s) })}
        change={{ before: entryBefore, after: sum([entryBefore, amount]) }}
        s={s}
        display={display}
      />
      <BeforeAfter
        testID="t16-check-section"
        label={fill(s('s4.check.section'), { w: s(('section.' + o.section) as StringKey), d: dateLine(p.postedOn, s) })}
        change={p.section}
        s={s}
        display={display}
      />
      {p.cash === null ? null : (
        <BeforeAfter
          testID="t16-check-cash"
          label={fill(s('s4.check.cash'), { d: dateLine(p.postedOn, s) })}
          change={p.cash}
          s={s}
          display={display}
        />
      )}
      {party === null ? null : (
        <BeforeAfter
          testID="t16-check-party"
          label={fill(s(PARTY_KIND[o.section] === 'supplier' ? 's4.check.owe' : 's4.check.owes'), {
            name: partyName(store, party.partyId),
          })}
          change={party}
          s={s}
          display={display}
        />
      )}
      <Note testID="t16-check-note" text={s('s4.check.note')} display={display} />
    </Card>
  );
}

export function CorrectDay({
  store,
  correction = null,
  draftPaise = null,
  status = 'ready',
  language = 'en',
  display = 'comfort',
  onRetry = noop,
  onBack,
  onKey = noop,
  onChoose = noop,
  onAdd = noop,
  onPost = noop,
  onUncheck = noop,
}: CorrectDayProps) {
  const t = tokens(display);
  const s = strings(language);
  const day = store.state.day;
  const closed = day.state === 'closed';

  /*
   * THE CLOSED DAY'S OWN ENTRIES, and only on a closed day. A return's legs are
   * not corrected (they are settled, or the sale returned again - `buildCorrection`
   * refuses them), so they are not offered.
   */
  // A cancelled pair is not corrected: it no longer counts.
  const entries = closed ? store.live.filter((e) => !isEventSection(e.section)) : [];
  const held = store.state.heldCorrections ?? [];
  const target = correction?.originalId ? store.findEntry(correction.originalId) : undefined;
  const outcome = correction?.outcome ?? null;
  const checking = target !== undefined && draftPaise !== null && correction?.checking === true;
  const nameOf = (id: string) => partyName(store, id);

  return (
    <Shell
      id="t16"
      s={s}
      display={display}
      status={status}
      titleKey="t3.correction"
      onRetry={onRetry}
      onBack={onBack}
      empty={target === undefined && entries.length === 0 && held.length === 0}
      emptyKey="t16.empty"
      bodyHeader={
        <>
        {/* HT-06: the card he is acting on leads, so a large text scale cannot push it under the pinned keypad. */}
        {checking ? (
          <CheckCard store={store} originalId={target.id} amount={draftPaise} s={s} display={display} />
        ) : target === undefined ? null : (
          <Card testID="t16-target" display={display}>
            <Row testID="t16-target-line" label={addsTo(target, s)} amount={target.amount} display={display} />
          </Card>
        )}
        <View style={{ marginHorizontal: t.space.md, marginTop: t.space.md }}>
          <Quiet testID="t16-frozen" text={s('t16.frozen')} display={display} />
          {/* Separate paragraphs: run together, the outcome read as more explanation. */}
          {closed ? (
            <View style={{ marginTop: t.space.sm }}>
              <Quiet
                testID="t16-next-day"
                text={fill(s('t16.nextDay'), { time: store.state.dayStartsAt ?? '00:00' })}
                display={display}
              />
            </View>
          ) : null}
          {outcome === null ? null : (
            <View
              style={{
                marginTop: t.space.md,
                padding: t.space.md,
                borderRadius: t.radius.md,
                backgroundColor: t.color.surface,
              }}
            >
              <Quiet
                testID={'t16-outcome-' + outcome}
                text={s(outcome === 'held' ? 't16.held' : 't16.recorded')}
                display={display}
              />
            </View>
          )}
        </View>
        </>
      }
      footer={
        target === undefined ? null : checking ? (
          <View style={{ gap: t.space.sm, padding: t.space.md, backgroundColor: t.color.surface }}>
            <PrimaryButton testID="t16-post" label={s('s4.check.post')} display={display} size="lg" onPress={onPost} />
            <PrimaryButton
              testID="t16-uncheck"
              label={s('common.back')}
              variant="tonal"
              display={display}
              size="md"
              onPress={onUncheck}
            />
          </View>
        ) : (
          <>
            <View
              testID="t16-draft"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                paddingHorizontal: t.space.md,
                paddingVertical: t.space.sm,
                backgroundColor: t.color.surface,
                borderTopWidth: t.hairline,
                borderTopColor: t.color.borderStrong,
              }}
            >
              <View style={{ flexShrink: 1, marginRight: t.space.sm }}>
                <Quiet text={s('t16.amount')} display={display} />
                <Money testID="t16-draft-amount" amount={draftPaise ?? 0} mode={display} size="figure" />
              </View>
              <PrimaryButton
                testID="t16-add"
                label={s('common.add')}
                display={display}
                size="md"
                disabled={draftPaise === null}
                onPress={onAdd}
              />
            </View>
            <Keypad onKey={onKey} s={s} mode={display} />
          </>
        )
      }
    >
      {target !== undefined || entries.length === 0 ? null : (
        <Card testID="t16-entries" display={display} title={s('t16.entries')}>
          {entries.map((e) => (
            <Row
              key={e.id}
              testID={'t16-entry-' + e.id}
              label={entryLine(e, s, nameOf)}
              amount={e.amount}
              display={display}
              onPress={() => onChoose(e.id)}
            />
          ))}
        </Card>
      )}
      {held.length === 0 ? null : (
        <Card testID="t16-held" display={display} title={s('t16.waiting')}>
          {held.map((h) => {
            const original = store.findEntry(h.originalId);
            return (
              <Row
                key={h.id}
                testID={'t16-held-' + h.id}
                label={original === undefined ? s('t16.waiting') : addsTo(original, s)}
                amount={h.amount}
                display={display}
              />
            );
          })}
        </Card>
      )}
    </Shell>
  );
}
