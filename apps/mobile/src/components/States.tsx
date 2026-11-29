/**
 * THE STATE SET (DESIGN-SYSTEM-V2 3.12): loading, error, empty and locked, each
 * drawn once, each with its next step. `Shell` draws the first three for every
 * screen; a list or a card that has its own empty or locked moment draws them
 * from here, so no screen invents a fifth way to say "nothing yet".
 *
 * OFFLINE AND STALE ARE NOT PAGE STATES. Offline is the sync chip (always
 * visible, never red) and stale is a warning `Banner` with "Close it now";
 * neither replaces the page, because the page still works.
 *
 * NO SPINNER, NO SHIMMER. Loading is three static skeleton rows, hidden from
 * assistive technology, under a container that carries the loading word and
 * `busy`. A looping animation is GPU work on a budget handset, and a spinner on
 * a screen that opens in well under a second is a flicker that reads as fault.
 */
import { View, Text } from '@swafto/ui';
import { Icon, type IconName } from '../ui/Icon.tsx';
import { Banner, type BannerAction, type BannerKind } from './Banner.tsx';
import { fill } from './DayParts.tsx';
import { strings, type RenderLanguage } from '../i18n/strings.ts';
import { PrimaryButton } from './Button.tsx';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';

/** How many placeholder rows a loading screen draws. */
export const SKELETON_ROWS = 3;

