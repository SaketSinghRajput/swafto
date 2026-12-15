/**
 * THE SAVED LINE (WP-S0; J6-04, J8-21, N31). One sentence, said after every save,
 * that names what was saved, who it concerns and what it did to the drawer.
 *
 * WHY ONE BUILDER. Round 7 found "Saved ₹200.00." on a bought entry: seven of nine
 * panellists could not tell the supplier, the mode or the effect from it. The
 * supplier payment already had the right sentence and the purchase did not,
 * because each entry screen built its own. Every screen now calls `savedLine`.
 *
 * NO FIGURE IS INVENTED. Every number in the sentence is the saved entry's own
 * amount or an engine fact passed in (`owedBefore`, read from `duesByAge` with
 * `owedTo`). Settling and the advance are the entry against what was owed BEFORE
 * it: settles = min(amount, owed), advance = amount - settles, and the subtraction
 * goes through the audited helper. The builder reads nothing from a store, so it
 * cannot infer a figure the user did not type or the engine did not derive.
 *
 * THE DRAWER (D2). Only cash moves it. A cash sale and an expense say nothing
 * about the drawer, because the amount is the drawer's change; UPI and Other say
 * "not in the drawer"; udhar and a purchase on credit say "nothing in/from the
 * drawer"; a cash purchase says it was paid from the drawer.
 */
import { Text } from '@swafto/ui';
import { formatPaise, subtract, type Paise, type DuesByAge } from '@swafto/formula-engine';
import { strings, type RenderLanguage } from '../i18n/strings.ts';
import { fill } from './DayParts.tsx';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';

/** `other` is the engine's fourth mode: recorded, never in the drawer. */
export type SavedMode = 'cash' | 'upi' | 'other';

export type SavedLineInput =
  | { readonly kind: 'sale'; readonly amount: Paise; readonly mode: SavedMode }
  | { readonly kind: 'expense'; readonly amount: Paise; readonly mode: SavedMode }
  | { readonly kind: 'udhar'; readonly amount: Paise; readonly party: string }
  | { readonly kind: 'collect'; readonly amount: Paise; readonly party: string }
  | { readonly kind: 'took'; readonly amount: Paise }
  | {
      readonly kind: 'purchase';
      readonly amount: Paise;
      /** `udhar` is "on credit from the supplier"; it needs `party`. */
      readonly mode: SavedMode | 'udhar';
      readonly party?: string;
    }
  | {
      readonly kind: 'supplierPay';
      readonly amount: Paise;
      readonly party: string;
      /** What was owed to this supplier BEFORE this payment, from `owedTo(duesByAge(...))`. */
      readonly owedBefore: Paise;
    };

/** The engine's `duesByAge` amount for one party, or 0 when nothing is open. */
export function owedTo(dues: DuesByAge, partyId: string): Paise {
  return (dues.parties.find((p) => p.partyId === partyId)?.amount ?? 0) as Paise;
}

const money = (p: Paise): string => formatPaise(p);

/** A sale or expense: the mode decides what is said about the drawer. */
function byMode(
  s: ReturnType<typeof strings>,
  amount: Paise,
  mode: SavedMode,
): string {
  const x = money(amount);
  if (mode === 'upi') return fill(s('saved.upi'), { x });
  if (mode === 'other') return fill(s('saved.notDrawer'), { x });
  return fill(s('saved.plain'), { x });
}

export function savedLine(input: SavedLineInput, language: RenderLanguage): string {
  const s = strings(language);
  const x = money(input.amount);
  switch (input.kind) {
    case 'sale':
    case 'expense':
      return byMode(s, input.amount, input.mode);
    case 'udhar':
      return fill(s('saved.udhar'), { x, p: input.party });
    case 'collect':
      return fill(s('saved.for'), { x, p: input.party });
    case 'took':
      return fill(s('saved.plain'), { x }) + ' ' + s('saved.took');
    case 'purchase': {
      const p = input.party;
      if (input.mode === 'udhar') return fill(s('saved.purchaseCredit'), { x, p: p ?? '' });
      if (input.mode === 'cash') {
        return p === undefined
          ? fill(s('saved.purchaseCash'), { x })
          : fill(s('saved.purchaseCashFor'), { x, p });
      }
      return byMode(s, input.amount, input.mode);
    }
    case 'supplierPay': {
      const { owedBefore, amount, party: p } = input;
      if (owedBefore <= 0) return fill(s('saved.payNone'), { x, p, a: x });
      const settled = amount < owedBefore ? amount : owedBefore;
      const base = { x, p, s: money(settled), y: money(owedBefore) };
      // Exactly what is owed is "within": there is no excess to call an advance.
      if (amount <= owedBefore) return fill(s('saved.payWithin'), base);
      return fill(s('saved.payExcess'), { ...base, a: money(subtract(amount, settled)) });
    }
  }
}

export function SavedLine({
  testID,
  input,
  language,
  display = 'comfort',
}: {
  readonly testID: string;
  readonly input: SavedLineInput;
  readonly language: RenderLanguage;
  readonly display?: DisplayMode;
}) {
  const t = tokens(display);
  return (
    <Text
      testID={testID}
      {...t.bodyText}
      accessibilityLiveRegion="polite"
      style={{
        fontFamily: t.font.medium,
        fontSize: t.type.body,
        lineHeight: t.leadingUncapped(t.type.body),
        color: t.color.ink,
      }}
    >
      {savedLine(input, language)}
    </Text>
  );
}
