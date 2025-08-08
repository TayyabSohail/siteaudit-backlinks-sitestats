import { ProgressProps } from '@/components/ui/progress';

type ScoreConfig = {
  color: string;
  text: string;
  progressVariant: ProgressProps['variant'];
};
export function getScoreConfig(score: number): ScoreConfig {
  if (score >= 80)
    return {
      color: 'error-box',
      text: 'extremely difficult',
      progressVariant: 'error',
    };
  if (score >= 60)
    return {
      color: 'alert-box',
      text: 'very difficult',
      progressVariant: 'alert',
    };
  if (score >= 40)
    return {
      color: 'warning-box',
      text: 'moderate',
      progressVariant: 'warning',
    };
  if (score >= 20)
    return { color: 'notice-box', text: 'easy', progressVariant: 'notice' };
  return {
    color: 'success-box',
    text: 'very easy',
    progressVariant: 'success',
  };
}