export function LoadingState({
  testID,
  label,
  display = 'comfort',
}: {
  readonly testID: string;
  /** The existing loading word, `common.loading` - spoken, not drawn. */
  readonly label: string;
  readonly display?: DisplayMode;
}) {
  const t = tokens(display);
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      style={{ flex: 1, backgroundColor: t.color.bg, padding: t.space.gutter }}
    >
      <View testID="loading-skeleton" importantForAccessibility="no-hide-descendants">
        {Array.from({ length: SKELETON_ROWS }, (_, i) => (
          <View
            key={i}
            testID="loading-skeleton-row"
            style={{
              height: t.control.xl,
              marginBottom: t.space.sm,
              borderRadius: t.radius.md,
              backgroundColor: t.color.border,
            }}
          />
        ))}
      </View>
      {/*
        THE WORD IS DRAWN AS WELL AS SPOKEN. A screen of grey bars and nothing
        else is indistinguishable from a broken one, and "every case renders
        SOME text" exists to catch exactly that.
      */}
      <Text
        maxFontSizeMultiplier={t.maxFontScale}
        style={{
          fontFamily: t.font.regular,
          fontSize: t.type.body,
          lineHeight: t.leading(t.type.body),
          color: t.color.inkMuted,
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
    </View>
  );
}

/**
 * THE CALM ERROR. The copy says nothing was lost, because on an offline-first
 * ledger that is both true and the only thing he wants to know - a bare
 * "something went wrong" invites him to type the whole day again. Not red:
 * the load refused nothing.
 */
export function ErrorState({
  id,
  text,
  retryLabel,
  onRetry,
  display = 'comfort',
}: {
  readonly id: string;
  readonly text: string;
  readonly retryLabel: string;
  readonly onRetry: () => void;
  readonly display?: DisplayMode;
}) {
  const t = tokens(display);
  return (
    <View
      testID={id + '-error'}
      accessibilityLabel={text + ' ' + retryLabel}
      style={{ flex: 1, backgroundColor: t.color.bg, paddingVertical: t.space.md }}
    >
      <Banner testID={id + '-error-banner'} kind="error" text={text} display={display} />
      <PrimaryButton
        testID={id + '-retry'}
        label={retryLabel}
        onPress={onRetry}
        display={display}
        size="lg"
      />
    </View>
  );
}

/**
 * NEVER "NOTHING HERE" ALONE. A disc and one sentence say what is empty; the
 * button, when the caller has one, names the action that fills it.
 */
export function EmptyState({
  testID,
  text,
  display = 'comfort',
  icon = 'info',
  action,
}: {
  readonly testID: string;
  readonly text: string;
  readonly display?: DisplayMode;
  readonly icon?: IconName;
  readonly action?: { readonly testID: string; readonly label: string; readonly onPress: () => void };
}) {
  const t = tokens(display);
  return (
    /*
     * `testID` NAMES THE SENTENCE, the container is `testID-box`. Every screen
     * test reads the empty copy as `text(byTestId(tree, 'x-empty'))`, and the
     * icon glyph sitting in the same node would have joined it.
     */
    <View
      testID={testID + '-box'}
      style={{ flexGrow: 1, padding: t.space.lg, alignItems: 'center', justifyContent: 'center' }}
    >
      <View
        style={{
          width: t.disc.md,
          height: t.disc.md,
          marginBottom: t.space.sm,
          borderRadius: t.radius.pill,
          backgroundColor: t.color.tintMore,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size="md" color="inkMore" display={display} />
      </View>
      <Text
        testID={testID}
        {...t.bodyText}
        style={{
          fontFamily: t.font.regular,
          fontSize: t.type.body,
          lineHeight: t.leadingUncapped(t.type.body),
          color: t.color.inkMuted,
          textAlign: 'center',
        }}
      >
        {text}
      </Text>
      {action === undefined ? null : (
        <PrimaryButton
          testID={action.testID}
          label={action.label}
          onPress={action.onPress}
          display={display}
          size="lg"
        />
      )}
    </View>
  );
}

/**
 * LOCKED, WITH THE REASON. A lock mark and one line of why ("After the cash
 * check"), in the disabled ink. Used where a step, a tile or a whole closed day
 * cannot be acted on: never silent, never only grey.
 */
export function LockedLine({
  testID,
  text,
  display = 'comfort',
}: {
  readonly testID: string;
  readonly text: string;
  readonly display?: DisplayMode;
}) {
  const t = tokens(display);
  return (
    <View
      testID={testID}
      style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: t.space.xs }}
    >
      <View style={{ marginRight: t.space.sm }}>
        <Icon name="lock" size="sm" color="inkMuted" display={display} />
      </View>
      <Text
        {...t.bodyText}
        style={{
          flex: 1,
          fontFamily: t.font.regular,
          fontSize: t.type.body,
          lineHeight: t.leadingUncapped(t.type.body),
          color: t.color.inkMuted,
        }}
      >
        {text}
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------------ *
 * THE SYNC WORDING SET (WP-S0, FLOW F2/F7/J11). Six honest states, one set of
 * words, so the chip, the sheet and a banner never say it three ways.
 *
 *   none     nothing sent yet, nothing waiting
 *   onServer everything has reached the server (with the last confirmed time)
 *   sending  a send is in flight
 *   waiting  offline: entries are on this phone only, will go with signal
 *   failed   a try failed: how many, last try, next try
 *   refused  the server said no: how many are not accepted
 *
 * NEVER "SAFE" AS THE ONLY CLAIM: each state says how many are where. Times and
 * the next-try label are passed in already formatted - this builder holds no
 * clock and invents no "in 5 minutes". `chip` is the one-line form for the
 * header; `full` is the sheet's sentence. Waiting entries are in today's totals.
 * ------------------------------------------------------------------------ */
export type SyncState =
  | { readonly state: 'none' }
  | { readonly state: 'onServer'; readonly lastConfirmed: string }
  | { readonly state: 'sending'; readonly n: number }
  | { readonly state: 'waiting'; readonly n: number }
  | { readonly state: 'failed'; readonly n: number; readonly lastTry: string; readonly nextTry: string }
  | { readonly state: 'refused'; readonly n: number };

export interface SyncWords {
  readonly chip: string;
  readonly full: string;
}

/** Banner kind and icon each state is drawn with; refused is the only red. */
export const SYNC_LOOK: Readonly<Record<SyncState['state'], { kind: BannerKind; icon: IconName }>> = {
  none: { kind: 'info', icon: 'clock' },
  onServer: { kind: 'info', icon: 'saved' },
  sending: { kind: 'info', icon: 'clock' },
  waiting: { kind: 'warning', icon: 'clock' },
  failed: { kind: 'warning', icon: 'alert' },
  refused: { kind: 'refused', icon: 'alert' },
};

export function syncWords(sync: SyncState, language: RenderLanguage): SyncWords {
  const s = strings(language);
  switch (sync.state) {
    case 'none': {
      const w = s('syncState.none');
      return { chip: w, full: w };
    }
    case 'onServer': {
      const w = fill(s('syncState.onServer'), { t: sync.lastConfirmed });
      return { chip: w, full: w };
    }
    case 'sending': {
      const w = fill(s('syncState.sending'), { n: sync.n });
      return { chip: w, full: w };
    }
    case 'waiting':
      return {
        chip: fill(s('syncState.waitChip'), { n: sync.n }),
        full: fill(s('syncState.waitFull'), { n: sync.n }),
      };
    case 'failed':
      return {
        chip: fill(s('syncState.failChip'), { n: sync.n }),
        full: fill(s('syncState.failFull'), { n: sync.n, t: sync.lastTry, t2: sync.nextTry }),
      };
    case 'refused': {
      const w = fill(s('syncState.refused'), { n: sync.n });
      return { chip: w, full: w };
    }
  }
}

/** The sync state as a `Banner`: the full sentence, the state's own kind and icon. */
export function SyncBanner({
  testID,
  sync,
  language,
  display = 'comfort',
  action,
}: {
  readonly testID: string;
  readonly sync: SyncState;
  readonly language: RenderLanguage;
  readonly display?: DisplayMode;
  readonly action?: BannerAction;
}) {
  const look = SYNC_LOOK[sync.state];
  return (
    <Banner
      testID={testID}
      kind={look.kind}
      icon={look.icon}
      text={syncWords(sync, language).full}
      display={display}
      {...(action === undefined ? {} : { action })}
    />
  );
}
