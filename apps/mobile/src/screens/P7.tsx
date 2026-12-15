/**
 * P7 - SUPPLIER (WP-S2, J6-01 .. J6-03, J6-05).
 *
 * ONE SCREEN, TWO STATES. With no supplier chosen it is the picker, each row
 * carrying what is owed to that supplier. With one chosen it is the choice screen,
 * which leads with the sentence the shopkeeper came to check: "You owe Mahesh
 * Traders Rs 600.00", then two plain doors - Bought (goods came) and Paid (money
 * went).
 *
 * THE FIGURE IS THE ENGINE'S. It is read from `duesByAge` (`basicReports().supplierDues`)
 * with `owedTo`, on every render. This file adds nothing, subtracts nothing and
 * keeps nothing: a supplier already paid in full reads "You owe X nothing", never
 * a stored zero.
 *
 * Neither door picks a payment mode. Bought opens the purchase form with Cash, UPI
 * and On credit all unchosen (O-3); Paid has no mode at all.
 */
import { View, Text } from '@swafto/ui';
import { Shell, Card, PrimaryButton, type LoadStatus } from '../components/Shell.tsx';
import { PartyPicker, type NewPartyControls } from '../components/PartyPicker.tsx';
import { owedTo } from '../components/SavedLine.tsx';
import { fill } from '../components/DayParts.tsx';
import { formatPaise } from '@swafto/formula-engine';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';
import { strings, type RenderLanguage } from '../i18n/strings.ts';
import type { Store } from '../store/index.ts';

export interface SupplierProps {
  readonly store: Store;
  /** Null: the picker. Set: the choice screen. */
  readonly supplierId?: string | null;
  readonly status?: LoadStatus;
  readonly language?: RenderLanguage;
  readonly display?: DisplayMode;
  readonly onChoose?: (partyId: string) => void;
  readonly onChooseAnother?: () => void;
  readonly onBought?: () => void;
  readonly onPaid?: () => void;
  readonly newParty?: NewPartyControls | undefined;
  readonly onRetry?: () => void;
  readonly onBack?: (() => void) | undefined;
}

export function Supplier({
  store,
  supplierId = null,
  status = 'ready',
  language = 'en',
  display = 'comfort',
  onChoose = () => {},
  onChooseAnother = () => {},
  onBought = () => {},
  onPaid = () => {},
  newParty,
  onRetry = () => {},
  onBack,
}: SupplierProps) {
  const s = strings(language);
  const t = tokens(display);
  const chosen = supplierId === null ? undefined : store.state.parties.find((p) => p.id === supplierId);

  if (chosen === undefined) {
    return (
      <Shell
        id="p7"
        s={s}
        display={display}
        status={status}
        titleKey="sup.pickTitle"
        onBack={onBack}
        onRetry={onRetry}
        overlay={
          <PartyPicker
            testID="p7-picker"
            store={store}
            s={s}
            kind="supplier"
            display={display}
            onChoose={onChoose}
            onCancel={() => onBack?.()}
            newParty={newParty}
          />
        }
      />
    );
  }

  const owed = owedTo(store.basicReports().supplierDues, chosen.id);
  return (
    <Shell
      id="p7"
      s={s}
      display={display}
      status={status}
      titleKey="sup.chooseTitle"
      onBack={onBack}
      onRetry={onRetry}
      footer={
        <View style={{ padding: t.space.sm }}>
          <PrimaryButton
            testID="p7-choose-another"
            label={s('sup.pickTitle')}
            display={display}
            variant="ghost"
            size="md"
            onPress={onChooseAnother}
          />
        </View>
      }
    >
      <Card testID="p7-owes" display={display}>
        <Text
          testID="p7-owes-line"
          {...t.bodyText}
          style={{
            fontFamily: t.font.medium,
            fontSize: t.type.body,
            lineHeight: t.leadingUncapped(t.type.body),
            color: t.color.ink,
          }}
        >
          {owed > 0
            ? fill(s('sup.owes'), { p: chosen.name, x: formatPaise(owed) })
            : fill(s('sup.owesNone'), { p: chosen.name })}
        </Text>
      </Card>
      <View style={{ padding: t.space.sm }}>
        <PrimaryButton testID="p7-bought" label={s('sup.bought')} display={display} size="lg" onPress={onBought} />
        <PrimaryButton testID="p7-paid" label={s('sup.paid')} display={display} size="lg" onPress={onPaid} />
      </View>
    </Shell>
  );
}
