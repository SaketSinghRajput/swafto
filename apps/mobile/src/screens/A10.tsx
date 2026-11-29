/**
 * A10 - GET HELP (J1-08), reached from Book found.
 *
 * IT SAYS WHAT IS TRUE AND ONE THING MORE: the book is on the server and nothing was deleted. The grievance
 * officer's line stays "Not yet published" until H6 (human-blocked) supplies a named person; this screen
 * takes an officer as a prop, exactly as S6 does, and with none it prints no name, no address and no phone.
 * A contact that was invented to make the page look finished is worse than a visibly missing one.
 *
 * ONE ACTION, BACK. No "contact us" button exists because there is no contact to put behind it.
 */
import { View, Text } from '@swafto/ui';
import { Shell, Card, PrimaryButton, type LoadStatus } from '../components/Shell.tsx';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';
import { strings, type RenderLanguage } from '../i18n/strings.ts';
import type { GrievanceOfficer } from './S6.tsx';

export interface GetHelpProps {
  readonly status?: LoadStatus;
  readonly language?: RenderLanguage;
  readonly display?: DisplayMode;
  /** Absent until H6 publishes one. Never defaulted to a made-up person. */
  readonly grievanceOfficer?: GrievanceOfficer | null;
  readonly onBack?: () => void;
  readonly onRetry?: () => void;
}

export function GetHelp({
  status = 'ready',
  language = 'en',
  display = 'comfort',
  grievanceOfficer = null,
  onBack = () => {},
  onRetry = () => {},
}: GetHelpProps) {
  const t = tokens(display);
  const s = strings(language);
  const line = {
    maxFontSizeMultiplier: t.maxFontScale,
    style: {
      padding: t.space.md,
      fontFamily: t.font.regular,
      fontSize: t.type.body,
      lineHeight: t.leading(t.type.body),
      color: t.color.ink,
    },
  } as const;
  return (
    <Shell
      id="a10"
      s={s}
      display={display}
      status={status}
      titleKey="s6.title"
      bar="band"
      onBack={onBack}
      onRetry={onRetry}
      footer={<PrimaryButton testID="a10-done" label={s('common.back')} onPress={onBack} display={display} />}
    >
      <Text testID="a10-body" {...line}>
        {s('a10.body')}
      </Text>
      <Card testID="a10-grievance" display={display} title={s('s6.grievance')}>
        {grievanceOfficer === null ? (
          <Text testID="a10-officer-pending" {...line}>
            {s('s6.pending')}
          </Text>
        ) : (
          <View testID="a10-officer">
            <Text testID="a10-officer-name" {...line}>
              {grievanceOfficer.name}
            </Text>
            <Text testID="a10-officer-email" {...line}>
              {grievanceOfficer.email}
            </Text>
          </View>
        )}
      </Card>
    </Shell>
  );
}
